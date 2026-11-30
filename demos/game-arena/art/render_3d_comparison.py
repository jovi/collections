"""Render a studio side-by-side comparison of locally generated 3D props (TRELLIS.2 vs Hunyuan3D v2.1) in Blender.

Usage:
    /Applications/Blender.app/Contents/MacOS/Blender -b --python art/render_3d_comparison.py
"""
import math
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
GEN_DIR = ROOT / "art" / "generated"
OUT_IMG = ROOT / "screenshots" / "comfy3d-model-comparison.png"


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def import_normalized(glb_path: Path, x_offset: float, label: str, fallback_clay=False):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    objs = [o for o in bpy.data.objects if o not in before]
    meshes = [o for o in objs if o.type == "MESH"]
    if not meshes:
        return 0, 0

    bpy.ops.object.select_all(action="DESELECT")
    for m in meshes:
        m.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    if len(meshes) > 1:
        bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = label

    deps = bpy.context.evaluated_depsgraph_get()
    data = bpy.data.meshes.new_from_object(obj.evaluated_get(deps))
    data.transform(obj.matrix_world)

    xs = [v.co.x for v in data.vertices]
    ys = [v.co.y for v in data.vertices]
    zs = [v.co.z for v in data.vertices]
    cx, cy, min_z = (min(xs) + max(xs)) * 0.5, (min(ys) + max(ys)) * 0.5, min(zs)
    h = max(1e-4, max(zs) - min_z)
    s = 1.6 / h
    for v in data.vertices:
        v.co = Vector(((v.co.x - cx) * s, (v.co.y - cy) * s, (v.co.z - min_z) * s))
    data.update()

    # Replace raw imported object with normalized copy
    for o in objs:
        if o.name in bpy.data.objects:
            bpy.data.objects.remove(o, do_unlink=True)

    clean = bpy.data.objects.new(label, data)
    clean.location = (x_offset, 0.0, 0.0)
    clean.rotation_euler = (0.0, 0.0, math.radians(-22))
    bpy.context.scene.collection.objects.link(clean)

    if fallback_clay and not data.materials:
        mat = bpy.data.materials.new(f"{label}_clay")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs["Base Color"].default_value = (0.64, 0.72, 0.68, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.52
        data.materials.append(mat)

    data.calc_loop_triangles()
    return len(data.vertices), len(data.loop_triangles)


def setup_studio():
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX"

    # Soft neutral studio backdrop
    world = bpy.data.worlds.new("Studio")
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (0.86, 0.89, 0.90, 1.0)
    bg.inputs["Strength"].default_value = 0.55
    scene.world = world

    # Floor plane
    bpy.ops.mesh.primitive_plane_add(size=18, location=(0, 0, 0))
    floor = bpy.context.object
    fmat = bpy.data.materials.new("StudioFloor")
    fmat.use_nodes = True
    bsdf = fmat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (0.82, 0.84, 0.83, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.75
    floor.data.materials.append(fmat)

    # 3-point warm/cool miniature studio lighting
    for name, loc, rot, energy, color, size in [
        ("Key", (-3.2, -3.5, 4.2), (0.88, 0.0, -0.72), 180, (1.0, 0.92, 0.80), 2.5),
        ("Rim", (3.0, 2.8, 3.6), (1.0, 0.0, 2.35), 140, (1.0, 0.88, 0.70), 2.0),
        ("Fill", (3.2, -2.8, 2.0), (1.15, 0.0, 0.82), 75, (0.75, 0.90, 1.0), 3.0),
    ]:
        ldata = bpy.data.lights.new(name, type="AREA")
        ldata.energy = energy
        ldata.color = color
        ldata.size = size
        lobj = bpy.data.objects.new(name, ldata)
        lobj.location = loc
        lobj.rotation_euler = rot
        scene.collection.objects.link(lobj)

    cam_data = bpy.data.cameras.new("Cam")
    cam_data.lens = 52
    cam = bpy.data.objects.new("Cam", cam_data)
    cam.location = (0.0, -5.2, 1.55)
    cam.rotation_euler = (math.radians(79), 0.0, 0.0)
    scene.collection.objects.link(cam)
    scene.camera = cam


def main():
    t2_clean = GEN_DIR / "lotus_lantern_trellis2_clean.glb"
    t2_v2 = GEN_DIR / "lotus_lantern_trellis2_v2.glb"
    models = [
        (t2_clean if t2_clean.exists() else t2_v2, -1.05, "TRELLIS2_PBR", False),
        (GEN_DIR / "lotus_lantern_hunyuan3d_hq.glb", 1.05, "Hunyuan3D_v21_HQ", True),
    ]
    existing = [(p, x, lbl, clay) for p, x, lbl, clay in models if p.exists()]
    if not existing:
        raise FileNotFoundError("No generated GLBs found in art/generated/")

    clear_scene()
    setup_studio()

    if len(existing) == 1:
        p, _, lbl, clay = existing[0]
        v, t = import_normalized(p, 0.0, lbl, clay)
        print(f"[Compare] {lbl}: {v:,} verts, {t:,} tris, {p.stat().st_size / 1024:.1f} KB")
    else:
        for p, x, lbl, clay in existing:
            v, t = import_normalized(p, x, lbl, clay)
            print(f"[Compare] {lbl}: {v:,} verts, {t:,} tris, {p.stat().st_size / 1024:.1f} KB")

    OUT_IMG.parent.mkdir(parents=True, exist_ok=True)
    bpy.context.scene.render.filepath = str(OUT_IMG)
    bpy.ops.render.render(write_still=True)
    print(f"[Compare] Rendered studio comparison to {OUT_IMG}")


if __name__ == "__main__":
    main()
