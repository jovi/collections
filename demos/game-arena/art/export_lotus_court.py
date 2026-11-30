"""Export upgraded stylized tilt-shift game assets from lotus-court.blend.

Upgrades over the legacy exporter:
  1. Preserves artist PBR settings (Metallic, Roughness, Clearcoat, Emission) instead of flattening.
  2. Bakes scene-wide ray-traced Ambient Occlusion (warm clay shadow tint) + edge Curvature +
     procedural ColorRamp noise into vertex colors (Game Tint) for crisp miniature depth.
  3. Generates box-projected UV0 and embeds a procedural tileable stylized clay/stone Normal Map
     so stone cliffs, pavers, stucco walls, wood, and roof tiles catch micro-surface highlights.
  4. Optionally swaps the 3 block stone lanterns with a locally generated ComfyUI 3D hero prop
     (art/generated/lotus_lantern.glb) while preserving its PBR textures and warm inner lantern glow.

Usage:
    /Applications/Blender.app/Contents/MacOS/Blender -b art/lotus-court.blend --python-exit-code 1 --python art/export_lotus_court.py
"""
from collections import defaultdict
import math
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from mathutils.noise import noise, noise_vector

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "godot-demo" / "assets"
LANTERN_HUNYUAN_GLB = ROOT / "art" / "generated" / "lotus_lantern_hunyuan3d_hq.glb"
LANTERN_TRELLIS_GLB = ROOT / "art" / "generated" / "lotus_lantern_trellis2_clean.glb"
LANTERN_GLB = LANTERN_HUNYUAN_GLB if LANTERN_HUNYUAN_GLB.exists() else LANTERN_TRELLIS_GLB

scene = bpy.context.scene

# Materials that receive stylized micro-relief normal mapping + UV0
MICRO_NORMAL_RULES = {
    "蜜色岸石": (1.25, 0.34),
    "青砂岩": (1.45, 0.30),
    "金砂步石": (1.65, 0.24),
    "暖白灰泥": (1.85, 0.20),
    "琉璃瓦": (2.20, 0.14),
    "朱漆木": (1.90, 0.16),
    "深胡桃木": (2.00, 0.20),
    "树皮": (2.10, 0.32),
    "草坡底层": (1.60, 0.22),
    "摊位帆布": (2.60, 0.18),
    "藤编": (3.00, 0.26),
}

# Materials that get warm procedural noise color variation (in addition to AO + curvature)
NOISE_TINT_MATERIALS = (
    "青砂岩", "蜜色岸石", "金砂步石", "草坡", "暖白灰泥",
    "琉璃瓦", "朱漆木", "树皮", "阔叶", "荷叶", "深胡桃木",
)

# Skip AO darkening on glowing / water / foam surfaces
SKIP_AO_MATERIALS = ("灯纸暖光", "浅海·青碧", "荷塘·碧玉", "瀑布水纹", "水沫")

# Original simple block lantern parts to replace when ComfyUI hero lantern GLB is available
BLOCK_LANTERN_PREFIXES = ("石灯座与灯台", "石灯棱柱", "石灯笼")
LANTERN_SITES = [
    # (world_x, world_y, base_z, target_height, rot_z_deg)
    (-1.83, 0.753, 0.65, 0.86, 12.0),
    (1.83, 0.753, 0.65, 0.86, -12.0),
    (3.43, -1.064, 0.34, 0.74, -22.0),
]


def export(filename, objects):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    result = bpy.ops.export_scene.gltf(
        filepath=str(ASSETS / filename),
        use_selection=True,
        export_animations=False,
        export_cameras=False,
        export_lights=False,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
    )
    if "FINISHED" not in result:
        raise RuntimeError(f"GLB export failed for {filename}")


def build_tileable_clay_normal_image(size=256):
    """Synthesize a seamless stylized clay/stone micro-relief normal map packed inside the blend."""
    img = bpy.data.images.new("LotusClayMicroNormal", width=size, height=size, alpha=False)
    img.colorspace_settings.name = "Non-Color"

    # Compute seamless height field via 4D torus projection using 3D noise
    heights = [[0.0] * size for _ in range(size)]
    two_pi = math.tau
    for y in range(size):
        v = y / size
        cy, sy = math.cos(v * two_pi), math.sin(v * two_pi)
        for x in range(size):
            u = x / size
            cx, sx = math.cos(u * two_pi), math.sin(u * two_pi)
            p1 = Vector((cx * 1.6, sx * 1.6, cy * 1.6 + sy * 0.7))
            p2 = Vector((cx * 3.8 + 7.1, sy * 3.8 - 2.3, sx * 3.8 + cy * 1.9))
            h = noise(p1) * 0.65 + noise(p2) * 0.35
            heights[y][x] = h

    pixels = [0.0] * (size * size * 4)
    strength = 1.65
    idx = 0
    for y in range(size):
        ym = (y - 1) % size
        yp = (y + 1) % size
        row = heights[y]
        row_m = heights[ym]
        row_p = heights[yp]
        for x in range(size):
            xm = (x - 1) % size
            xp = (x + 1) % size
            dx = (row[xp] - row[xm]) * strength
            dy = (row_p[x] - row_m[x]) * strength
            nx, ny, nz = -dx, -dy, 1.0
            inv = 1.0 / math.sqrt(nx * nx + ny * ny + nz * nz)
            pixels[idx] = nx * inv * 0.5 + 0.5
            pixels[idx + 1] = ny * inv * 0.5 + 0.5
            pixels[idx + 2] = nz * inv * 0.5 + 0.5
            pixels[idx + 3] = 1.0
            idx += 4

    img.pixels.foreach_set(pixels)
    img.pack()
    return img


def extract_material_base_rgb(mat):
    """Sample a representative rich color from the material's ColorRamp or BSDF Base Color."""
    if mat.use_nodes and mat.node_tree:
        for node in mat.node_tree.nodes:
            if node.type == "VALTORGB" and len(node.color_ramp.elements) >= 2:
                # Blend the middle of the ColorRamp so we preserve the rich painted hue
                c = node.color_ramp.evaluate(0.52)
                return (c[0], c[1], c[2])
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        if bsdf and not bsdf.inputs["Base Color"].is_linked:
            c = bsdf.inputs["Base Color"].default_value
            return (c[0], c[1], c[2])
    c = mat.diffuse_color
    return (c[0], c[1], c[2])


def material_normal_rule(name):
    for prefix, rule in MICRO_NORMAL_RULES.items():
        if name.startswith(prefix):
            return rule
    return None


def assign_box_uvs(mesh, scale=1.5):
    """Fast triplanar-style box UV projection on UV0 for seamless micro-normal mapping."""
    uv_layer = mesh.uv_layers.active or mesh.uv_layers.new(name="UVMap")
    uv_data = uv_layer.data
    verts = mesh.vertices
    loops = mesh.loops
    for poly in mesh.polygons:
        n = poly.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        if az >= ax and az >= ay:
            for li in poly.loop_indices:
                co = verts[loops[li].vertex_index].co
                uv_data[li].uv = (co.x * scale, co.y * scale)
        elif ax >= ay:
            for li in poly.loop_indices:
                co = verts[loops[li].vertex_index].co
                uv_data[li].uv = (co.y * scale, co.z * scale)
        else:
            for li in poly.loop_indices:
                co = verts[loops[li].vertex_index].co
                uv_data[li].uv = (co.x * scale, co.z * scale)


def build_hemisphere_dirs(samples=16):
    """Golden-angle cosine-weighted hemisphere directions in local +Z space."""
    dirs = []
    golden = math.pi * (3.0 - math.sqrt(5.0))
    for i in range(samples):
        u = (i + 0.5) / samples
        z = math.sqrt(max(0.04, 1.0 - u))
        r = math.sqrt(max(0.0, 1.0 - z * z))
        theta = i * golden
        dirs.append(Vector((math.cos(theta) * r, math.sin(theta) * r, z)))
    return dirs


def build_scene_ao_bvh(meshes):
    """Build a single BVHTree over all opaque world-space meshes for ray-traced contact AO."""
    bm = bmesh.new()
    for obj in meshes:
        if obj.name in {"青绿色外海", "荷塘水面", "两道流落的水帘", "瀑脚细流与水花"}:
            continue
        bm.from_mesh(obj.data)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bvh = BVHTree.FromBMesh(bm)
    bm.free()
    return bvh


def bake_ao_curvature_and_tint(objects, bvh, samples=16, max_dist=0.72):
    """Bake ray-traced warm contact AO + edge curvature + procedural noise into Game Tint."""
    hemi_dirs = build_hemisphere_dirs(samples)
    up_ref = Vector((0.0, 0.0, 1.0))
    alt_ref = Vector((1.0, 0.0, 0.0))

    for obj in objects:
        mesh = obj.data
        is_water = obj.name in {"青绿色外海", "荷塘水面", "两道流落的水帘", "瀑脚细流与水花"}
        if is_water:
            continue

        # Only generate UV0 on meshes whose materials use micro-normal mapping (keeps GLB compact)
        needs_uv = any(m and material_normal_rule(m.name) is not None for m in mesh.materials)
        if needs_uv:
            mat_scales = [
                material_normal_rule(m.name)[0]
                for m in mesh.materials
                if m and material_normal_rule(m.name) is not None
            ]
            assign_box_uvs(mesh, scale=mat_scales[0] if mat_scales else 1.5)

        verts = mesh.vertices
        n_verts = len(verts)

        # Compute vertex neighbor average for lightweight edge curvature / pointiness
        adj_sum = [Vector((0.0, 0.0, 0.0)) for _ in range(n_verts)]
        adj_cnt = [0] * n_verts
        for edge in mesh.edges:
            a, b = edge.vertices
            adj_sum[a] += verts[b].co
            adj_sum[b] += verts[a].co
            adj_cnt[a] += 1
            adj_cnt[b] += 1

        # Ray-traced ambient occlusion per vertex
        ao_vals = [1.0] * n_verts
        curv_vals = [0.0] * n_verts
        noise_vals = [0.0] * n_verts

        for vi, v in enumerate(verts):
            co = v.co
            n = v.normal
            if n.length_squared < 1e-6:
                n = up_ref
            else:
                n = n.normalized()

            # Build tangent frame around normal
            ref = alt_ref if abs(n.z) > 0.92 else up_ref
            t = n.cross(ref).normalized()
            b = n.cross(t)

            origin = co + n * 0.012
            occluded = 0.0
            for d in hemi_dirs:
                world_dir = t * d.x + b * d.y + n * d.z
                hit_loc, _, _, hit_dist = bvh.ray_cast(origin, world_dir, max_dist)
                if hit_loc is not None:
                    # Smooth distance falloff: very close contacts darken strongly
                    occluded += 1.0 - (hit_dist / max_dist) ** 0.75
            ao_vals[vi] = max(0.28, 1.0 - (occluded / samples) * 0.82)

            if adj_cnt[vi] > 0:
                avg = adj_sum[vi] / adj_cnt[vi]
                # Positive = convex edge (brighten), negative = concave crease (darken)
                curv_vals[vi] = max(-0.18, min(0.18, (co - avg).dot(n) * 3.8))

            noise_vals[vi] = noise_vector(co * 3.4).x

        # Write Game Tint corner color attribute (linear RGBA)
        if "Game Tint" in mesh.color_attributes:
            mesh.color_attributes.remove(mesh.color_attributes["Game Tint"])
        color_attr = mesh.color_attributes.new(name="Game Tint", type="BYTE_COLOR", domain="CORNER")

        mat_rgb = [
            extract_material_base_rgb(m) if m else (1.0, 1.0, 1.0)
            for m in mesh.materials
        ]
        mat_flags = [
            (
                bool(m and m.name.startswith(NOISE_TINT_MATERIALS)),
                bool(m and m.name.startswith(SKIP_AO_MATERIALS)),
            )
            for m in mesh.materials
        ]

        loops = mesh.loops
        for poly in mesh.polygons:
            mi = poly.material_index
            rgb = mat_rgb[mi] if mi < len(mat_rgb) else (1.0, 1.0, 1.0)
            use_noise, skip_ao = mat_flags[mi] if mi < len(mat_flags) else (False, False)
            for li in poly.loop_indices:
                vi = loops[li].vertex_index
                if skip_ao:
                    color_attr.data[li].color = (rgb[0], rgb[1], rgb[2], 1.0)
                    continue
                ao = ao_vals[vi]
                # Warm clay shadow tint: crevices shift gently warm-umber rather than dull grey
                ao_r = 0.20 + 0.80 * ao
                ao_g = 0.16 + 0.84 * ao
                ao_b = 0.13 + 0.87 * ao
                curv = 1.0 + curv_vals[vi] * 0.45
                n_fac = (1.0 + noise_vals[vi] * 0.16) if use_noise else 1.0
                r = min(1.0, max(0.0, rgb[0] * ao_r * curv * n_fac))
                g = min(1.0, max(0.0, rgb[1] * ao_g * curv * n_fac))
                b_c = min(1.0, max(0.0, rgb[2] * ao_b * curv * n_fac))
                color_attr.data[li].color = (r, g, b_c, 1.0)


def upgrade_game_materials(normal_img, skip_material_names):
    """Re-wire scene materials to standard glTF 2.0 PBR while keeping Coat, Metallic, Roughness, Emission, and Normal."""
    for mat in bpy.data.materials:
        if mat.name in skip_material_names or not mat.use_nodes or not mat.node_tree:
            continue
        tree = mat.node_tree
        bsdf = tree.nodes.get("Principled BSDF")
        if bsdf is None:
            continue

        # Preserve artist values before cleaning procedural nodes
        roughness = bsdf.inputs["Roughness"].default_value
        metallic = bsdf.inputs["Metallic"].default_value
        coat_w = bsdf.inputs["Coat Weight"].default_value if "Coat Weight" in bsdf.inputs else 0.0
        coat_r = bsdf.inputs["Coat Roughness"].default_value if "Coat Roughness" in bsdf.inputs else 0.25
        emit_strength = bsdf.inputs["Emission Strength"].default_value if "Emission Strength" in bsdf.inputs else 0.0
        emit_color = tuple(bsdf.inputs["Emission Color"].default_value) if "Emission Color" in bsdf.inputs else (1, 1, 1, 1)

        # Unlink procedural Base Color & Bump (glTF cannot export Cycles procedural nodes)
        for sock_name in ("Base Color", "Normal"):
            sock = bsdf.inputs.get(sock_name)
            if sock:
                for link in list(sock.links):
                    tree.links.remove(link)

        # Feed baked Game Tint (Base Color + Ray-Traced Warm AO + Curvature + Noise)
        if not mat.name.startswith(("浅海·青碧", "荷塘·碧玉", "瀑布水纹")):
            vc = tree.nodes.new("ShaderNodeVertexColor")
            vc.layer_name = "Game Tint"
            tree.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
        else:
            rgb = extract_material_base_rgb(mat)
            bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)

        # Restore PBR feel with stylized miniature contrast
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if "Coat Weight" in bsdf.inputs:
            if mat.name.startswith("琉璃瓦"):
                bsdf.inputs["Coat Weight"].default_value = max(coat_w, 0.35)
                bsdf.inputs["Coat Roughness"].default_value = 0.24
            else:
                bsdf.inputs["Coat Weight"].default_value = coat_w
                bsdf.inputs["Coat Roughness"].default_value = coat_r

        if "Emission Strength" in bsdf.inputs and emit_strength > 0.0:
            bsdf.inputs["Emission Color"].default_value = emit_color
            bsdf.inputs["Emission Strength"].default_value = emit_strength

        # Attach seamless micro-relief normal map on stone/plaster/tile/wood materials
        rule = material_normal_rule(mat.name)
        if rule is not None and normal_img is not None:
            _, normal_strength = rule
            tex = tree.nodes.new("ShaderNodeTexImage")
            tex.image = normal_img
            tex.extension = "REPEAT"
            nmap = tree.nodes.new("ShaderNodeNormalMap")
            nmap.inputs["Strength"].default_value = normal_strength
            tree.links.new(tex.outputs["Color"], nmap.inputs["Color"])
            tree.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])


def import_comfy_lanterns(normal_img=None):
    """Import locally generated ComfyUI 3D carved stone lotus lantern onto the 3 courtyard sites."""
    if not LANTERN_GLB.exists():
        print(f"[Info] ComfyUI lantern GLB not found at {LANTERN_GLB}; keeping original stone lanterns.")
        return [], set()

    before_objs = set(bpy.data.objects)
    before_mats = set(bpy.data.materials)
    bpy.ops.import_scene.gltf(filepath=str(LANTERN_GLB))
    imported = [o for o in bpy.data.objects if o not in before_objs]
    imported_meshes = [o for o in imported if o.type == "MESH"]
    new_mats = {m.name for m in bpy.data.materials if m not in before_mats}

    if not imported_meshes:
        return [], new_mats

    # Merge imported meshes into one clean template mesh
    bpy.ops.object.select_all(action="DESELECT")
    for o in imported_meshes:
        o.select_set(True)
    bpy.context.view_layer.objects.active = imported_meshes[0]
    if len(imported_meshes) > 1:
        bpy.ops.object.join()
    template = bpy.context.object

    # Bake transform into mesh data and normalize pivot to bottom-center, height = 1.0
    deps = bpy.context.evaluated_depsgraph_get()
    mesh = bpy.data.meshes.new_from_object(template.evaluated_get(deps))
    mesh.transform(template.matrix_world)

    xs = [v.co.x for v in mesh.vertices]
    ys = [v.co.y for v in mesh.vertices]
    zs = [v.co.z for v in mesh.vertices]
    cx, cy, min_z = (min(xs) + max(xs)) * 0.5, (min(ys) + max(ys)) * 0.5, min(zs)
    height = max(1e-4, max(zs) - min_z)
    scale = 1.0 / height
    for v in mesh.vertices:
        v.co = Vector(((v.co.x - cx) * scale, (v.co.y - cy) * scale, (v.co.z - min_z) * scale))
    mesh.update()

    # Remove raw import helpers
    for o in imported:
        if o.name in bpy.data.objects:
            bpy.data.objects.remove(o, do_unlink=True)

    # If the model is untextured geometry (e.g. Hunyuan3D v2.1), apply stylized two-tone celadon + sandstone + baked AO
    has_image_tex = any(
        mat and mat.node_tree and any(n.type == "TEX_IMAGE" for n in mat.node_tree.nodes)
        for mat in mesh.materials
    )
    if not has_image_tex:
        assign_box_uvs(mesh, scale=3.2)
        # Bake local self-AO + stylized celadon roof / warm carved sandstone vertex colors
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        local_bvh = BVHTree.FromBMesh(bm)
        bm.free()
        hemi = build_hemisphere_dirs(16)
        up_ref, alt_ref = Vector((0, 0, 1)), Vector((1, 0, 0))
        ao_v = [1.0] * len(mesh.vertices)
        for vi, v in enumerate(mesh.vertices):
            n = v.normal.normalized() if v.normal.length_squared > 1e-6 else up_ref
            ref = alt_ref if abs(n.z) > 0.92 else up_ref
            t = n.cross(ref).normalized()
            b = n.cross(t)
            orig = v.co + n * 0.008
            occ = 0.0
            for d in hemi:
                hit, _, _, dist = local_bvh.ray_cast(orig, t * d.x + b * d.y + n * d.z, 0.35)
                if hit is not None:
                    occ += 1.0 - (dist / 0.35) ** 0.75
            ao_v[vi] = max(0.32, 1.0 - (occ / len(hemi)) * 0.85)

        if "Game Tint" in mesh.color_attributes:
            mesh.color_attributes.remove(mesh.color_attributes["Game Tint"])
        ca = mesh.color_attributes.new(name="Game Tint", type="BYTE_COLOR", domain="CORNER")
        roof_rgb = (0.36, 0.66, 0.62)      # Celadon glazed stone roof
        stone_rgb = (0.72, 0.66, 0.56)     # Warm carved sandstone body & lotus petals
        trim_rgb = (0.58, 0.54, 0.46)      # Mid band accent
        for poly in mesh.polygons:
            for li in poly.loop_indices:
                vi = mesh.loops[li].vertex_index
                co = mesh.vertices[vi].co
                n_val = 1.0 + noise_vector(co * 7.5).x * 0.12
                if co.z > 0.64:
                    base = roof_rgb
                elif 0.24 < co.z < 0.34:
                    base = trim_rgb
                else:
                    base = stone_rgb
                ao = ao_v[vi]
                ca.data[li].color = (
                    min(1.0, base[0] * (0.22 + 0.78 * ao) * n_val),
                    min(1.0, base[1] * (0.18 + 0.82 * ao) * n_val),
                    min(1.0, base[2] * (0.15 + 0.85 * ao) * n_val),
                    1.0,
                )

        mat = bpy.data.materials.new("ComfyUI_CeladonStoneLantern")
        tree = mat.node_tree
        bsdf = tree.nodes.get("Principled BSDF")
        vc = tree.nodes.new("ShaderNodeVertexColor")
        vc.layer_name = "Game Tint"
        tree.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
        bsdf.inputs["Roughness"].default_value = 0.54
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = 0.28
            bsdf.inputs["Coat Roughness"].default_value = 0.28
        if normal_img is not None:
            tex = tree.nodes.new("ShaderNodeTexImage")
            tex.image = normal_img
            tex.extension = "REPEAT"
            nmap = tree.nodes.new("ShaderNodeNormalMap")
            nmap.inputs["Strength"].default_value = 0.26
            tree.links.new(tex.outputs["Color"], nmap.inputs["Color"])
            tree.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
        mesh.materials.clear()
        mesh.materials.append(mat)
        new_mats.add(mat.name)
    else:
        for mat in mesh.materials:
            if mat and mat.node_tree:
                bsdf = mat.node_tree.nodes.get("Principled BSDF")
                if bsdf and "Roughness" in bsdf.inputs and not bsdf.inputs["Roughness"].is_linked:
                    bsdf.inputs["Roughness"].default_value = 0.58

    # Ensure warm candle glow material exists
    glow_mat = bpy.data.materials.get("灯纸暖光")
    placed = []
    for idx, (wx, wy, bz, target_h, rot_deg) in enumerate(LANTERN_SITES):
        obj = bpy.data.objects.new(f"ComfyUI_石灯笼_{idx + 1}", mesh.copy())
        obj.location = (wx, wy, bz)
        obj.scale = (target_h, target_h, target_h)
        obj.rotation_euler = (0.0, 0.0, math.radians(rot_deg))
        scene.collection.objects.link(obj)
        placed.append(obj)

        # Place a small warm glowing candle orb inside the hollow lantern chamber
        if glow_mat is not None:
            bm = bmesh.new()
            bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=6, radius=target_h * 0.095)
            orb_mesh = bpy.data.meshes.new(f"ComfyUI_灯芯_{idx + 1}")
            bm.to_mesh(orb_mesh)
            bm.free()
            orb_mesh.materials.append(glow_mat)
            orb = bpy.data.objects.new(f"ComfyUI_灯芯_{idx + 1}", orb_mesh)
            orb.location = (wx, wy, bz + target_h * 0.49)
            scene.collection.objects.link(orb)
            placed.append(orb)

    print(f"[ComfyUI Hero Prop] Placed {len(LANTERN_SITES)} carved stone lotus lanterns from {LANTERN_GLB.name}")
    return placed, new_mats


def optimize_environment(objects, replace_lanterns=False):
    collection = scene.collection
    static = defaultdict(list)
    depsgraph = bpy.context.evaluated_depsgraph_get()

    filtered = []
    for source in objects:
        if replace_lanterns and source.name.startswith(BLOCK_LANTERN_PREFIXES):
            continue
        filtered.append(source)

    for source in filtered:
        mod = source.modifiers.get("软化边缘")
        if mod:
            mod.segments = 2
        ratio = 1.0
        if source.name.endswith((" · 叶冠", " · 花簇")) or source.name in {"草叶、蕨叶与灌木", "花坛与散落桃瓣"}:
            ratio = 0.18
        elif source.name.endswith((" · 筒瓦", " · 飞檐、脊饰")):
            ratio = 0.50
        elif source.name in {"波浪墙瓦与窗花", "拱桥石板", "庭院铺石", "摊位杆和藤编", "岸边碎浪"}:
            ratio = 0.62
        if ratio < 1.0:
            decimate = source.modifiers.new("Game mesh", "DECIMATE")
            decimate.ratio = ratio
            decimate.use_collapse_triangulate = True
    depsgraph.update()

    for source in filtered:
        evaluated = source.evaluated_get(depsgraph)
        data = bpy.data.meshes.new_from_object(evaluated)
        data.transform(source.matrix_world)
        label = source.users_collection[0].name
        if source.name in {"青绿色外海", "荷塘水面", "两道流落的水帘", "瀑脚细流与水花"}:
            label = source.name
        obj = bpy.data.objects.new(label, data)
        collection.objects.link(obj)
        static[label].append(obj)

    result = []
    for label, group_objs in static.items():
        bpy.ops.object.select_all(action="DESELECT")
        for obj in group_objs:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = group_objs[0]
        if len(group_objs) > 1:
            bpy.ops.object.join()
        obj = bpy.context.object
        obj.name = label
        result.append(obj)
    return result


def actor_parts(source):
    """Collect the disconnected, modeled parts without changing their surface normals."""
    mesh = source.data
    parents = list(range(len(mesh.vertices)))

    def root(index):
        while index != parents[index]:
            parents[index] = parents[parents[index]]
            index = parents[index]
        return index

    for a, b in (edge.vertices for edge in mesh.edges):
        parents[root(b)] = root(a)
    parts = {}
    for vertex in mesh.vertices:
        parts.setdefault(root(vertex.index), []).append(vertex.index)
    return list(parts.values())


def rig_actor(source):
    parts = actor_parts(source)
    if len(parts) != 38:
        raise ValueError("The disciple topology changed. Update the rig part assignments.")
    local = Matrix.Rotation(-1.06, 4, "Z") @ Matrix.Translation((-.02, 1.63, -.353))
    actor = []
    rig = {
        "Body": ((0, 0, 0), None, ()),
        "LeftFoot": ((-.11, -.012, .277), "Body", (0, 2)),
        "RightFoot": ((.108, .085, .285), "Body", (1, 3)),
        "SwordArm": ((.135, .027, .562), "Body", (11, 13)),
        "Scarf": ((0, .15, 1.045), "Body", (32, 33)),
    }
    owner = {vertex: name for name, (_, _, ids) in rig.items() for index in ids for vertex in parts[index]}
    faces = defaultdict(list)
    for poly in source.data.polygons:
        faces[owner.get(poly.vertices[0], "Body")].append(poly)
    pivots = {}
    for name, (origin, parent, _) in rig.items():
        pivot = bpy.data.objects.new(name, None)
        scene.collection.objects.link(pivot)
        if parent:
            pivot.parent = pivots[parent]
        pivot.location = origin
        pivots[name] = pivot
        actor.append(pivot)
        indices = sorted({i for face in faces[name] for i in face.vertices})
        mapping = {source_index: i for i, source_index in enumerate(indices)}
        data = bpy.data.meshes.new(name + " Mesh")
        data.from_pydata(
            [local @ source.data.vertices[i].co - Vector(origin) for i in indices], [],
            [tuple(mapping[i] for i in face.vertices) for face in faces[name]],
        )
        for mat in source.data.materials:
            data.materials.append(mat)
        for poly, original in zip(data.polygons, faces[name]):
            poly.material_index, poly.use_smooth = original.material_index, original.use_smooth
        # Bake flat base color into Game Tint for actor meshes too
        color_attr = data.color_attributes.new(name="Game Tint", type="BYTE_COLOR", domain="CORNER")
        mat_rgb = [extract_material_base_rgb(m) if m else (1, 1, 1) for m in data.materials]
        for poly in data.polygons:
            rgb = mat_rgb[poly.material_index] if poly.material_index < len(mat_rgb) else (1, 1, 1)
            for li in poly.loop_indices:
                color_attr.data[li].color = (*rgb, 1.0)
        obj = bpy.data.objects.new(data.name, data)
        scene.collection.objects.link(obj)
        obj.parent = pivot
        actor.append(obj)

    arm = pivots["SwordArm"]
    hand = Vector((.244, -.012, .399)) - arm.location
    direction = Vector((.17, -.93, .29)).normalized()
    side = direction.cross(Vector((0, 0, 1))).normalized()
    up = side.cross(direction)
    front = hand + direction * .082
    blade = bpy.data.meshes.new("Blade Mesh")
    verts = []
    for offset, width, bevel in [(-.015, .043, .013), (.465, .031, .009), (.57, .001, .001)]:
        verts.extend(front + direction * offset + axis * size
                     for axis, size in [(side, width), (up, bevel), (-side, width), (-up, bevel)])
    quads = [(i + j, i + (j + 1) % 4, i + 4 + (j + 1) % 4, i + 4 + j) for i in (0, 4) for j in range(4)]
    blade.from_pydata(verts, [], [(3, 2, 1, 0), *quads, (8, 9, 10, 11)])
    steel = bpy.data.materials.new("Disciple blade")
    steel.use_nodes = True
    bsdf = steel.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (.41, .64, .67, 1)
    bsdf.inputs["Metallic"].default_value = 0.65
    bsdf.inputs["Roughness"].default_value = 0.24
    blade.materials.append(steel)
    color_attr = blade.color_attributes.new(name="Game Tint", type="BYTE_COLOR", domain="CORNER")
    for li in range(len(blade.loops)):
        color_attr.data[li].color = (.41, .64, .67, 1)
    obj = bpy.data.objects.new("Blade", blade)
    scene.collection.objects.link(obj)
    obj.parent = arm
    actor.append(obj)
    return actor


if __name__ == "__main__":
    ASSETS.mkdir(exist_ok=True)
    environment_groups = {f"{index:02}" for index in range(1, 12)}
    ground = [
        obj for collection in scene.collection.children
        if collection.name[:2] in environment_groups
        for obj in collection.objects if obj.type == "MESH"
    ]
    disciple = bpy.data.collections["12  持剑弟子"].objects[0]

    use_comfy_lantern = LANTERN_GLB.exists()
    environment = optimize_environment(ground, replace_lanterns=use_comfy_lantern)

    print("[Bake] Building scene BVH for ray-traced contact AO + edge curvature...")
    bvh = build_scene_ao_bvh(environment)
    bake_ao_curvature_and_tint(environment, bvh, samples=16, max_dist=0.72)

    normal_img = build_tileable_clay_normal_image(size=256)
    comfy_lanterns, comfy_mat_names = import_comfy_lanterns(normal_img)
    upgrade_game_materials(normal_img, skip_material_names=comfy_mat_names)

    export("lotus-court.glb", environment + comfy_lanterns)
    export("lotus-disciple.glb", rig_actor(disciple))
    print("[Done] Exported upgraded lotus-court.glb and lotus-disciple.glb")
