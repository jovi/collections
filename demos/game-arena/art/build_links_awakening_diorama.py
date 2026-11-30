"""Build a polished Link's Awakening-inspired cubic miniature diorama in Blender.

Run headless:
    /Applications/Blender.app/Contents/MacOS/Blender -b --python art/build_links_awakening_diorama.py
Or drive stage-by-stage through the official Blender Lab MCP server.
"""
from math import atan2, cos, exp, pi, radians, sin, sqrt, tau
from pathlib import Path
from random import Random

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

ROOT = Path(__file__).resolve().parents[1]
ART_DIR = ROOT / "art"
BLEND_PATH = ART_DIR / "links-awakening-diorama.blend"
RENDER_PATH = ART_DIR / "links-awakening-diorama-render.png"

RNG = Random(20261126)

# Scene spatial bounds (cube spans [-HALF, +HALF] in X and Y)
HALF = 3.0
Z_BOTTOM = -2.28
WATER_LEVEL = -0.15

# ---------------------------------------------------------------------------
# Reset Blender scene cleanly (MCP-safe via read_homefile!)
# ---------------------------------------------------------------------------
bpy.ops.wm.read_homefile(use_empty=True, use_factory_startup=True)
scene = bpy.context.scene


# ---------------------------------------------------------------------------
# Collections for neat scene organization in Blender Outliner
# ---------------------------------------------------------------------------
def make_collection(name, parent=None):
    col = bpy.data.collections.new(name)
    if parent is None:
        scene.collection.children.link(col)
    else:
        parent.children.link(col)
    return col


COL_TERRAIN = make_collection("01_Terrain_Base")
COL_WATER = make_collection("02_Water_And_Pond")
COL_COTTAGE = make_collection("03_Cottage")
COL_PROPS = make_collection("04_Bridge_Paths_Props")
COL_FOLIAGE = make_collection("05_Trees_Bushes_Grass")
COL_CAMERA_LIGHTS = make_collection("06_Camera_And_Lights")


def link_to(obj, col):
    for existing in list(obj.users_collection):
        existing.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def set_smooth(obj):
    if obj.type == "MESH":
        obj.data.polygons.foreach_set("use_smooth", [True] * len(obj.data.polygons))
        obj.data.update()
    return obj


def add_bevel(obj, width=0.04, segments=3):
    mod = obj.modifiers.new("Bevel", "BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = radians(25)
    return mod


def create_mesh_object(name, bm, mat, col, smooth=True):
    mesh = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    if isinstance(mat, list):
        for m in mat:
            obj.data.materials.append(m)
    elif mat is not None:
        obj.data.materials.append(mat)
    if smooth:
        set_smooth(obj)
    return obj


def make_box(name, loc, dims, mat, col, parent=None, rot=(0, 0, 0), bevel=0.03, bevel_segs=3):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Diagonal((dims[0], dims[1], dims[2], 1.0)))
    obj = create_mesh_object(name, bm, mat, col, smooth=True)
    obj.location = loc
    obj.rotation_euler = rot
    if parent is not None:
        obj.parent = parent
    if bevel and bevel > 0.0:
        add_bevel(obj, bevel, bevel_segs)
    return obj


def make_cylinder(name, loc, radius, depth, mat, col, parent=None, rot=(0, 0, 0), verts=16, bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm, cap_ends=True, cap_tris=False, segments=verts,
        radius1=radius, radius2=radius, depth=depth
    )
    obj = create_mesh_object(name, bm, mat, col, smooth=True)
    obj.location = loc
    obj.rotation_euler = rot
    if parent is not None:
        obj.parent = parent
    if bevel and bevel > 0.0:
        add_bevel(obj, bevel, 2)
    return obj


# ---------------------------------------------------------------------------
# Color & Polished Link's Awakening Toy-Diorama Materials
# ---------------------------------------------------------------------------
def srgb_to_linear(c):
    return ((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92


def hex_rgba(hex_str, alpha=1.0):
    hex_str = hex_str.lstrip("#")
    return tuple(srgb_to_linear(int(hex_str[i:i + 2], 16) / 255.0) for i in (0, 2, 4)) + (alpha,)


def make_toy_material(
    name,
    base_hex,
    dark_hex=None,
    roughness=0.36,
    coat=0.30,
    coat_roughness=0.16,
    bump_scale=12.0,
    bump_strength=0.06,
    ao_distance=0.45,
    ao_low=0.18,
    ao_high=0.88,
    subsurface=0.0,
    z_grad_top_hex=None,
    z_grad_range=(0.0, 2.0),
    noise_color_var=0.12,
    striation_z_scale=1.0,
):
    """Glossy toy/clay Link's Awakening PBR material with soft AO, micro-bump & optional Z-gradient."""
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (760, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (420, 0)
    bsdf.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if "Coat Roughness" in bsdf.inputs:
        bsdf.inputs["Coat Roughness"].default_value = coat_roughness
    if subsurface > 0.0 and "Subsurface Weight" in bsdf.inputs:
        bsdf.inputs["Subsurface Weight"].default_value = subsurface
        if "Subsurface Scale" in bsdf.inputs:
            bsdf.inputs["Subsurface Scale"].default_value = 0.08
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    base_col = hex_rgba(base_hex)
    dark_col = hex_rgba(dark_hex) if dark_hex else (
        base_col[0] * 0.52,
        base_col[1] * 0.52,
        base_col[2] * 0.52,
        1.0,
    )

    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    tex_coord.location = (-920, 0)

    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.location = (-720, -100)
    mapping.inputs["Scale"].default_value = (1.0, 1.0, striation_z_scale)
    nt.links.new(tex_coord.outputs["Object"], mapping.inputs["Vector"])

    noise_col = nt.nodes.new("ShaderNodeTexNoise")
    noise_col.location = (-500, 220)
    noise_col.inputs["Scale"].default_value = bump_scale * 0.42
    noise_col.inputs["Detail"].default_value = 5.0
    noise_col.inputs["Roughness"].default_value = 0.62
    nt.links.new(mapping.outputs["Vector"], noise_col.inputs["Vector"])

    if z_grad_top_hex is not None:
        sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        sep.location = (-520, 440)
        nt.links.new(tex_coord.outputs["Generated"], sep.inputs["Vector"])

        map_r = nt.nodes.new("ShaderNodeMapRange")
        map_r.location = (-320, 440)
        map_r.inputs["From Min"].default_value = z_grad_range[0]
        map_r.inputs["From Max"].default_value = z_grad_range[1]
        nt.links.new(sep.outputs["Z"], map_r.inputs["Value"])

        mix_z = nt.nodes.new("ShaderNodeMix")
        mix_z.data_type = "RGBA"
        mix_z.location = (-100, 360)
        mix_z.inputs["A"].default_value = base_col
        mix_z.inputs["B"].default_value = hex_rgba(z_grad_top_hex)
        nt.links.new(map_r.outputs["Result"], mix_z.inputs["Factor"])
        color_source_socket = mix_z.outputs["Result"]
    else:
        mix_n = nt.nodes.new("ShaderNodeMix")
        mix_n.data_type = "RGBA"
        mix_n.location = (-180, 220)
        mix_n.inputs["A"].default_value = (
            base_col[0] * (1.0 - noise_color_var),
            base_col[1] * (1.0 - noise_color_var),
            base_col[2] * (1.0 - noise_color_var),
            1.0,
        )
        mix_n.inputs["B"].default_value = (
            min(1.0, base_col[0] * (1.0 + noise_color_var)),
            min(1.0, base_col[1] * (1.0 + noise_color_var)),
            min(1.0, base_col[2] * (1.0 + noise_color_var)),
            1.0,
        )
        nt.links.new(noise_col.outputs["Fac"], mix_n.inputs["Factor"])
        color_source_socket = mix_n.outputs["Result"]

    # Ambient occlusion in crevices
    ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao.location = (-180, 10)
    ao.samples = 8
    ao.inputs["Distance"].default_value = ao_distance

    ao_ramp = nt.nodes.new("ShaderNodeValToRGB")
    ao_ramp.location = (10, 10)
    ao_ramp.color_ramp.elements[0].position = ao_low
    ao_ramp.color_ramp.elements[1].position = ao_high
    nt.links.new(ao.outputs["AO"], ao_ramp.inputs["Fac"])

    mix_ao = nt.nodes.new("ShaderNodeMix")
    mix_ao.data_type = "RGBA"
    mix_ao.location = (210, 180)
    mix_ao.inputs["A"].default_value = dark_col
    nt.links.new(ao_ramp.outputs["Color"], mix_ao.inputs["Factor"])
    nt.links.new(color_source_socket, mix_ao.inputs["B"])
    nt.links.new(mix_ao.outputs["Result"], bsdf.inputs["Base Color"])

    if bump_strength > 0.0:
        noise_b = nt.nodes.new("ShaderNodeTexNoise")
        noise_b.location = (-400, -240)
        noise_b.inputs["Scale"].default_value = bump_scale
        noise_b.inputs["Detail"].default_value = 6.0
        noise_b.inputs["Roughness"].default_value = 0.65
        nt.links.new(mapping.outputs["Vector"], noise_b.inputs["Vector"])

        bump = nt.nodes.new("ShaderNodeBump")
        bump.location = (160, -240)
        bump.inputs["Strength"].default_value = bump_strength
        bump.inputs["Distance"].default_value = 0.04
        nt.links.new(noise_b.outputs["Fac"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    mat.diffuse_color = base_col
    return mat


def make_caustic_riverbed_material(name, base_hex, dark_hex, caustic_strength=0.65):
    """Sunlit sandy/mossy riverbed with glowing Voronoi turquoise water caustics!"""
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (760, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (400, 0)
    bsdf.inputs["Roughness"].default_value = 0.48
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tc = nt.nodes.new("ShaderNodeTexCoord")
    tc.location = (-780, 0)

    # Organic sand/moss color variation
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.location = (-480, 180)
    noise.inputs["Scale"].default_value = 6.5
    noise.inputs["Detail"].default_value = 4.0
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])

    mix_c = nt.nodes.new("ShaderNodeMix")
    mix_c.data_type = "RGBA"
    mix_c.location = (-180, 180)
    mix_c.inputs["A"].default_value = hex_rgba(dark_hex)
    mix_c.inputs["B"].default_value = hex_rgba(base_hex)
    nt.links.new(noise.outputs["Fac"], mix_c.inputs["Factor"])

    # Voronoi caustic light webs dancing on the underwater sand & stones!
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.location = (-480, -160)
    vor.feature = "DISTANCE_TO_EDGE"
    vor.inputs["Scale"].default_value = 4.2
    nt.links.new(tc.outputs["Object"], vor.inputs["Vector"])

    c_ramp = nt.nodes.new("ShaderNodeValToRGB")
    c_ramp.location = (-220, -160)
    c_ramp.color_ramp.elements[0].position = 0.0
    c_ramp.color_ramp.elements[0].color = (1.0, 1.0, 1.0, 1.0)
    c_ramp.color_ramp.elements[1].position = 0.16
    c_ramp.color_ramp.elements[1].color = (0.0, 0.0, 0.0, 1.0)
    nt.links.new(vor.outputs["Distance"], c_ramp.inputs["Fac"])

    # Mix bright turquoise caustic color into base + soft emission for glowing sun-through-water look
    mix_caust = nt.nodes.new("ShaderNodeMix")
    mix_caust.data_type = "RGBA"
    mix_caust.location = (120, 140)
    mix_caust.inputs["B"].default_value = hex_rgba("70f8ff")
    nt.links.new(c_ramp.outputs["Color"], mix_caust.inputs["Factor"])
    nt.links.new(mix_c.outputs["Result"], mix_caust.inputs["A"])
    nt.links.new(mix_caust.outputs["Result"], bsdf.inputs["Base Color"])

    if "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = hex_rgba("45eef8")
        mul_e = nt.nodes.new("ShaderNodeMath")
        mul_e.operation = "MULTIPLY"
        mul_e.location = (120, -140)
        mul_e.inputs[1].default_value = caustic_strength
        nt.links.new(c_ramp.outputs["Color"], mul_e.inputs[0])
        nt.links.new(mul_e.outputs["Value"], bsdf.inputs["Emission Strength"])

    bump = nt.nodes.new("ShaderNodeBump")
    bump.location = (160, -340)
    bump.inputs["Strength"].default_value = 0.22
    bump.inputs["Distance"].default_value = 0.04
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    mat.diffuse_color = hex_rgba(base_hex)
    return mat


def make_water_material(name, shallow=False):
    """Vibrant luminous crystal-turquoise toy-resin water (Link's Awakening sea-glass look!)."""
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (860, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (440, 180)
    # Keep IOR low (1.16) + Specular gentle so grazing top reflections NEVER turn dull grey!
    if shallow:
        bsdf.inputs["Base Color"].default_value = hex_rgba("7ef5fa")
        bsdf.inputs["Roughness"].default_value = 0.06
        if "Transmission Weight" in bsdf.inputs:
            bsdf.inputs["Transmission Weight"].default_value = 0.72
        bsdf.inputs["IOR"].default_value = 1.18
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = 0.45
            bsdf.inputs["Coat Roughness"].default_value = 0.04
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = hex_rgba("44e4f0")
            bsdf.inputs["Emission Strength"].default_value = 0.14
    else:
        bsdf.inputs["Base Color"].default_value = hex_rgba("9afaff")
        bsdf.inputs["Roughness"].default_value = 0.04
        if "Transmission Weight" in bsdf.inputs:
            bsdf.inputs["Transmission Weight"].default_value = 0.94
        bsdf.inputs["IOR"].default_value = 1.16
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = 0.50
            bsdf.inputs["Coat Roughness"].default_value = 0.025

    geom = nt.nodes.new("ShaderNodeNewGeometry")
    geom.location = (-780, -80)
    sep_n = nt.nodes.new("ShaderNodeSeparateXYZ")
    sep_n.location = (-560, -80)
    nt.links.new(geom.outputs["Normal"], sep_n.inputs["Vector"])

    mask_top = nt.nodes.new("ShaderNodeMapRange")
    mask_top.location = (-360, -80)
    mask_top.inputs["From Min"].default_value = 0.55
    mask_top.inputs["From Max"].default_value = 0.85
    nt.links.new(sep_n.outputs["Z"], mask_top.inputs["Value"])

    tc = nt.nodes.new("ShaderNodeTexCoord")
    tc.location = (-780, -320)

    # Organic sparkling water ripples on top surface ONLY (side glass cutaways stay razor-clean!)
    noise_w = nt.nodes.new("ShaderNodeTexNoise")
    noise_w.location = (-500, -320)
    noise_w.inputs["Scale"].default_value = 5.6 if not shallow else 8.0
    noise_w.inputs["Detail"].default_value = 3.5
    noise_w.inputs["Roughness"].default_value = 0.42
    nt.links.new(tc.outputs["Object"], noise_w.inputs["Vector"])

    # Delicate shimmering bright aqua-white foam/ripple crest shimmer on stream top!
    if not shallow and "Emission Color" in bsdf.inputs:
        vor_foam = nt.nodes.new("ShaderNodeTexVoronoi")
        vor_foam.location = (-500, 180)
        vor_foam.feature = "DISTANCE_TO_EDGE"
        vor_foam.inputs["Scale"].default_value = 3.8
        nt.links.new(tc.outputs["Object"], vor_foam.inputs["Vector"])

        f_ramp = nt.nodes.new("ShaderNodeValToRGB")
        f_ramp.location = (-260, 180)
        f_ramp.color_ramp.elements[0].position = 0.0
        f_ramp.color_ramp.elements[0].color = (1.0, 1.0, 1.0, 1.0)
        f_ramp.color_ramp.elements[1].position = 0.075
        f_ramp.color_ramp.elements[1].color = (0.0, 0.0, 0.0, 1.0)
        nt.links.new(vor_foam.outputs["Distance"], f_ramp.inputs["Fac"])

        mul_top = nt.nodes.new("ShaderNodeMath")
        mul_top.operation = "MULTIPLY"
        mul_top.location = (-20, 160)
        nt.links.new(f_ramp.outputs["Color"], mul_top.inputs[0])
        nt.links.new(mask_top.outputs["Result"], mul_top.inputs[1])

        mul_e = nt.nodes.new("ShaderNodeMath")
        mul_e.operation = "MULTIPLY"
        mul_e.location = (180, 160)
        mul_e.inputs[1].default_value = 0.28
        nt.links.new(mul_top.outputs["Value"], mul_e.inputs[0])

        bsdf.inputs["Emission Color"].default_value = hex_rgba("a8fbff")
        nt.links.new(mul_e.outputs["Value"], bsdf.inputs["Emission Strength"])

    mult_s = nt.nodes.new("ShaderNodeMath")
    mult_s.operation = "MULTIPLY"
    mult_s.location = (-80, -220)
    mult_s.inputs[1].default_value = 0.14 if not shallow else 0.05
    nt.links.new(mask_top.outputs["Result"], mult_s.inputs[0])

    bump = nt.nodes.new("ShaderNodeBump")
    bump.location = (160, -240)
    bump.inputs["Distance"].default_value = 0.035
    nt.links.new(mult_s.outputs["Value"], bump.inputs["Strength"])
    nt.links.new(noise_w.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # Luminous tropical turquoise Volume Absorption + Volume Scatter
    vol_abs = nt.nodes.new("ShaderNodeVolumeAbsorption")
    vol_abs.location = (220, -400)
    vol_abs.inputs["Color"].default_value = hex_rgba("0ad6e6" if not shallow else "3ceaf5")
    vol_abs.inputs["Density"].default_value = 0.80 if not shallow else 1.1

    vol_scat = nt.nodes.new("ShaderNodeVolumeScatter")
    vol_scat.location = (220, -560)
    vol_scat.inputs["Color"].default_value = hex_rgba("4ef8ff")
    vol_scat.inputs["Density"].default_value = 0.34 if not shallow else 0.42
    vol_scat.inputs["Anisotropy"].default_value = 0.58

    add_vol = nt.nodes.new("ShaderNodeAddShader")
    add_vol.location = (540, -460)
    nt.links.new(vol_abs.outputs["Volume"], add_vol.inputs[0])
    nt.links.new(vol_scat.outputs["Volume"], add_vol.inputs[1])
    nt.links.new(add_vol.outputs["Shader"], out.inputs["Volume"])

    mat.diffuse_color = hex_rgba("22e0ee", 0.75)
    return mat


def make_emissive_window_material(name):
    """Rich warm amber-to-golden glowing window glass for cozy cottage magic."""
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")

    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.15
    ramp.color_ramp.elements[0].color = hex_rgba("ff9a1a")
    ramp.color_ramp.elements[1].position = 0.85
    ramp.color_ramp.elements[1].color = hex_rgba("ffe870")
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])

    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.12
    if "Emission Color" in bsdf.inputs:
        nt.links.new(ramp.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = 11.5
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    mat.diffuse_color = hex_rgba("ffc233")
    return mat


def make_wispy_smoke_material(name):
    """Soft edge-faded steam/smoke material (dissolves gently at edges like tilt-shift smoke!)."""
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (640, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (280, 120)
    bsdf.inputs["Base Color"].default_value = hex_rgba("ffffff")
    bsdf.inputs["Roughness"].default_value = 0.80
    if "Subsurface Weight" in bsdf.inputs:
        bsdf.inputs["Subsurface Weight"].default_value = 0.85
        if "Subsurface Scale" in bsdf.inputs:
            bsdf.inputs["Subsurface Scale"].default_value = 0.25

    # Fade alpha at silhouette edges via Layer Weight Facing -> soft fluffy cloud edges!
    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.location = (-360, -140)
    lw.inputs["Blend"].default_value = 0.45

    inv = nt.nodes.new("ShaderNodeMath")
    inv.operation = "SUBTRACT"
    inv.location = (-160, -140)
    inv.inputs[0].default_value = 1.0
    nt.links.new(lw.outputs["Facing"], inv.inputs[1])

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.location = (20, -140)
    ramp.color_ramp.elements[0].position = 0.12
    ramp.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    ramp.color_ramp.elements[1].position = 0.78
    ramp.color_ramp.elements[1].color = (0.58, 0.58, 0.58, 1.0)
    nt.links.new(inv.outputs["Value"], ramp.inputs["Fac"])

    if "Alpha" in bsdf.inputs:
        nt.links.new(ramp.outputs["Color"], bsdf.inputs["Alpha"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_pond_ripple_ring_material(name):
    """Bright glossy aqua-white concentric ripple shimmer ring for the small pond."""
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    col = hex_rgba("d2fdff")
    bsdf.inputs["Base Color"].default_value = col
    bsdf.inputs["Roughness"].default_value = 0.08
    if "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = col
        bsdf.inputs["Emission Strength"].default_value = 0.55
    if "Alpha" in bsdf.inputs:
        bsdf.inputs["Alpha"].default_value = 0.62
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


# Instantiate Polished Soft Satin-Matte Clay Palette
MAT_GRASS = make_toy_material(
    "LA_Grass_Turf", "52ad26", dark_hex="225e12", roughness=0.64, coat=0.02, coat_roughness=0.50,
    bump_scale=18.0, bump_strength=0.06, ao_distance=0.55, subsurface=0.18
)
# Plush fresh spring-green grass shoots (soft matte clay finish)
MAT_GRASS_BLADE = make_toy_material(
    "LA_Grass_Blade", "3ba31e", dark_hex="1e5e10", roughness=0.56, coat=0.03, coat_roughness=0.48,
    bump_scale=10.0, bump_strength=0.02, ao_distance=0.25, ao_low=0.10, ao_high=0.80,
    subsurface=0.32, z_grad_top_hex="7ad826", z_grad_range=(0.10, 0.92)
)
# Rich emerald Link's Awakening tree canopy with soft frosted-clay finish!
MAT_TREE_CANOPY = make_toy_material(
    "LA_Tree_Canopy", "125c1c", dark_hex="072e0d", roughness=0.58, coat=0.04, coat_roughness=0.45,
    bump_scale=14.0, bump_strength=0.045, ao_distance=0.90, ao_low=0.22, ao_high=0.90,
    subsurface=0.18, z_grad_top_hex="4ec425", z_grad_range=(0.20, 0.90)
)
MAT_BUSH = make_toy_material(
    "LA_Bush", "1b6c1b", dark_hex="0a360d", roughness=0.58, coat=0.04, coat_roughness=0.45,
    bump_scale=15.0, bump_strength=0.05, ao_distance=0.60, subsurface=0.20,
    z_grad_top_hex="5ecc28", z_grad_range=(0.15, 0.88)
)
MAT_TRUNK = make_toy_material(
    "LA_Trunk", "854319", dark_hex="421d08", roughness=0.72, coat=0.0,
    bump_scale=18.0, bump_strength=0.18, ao_distance=0.55
)

# Sculptural Tactile Soil & Rock Strata Materials
MAT_TOPSOIL = make_toy_material(
    "LA_Soil_Ochre", "c98238", dark_hex="784214", roughness=0.82, coat=0.0,
    bump_scale=14.0, bump_strength=0.42, ao_distance=0.65, noise_color_var=0.22, striation_z_scale=0.45
)
MAT_CLAY_SOIL = make_toy_material(
    "LA_Soil_Clay", "8f4d21", dark_hex="4a2109", roughness=0.82, coat=0.0,
    bump_scale=11.0, bump_strength=0.52, ao_distance=0.75, noise_color_var=0.26, striation_z_scale=0.55
)
MAT_STONE_STRATA = make_toy_material(
    "LA_Rock_Stratum", "968a7c", dark_hex="4f453b", roughness=0.80, coat=0.0,
    bump_scale=8.5, bump_strength=0.58, ao_distance=0.70, noise_color_var=0.24, striation_z_scale=2.2
)
MAT_BEDROCK = make_toy_material(
    "LA_Bedrock", "402617", dark_hex="1c0f08", roughness=0.85, coat=0.0,
    bump_scale=12.0, bump_strength=0.50, ao_distance=0.75, noise_color_var=0.25, striation_z_scale=1.6
)
# Sunlit caustic riverbed + mossy underwater stones
MAT_RIVERBED_SAND = make_caustic_riverbed_material("LA_Riverbed", "3a8c84", "1a4d4a", caustic_strength=0.12)
MAT_RIVER_ROCK = make_caustic_riverbed_material("LA_River_Boulder", "2f736b", "113634", caustic_strength=0.10)
MAT_POND_BED = make_caustic_riverbed_material("LA_Pond_Bed", "56d8e6", "1a8696", caustic_strength=0.18)

# Muted natural clay-baked pebbles (matte)
MAT_PEBBLES = [
    make_toy_material("LA_Pebble_Tan", "bfa582", dark_hex="786248", roughness=0.74, coat=0.0, bump_strength=0.18),
    make_toy_material("LA_Pebble_Warm", "9e7d58", dark_hex="5c432a", roughness=0.74, coat=0.0, bump_strength=0.18),
    make_toy_material("LA_Pebble_Taupe", "857a6d", dark_hex="4b433a", roughness=0.74, coat=0.0, bump_strength=0.16),
]

# Water (stays crisp & glossy for material contrast!)
MAT_WATER_DEEP = make_water_material("LA_Water_Stream", shallow=False)
MAT_WATER_POND = make_water_material("LA_Water_Pond", shallow=True)
MAT_POND_RIPPLE = make_pond_ripple_ring_material("LA_Pond_Ripple_Crest")

# Cottage Materials (Soft matte stucco & satin unglazed terracotta!)
MAT_PLASTER = make_toy_material(
    "LA_Plaster", "f5e2b5", dark_hex="c2a266", roughness=0.74, coat=0.0,
    bump_scale=22.0, bump_strength=0.06, ao_distance=0.55
)
MAT_ROOF_TILES = [
    make_toy_material("LA_Roof_Tile_1", "c94b2f", dark_hex="752010", roughness=0.54, coat=0.06, coat_roughness=0.42, bump_strength=0.05),
    make_toy_material("LA_Roof_Tile_2", "de623e", dark_hex="8a2b15", roughness=0.54, coat=0.06, coat_roughness=0.42, bump_strength=0.05),
    make_toy_material("LA_Roof_Tile_3", "b33d25", dark_hex="661a0c", roughness=0.54, coat=0.06, coat_roughness=0.42, bump_strength=0.05),
]
MAT_ROOF_TRIM = make_toy_material(
    "LA_Roof_Trim", "d67540", dark_hex="823c18", roughness=0.58, coat=0.04, coat_roughness=0.45, bump_strength=0.05
)
MAT_WOOD_WARM = make_toy_material(
    "LA_Wood_Warm", "b06a34", dark_hex="663715", roughness=0.68, coat=0.0, bump_scale=20.0, bump_strength=0.08
)
MAT_WOOD_DARK = make_toy_material(
    "LA_Wood_Dark", "73401e", dark_hex="3f1e0b", roughness=0.68, coat=0.0, bump_scale=20.0, bump_strength=0.09
)
MAT_WOOD_LIGHT = make_toy_material(
    "LA_Wood_Sign", "d69a5c", dark_hex="8c5a28", roughness=0.66, coat=0.0, bump_scale=20.0, bump_strength=0.06
)
MAT_CHIMNEY = make_toy_material(
    "LA_Chimney_Stone", "cfc7b6", dark_hex="80786a", roughness=0.78, coat=0.0, bump_scale=16.0, bump_strength=0.14
)
MAT_WINDOW_GLOW = make_emissive_window_material("LA_Window_Glow")
MAT_SMOKE = make_wispy_smoke_material("LA_Chimney_Smoke")

# Path & Pond Stones
MAT_COBBLES = [
    make_toy_material("LA_Cobble_1", "b8b1a4", dark_hex="706b60", roughness=0.64, coat=0.04, coat_roughness=0.45, bump_strength=0.08),
    make_toy_material("LA_Cobble_2", "ccc3b1", dark_hex="857c6c", roughness=0.64, coat=0.04, coat_roughness=0.45, bump_strength=0.08),
    make_toy_material("LA_Cobble_3", "a09d93", dark_hex="605e55", roughness=0.64, coat=0.04, coat_roughness=0.45, bump_strength=0.09),
]

# Cheerful Soft-Matte Toy Flowers & Cattails
MAT_FLOWER_RED = make_toy_material("LA_Flower_Red", "f03e2c", dark_hex="991a10", roughness=0.50, coat=0.08, coat_roughness=0.40, bump_strength=0.02)
MAT_FLOWER_YELLOW = make_toy_material("LA_Flower_Yellow", "fcd12b", dark_hex="b3850b", roughness=0.50, coat=0.08, coat_roughness=0.40, bump_strength=0.02)
MAT_FLOWER_ORANGE = make_toy_material("LA_Flower_Orange", "f77b2d", dark_hex="a3400c", roughness=0.50, coat=0.08, coat_roughness=0.40, bump_strength=0.02)
MAT_FLOWER_CENTER = make_toy_material("LA_Flower_Center", "ffea70", dark_hex="bd9018", roughness=0.50, coat=0.06, coat_roughness=0.40, bump_strength=0.02)
MAT_CATTAIL = make_toy_material("LA_Cattail_Head", "7d421d", dark_hex="401b07", roughness=0.78, coat=0.0, bump_strength=0.12)


# ---------------------------------------------------------------------------
# Analytical Terrain, Stream & Pond Math
# ---------------------------------------------------------------------------
STREAM_POINTS = [
    (-1.05, 3.35, 0.56, -0.58),
    (-1.18, 2.15, 0.52, -0.58),
    (-1.32, 0.95, 0.48, -0.60),   # under bridge
    (-1.42, -0.25, 0.52, -0.74),  # curving down
    (-1.82, -1.25, 0.78, -1.04),  # widening into pool
    (-2.32, -2.15, 1.24, -1.24),  # deep front cutaway
    (-2.95, -2.95, 1.60, -1.28),  # corner pool
]

POND_CENTER = Vector((0.58, -1.35))
POND_RX = 0.75
POND_RY = 0.63


def smoothstep(edge0, edge1, x):
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def stream_query(x, y):
    best_s = 1e9
    best_depth = -0.6
    p = Vector((x, y))
    for i in range(len(STREAM_POINTS) - 1):
        ax, ay, ar, ad = STREAM_POINTS[i]
        bx, by, br, bd = STREAM_POINTS[i + 1]
        a = Vector((ax, ay))
        b = Vector((bx, by))
        ab = b - a
        ab_len2 = ab.length_squared
        t = max(0.0, min(1.0, (p - a).dot(ab) / ab_len2))
        closest = a + ab * t
        r = ar + (br - ar) * t
        d_bed = ad + (bd - ad) * t
        dist = (p - closest).length - r
        if dist < best_s:
            best_s = dist
            best_depth = d_bed

    corner_p = Vector((x + 2.55, y + 2.65))
    corner_ell = sqrt((corner_p.x / 1.55) ** 2 + (corner_p.y / 1.38) ** 2) - 1.0
    corner_s = corner_ell * 1.4
    if corner_s < best_s:
        best_s = corner_s
        best_depth = -1.28

    return best_s, best_depth


def pond_query(x, y):
    dx = (x - POND_CENTER.x) / POND_RX
    dy = (y - POND_CENTER.y) / POND_RY
    return sqrt(dx * dx + dy * dy)


def base_meadow_z(x, y):
    undulation = (
        0.045 * sin(0.75 * x + 0.4) * cos(0.70 * y - 0.3)
        + 0.025 * cos(1.3 * x - 1.1 * y)
    )
    back_lift = 0.06 * smoothstep(-1.0, 2.5, x + y)
    return 0.08 + undulation + back_lift


def terrain_surface_z(x, y):
    z_top = base_meadow_z(x, y)

    s_dist, bed_z = stream_query(x, y)
    carve_t = 1.0 - smoothstep(-0.24, 0.14, s_dist)
    bed_noise = 0.05 * sin(2.6 * x + 1.4 * y) * cos(2.1 * x - 1.9 * y)
    z_after_stream = z_top * (1.0 - carve_t) + (bed_z + bed_noise) * carve_t

    p_r = pond_query(x, y)
    pond_t = 1.0 - smoothstep(0.68, 1.06, p_r)
    pond_bed = -0.32
    return z_after_stream * (1.0 - pond_t) + pond_bed * pond_t


def is_grass_at(x, y):
    s_dist, _ = stream_query(x, y)
    p_r = pond_query(x, y)
    return s_dist > 0.03 and p_r > 0.94


def stratum_z(layer_idx, x, y):
    w1 = 0.11 * sin(0.90 * x + 0.60 * y + 0.3) + 0.06 * cos(1.8 * x - 1.4 * y)
    w2 = 0.12 * sin(0.70 * x - 1.00 * y + 1.1) + 0.055 * sin(2.1 * x + 1.7 * y)
    w3 = 0.09 * cos(0.85 * x + 0.75 * y - 0.5) + 0.05 * sin(1.7 * x - 1.6 * y)
    corner_dip = -0.18 * exp(-((x + 2.8) ** 2 + (y + 2.8) ** 2) / 3.4)

    if layer_idx == 0:
        return base_meadow_z(x, y) - 0.18 + 0.03 * sin(1.8 * x + 1.3 * y)
    elif layer_idx == 1:
        return -0.44 + w1 + corner_dip * 0.45
    elif layer_idx == 2:
        return -1.42 + w2 + corner_dip
    elif layer_idx == 3:
        return -1.80 + w3 + corner_dip * 0.85
    else:
        return Z_BOTTOM


# ---------------------------------------------------------------------------
# 1. Build Sculptural Stratified Cubic Terrain Base + Pillowy Grass Cap + Pebbles
# ---------------------------------------------------------------------------
def build_terrain_base():
    N = 104
    xs = [-HALF + (2.0 * HALF) * i / N for i in range(N + 1)]
    ys = [-HALF + (2.0 * HALF) * j / N for j in range(N + 1)]

    mats = [MAT_RIVERBED_SAND, MAT_TOPSOIL, MAT_CLAY_SOIL, MAT_STONE_STRATA, MAT_BEDROCK, MAT_GRASS, MAT_POND_BED]
    bm = bmesh.new()

    top_verts = [[None] * (N + 1) for _ in range(N + 1)]
    for i, x in enumerate(xs):
        for j, y in enumerate(ys):
            z = terrain_surface_z(x, y)
            if is_grass_at(x, y):
                z -= 0.06
            top_verts[i][j] = bm.verts.new((x, y, z))

    for i in range(N):
        for j in range(N):
            v00 = top_verts[i][j]
            v10 = top_verts[i + 1][j]
            v11 = top_verts[i + 1][j + 1]
            v01 = top_verts[i][j + 1]
            f = bm.faces.new((v00, v10, v11, v01))
            cx = 0.25 * (v00.co.x + v10.co.x + v11.co.x + v01.co.x)
            cy = 0.25 * (v00.co.y + v10.co.y + v11.co.y + v01.co.y)
            cz = 0.25 * (v00.co.z + v10.co.z + v11.co.z + v01.co.z)
            if pond_query(cx, cy) < 1.02:
                f.material_index = 6
            elif is_grass_at(cx, cy):
                f.material_index = 5
            elif cz > -0.45:
                f.material_index = 1
            else:
                f.material_index = 0

    ring_indices = []
    for i in range(N):
        ring_indices.append((i, 0))
    for j in range(N):
        ring_indices.append((N, j))
    for i in range(N, 0, -1):
        ring_indices.append((i, N))
    for j in range(N, 0, -1):
        ring_indices.append((0, j))

    R = len(ring_indices)
    wall_rings = [[top_verts[i][j] for (i, j) in ring_indices]]

    # Finer vertical strata rings for sculpted tactile clay/rock wall relief!
    ring_specs = [
        ("top_mid", 1.003),
        ("s1", 0.996),       # subtle inward groove between topsoil & clay!
        ("clay_1", 1.006),
        ("clay_2", 1.003),
        ("s2", 0.995),       # tactile crevice seam above stone stratum!
        ("rock_mid", 1.015), # proud sculpted sedimentary rock ledge!
        ("s3", 0.997),
        ("bed_mid", 1.004),
        ("bot", 0.976),
    ]

    for tag, base_out in ring_specs:
        ring = []
        for idx, (i, j) in enumerate(ring_indices):
            x, y = xs[i], ys[j]
            prev_z = wall_rings[-1][idx].co.z
            z_top = wall_rings[0][idx].co.z
            s1 = stratum_z(1, x, y)
            s2 = stratum_z(2, x, y)
            s3 = stratum_z(3, x, y)

            if tag == "top_mid":
                target_z = 0.5 * (z_top + min(z_top, s1))
            elif tag == "s1":
                target_z = s1
            elif tag == "clay_1":
                target_z = s1 + (s2 - s1) * 0.34
            elif tag == "clay_2":
                target_z = s1 + (s2 - s1) * 0.68
            elif tag == "s2":
                target_z = s2
            elif tag == "rock_mid":
                target_z = 0.5 * (s2 + s3)
            elif tag == "s3":
                target_z = s3
            elif tag == "bed_mid":
                target_z = 0.5 * (s3 + Z_BOTTOM)
            else:
                target_z = Z_BOTTOM

            z = min(prev_z - 0.006, target_z) if tag != "bot" else Z_BOTTOM

            # Organic clay & rock micro-undulations (keep water cutaway edge crisp!)
            in_water_cut = (x < -1.1 and y < -1.1) and (z > -1.32)
            corner_fade = smoothstep(0.0, 0.38, min(abs(x - HALF), abs(x + HALF)) + min(abs(y - HALF), abs(y + HALF)))
            if in_water_cut:
                relief = 0.0
                out_s = 1.0
            else:
                relief = (
                    0.011 * sin(3.6 * x + 3.1 * y + 1.8 * z)
                    + 0.006 * cos(7.1 * x - 5.8 * y + 2.4 * z)
                ) * corner_fade
                out_s = base_out + relief
            ring.append(bm.verts.new((x * out_s, y * out_s, z)))
        wall_rings.append(ring)

    # Map each vertical band to its geological stratum material
    # 0: top->top_mid (1 topsoil), 1: top_mid->s1 (1 topsoil)
    # 2: s1->clay_1 (2 clay), 3: clay_1->clay_2 (2 clay), 4: clay_2->s2 (2 clay)
    # 5: s2->rock_mid (3 stone), 6: rock_mid->s3 (3 stone)
    # 7: s3->bed_mid (4 bedrock), 8: bed_mid->bot (4 bedrock)
    default_band_mats = [1, 1, 2, 2, 2, 3, 3, 4, 4]
    for b_idx in range(len(default_band_mats)):
        upper = wall_rings[b_idx]
        lower = wall_rings[b_idx + 1]
        for k in range(R):
            k_next = (k + 1) % R
            u0, u1 = upper[k], upper[k_next]
            l0, l1 = lower[k], lower[k_next]
            f = bm.faces.new((u0, l0, l1, u1))
            if b_idx in (0, 1):
                mid_x = 0.5 * (u0.co.x + u1.co.x)
                mid_y = 0.5 * (u0.co.y + u1.co.y)
                mid_z = 0.5 * (u0.co.z + u1.co.z)
                if mid_z < stratum_z(1, mid_x, mid_y) - 0.08:
                    f.material_index = 2
                else:
                    f.material_index = 1
            else:
                f.material_index = default_band_mats[b_idx]

    bottom_ring = list(reversed(wall_rings[-1]))
    f_bot = bm.faces.new(bottom_ring)
    f_bot.material_index = 4

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    terrain_obj = create_mesh_object("Terrain_Stratified_Block", bm, mats, COL_TERRAIN, smooth=True)
    es = terrain_obj.modifiers.new("EdgeSplit", "EDGE_SPLIT")
    es.split_angle = radians(54)

    # --- B. Pillowy Overhanging Grass Turf Cap ---
    bm_g = bmesh.new()
    NG = 104
    g_pad = 0.056
    gxs = [-(HALF + g_pad) + (2.0 * (HALF + g_pad)) * i / NG for i in range(NG + 1)]
    gys = [-(HALF + g_pad) + (2.0 * (HALF + g_pad)) * j / NG for j in range(NG + 1)]

    def grass_mask(x, y):
        s_dist, _ = stream_query(x, y)
        p_r = pond_query(x, y)
        pond_dist = (p_r - 0.96) * 0.65
        edge_dist = (HALF + g_pad) - max(abs(x), abs(y))
        return min(s_dist - 0.01, pond_dist, edge_dist)

    top_g = [[None] * (NG + 1) for _ in range(NG + 1)]
    bot_g = [[None] * (NG + 1) for _ in range(NG + 1)]

    for i, x in enumerate(gxs):
        for j, y in enumerate(gys):
            m = grass_mask(x, y)
            if m >= -0.05:
                roll = smoothstep(-0.04, 0.24, m)
                z_base = base_meadow_z(x, y)
                z_top = z_base + 0.065 * roll - 0.05 * (1.0 - roll)
                z_bot = z_base - 0.22 + 0.09 * (1.0 - roll) + 0.035 * sin(2.6 * x + 2.0 * y)
                top_g[i][j] = bm_g.verts.new((x, y, z_top))
                bot_g[i][j] = bm_g.verts.new((x, y, z_bot))

    cell_present = [[False] * NG for _ in range(NG)]
    for i in range(NG):
        for j in range(NG):
            if top_g[i][j] and top_g[i + 1][j] and top_g[i + 1][j + 1] and top_g[i][j + 1]:
                cx = 0.5 * (gxs[i] + gxs[i + 1])
                cy = 0.5 * (gys[j] + gys[j + 1])
                if grass_mask(cx, cy) > 0.0:
                    cell_present[i][j] = True
                    bm_g.faces.new((top_g[i][j], top_g[i + 1][j], top_g[i + 1][j + 1], top_g[i][j + 1]))
                    bm_g.faces.new((bot_g[i][j], bot_g[i][j + 1], bot_g[i + 1][j + 1], bot_g[i + 1][j]))

    for i in range(NG):
        for j in range(NG):
            if not cell_present[i][j]:
                continue
            if i == 0 or not cell_present[i - 1][j]:
                bm_g.faces.new((top_g[i][j + 1], top_g[i][j], bot_g[i][j], bot_g[i][j + 1]))
            if i == NG - 1 or not cell_present[i + 1][j]:
                bm_g.faces.new((top_g[i + 1][j], top_g[i + 1][j + 1], bot_g[i + 1][j + 1], bot_g[i + 1][j]))
            if j == 0 or not cell_present[i][j - 1]:
                bm_g.faces.new((top_g[i][j], top_g[i + 1][j], bot_g[i + 1][j], bot_g[i][j]))
            if j == NG - 1 or not cell_present[i][j + 1]:
                bm_g.faces.new((top_g[i + 1][j + 1], top_g[i][j + 1], bot_g[i][j + 1], bot_g[i + 1][j + 1]))

    for v in [v for v in bm_g.verts if not v.link_faces]:
        bm_g.verts.remove(v)
    bmesh.ops.recalc_face_normals(bm_g, faces=bm_g.faces)
    grass_obj = create_mesh_object("Terrain_Grass_Turf_Cap", bm_g, MAT_GRASS, COL_TERRAIN, smooth=True)
    sm = grass_obj.modifiers.new("Smooth", "SMOOTH")
    sm.factor = 0.55
    sm.iterations = 5

    # --- C. Embedded Natural Clay Pebbles Along Soil Cutaways ---
    pebble_bm_list = [bmesh.new() for _ in MAT_PEBBLES]
    wall_defs = [
        ("front_left", lambda u: (-HALF, u), Vector((-1, 0, 0))),
        ("front_right", lambda u: (u, -HALF), Vector((0, -1, 0))),
        ("back_right", lambda u: (HALF, u), Vector((1, 0, 0))),
        ("back_left", lambda u: (u, HALF), Vector((0, 1, 0))),
    ]
    for wall_name, pos_fn, normal_vec in wall_defs:
        count = 40 if "front" in wall_name else 16
        placed_pebs = []
        for _ in range(count * 3):
            if len(placed_pebs) >= count:
                break
            u = RNG.uniform(-HALF + 0.18, HALF - 0.18)
            x, y = pos_fn(u)
            surf_z = terrain_surface_z(x, y)
            z_hi = min(surf_z - 0.16, stratum_z(1, x, y) - 0.04)
            z_lo = stratum_z(2, x, y) + 0.08
            if z_hi <= z_lo + 0.08:
                continue
            z = RNG.uniform(z_lo, z_hi)
            if any(sqrt((u - pu) ** 2 + (z - pz) ** 2) < 0.19 for pu, pz in placed_pebs):
                continue
            placed_pebs.append((u, z))
            sz_base = RNG.uniform(0.036, 0.095)
            rx = sz_base * RNG.uniform(0.85, 1.35)
            ry = sz_base * RNG.uniform(0.85, 1.35)
            rz = sz_base * RNG.uniform(0.58, 0.88)
            mat_idx = RNG.randrange(len(MAT_PEBBLES))
            center = Vector((x, y, z)) + normal_vec * (sz_base * 0.06)
            rot = Euler((RNG.uniform(-0.3, 0.3), RNG.uniform(-0.3, 0.3), RNG.uniform(0, tau))).to_matrix().to_4x4()
            scale_m = Matrix.Diagonal((rx, ry, rz, 1.0))
            xf = Matrix.Translation(center) @ rot @ scale_m
            bmesh.ops.create_icosphere(pebble_bm_list[mat_idx], subdivisions=2, radius=1.0, matrix=xf)

    for idx, pbm in enumerate(pebble_bm_list):
        create_mesh_object(f"Terrain_Soil_Pebbles_{idx + 1}", pbm, MAT_PEBBLES[idx], COL_TERRAIN, smooth=True)

    return terrain_obj, grass_obj


# ---------------------------------------------------------------------------
# 2. Luminous Crystal-Turquoise Stream Cutaway, Sculpted River Rocks & Rippling Pond
# ---------------------------------------------------------------------------
def build_water_and_pond():
    NW = 92
    xs = [-HALF + (2.0 * HALF) * i / NW for i in range(NW + 1)]
    ys = [-HALF + (2.0 * HALF) * j / NW for j in range(NW + 1)]

    bm_w = bmesh.new()
    top_w = [[None] * (NW + 1) for _ in range(NW + 1)]
    bot_w = [[None] * (NW + 1) for _ in range(NW + 1)]

    def in_stream_water(x, y):
        s_dist, _ = stream_query(x, y)
        return s_dist < 0.08 and terrain_surface_z(x, y) < WATER_LEVEL + 0.04

    for i, x in enumerate(xs):
        for j, y in enumerate(ys):
            if in_stream_water(x, y):
                # Organic multi-directional gentle ripples (crisp highlights without banding!)
                wave = (
                    0.008 * sin(4.2 * x - 4.6 * y + 0.6) * cos(3.4 * x + 4.1 * y)
                    + 0.005 * sin(8.1 * x + 6.4 * y)
                    + 0.004 * cos(6.8 * x - 9.0 * y)
                )
                edge_fade = smoothstep(0.0, 0.20, min(x + HALF, y + HALF, HALF - x, HALF - y))
                z_top = WATER_LEVEL + wave * edge_fade
                z_bot = min(z_top - 0.03, terrain_surface_z(x, y) - 0.03)
                top_w[i][j] = bm_w.verts.new((x, y, z_top))
                bot_w[i][j] = bm_w.verts.new((x, y, z_bot))

    cell_w = [[False] * NW for _ in range(NW)]
    for i in range(NW):
        for j in range(NW):
            if top_w[i][j] and top_w[i + 1][j] and top_w[i + 1][j + 1] and top_w[i][j + 1]:
                cell_w[i][j] = True
                bm_w.faces.new((top_w[i][j], top_w[i + 1][j], top_w[i + 1][j + 1], top_w[i][j + 1]))
                bm_w.faces.new((bot_w[i][j], bot_w[i][j + 1], bot_w[i + 1][j + 1], bot_w[i + 1][j]))

    for i in range(NW):
        for j in range(NW):
            if not cell_w[i][j]:
                continue
            if i == 0 or not cell_w[i - 1][j]:
                bm_w.faces.new((top_w[i][j + 1], top_w[i][j], bot_w[i][j], bot_w[i][j + 1]))
            if i == NW - 1 or not cell_w[i + 1][j]:
                bm_w.faces.new((top_w[i + 1][j], top_w[i + 1][j + 1], bot_w[i + 1][j + 1], bot_w[i + 1][j]))
            if j == 0 or not cell_w[i][j - 1]:
                bm_w.faces.new((top_w[i][j], top_w[i + 1][j], bot_w[i + 1][j], bot_w[i][j]))
            if j == NW - 1 or not cell_w[i][j + 1]:
                bm_w.faces.new((top_w[i + 1][j + 1], top_w[i][j + 1], bot_w[i][j + 1], bot_w[i + 1][j + 1]))

    for v in [v for v in bm_w.verts if not v.link_faces]:
        bm_w.verts.remove(v)
    bmesh.ops.recalc_face_normals(bm_w, faces=bm_w.faces)
    water_obj = create_mesh_object("Water_Stream_Cutaway", bm_w, MAT_WATER_DEEP, COL_WATER, smooth=True)
    es = water_obj.modifiers.new("EdgeSplit", "EDGE_SPLIT")
    es.split_angle = radians(38)

    # --- B. Sculpted Angular/Mossy Underwater Rocks (Natural Silhouette Like Concept Art!) ---
    rock_specs = [
        ((-2.62, -2.02, -1.04), (0.46, 0.34, 0.28), (0.2, -0.15, 0.5)),
        ((-2.02, -2.62, -1.12), (0.38, 0.28, 0.20), (-0.1, 0.2, 1.3)),
        ((-1.58, -2.42, -1.08), (0.28, 0.22, 0.16), (0.1, 0.1, 2.2)),
        ((-2.35, -1.55, -0.96), (0.25, 0.20, 0.14), (0.05, -0.1, 1.8)),
        ((-2.58, -2.65, -1.20), (0.26, 0.20, 0.12), (0.0, 0.0, 0.8)),
    ]
    bm_b = bmesh.new()
    for pos, sc, rot_e in rock_specs:
        xf = Matrix.Translation(pos) @ Euler(rot_e).to_matrix().to_4x4() @ Matrix.Diagonal((*sc, 1.0))
        ret = bmesh.ops.create_icosphere(bm_b, subdivisions=3, radius=1.0, matrix=xf)
        # Sculpted rocky facets + flattened bottom so they read like real river stones, not spheres!
        for v in ret["verts"]:
            p = v.co
            disp = (
                0.06 * sin(4.5 * p.x + 3.2 * p.y) * cos(3.8 * p.z)
                + 0.03 * cos(9.0 * p.x - 7.5 * p.y)
            )
            v.co += Vector((disp, disp * 0.85, disp * 0.55))
            if v.co.z < pos[2] - sc[2] * 0.45:
                v.co.z = pos[2] - sc[2] * 0.45
    create_mesh_object("Water_Submerged_Boulders", bm_b, MAT_RIVER_ROCK, COL_WATER, smooth=True)

    # --- C. Small Circular Rippling Pond + Crisp Concentric White-Cyan Ripple Rings ---
    bm_p = bmesh.new()
    NR = 36
    NA = 48
    pond_z = -0.02
    center_v = bm_p.verts.new((POND_CENTER.x, POND_CENTER.y, pond_z + 0.015))
    rings = []
    for ir in range(1, NR + 1):
        frac = ir / NR
        ring = []
        ripple = 0.014 * sin(frac * 6.5 * pi) * (1.0 - frac) ** 0.65
        for ia in range(NA):
            ang = tau * ia / NA
            px = POND_CENTER.x + cos(ang) * (POND_RX * 1.04) * frac
            py = POND_CENTER.y + sin(ang) * (POND_RY * 1.04) * frac
            ring.append(bm_p.verts.new((px, py, pond_z + ripple)))
        rings.append(ring)

    for ia in range(NA):
        bm_p.faces.new((center_v, rings[0][ia], rings[0][(ia + 1) % NA]))
    for ir in range(NR - 1):
        for ia in range(NA):
            ia2 = (ia + 1) % NA
            bm_p.faces.new((rings[ir][ia], rings[ir + 1][ia], rings[ir + 1][ia2], rings[ir][ia2]))

    bmesh.ops.recalc_face_normals(bm_p, faces=bm_p.faces)
    pond_obj = create_mesh_object("Water_Small_Pond", bm_p, MAT_WATER_POND, COL_WATER, smooth=True)

    # Subtle glowing white-cyan concentric ripple crests on the pond (iconic Link's Awakening touch!)
    for r_idx, frac in enumerate((0.18, 0.38, 0.60)):
        bpy.ops.mesh.primitive_torus_add(
            major_radius=POND_RX * frac,
            minor_radius=0.0085,
            major_segments=44,
            minor_segments=8,
            location=(POND_CENTER.x, POND_CENTER.y, pond_z + 0.014),
        )
        ring_obj = link_to(bpy.context.object, COL_WATER)
        ring_obj.name = f"Pond_Ripple_Ring_{r_idx + 1}"
        ring_obj.scale = (1.0, POND_RY / POND_RX, 0.35)
        ring_obj.data.materials.append(MAT_POND_RIPPLE)
        set_smooth(ring_obj)

    # --- D. Flat Rounded Stepping / Border Stones Around Pond Rim ---
    stone_angles = [radians(a) for a in (152, 180, 210, 242, 276, 310)]
    for idx, ang in enumerate(stone_angles):
        sx = POND_CENTER.x + cos(ang) * (POND_RX * 1.04)
        sy = POND_CENTER.y + sin(ang) * (POND_RY * 1.04)
        sz = base_meadow_z(sx, sy) + 0.02
        bm_s = bmesh.new()
        rx = RNG.uniform(0.18, 0.24)
        ry = RNG.uniform(0.13, 0.17)
        rz = RNG.uniform(0.055, 0.075)
        rot_z = ang + pi / 2 + RNG.uniform(-0.18, 0.18)
        xf = Matrix.Translation((sx, sy, sz)) @ Euler((0, 0, rot_z)).to_matrix().to_4x4() @ Matrix.Diagonal((rx, ry, rz, 1.0))
        bmesh.ops.create_icosphere(bm_s, subdivisions=3, radius=1.0, matrix=xf)
        for v in bm_s.verts:
            dz = v.co.z - sz
            if abs(dz) > rz * 0.65:
                v.co.z = sz + (rz * 0.65 if dz > 0 else -rz * 0.65) + (dz - (rz * 0.65 if dz > 0 else -rz * 0.65)) * 0.35
        create_mesh_object(f"Pond_Border_Stone_{idx + 1}", bm_s, MAT_COBBLES[idx % len(MAT_COBBLES)], COL_PROPS, smooth=True)

    # --- E. Tiny Cattails / Reeds on Back Edge of Pond ---
    cattail_angles = [radians(a) for a in (18, 36, 54, 72)]
    for idx, ang in enumerate(cattail_angles):
        cx = POND_CENTER.x + cos(ang) * (POND_RX * 0.94)
        cy = POND_CENTER.y + sin(ang) * (POND_RY * 0.94)
        cz = base_meadow_z(cx, cy) - 0.05
        h = RNG.uniform(0.32, 0.44)
        lean_x = RNG.uniform(-0.14, 0.14)
        lean_y = RNG.uniform(-0.14, 0.14)
        make_cylinder(
            f"Pond_Cattail_Stalk_{idx + 1}", (cx, cy, cz + h * 0.5), 0.016, h,
            MAT_GRASS_BLADE, COL_FOLIAGE, rot=(lean_x, lean_y, 0), verts=10
        )
        tip = Vector((cx, cy, cz)) + Euler((lean_x, lean_y, 0)).to_matrix() @ Vector((0, 0, h * 0.88))
        bm_ch = bmesh.new()
        bmesh.ops.create_uvsphere(
            bm_ch, u_segments=12, v_segments=8, radius=0.036,
            matrix=Matrix.Diagonal((1.0, 1.0, 2.3, 1.0))
        )
        head = create_mesh_object(f"Pond_Cattail_Head_{idx + 1}", bm_ch, MAT_CATTAIL, COL_FOLIAGE, smooth=True)
        head.location = tip
        head.rotation_euler = (lean_x, lean_y, 0)

    return water_obj, pond_obj


# ---------------------------------------------------------------------------
# 3. Cozy Link's Awakening Cottage
# ---------------------------------------------------------------------------
def build_cottage():
    C = Vector((0.88, 0.72, 0.0))
    C.z = base_meadow_z(C.x, C.y) + 0.02
    yaw = radians(-4.0)

    parent = bpy.data.objects.new("Cottage_Root", None)
    parent.location = C
    parent.rotation_euler = (0, 0, yaw)
    COL_COTTAGE.objects.link(parent)

    hx, hy = 0.84, 0.66
    wall_h = 1.00
    gable_h = 0.66

    # --- A. Stone Foundation Plinth ---
    make_box(
        "Cottage_Stone_Plinth", (0, 0, 0.09), (hx * 2 + 0.14, hy * 2 + 0.14, 0.22),
        MAT_CHIMNEY, COL_COTTAGE, parent=parent, bevel=0.045, bevel_segs=3
    )

    # --- B. Cream Plaster Body with Gable Ends ---
    bm_body = bmesh.new()
    prof_yz = [
        (-hy, 0.12),
        (hy, 0.12),
        (hy, wall_h),
        (0.0, wall_h + gable_h),
        (-hy, wall_h),
    ]
    front_v = [bm_body.verts.new((-hx, y, z)) for (y, z) in prof_yz]
    back_v = [bm_body.verts.new((hx, y, z)) for (y, z) in prof_yz]
    bm_body.faces.new(list(reversed(front_v)))
    bm_body.faces.new(back_v)
    n_p = len(prof_yz)
    for k in range(n_p):
        k2 = (k + 1) % n_p
        bm_body.faces.new((front_v[k], front_v[k2], back_v[k2], back_v[k]))
    bmesh.ops.recalc_face_normals(bm_body, faces=bm_body.faces)
    body = create_mesh_object("Cottage_Plaster_Body", bm_body, MAT_PLASTER, COL_COTTAGE, smooth=True)
    body.parent = parent
    add_bevel(body, 0.05, 4)

    # Warm wooden horizontal gable beam across front (-X) wall (matches concept art!)
    make_box(
        "Cottage_Gable_Beam", (-hx - 0.025, 0.0, wall_h - 0.02), (0.08, hy * 2 + 0.08, 0.085),
        MAT_WOOD_WARM, COL_COTTAGE, parent=parent, bevel=0.02, bevel_segs=2
    )

    # --- C. Glazed Terracotta Pitched Roof ---
    ridge_z = wall_h + gable_h + 0.05
    eave_y = hy + 0.15
    slope_dy = eave_y
    slope_dz = (gable_h + 0.04) * (eave_y / hy)
    slope_len = sqrt(slope_dy ** 2 + slope_dz ** 2)
    slope_angle = atan2(slope_dz, slope_dy)
    roof_len_x = hx * 2 + 0.28

    for side in (-1, 1):
        mid_y = side * (slope_dy * 0.5)
        mid_z = ridge_z - slope_dz * 0.5 - 0.03
        make_box(
            f"Cottage_Roof_Deck_{'R' if side < 0 else 'L'}",
            (0.0, mid_y, mid_z),
            (roof_len_x, slope_len + 0.04, 0.10),
            MAT_ROOF_TRIM, COL_COTTAGE, parent=parent,
            rot=(-side * slope_angle, 0.0, 0.0), bevel=0.025, bevel_segs=3
        )

    tile_bms = [bmesh.new() for _ in MAT_ROOF_TILES]
    n_rows = 5
    n_cols = 7
    tile_w = (roof_len_x - 0.10) / n_cols
    tile_l = (slope_len - 0.02) / n_rows

    for side in (-1, 1):
        for r in range(n_rows):
            frac_s = (r + 0.52) / n_rows
            dist_along = frac_s * slope_len
            local_y = side * dist_along * cos(slope_angle)
            local_z = ridge_z - dist_along * sin(slope_angle)
            ny = side * sin(slope_angle)
            nz = cos(slope_angle)
            for c in range(n_cols):
                tx = -roof_len_x * 0.5 + 0.05 + (c + 0.5) * tile_w
                lift = 0.045 + 0.006 * RNG.uniform(-1, 1)
                tile_pos = Vector((tx, local_y, local_z)) + Vector((0, ny, nz)) * lift
                pitch_m = Euler((-side * (slope_angle - 0.10), RNG.uniform(-0.02, 0.02), 0.0)).to_matrix().to_4x4()
                xf = Matrix.Translation(tile_pos) @ pitch_m

                tmp = bmesh.new()
                bmesh.ops.create_cube(tmp, size=1.0)
                bmesh.ops.scale(tmp, vec=(tile_w * 0.94, tile_l * 1.20, 0.082), verts=tmp.verts)
                bmesh.ops.bevel(
                    tmp, geom=list(tmp.edges), offset=0.030, segments=2,
                    affect="EDGES", clamp_overlap=True
                )
                bmesh.ops.transform(tmp, matrix=xf, verts=tmp.verts)

                mat_i = (r * 2 + c + (1 if side > 0 else 0)) % len(MAT_ROOF_TILES)
                dst = tile_bms[mat_i]
                v_map = {v: dst.verts.new(v.co) for v in tmp.verts}
                for f in tmp.faces:
                    dst.faces.new([v_map[v] for v in f.verts])
                tmp.free()

    for idx, tbm in enumerate(tile_bms):
        bmesh.ops.recalc_face_normals(tbm, faces=tbm.faces)
        t_obj = create_mesh_object(f"Cottage_Roof_Tiles_{idx + 1}", tbm, MAT_ROOF_TILES[idx], COL_COTTAGE, smooth=True)
        t_obj.parent = parent

    make_box(
        "Cottage_Roof_Ridge", (0.0, 0.0, ridge_z + 0.058), (roof_len_x + 0.12, 0.23, 0.17),
        MAT_ROOF_TRIM, COL_COTTAGE, parent=parent, bevel=0.058, bevel_segs=4
    )

    for x_end in (-roof_len_x * 0.5 - 0.01, roof_len_x * 0.5 + 0.01):
        for side in (-1, 1):
            mid_y = side * (slope_dy * 0.51)
            mid_z = ridge_z - slope_dz * 0.51 + 0.01
            make_box(
                "Cottage_Bargeboard", (x_end, mid_y, mid_z), (0.125, slope_len + 0.12, 0.135),
                MAT_ROOF_TRIM, COL_COTTAGE, parent=parent,
                rot=(-side * slope_angle, 0.0, 0.0), bevel=0.036, bevel_segs=3
            )

    # --- D. Arched Front Wooden Door ---
    door_x = -hx - 0.02
    door_y = -0.04
    make_box(
        "Cottage_Door_Panel", (door_x, door_y, 0.37), (0.10, 0.42, 0.46),
        MAT_WOOD_WARM, COL_COTTAGE, parent=parent, bevel=0.02, bevel_segs=2
    )
    make_cylinder(
        "Cottage_Door_Arch", (door_x, door_y, 0.58), 0.21, 0.10,
        MAT_WOOD_WARM, COL_COTTAGE, parent=parent, rot=(0, pi / 2, 0), verts=22, bevel=0.018
    )

    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.23, minor_radius=0.044, major_segments=24, minor_segments=10,
        location=(door_x - 0.01, door_y, 0.58)
    )
    frame_arch = link_to(bpy.context.object, COL_COTTAGE)
    frame_arch.parent = parent
    frame_arch.name = "Cottage_Door_Frame_Top"
    frame_arch.rotation_euler = (0, pi / 2, 0)
    frame_arch.data.materials.append(MAT_WOOD_DARK)
    set_smooth(frame_arch)

    for dy in (-0.23, 0.23):
        make_box(
            "Cottage_Door_Frame_Post", (door_x - 0.01, door_y + dy, 0.36), (0.09, 0.085, 0.46),
            MAT_WOOD_DARK, COL_COTTAGE, parent=parent, bevel=0.022, bevel_segs=3
        )

    make_cylinder(
        "Cottage_Door_Glow_Window", (door_x - 0.045, door_y, 0.58), 0.088, 0.04,
        MAT_WINDOW_GLOW, COL_COTTAGE, parent=parent, rot=(0, pi / 2, 0), verts=18
    )
    bm_k = bmesh.new()
    bmesh.ops.create_uvsphere(bm_k, u_segments=12, v_segments=8, radius=0.034)
    knob = create_mesh_object("Cottage_Door_Knob", bm_k, MAT_FLOWER_CENTER, COL_COTTAGE, smooth=True)
    knob.parent = parent
    knob.location = (door_x - 0.065, door_y + 0.13, 0.39)

    # --- E. Two Warm Glowing Arched Mullioned Windows ---
    win_specs = [
        (-0.26, 0.46, 0.26, 0.29),
        (0.32, 0.50, 0.35, 0.37),
    ]
    for idx, (wx, wz, ww, wh) in enumerate(win_specs):
        wy = -hy - 0.018
        make_box(
            f"Cottage_Window_Glow_{idx + 1}", (wx, wy, wz), (ww, 0.07, wh * 0.70),
            MAT_WINDOW_GLOW, COL_COTTAGE, parent=parent, bevel=0.0
        )
        make_cylinder(
            f"Cottage_Window_Glow_Arch_{idx + 1}", (wx, wy, wz + wh * 0.33), ww * 0.50, 0.07,
            MAT_WINDOW_GLOW, COL_COTTAGE, parent=parent, rot=(pi / 2, 0, 0), verts=20
        )

        for dx in (-ww * 0.52, ww * 0.52):
            make_box(
                f"Cottage_Win_Side_{idx + 1}", (wx + dx, wy - 0.02, wz), (0.055, 0.085, wh * 0.76),
                MAT_WOOD_DARK, COL_COTTAGE, parent=parent, bevel=0.016, bevel_segs=2
            )

        bpy.ops.mesh.primitive_torus_add(
            major_radius=ww * 0.52, minor_radius=0.034, major_segments=22, minor_segments=10,
            location=(wx, wy - 0.02, wz + wh * 0.33)
        )
        w_arch = link_to(bpy.context.object, COL_COTTAGE)
        w_arch.parent = parent
        w_arch.name = f"Cottage_Win_Arch_{idx + 1}"
        w_arch.rotation_euler = (pi / 2, 0, 0)
        w_arch.data.materials.append(MAT_WOOD_DARK)
        set_smooth(w_arch)

        make_box(
            f"Cottage_Win_Sill_{idx + 1}", (wx, wy - 0.045, wz - wh * 0.39), (ww + 0.16, 0.14, 0.065),
            MAT_WOOD_WARM, COL_COTTAGE, parent=parent, bevel=0.018, bevel_segs=2
        )
        make_box(
            f"Cottage_Win_Mullion_V_{idx + 1}", (wx, wy - 0.035, wz + 0.04), (0.038, 0.045, wh * 1.08),
            MAT_WOOD_DARK, COL_COTTAGE, parent=parent, bevel=0.008, bevel_segs=2
        )
        make_box(
            f"Cottage_Win_Mullion_H_{idx + 1}", (wx, wy - 0.035, wz + 0.02), (ww * 1.02, 0.045, 0.038),
            MAT_WOOD_DARK, COL_COTTAGE, parent=parent, bevel=0.008, bevel_segs=2
        )

    wl_data = bpy.data.lights.new("Cottage_Window_Light", type="POINT")
    wl_data.energy = 11.0
    wl_data.color = (1.0, 0.68, 0.20)
    wl_data.shadow_soft_size = 0.28
    wl_obj = bpy.data.objects.new("Cottage_Window_Light", wl_data)
    wl_obj.location = (0.10, -hy - 0.38, 0.52)
    COL_CAMERA_LIGHTS.objects.link(wl_obj)
    wl_obj.parent = parent

    # --- F. Stone Chimney & Soft Edge-Faded Wispy Smoke ---
    ch_x, ch_y = 0.38, -0.28
    make_box(
        "Cottage_Chimney", (ch_x, ch_y, 1.56), (0.34, 0.34, 0.68),
        MAT_CHIMNEY, COL_COTTAGE, parent=parent, bevel=0.045, bevel_segs=3
    )
    make_box(
        "Cottage_Chimney_Cap", (ch_x, ch_y, 1.92), (0.44, 0.44, 0.115),
        MAT_CHIMNEY, COL_COTTAGE, parent=parent, bevel=0.035, bevel_segs=3
    )
    make_box(
        "Cottage_Chimney_Flue", (ch_x, ch_y, 1.96), (0.20, 0.20, 0.06),
        MAT_BEDROCK, COL_COTTAGE, parent=parent, bevel=0.0
    )

    smoke_puffs = [
        ((ch_x + 0.02, ch_y + 0.02, 2.13), 0.10),
        ((ch_x + 0.09, ch_y + 0.05, 2.31), 0.13),
        ((ch_x + 0.20, ch_y + 0.10, 2.52), 0.16),
        ((ch_x + 0.34, ch_y + 0.15, 2.76), 0.135),
    ]
    for idx, (pos, rad) in enumerate(smoke_puffs):
        bm_sp = bmesh.new()
        bmesh.ops.create_icosphere(bm_sp, subdivisions=2, radius=rad, matrix=Matrix.Diagonal((1.15, 0.95, 0.88, 1.0)))
        bmesh.ops.create_icosphere(
            bm_sp, subdivisions=2, radius=rad * 0.72,
            matrix=Matrix.Translation((rad * 0.45, -rad * 0.25, rad * 0.22))
        )
        bmesh.ops.create_icosphere(
            bm_sp, subdivisions=2, radius=rad * 0.62,
            matrix=Matrix.Translation((-rad * 0.38, rad * 0.30, -rad * 0.12))
        )
        puff = create_mesh_object(f"Cottage_Smoke_Puff_{idx + 1}", bm_sp, MAT_SMOKE, COL_COTTAGE, smooth=True)
        puff.parent = parent
        puff.location = pos
        rm = puff.modifiers.new("Remesh", "REMESH")
        rm.mode = "VOXEL"
        rm.voxel_size = 0.022
        rm.use_smooth_shade = True
        sm = puff.modifiers.new("Smooth", "SMOOTH")
        sm.factor = 0.55
        sm.iterations = 5

    # --- G. Cute Wooden Mailbox ---
    mb_x, mb_y = -hx - 0.30, 0.48
    make_cylinder(
        "Cottage_Mailbox_Post", (mb_x, mb_y, 0.16), 0.036, 0.32,
        MAT_WOOD_DARK, COL_COTTAGE, parent=parent, verts=12
    )
    make_box(
        "Cottage_Mailbox_Body", (mb_x, mb_y, 0.36), (0.24, 0.16, 0.14),
        MAT_WOOD_WARM, COL_COTTAGE, parent=parent, bevel=0.03, bevel_segs=3
    )
    make_cylinder(
        "Cottage_Mailbox_Top", (mb_x, mb_y, 0.43), 0.08, 0.24,
        MAT_WOOD_WARM, COL_COTTAGE, parent=parent, rot=(0, pi / 2, 0), verts=16, bevel=0.015
    )

    return parent


# ---------------------------------------------------------------------------
# 4. Arched Wooden Bridge, Signpost, Cobblestone Path & Rustic Fences
# ---------------------------------------------------------------------------
def build_bridge_paths_and_props():
    bx, by = -1.32, 0.95
    bz = base_meadow_z(bx, by) + 0.03
    b_yaw = radians(-8.0)

    b_root = bpy.data.objects.new("Bridge_Root", None)
    b_root.location = (bx, by, bz)
    b_root.rotation_euler = (0, 0, b_yaw)
    COL_PROPS.objects.link(b_root)

    span = 1.32
    width = 0.72
    arch_h = 0.16
    n_planks = 8

    for i in range(n_planks):
        t = (i + 0.5) / n_planks
        u = (t - 0.5) * span
        z_arch = arch_h * (1.0 - (2.0 * t - 1.0) ** 2)
        slope = -arch_h * 4.0 * (2.0 * t - 1.0) / span
        pitch = -atan2(slope, 1.0)
        make_box(
            f"Bridge_Plank_{i + 1}", (u, 0.0, z_arch),
            (span / n_planks * 0.88, width, 0.075),
            MAT_WOOD_WARM, COL_PROPS, parent=b_root, rot=(0, pitch, 0), bevel=0.018, bevel_segs=2
        )

    for side in (-1, 1):
        ry = side * (width * 0.5 + 0.035)
        bm_r = bmesh.new()
        segs = 14
        prev_ring = None
        for s in range(segs + 1):
            t = s / segs
            u = (t - 0.5) * (span + 0.08)
            z_c = arch_h * (1.0 - (2.0 * t - 1.0) ** 2) + 0.075
            hw, hh = 0.044, 0.056
            ring = [
                bm_r.verts.new((u, ry - hw, z_c - hh)),
                bm_r.verts.new((u, ry + hw, z_c - hh)),
                bm_r.verts.new((u, ry + hw, z_c + hh)),
                bm_r.verts.new((u, ry - hw, z_c + hh)),
            ]
            if prev_ring is not None:
                for k in range(4):
                    k2 = (k + 1) % 4
                    bm_r.faces.new((prev_ring[k], ring[k], ring[k2], prev_ring[k2]))
            else:
                bm_r.faces.new(list(reversed(ring)))
            if s == segs:
                bm_r.faces.new(ring)
            prev_ring = ring
        bmesh.ops.recalc_face_normals(bm_r, faces=bm_r.faces)
        rail = create_mesh_object(f"Bridge_Side_Rail_{'L' if side > 0 else 'R'}", bm_r, MAT_WOOD_DARK, COL_PROPS, smooth=True)
        rail.parent = b_root
        add_bevel(rail, 0.018, 2)

        for end_x in (-span * 0.5, span * 0.5):
            make_box(
                "Bridge_Post", (end_x, ry, 0.08), (0.125, 0.125, 0.30),
                MAT_WOOD_DARK, COL_PROPS, parent=b_root, bevel=0.025, bevel_segs=3
            )

    # --- B. Signpost ---
    sx, sy = -1.78, 0.28
    sz = base_meadow_z(sx, sy)
    sign_root = bpy.data.objects.new("Signpost_Root", None)
    sign_root.location = (sx, sy, sz)
    sign_root.rotation_euler = (0.04, -0.05, radians(-42.0))
    COL_PROPS.objects.link(sign_root)

    make_cylinder(
        "Signpost_Post", (0, 0, 0.18), 0.048, 0.42,
        MAT_WOOD_DARK, COL_PROPS, parent=sign_root, verts=12
    )
    make_box(
        "Signpost_Board", (0, 0, 0.36), (0.42, 0.085, 0.25),
        MAT_WOOD_LIGHT, COL_PROPS, parent=sign_root, bevel=0.026, bevel_segs=3
    )

    # --- C. Cobblestone Path ---
    path_polylines = [
        [(-2.62, 0.52), (-2.28, 0.72), (-1.96, 0.88)],
        [(-0.62, 0.88), (-0.28, 0.78), (-0.02, 0.66)],
        [(-0.22, 0.62), (0.08, 0.24), (0.42, -0.08), (0.90, -0.26), (1.42, -0.35)],
    ]
    cobble_bms = [bmesh.new() for _ in MAT_COBBLES]

    def sample_polyline(pts, step=0.17):
        samples = []
        for i in range(len(pts) - 1):
            a = Vector(pts[i])
            b = Vector(pts[i + 1])
            dist = (b - a).length
            steps = max(1, int(dist / step))
            for k in range(steps + 1):
                p = a.lerp(b, k / steps)
                tangent = (b - a).normalized()
                samples.append((p, tangent))
        return samples

    placed_cobbles = []
    for poly in path_polylines:
        for p, tang in sample_polyline(poly, step=0.16):
            perp = Vector((-tang.y, tang.x))
            for lane in (-0.18, 0.0, 0.18):
                if RNG.random() < 0.14:
                    continue
                pos2 = p + perp * (lane + RNG.uniform(-0.04, 0.04)) + tang * RNG.uniform(-0.04, 0.04)
                if not is_grass_at(pos2.x, pos2.y):
                    continue
                if any((pos2 - old).length < 0.15 for old in placed_cobbles):
                    continue
                placed_cobbles.append(pos2)
                cz = base_meadow_z(pos2.x, pos2.y) + 0.045
                rx = RNG.uniform(0.095, 0.135)
                ry = RNG.uniform(0.075, 0.110)
                rz = RNG.uniform(0.036, 0.048)
                rot_z = RNG.uniform(0, tau)
                xf = Matrix.Translation((pos2.x, pos2.y, cz)) @ Euler((0, 0, rot_z)).to_matrix().to_4x4() @ Matrix.Diagonal((rx, ry, rz, 1.0))
                mat_i = RNG.randrange(len(MAT_COBBLES))
                bmesh.ops.create_icosphere(cobble_bms[mat_i], subdivisions=2, radius=1.0, matrix=xf)

    for idx, cbm in enumerate(cobble_bms):
        create_mesh_object(f"Cobblestone_Path_{idx + 1}", cbm, MAT_COBBLES[idx], COL_PROPS, smooth=True)

    # --- D. Miniature Rustic Wooden Rail Fences ---
    fence_lines = [
        [(-2.72, 1.18), (-2.38, 0.92), (-2.08, 0.68)],
        [(-0.92, 1.80), (-0.52, 1.56), (-0.12, 1.38)],
        [(1.22, -2.26), (1.66, -1.94), (2.08, -1.64), (2.44, -1.32)],
    ]
    for f_idx, pts in enumerate(fence_lines):
        for p_idx, (fx, fy) in enumerate(pts):
            fz = base_meadow_z(fx, fy)
            make_cylinder(
                f"Fence_{f_idx + 1}_Post_{p_idx + 1}", (fx, fy, fz + 0.17), 0.044, 0.36,
                MAT_WOOD_DARK, COL_PROPS,
                rot=(RNG.uniform(-0.06, 0.06), RNG.uniform(-0.06, 0.06), 0), verts=10, bevel=0.012
            )

            if p_idx < len(pts) - 1:
                nx, ny = pts[p_idx + 1]
                nz = base_meadow_z(nx, ny)
                a = Vector((fx, fy, fz))
                b = Vector((nx, ny, nz))
                seg_vec = b - a
                seg_len = seg_vec.length
                yaw = atan2(seg_vec.y, seg_vec.x)
                for r_i, rail_h in enumerate((0.12, 0.25)):
                    mid = (a + b) * 0.5 + Vector((0, 0, rail_h))
                    make_box(
                        f"Fence_{f_idx + 1}_Rail_{p_idx + 1}_{r_i + 1}", mid,
                        (seg_len + 0.05, 0.046, 0.055),
                        MAT_WOOD_WARM, COL_PROPS, rot=(0, 0, yaw), bevel=0.014, bevel_segs=2
                    )

    return placed_cobbles


# ---------------------------------------------------------------------------
# 5. Deeply Tiered Sculpted Link's Awakening Trees, Bushes, Plump Grass & Flowers
# ---------------------------------------------------------------------------
def build_sculpted_tree(name, x, y, scale=1.0, seed=1):
    rng = Random(seed)
    z0 = base_meadow_z(x, y) - 0.04

    root = bpy.data.objects.new(name, None)
    root.location = (x, y, z0)
    COL_FOLIAGE.objects.link(root)

    trunk_h = 0.74 * scale
    bm_tr = bmesh.new()
    bmesh.ops.create_cone(
        bm_tr, cap_ends=True, cap_tris=False, segments=16,
        radius1=0.23 * scale, radius2=0.14 * scale, depth=trunk_h
    )
    trunk = create_mesh_object(f"{name}_Trunk", bm_tr, MAT_TRUNK, COL_FOLIAGE, smooth=True)
    trunk.parent = root
    trunk.location = (0, 0, trunk_h * 0.5)

    # Distinctly tiered Link's Awakening cloud canopy (prominent scalloped horizontal tiers!)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(
        bm, subdivisions=2, radius=1.0,
        matrix=Matrix.Translation((0, 0, 0.98 * scale)) @ Matrix.Diagonal((0.40 * scale, 0.40 * scale, 0.44 * scale, 1.0))
    )
    # Tier 1: Wide lush lower scalloped skirt (7 lobes -> pronounced cloud overhang!)
    n1 = 7
    a0 = rng.uniform(0, tau)
    for k in range(n1):
        ang = a0 + tau * k / n1 + rng.uniform(-0.07, 0.07)
        r_ring = 0.42 * scale
        r_lobe = rng.uniform(0.28, 0.33) * scale
        pos = (cos(ang) * r_ring, sin(ang) * r_ring, (0.70 + rng.uniform(-0.02, 0.02)) * scale)
        xf = Matrix.Translation(pos) @ Matrix.Diagonal((r_lobe, r_lobe, r_lobe * 0.74, 1.0))
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0, matrix=xf)

    # Tier 2: Crisp recessed middle cloud ring (6 lobes)
    n2 = 6
    a1 = a0 + pi / n1
    for k in range(n2):
        ang = a1 + tau * k / n2 + rng.uniform(-0.08, 0.08)
        r_ring = 0.30 * scale
        r_lobe = rng.uniform(0.26, 0.31) * scale
        pos = (cos(ang) * r_ring, sin(ang) * r_ring, (1.06 + rng.uniform(-0.02, 0.03)) * scale)
        xf = Matrix.Translation(pos) @ Matrix.Diagonal((r_lobe, r_lobe, r_lobe * 0.78, 1.0))
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0, matrix=xf)

    # Tier 3: Glossy round sunlit crown dome
    xf_top = Matrix.Translation((0, 0, 1.38 * scale)) @ Matrix.Diagonal((0.36 * scale, 0.36 * scale, 0.31 * scale, 1.0))
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0, matrix=xf_top)

    canopy = create_mesh_object(f"{name}_Canopy", bm, MAT_TREE_CANOPY, COL_FOLIAGE, smooth=True)
    canopy.parent = root

    rm = canopy.modifiers.new("Remesh", "REMESH")
    rm.mode = "VOXEL"
    rm.voxel_size = 0.034 * scale
    rm.use_smooth_shade = True

    sm = canopy.modifiers.new("Smooth", "SMOOTH")
    sm.factor = 0.48
    sm.iterations = 4
    return root


def build_sculpted_bush(name, x, y, radius=0.34, height_scale=0.82, seed=1):
    rng = Random(seed)
    z0 = base_meadow_z(x, y) - 0.02
    bm = bmesh.new()
    bmesh.ops.create_icosphere(
        bm, subdivisions=2, radius=1.0,
        matrix=Matrix.Translation((0, 0, radius * 0.58 * height_scale))
        @ Matrix.Diagonal((radius * 0.88, radius * 0.88, radius * 0.78 * height_scale, 1.0))
    )
    n_lobes = 6
    a0 = rng.uniform(0, tau)
    for k in range(n_lobes):
        ang = a0 + tau * k / n_lobes + rng.uniform(-0.15, 0.15)
        dist = radius * rng.uniform(0.40, 0.52)
        lr = radius * rng.uniform(0.46, 0.58)
        lz = radius * rng.uniform(0.32, 0.46) * height_scale
        xf = Matrix.Translation((cos(ang) * dist, sin(ang) * dist, lz)) @ Matrix.Diagonal((lr, lr, lr * 0.85, 1.0))
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0, matrix=xf)

    bush = create_mesh_object(name, bm, MAT_BUSH, COL_FOLIAGE, smooth=True)
    bush.location = (x, y, z0)

    rm = bush.modifiers.new("Remesh", "REMESH")
    rm.mode = "VOXEL"
    rm.voxel_size = 0.028
    rm.use_smooth_shade = True

    sm = bush.modifiers.new("Smooth", "SMOOTH")
    sm.factor = 0.5
    sm.iterations = 4
    return bush


def build_foliage_and_flowers(placed_cobbles):
    tree_specs = [
        ("Tree_Back_Left", -0.22, 2.28, 1.10, 101),
        ("Tree_Back_Center", 0.72, 2.48, 1.20, 102),
        ("Tree_Back_Right", 1.72, 2.22, 1.00, 103),
        ("Tree_Left_Corner", -2.32, 2.08, 1.14, 104),
        ("Tree_Right_Back", 2.30, 0.35, 1.06, 105),
        ("Tree_Right_Front", 2.38, -0.78, 1.14, 106),
    ]
    for name, tx, ty, sc, seed in tree_specs:
        build_sculpted_tree(name, tx, ty, scale=sc, seed=seed)

    bush_specs = [
        ("Bush_Left_Bank_Front", -2.28, -0.58, 0.31, 0.92, 201),
        ("Bush_Near_Bridge_R", -0.58, 0.16, 0.29, 0.88, 202),
        ("Bush_Left_Tree_Base", -2.42, 1.48, 0.33, 0.82, 203),
        ("Bush_Back_Left_Edge", -0.92, 2.12, 0.39, 0.88, 204),
        ("Bush_Right_Corner", 2.18, -1.62, 0.35, 0.85, 205),
        ("Bush_House_Right_1", 1.88, 0.82, 0.35, 0.86, 206),
        ("Bush_House_Right_2", 1.76, -0.22, 0.33, 0.80, 207),
        ("Bush_Left_Corner_Back", -2.55, 2.55, 0.27, 0.78, 208),
    ]
    for name, bx, by, br, bh, seed in bush_specs:
        build_sculpted_bush(name, bx, by, radius=br, height_scale=bh, seed=seed)

    # --- C. Plump, Softly Rounded Toy Grass Shoots (Velvety Link's Awakening Lawn!) ---
    bm_grass = bmesh.new()

    def is_clear_for_grass(x, y):
        if abs(x) > HALF - 0.12 or abs(y) > HALF - 0.12:
            return False
        if not is_grass_at(x, y):
            return False
        if (0.88 - 0.94) < x < (0.88 + 0.94) and (0.72 - 0.76) < y < (0.72 + 0.76):
            return False
        if -1.95 < x < -0.68 and 0.56 < y < 1.32:
            return False
        p = Vector((x, y))
        for cp in placed_cobbles:
            if (p - cp).length < 0.17:
                return False
        if pond_query(x, y) < 1.07:
            return False
        return True

    def add_plump_grass_tuft(bm, x, y, z, scale=1.0):
        """Cluster of softly rounded pill/teardrop grass shoots instead of spiky cones!"""
        n_blades = RNG.randint(5, 8)
        base_rot = RNG.uniform(0, tau)
        for b in range(n_blades):
            ang = base_rot + tau * b / n_blades + RNG.uniform(-0.32, 0.32)
            h = RNG.uniform(0.11, 0.20) * scale
            r = RNG.uniform(0.026, 0.036) * scale
            tilt = RNG.uniform(0.08, 0.28)
            dx = cos(ang) * RNG.uniform(0.015, 0.065) * scale
            dy = sin(ang) * RNG.uniform(0.015, 0.065) * scale
            rot_m = Euler((sin(ang) * tilt, -cos(ang) * tilt, ang)).to_matrix().to_4x4()
            # Elongated rounded capsule/ellipsoid shoot (cute Link's Awakening toy grass!)
            xf = Matrix.Translation((x + dx, y + dy, z + h * 0.42)) @ rot_m @ Matrix.Diagonal((r, r, h * 0.68, 1.0))
            bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.0, matrix=xf)

    placed_tufts = 0
    for _ in range(2200):
        if placed_tufts >= 760:
            break
        gx = RNG.uniform(-HALF + 0.14, HALF - 0.14)
        gy = RNG.uniform(-HALF + 0.14, HALF - 0.14)
        if not is_clear_for_grass(gx, gy):
            continue
        gz = base_meadow_z(gx, gy) - 0.005
        add_plump_grass_tuft(bm_grass, gx, gy, gz, scale=RNG.uniform(0.85, 1.28))
        placed_tufts += 1

    bmesh.ops.recalc_face_normals(bm_grass, faces=bm_grass.faces)
    create_mesh_object("Foliage_Grass_Tufts", bm_grass, MAT_GRASS_BLADE, COL_FOLIAGE, smooth=True)

    # --- D. Cute Glossy Toy Flowers ---
    flower_mats = [MAT_FLOWER_RED, MAT_FLOWER_YELLOW, MAT_FLOWER_ORANGE]
    petal_bms = [bmesh.new() for _ in flower_mats]
    center_bm = bmesh.new()

    flower_clusters = [
        (-2.38, 0.85, 6),
        (-2.12, 0.48, 5),
        (-0.35, 1.25, 8),
        (0.10, -0.22, 9),
        (0.62, -0.26, 7),
        (1.18, -0.35, 6),
        (1.48, -0.82, 6),
        (1.65, -1.65, 7),
        (-0.22, -0.58, 7),
        (-2.05, -0.32, 4),
    ]

    for cx, cy, count in flower_clusters:
        for _ in range(count):
            fx = cx + RNG.uniform(-0.38, 0.38)
            fy = cy + RNG.uniform(-0.38, 0.38)
            if not is_clear_for_grass(fx, fy):
                continue
            fz = base_meadow_z(fx, fy) + RNG.uniform(0.11, 0.17)
            f_sc = RNG.uniform(1.0, 1.42)
            mat_i = RNG.randrange(len(flower_mats))
            rot0 = RNG.uniform(0, tau)
            tilt_m = Euler((RNG.uniform(-0.18, 0.18), RNG.uniform(-0.18, 0.18), rot0)).to_matrix().to_4x4()
            for p in range(5):
                pang = tau * p / 5
                local_p = Vector((cos(pang) * 0.045 * f_sc, sin(pang) * 0.045 * f_sc, 0.0))
                xf = (
                    Matrix.Translation((fx, fy, fz))
                    @ tilt_m
                    @ Matrix.Translation(local_p)
                    @ Matrix.Diagonal((0.038 * f_sc, 0.038 * f_sc, 0.022 * f_sc, 1.0))
                )
                bmesh.ops.create_icosphere(petal_bms[mat_i], subdivisions=2, radius=1.0, matrix=xf)
            xf_c = (
                Matrix.Translation((fx, fy, fz + 0.010))
                @ Matrix.Diagonal((0.028 * f_sc, 0.028 * f_sc, 0.024 * f_sc, 1.0))
            )
            bmesh.ops.create_icosphere(center_bm, subdivisions=2, radius=1.0, matrix=xf_c)

    for idx, pbm in enumerate(petal_bms):
        create_mesh_object(f"Foliage_Flowers_Petals_{idx + 1}", pbm, flower_mats[idx], COL_FOLIAGE, smooth=True)
    create_mesh_object("Foliage_Flowers_Centers", center_bm, MAT_FLOWER_CENTER, COL_FOLIAGE, smooth=True)


# ---------------------------------------------------------------------------
# 6. Camera (Tilt-Shift Macro), Sculptural Sunlit Lighting, Backdrop & Bloom
# ---------------------------------------------------------------------------
def setup_world_lighting_and_camera():
    world = bpy.data.worlds.new("LA_Studio_World")
    scene.world = world
    nt = world.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputWorld")
    out.location = (740, 0)

    mix_sh = nt.nodes.new("ShaderNodeMixShader")
    mix_sh.location = (500, 0)
    nt.links.new(mix_sh.outputs["Shader"], out.inputs["Surface"])

    lp = nt.nodes.new("ShaderNodeLightPath")
    lp.location = (180, 260)
    nt.links.new(lp.outputs["Is Camera Ray"], mix_sh.inputs["Fac"])

    # 1) Soft sky-dome fill illumination (lower strength than key sun so left/right cube contrast pops!)
    bg_light = nt.nodes.new("ShaderNodeBackground")
    bg_light.location = (200, 60)
    bg_light.inputs["Color"].default_value = hex_rgba("d8f3fa")
    bg_light.inputs["Strength"].default_value = 0.72
    nt.links.new(bg_light.outputs["Background"], mix_sh.inputs[1])

    # 2) Bright cheerful pastel sky-blue top -> warm sunny cream bottom backdrop!
    tc = nt.nodes.new("ShaderNodeTexCoord")
    tc.location = (-580, -180)
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    sep.location = (-380, -180)
    nt.links.new(tc.outputs["Window"], sep.inputs["Vector"])

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.location = (-120, -180)
    ramp.color_ramp.interpolation = "B_SPLINE"
    e0 = ramp.color_ramp.elements[0]
    e0.position = 0.06
    e0.color = hex_rgba("fff6df")  # warm luminous cream at bottom
    e1 = ramp.color_ramp.elements[1]
    e1.position = 0.94
    e1.color = hex_rgba("89ddf2")  # crisp pastel sky cyan-blue at top
    e_mid = ramp.color_ramp.elements.new(0.50)
    e_mid.color = hex_rgba("f4fbf9")  # airy white-sky horizon
    nt.links.new(sep.outputs["Y"], ramp.inputs["Fac"])

    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.location = (200, -180)
    bg_cam.inputs["Strength"].default_value = 3.2
    nt.links.new(ramp.outputs["Color"], bg_cam.inputs["Color"])
    nt.links.new(bg_cam.outputs["Background"], mix_sh.inputs[2])

    # --- B. Directional Golden Afternoon Sun (Strongly Illuminating Left-Front Face, Sculpting Right Face!) ---
    sun_data = bpy.data.lights.new("Key_Sun", type="SUN")
    sun_data.energy = 7.4
    sun_data.color = (1.0, 0.93, 0.78)
    sun_data.angle = radians(2.8)
    sun_obj = bpy.data.objects.new("Key_Sun", sun_data)
    # Angled cleanly from left-front-top so left wall (-X) glows warm & right wall (-Y) gets sculptural shadow!
    sun_dir = Vector((0.88, 0.22, -0.78)).normalized()
    sun_obj.rotation_euler = sun_dir.to_track_quat("-Z", "Y").to_euler()
    COL_CAMERA_LIGHTS.objects.link(sun_obj)

    # --- C. Soft Warm Rim Area Light (Back-Right) for Glazed Toy Highlights ---
    rim_data = bpy.data.lights.new("Rim_Warm_Area", type="AREA")
    rim_data.energy = 480.0
    rim_data.color = (1.0, 0.92, 0.76)
    rim_data.size = 6.5
    rim_obj = bpy.data.objects.new("Rim_Warm_Area", rim_data)
    rim_obj.location = (6.8, 6.4, 6.8)
    rim_dir = Vector((0.0, 0.0, 0.4)) - rim_obj.location
    rim_obj.rotation_euler = rim_dir.to_track_quat("-Z", "Y").to_euler()
    COL_CAMERA_LIGHTS.objects.link(rim_obj)

    # --- D. Subtle Cool-Aqua Fill on Left-Front (Makes Water Cutaway Sparkle Without Flattening Shadows!) ---
    fill_data = bpy.data.lights.new("Fill_Aqua_Area", type="AREA")
    fill_data.energy = 165.0
    fill_data.color = (0.78, 0.97, 1.0)
    fill_data.size = 7.5
    fill_obj = bpy.data.objects.new("Fill_Aqua_Area", fill_data)
    fill_obj.location = (-8.5, -3.5, 2.8)
    fill_dir = Vector((-1.2, -1.2, -0.6)) - fill_obj.location
    fill_obj.rotation_euler = fill_dir.to_track_quat("-Z", "Y").to_euler()
    COL_CAMERA_LIGHTS.objects.link(fill_obj)

    # --- E. Isometric-Telephoto Tilt-Shift Macro Camera ---
    focus_empty = bpy.data.objects.new("Camera_Focus_Target", None)
    focus_empty.location = (0.05, 0.05, 0.22)
    COL_CAMERA_LIGHTS.objects.link(focus_empty)

    cam_data = bpy.data.cameras.new("Diorama_Camera")
    cam_data.lens = 84.0
    cam_data.sensor_width = 36.0
    cam_data.dof.use_dof = True
    cam_data.dof.focus_object = focus_empty
    cam_data.dof.aperture_fstop = 0.85  # dreamy miniature tilt-shift macro blur!

    cam_obj = bpy.data.objects.new("Diorama_Camera", cam_data)
    cam_obj.location = (-14.0, -14.0, 12.8)
    look_target = Vector((0.0, 0.0, -0.18))
    cam_obj.rotation_euler = (look_target - cam_obj.location).to_track_quat("-Z", "Y").to_euler()
    COL_CAMERA_LIGHTS.objects.link(cam_obj)
    scene.camera = cam_obj


def configure_render(samples=128, res=1024, device="CPU"):
    scene.render.engine = "CYCLES"
    scene.cycles.device = device
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.015
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 10
    scene.cycles.transparent_max_bounces = 8
    scene.cycles.volume_bounces = 2

    scene.render.resolution_x = res
    scene.render.resolution_y = res
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(RENDER_PATH)

    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Punchy"
    except Exception:
        try:
            scene.view_settings.look = "AgX - Medium High Contrast"
        except Exception:
            pass
    scene.view_settings.exposure = 0.28

    # Subtle Dreamy Miniature Photography Fog Glow in Compositor (Blender 5.3 compatible!)
    try:
        scene.use_nodes = True
        ct = scene.compositing_node_group if hasattr(scene, "compositing_node_group") and scene.compositing_node_group else scene.node_tree
        if ct is not None:
            ct.nodes.clear()
            rl = ct.nodes.new("CompositorNodeRLayers")
            rl.location = (-200, 0)
            glare = ct.nodes.new("CompositorNodeGlare")
            glare.location = (120, 0)
            glare.glare_type = "FOG_GLOW"
            if hasattr(glare, "quality"):
                glare.quality = "HIGH"
            if "Threshold" in glare.inputs:
                glare.inputs["Threshold"].default_value = 1.6
            elif hasattr(glare, "threshold"):
                glare.threshold = 1.6
            if "Mix" in glare.inputs:
                glare.inputs["Mix"].default_value = -0.65
            elif hasattr(glare, "mix"):
                glare.mix = -0.65
            if "Size" in glare.inputs:
                glare.inputs["Size"].default_value = 7
            elif hasattr(glare, "size"):
                glare.size = 7
            comp = ct.nodes.new("CompositorNodeComposite")
            comp.location = (420, 0)
            ct.links.new(rl.outputs["Image"], glare.inputs["Image"])
            ct.links.new(glare.outputs["Image"], comp.inputs["Image"])
    except Exception as ex:
        print("Compositor Fog Glow skipped:", ex)


def main():
    build_terrain_base()
    build_water_and_pond()
    build_cottage()
    placed_cobbles = build_bridge_paths_and_props()
    build_foliage_and_flowers(placed_cobbles)
    setup_world_lighting_and_camera()
    configure_render(samples=128, res=1024, device="CPU")

    ART_DIR.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_PATH))
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
