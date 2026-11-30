"""Generate a stylized miniature 3D hero prop (.glb) via local ComfyUI (Z-Image Turbo -> BiRefNet -> TRELLIS.2).

Usage:
    python3 art/comfy_generate_prop.py --name lotus_lantern
"""
import argparse
import json
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

COMFY_URL = "http://127.0.0.1:8188"
OUT_DIR = Path(__file__).resolve().parent / "generated"
WORKFLOW_DIR = Path(__file__).resolve().parent / "workflows"


def build_image_workflow(prompt_text: str, seed: int, prefix: str) -> dict:
    """Step 1: Generate a clean studio white-background stylized prop reference using Z-Image Turbo."""
    return {
        "1": {
            "class_type": "UNETLoader",
            "inputs": {"unet_name": "z_image_turbo_bf16.safetensors", "weight_dtype": "default"},
        },
        "2": {
            "class_type": "CLIPLoader",
            "inputs": {"clip_name": "qwen_3_4b.safetensors", "type": "lumina2"},
        },
        "3": {
            "class_type": "VAELoader",
            "inputs": {"vae_name": "ae.safetensors"},
        },
        "4": {
            "class_type": "ModelSamplingAuraFlow",
            "inputs": {"model": ["1", 0], "shift": 3.0},
        },
        "5": {
            "class_type": "CLIPTextEncode",
            "inputs": {"clip": ["2", 0], "text": prompt_text},
        },
        "6": {
            "class_type": "CLIPTextEncode",
            "inputs": {"clip": ["2", 0], "text": ""},
        },
        "7": {
            "class_type": "EmptySD3LatentImage",
            "inputs": {"width": 1024, "height": 1024, "batch_size": 1},
        },
        "8": {
            "class_type": "KSampler",
            "inputs": {
                "model": ["4", 0],
                "positive": ["5", 0],
                "negative": ["6", 0],
                "latent_image": ["7", 0],
                "seed": seed,
                "steps": 9,
                "cfg": 1.0,
                "sampler_name": "euler",
                "scheduler": "simple",
                "denoise": 1.0,
            },
        },
        "9": {
            "class_type": "VAEDecode",
            "inputs": {"samples": ["8", 0], "vae": ["3", 0]},
        },
        "10": {
            "class_type": "SaveImage",
            "inputs": {"images": ["9", 0], "filename_prefix": f"{prefix}_ref"},
        },
    }


def build_trellis2_workflow(input_image_name: str, seed: int, prefix: str, target_faces: int = 5000) -> dict:
    """Step 2: BiRefNet mask -> ImageCropToMask -> TRELLIS.2 (Structure -> Shape -> Texture) -> Decimate + UV + PBR Bake -> SaveGLB."""
    return {
        "1": {
            "class_type": "LoadImage",
            "inputs": {"image": input_image_name},
        },
        "2": {
            "class_type": "LoadBackgroundRemovalModel",
            "inputs": {"bg_removal_name": "birefnet.safetensors"},
        },
        "3": {
            "class_type": "RemoveBackground",
            "inputs": {"bg_removal_model": ["2", 0], "image": ["1", 0]},
        },
        "4": {
            "class_type": "ImageCropToMask",
            "inputs": {
                "images": ["1", 0],
                "masks": ["3", 0],
                "width": 512,
                "height": 512,
                "pad_factor": 1.0,
                "grow_mask": 0,
                "background": "#000000",
            },
        },
        "5": {
            "class_type": "CLIPVisionLoader",
            "inputs": {"clip_name": "dino_v3_L_naf_fp32.safetensors"},
        },
        "6": {
            "class_type": "Trellis2Conditioning",
            "inputs": {"clip_vision_model": ["5", 0], "image": ["4", 0]},
        },
        "7": {
            "class_type": "UNETLoader",
            "inputs": {"unet_name": "trellis_2_bf16.safetensors", "weight_dtype": "default"},
        },
        "8": {
            "class_type": "VAELoader",
            "inputs": {"vae_name": "trellis_2_shape_vae_bf16.safetensors"},
        },
        "9": {
            "class_type": "VAELoader",
            "inputs": {"vae_name": "trellis_2_texture_vae_bf16.safetensors"},
        },
        # Official TRELLIS.2 Stage 1 (Structure) model wrapper: CFGOverride -> RescaleCFG(0.7) -> ModelSamplingSD3(shift=5)
        "10a": {
            "class_type": "CFGOverride",
            "inputs": {"model": ["7", 0], "cfg": 1.0, "start_percent": 0.667, "end_percent": 1.0},
        },
        "10b": {
            "class_type": "RescaleCFG",
            "inputs": {"model": ["10a", 0], "multiplier": 0.7},
        },
        "10c": {
            "class_type": "ModelSamplingSD3",
            "inputs": {"model": ["10b", 0], "shift": 5.0},
        },
        # Official TRELLIS.2 Stage 2 (Shape) model wrapper: CFGOverride -> RescaleCFG(0.5) (no shift override)
        "10d": {
            "class_type": "CFGOverride",
            "inputs": {"model": ["7", 0], "cfg": 1.0, "start_percent": 0.769, "end_percent": 1.0},
        },
        "10e": {
            "class_type": "RescaleCFG",
            "inputs": {"model": ["10d", 0], "multiplier": 0.5},
        },
        # Stage 1: Sparse structure
        "11": {
            "class_type": "EmptyTrellis2LatentStructure",
            "inputs": {"batch_size": 1},
        },
        "12": {
            "class_type": "KSampler",
            "inputs": {
                "model": ["10c", 0],
                "positive": ["6", 0],
                "negative": ["6", 1],
                "latent_image": ["11", 0],
                "seed": seed,
                "steps": 12,
                "cfg": 7.5,
                "sampler_name": "euler",
                "scheduler": "normal",
                "denoise": 1.0,
            },
        },
        "13": {
            "class_type": "VaeDecodeStructureTrellis2",
            "inputs": {"samples": ["12", 0], "vae": ["8", 0], "resolution": "32"},
        },
        # Stage 2: High-res Shape (512)
        "14": {
            "class_type": "Trellis2ShapeStage",
            "inputs": {"positive": ["6", 0], "negative": ["6", 1], "voxel": ["13", 0]},
        },
        "15": {
            "class_type": "KSampler",
            "inputs": {
                "model": ["10e", 0],
                "positive": ["14", 0],
                "negative": ["14", 1],
                "latent_image": ["14", 2],
                "seed": seed + 1,
                "steps": 12,
                "cfg": 7.5,
                "sampler_name": "euler",
                "scheduler": "normal",
                "denoise": 1.0,
            },
        },
        "16": {
            "class_type": "VaeDecodeShapeTrellis",
            "inputs": {"samples": ["15", 0], "vae": ["8", 0]},
        },
        # Stage 3: PBR Texture Voxel (uses raw UNET model with cfg=1.0)
        "17": {
            "class_type": "Trellis2TextureStage",
            "inputs": {"positive": ["6", 0], "negative": ["6", 1], "shape_latent": ["15", 0]},
        },
        "18": {
            "class_type": "KSampler",
            "inputs": {
                "model": ["7", 0],
                "positive": ["17", 0],
                "negative": ["17", 1],
                "latent_image": ["17", 2],
                "seed": seed + 2,
                "steps": 12,
                "cfg": 1.0,
                "sampler_name": "euler",
                "scheduler": "normal",
                "denoise": 1.0,
            },
        },
        "19": {
            "class_type": "VaeDecodeTextureTrellis",
            "inputs": {"samples": ["18", 0], "vae": ["9", 0], "shape_subdivides": ["16", 1]},
        },
        # Game-ready decimation + UV + PBR Bake (Albedo, Metallic, Roughness, Normal)
        "20": {
            "class_type": "DecimateMesh",
            "inputs": {
                "mesh": ["16", 0],
                "target_face_count": target_faces,
                "placement_mode": "midpoint",
            },
        },
        "21": {
            "class_type": "UnwrapMesh",
            "inputs": {
                "mesh": ["20", 0],
                "segmenter": "adaptive",
                "resolution": 1024,
                "padding": 2,
                "weld_distance": 0.0002,
            },
        },
        "22": {
            "class_type": "BakeTextureFromVoxel",
            "inputs": {
                "mesh": ["21", 0],
                "voxel_colors": ["19", 0],
                "texture_size": 1024,
                "reference_mesh": ["16", 0],
            },
        },
        "23": {
            "class_type": "ApplyTextureToMesh",
            "inputs": {
                "mesh": ["21", 0],
                "base_color": ["22", 0],
                "metallic": ["22", 1],
                "roughness": ["22", 2],
            },
        },
        "24": {
            "class_type": "MeshSmoothNormals",
            "inputs": {"mesh": ["23", 0], "crease_angle": 180.0},
        },
        "25": {
            "class_type": "SaveGLB",
            "inputs": {"mesh": ["24", 0], "filename_prefix": f"mesh/{prefix}"},
        },
    }


def api_post(path: str, payload: dict) -> dict:
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        f"{COMFY_URL}{path}", data=data, headers={"Content-Type": "application/json"}
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"ComfyUI HTTP {e.code} on {path}: {body}") from e


def api_get(path: str) -> bytes:
    with urllib.request.urlopen(f"{COMFY_URL}{path}", timeout=30) as resp:
        return resp.read()


def wait_prompt(prompt_id: str, label: str, timeout: int = 900) -> dict:
    start = time.time()
    while time.time() - start < timeout:
        history = json.loads(api_get(f"/history/{prompt_id}").decode("utf-8"))
        if prompt_id in history:
            entry = history[prompt_id]
            status = entry.get("status", {})
            if status.get("status_str") == "error":
                raise RuntimeError(f"{label} failed: {json.dumps(status, ensure_ascii=False)[:1000]}")
            if status.get("completed", False) or entry.get("outputs"):
                print(f"[{label}] completed in {time.time() - start:.1f}s")
                return entry
        time.sleep(2.5)
    raise TimeoutError(f"{label} timed out after {timeout}s")


def upload_image(path: Path) -> str:
    boundary = "----ComfyBoundary7MA4YWxkTrZu0gW"
    content = path.read_bytes()
    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="image"; filename="{path.name}"\r\n'
        f"Content-Type: image/png\r\n\r\n"
    ).encode("utf-8") + content + f"\r\n--{boundary}--\r\n".encode("utf-8")
    req = urllib.request.Request(
        f"{COMFY_URL}/upload/image",
        data=body,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))["name"]


def download_output(file_info: dict, dest: Path) -> Path:
    query = urllib.parse.urlencode({
        "filename": file_info["filename"],
        "subfolder": file_info.get("subfolder", ""),
        "type": file_info.get("type", "output"),
    })
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(api_get(f"/view?{query}"))
    return dest


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--name", default="lotus_lantern")
    parser.add_argument("--seed", type=int, default=20261130)
    parser.add_argument("--faces", type=int, default=4500)
    parser.add_argument(
        "--prompt",
        default=(
            "A single charming stylized miniature Chinese garden carved stone lantern with a lotus petal base, "
            "chunky rounded bevels, warm sandstone and celadon stone texture, curved pagoda stone roof with a small "
            "carved lotus bud finial on top, glowing warm amber paper window inside the lantern chamber, "
            "Zelda Link's Awakening clay diorama miniature toy aesthetic, centered 3/4 isometric studio view, "
            "soft even studio lighting, isolated on pure solid white background, no shadows on floor, no text"
        ),
    )
    parser.add_argument("--skip-3d", action="store_true")
    parser.add_argument("--image", type=str, default="")
    parser.add_argument("--uploaded-name", type=str, default="")
    args = parser.parse_args()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    WORKFLOW_DIR.mkdir(parents=True, exist_ok=True)

    if args.uploaded_name:
        uploaded_name = args.uploaded_name
    else:
        if args.image:
            ref_path = Path(args.image)
        else:
            img_wf = build_image_workflow(args.prompt, args.seed, args.name)
            (WORKFLOW_DIR / f"{args.name}_image.json").write_text(json.dumps(img_wf, indent=2, ensure_ascii=False))
            res = api_post("/prompt", {"prompt": img_wf})
            entry = wait_prompt(res["prompt_id"], "Z-Image Turbo")
            img_info = entry["outputs"]["10"]["images"][0]
            ref_path = download_output(img_info, OUT_DIR / f"{args.name}_ref.png")
            print("Saved reference image:", ref_path)

        if args.skip_3d:
            return

        uploaded_name = upload_image(ref_path)
    t2_wf = build_trellis2_workflow(uploaded_name, args.seed, args.name, target_faces=args.faces)
    (WORKFLOW_DIR / f"{args.name}_trellis2.json").write_text(json.dumps(t2_wf, indent=2, ensure_ascii=False))
    res = api_post("/prompt", {"prompt": t2_wf})
    entry = wait_prompt(res["prompt_id"], "TRELLIS.2 3D", timeout=1500)
    print("TRELLIS.2 outputs:", json.dumps(entry.get("outputs", {}), ensure_ascii=False))
    out_node = entry["outputs"].get("25", {})
    files = out_node.get("3d") or out_node.get("result") or next(iter(out_node.values()), [])
    if files:
        file_info = files[0] if isinstance(files[0], dict) else {"filename": files[0], "subfolder": "mesh", "type": "output"}
        glb_path = download_output(file_info, OUT_DIR / f"{args.name}.glb")
        print("Saved 3D GLB:", glb_path, f"({glb_path.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
