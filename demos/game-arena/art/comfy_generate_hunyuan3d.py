"""Generate a 3D mesh (.glb) from an image via local ComfyUI Hunyuan3D v2.1 for open-source model comparison.

Usage:
    python3 art/comfy_generate_hunyuan3d.py --image art/generated/lotus_lantern_ref.png --name lotus_lantern_hunyuan3d
"""
import argparse
import json
import time
from pathlib import Path

from comfy_generate_prop import (
    OUT_DIR,
    WORKFLOW_DIR,
    api_post,
    download_output,
    upload_image,
    wait_prompt,
)


def build_hunyuan3d_workflow(input_image_name: str, seed: int, prefix: str, target_faces: int = 4500) -> dict:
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
                "width": 518,
                "height": 518,
                "pad_factor": 1.12,
                "grow_mask": 0,
                "background": "#ffffff",
            },
        },
        "5": {
            "class_type": "ImageOnlyCheckpointLoader",
            "inputs": {"ckpt_name": "hunyuan_3d_v2.1.safetensors"},
        },
        "6": {
            "class_type": "ModelSamplingAuraFlow",
            "inputs": {"model": ["5", 0], "shift": 1.0},
        },
        "7": {
            "class_type": "CLIPVisionEncode",
            "inputs": {"clip_vision": ["5", 1], "image": ["4", 0], "crop": "none"},
        },
        "8": {
            "class_type": "Hunyuan3Dv2Conditioning",
            "inputs": {"clip_vision_output": ["7", 0]},
        },
        "9": {
            "class_type": "EmptyLatentHunyuan3Dv2",
            "inputs": {"resolution": 3072, "batch_size": 1},
        },
        "10": {
            "class_type": "KSampler",
            "inputs": {
                "model": ["6", 0],
                "positive": ["8", 0],
                "negative": ["8", 1],
                "latent_image": ["9", 0],
                "seed": seed,
                "steps": 25,
                "cfg": 5.0,
                "sampler_name": "euler",
                "scheduler": "normal",
                "denoise": 1.0,
            },
        },
        "11": {
            "class_type": "VAEDecodeHunyuan3D",
            "inputs": {
                "samples": ["10", 0],
                "vae": ["5", 2],
                "num_chunks": 8000,
                "octree_resolution": 256,
            },
        },
        "12": {
            "class_type": "VoxelToMesh",
            "inputs": {"voxel": ["11", 0], "algorithm": "surface net", "threshold": 0.6},
        },
        "13": {
            "class_type": "DecimateMesh",
            "inputs": {
                "mesh": ["12", 0],
                "target_face_count": target_faces,
                "placement_mode": "midpoint",
            },
        },
        "14": {
            "class_type": "SaveGLB",
            "inputs": {"mesh": ["13", 0], "filename_prefix": f"mesh/{prefix}"},
        },
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--image", default=str(OUT_DIR / "lotus_lantern_ref.png"))
    parser.add_argument("--name", default="lotus_lantern_hunyuan3d")
    parser.add_argument("--seed", type=int, default=20261130)
    parser.add_argument("--faces", type=int, default=4500)
    parser.add_argument("--uploaded-name", type=str, default="")
    args = parser.parse_args()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    WORKFLOW_DIR.mkdir(parents=True, exist_ok=True)

    if args.uploaded_name:
        uploaded_name = args.uploaded_name
    else:
        ref_path = Path(args.image)
        if not ref_path.exists():
            raise FileNotFoundError(f"Reference image not found: {ref_path}")
        uploaded_name = upload_image(ref_path)
    wf = build_hunyuan3d_workflow(uploaded_name, args.seed, args.name, target_faces=args.faces)
    (WORKFLOW_DIR / f"{args.name}.json").write_text(json.dumps(wf, indent=2, ensure_ascii=False))

    t0 = time.time()
    res = api_post("/prompt", {"prompt": wf})
    entry = wait_prompt(res["prompt_id"], "Hunyuan3D v2.1", timeout=600)
    out_node = entry["outputs"].get("14", {})
    files = out_node.get("3d") or out_node.get("result") or next(iter(out_node.values()), [])
    if files:
        file_info = files[0] if isinstance(files[0], dict) else {"filename": files[0], "subfolder": "mesh", "type": "output"}
        glb_path = download_output(file_info, OUT_DIR / f"{args.name}.glb")
        print(f"Saved Hunyuan3D GLB: {glb_path} ({glb_path.stat().st_size / 1024:.1f} KB, total {time.time() - t0:.1f}s)")


if __name__ == "__main__":
    main()
