"""Build the editable miniature and export the two meshes consumed by the demos.

Run from any directory: Blender -b --python art/build_island.py
"""
from math import cos, pi, sin, tau
from pathlib import Path
from random import Random

import bpy
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "godot-demo" / "assets"
RNG = Random(7113)

bpy.ops.wm.read_factory_settings(use_empty=True)


def srgb(channel):
    return ((channel + 0.055) / 1.055) ** 2.4 if channel > 0.04045 else channel / 12.92


def material(name, hex_color, roughness=.59, metallic=0):
    value = tuple(srgb(int(hex_color[i:i + 2], 16) / 255) for i in (0, 2, 4))
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*value, 1)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = mat.diffuse_color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return mat


def palette(stem, colors, roughness=.59):
    return [material(f"{stem} {index + 1}", color, roughness) for index, color in enumerate(colors)]


turfs = palette("Orchard ground", ["739c36", "7da73a", "86ae41", "92b54b", "a2be55"])
leaves = palette("Lacquered foliage", ["355d25", "48782b", "578831", "699e39", "7caf43", "90bd4e"], .39)
stones = palette("Riverstone", ["8a8b71", "aaa78a", "777d69", "c1baa0"])
pavers = palette("Ochre sandstone", ["ca9c5e", "d7b578", "e3c48d", "cba975", "b98b56"])
ledge = palette("Clay ledge", ["a06d4c", "aa7854", "b8845b", "8d6248", "ba8968"])
tiles = palette("Glazed terracotta", ["b6412b", "cd5535", "d76743", "a93629", "e47c4a"], .31)
petals = palette("Painted petals", ["fff0cb", "e79281", "fabba8", "f1cf66"], .5)
timber = material("Red lacquer", "9d4433", .42)
dark = material("Dark cedar", "5f3e30")
plaster = material("Warm plaster", "f5dfae")
brass = material("Brushed brass", "dba54d", .33, .3)
sea = material("Deep jade sea", "3297a4", .5)
shoal = material("Turquoise shallows", "59b9b4", .46)
sand = material("Honey sand", "e7c17e")
foam = material("Sea foam", "bcdfce", .55)
fruit = material("Vermilion fruit", "d95f42", .38)


def finish(obj, name, mat):
    obj.name = name
    obj.data.materials.append(mat)
    return obj


def smooth(obj):
    for face in obj.data.polygons:
        face.use_smooth = True
    return obj


def box(name, xyz, dims, mat, bevel=.08, turn=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=xyz)
    obj = finish(bpy.context.object, name, mat)
    obj.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        modifier = obj.modifiers.new("Rounded edges", "BEVEL")
        modifier.width = bevel
        modifier.segments = 3
        modifier = obj.modifiers.new("Face normals", "WEIGHTED_NORMAL")
        modifier.keep_sharp = True
    obj.rotation_euler.z = turn
    return obj


def ellipsoid(name, xyz, scale, mat, detail=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=detail, ring_count=12, radius=1, location=xyz)
    obj = smooth(finish(bpy.context.object, name, mat))
    obj.scale = scale
    return obj


def column(name, bottom, top, r1, r2, mat, bevel=.035):
    a, b = Vector(bottom), Vector(top)
    direction = b - a
    bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=r1, radius2=r2, depth=direction.length, location=(a + b) / 2)
    obj = smooth(finish(bpy.context.object, name, mat))
    obj.rotation_euler = direction.to_track_quat("Z", "Y").to_euler()
    if bevel:
        modifier = obj.modifiers.new("Rolled rim", "BEVEL")
        modifier.width = bevel
        modifier.segments = 3
        obj.modifiers.new("Face normals", "WEIGHTED_NORMAL")
    return obj


def mesh(name, verts, faces, mat):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    return finish(obj, name, mat)


def coast(angle, half_x, half_y):
    power = .64
    x, y = cos(angle), sin(angle)
    ripple = 1 + .045 * sin(3 * angle + .3) + .027 * cos(6 * angle + .2) + .013 * sin(11 * angle)
    return ((1 if x >= 0 else -1) * abs(x) ** power * half_x * ripple,
            (1 if y >= 0 else -1) * abs(y) ** power * half_y * ripple)


def island_layer(name, half_x, half_y, base, top, top_materials, sides, center=(0, 0)):
    steps = 112
    contour = [coast(tau * i / steps, half_x, half_y) for i in range(steps)]
    verts = [(center[0] + x * radius, center[1] + y * radius, z)
             for radius, z in [(1, base), (1, top - .095), (.982, top)]
             for x, y in contour]
    faces = []
    for ring in range(2):
        for i in range(steps):
            j = (i + 1) % steps
            faces.append((ring * steps + i, ring * steps + j, (ring + 1) * steps + j, (ring + 1) * steps + i))
    faces.append(tuple(range(2 * steps, 3 * steps)))
    obj = mesh(name, verts, faces, top_materials[0])
    for mat in sides:
        obj.data.materials.append(mat)
    for i, face in enumerate(obj.data.polygons):
        if i < steps * 2:
            face.material_index = 1 + (i // 3 % len(sides))
            face.use_smooth = True
    return obj


def wedge_roof(x, y, z, width, depth):
    # Each tile has a curved transverse section and a swept eave.
    rows = 5
    cols = 6
    verts = []
    for layer in range(2):
        for row in range(rows):
            s = row / (rows - 1)
            for c in range(cols):
                t = c / (cols - 1)
                arch = .12 * sin(pi * t)
                verts.append((x + (t - .5) * width, y + s * depth,
                              z + arch + s * .36 + .16 * (1 - s) ** 4 - layer * .075))
    faces = []
    count = rows * cols
    for row in range(rows - 1):
        for c in range(cols - 1):
            i = row * cols + c
            faces.extend([(i, i + 1, i + 1 + cols, i + cols),
                          (count + i + cols, count + i + cols + 1, count + i + 1, count + i)])
    edge = [*range(cols), *[i * cols + cols - 1 for i in range(1, rows)],
            *range(count - 2, count - cols - 1, -1), *[i * cols for i in range(rows - 2, 0, -1)]]
    for i, j in zip(edge, edge[1:] + edge[:1]):
        faces.append((j, i, i + count, j + count))
    return smooth(mesh("Swept ceramic roof tile", verts, faces, RNG.choice(tiles)))


def shrine(x, y):
    box("Chamfered foundation", (x, y, .18), (5.4, 3.5, .36), stones[1], .19)
    box("Plinth border", (x, y, .32), (5.03, 3.25, .19), pavers[1], .09)
    for i in range(3):
        box("Sandstone step", (x, y - 1.67 - i * .37, .28 - i * .087), (2.4 + i * .27, .63, .16), stones[i], .075)
    box("Ivory shrine wall", (x, y + .93, 1.37), (4.64, 1.12, 2.15), plaster, .12)
    for side in (-1, 1):
        for back in (-1, 1):
            px, py = x + side * 1.98, y + back * 1.05
            box("Foundation shoe", (px, py, .53), (.54, .54, .26), stones[2])
            column("Rounded lacquer post", (px, py, .62), (px, py, 2.58), .18, .17, timber)
            box("Cap bracket", (px, py, 2.43), (.61, .55, .18), dark)
            box("Gold collar", (px, py, 2.29), (.36, .34, .075), brass, .02)
        for i in range(4):
            box("Carved lattice slat", (x + side * (1.0 + i * .18), y + .344, 1.44), (.068, .08, .68), dark, .02)
        box("Window sill", (x + side * 1.28, y + .30, 1.14), (.86, .19, .11), timber, .035)
        lx = x + side * 1.44
        ellipsoid("Paper lantern", (lx, y - 1.21, 2.06), (.22, .20, .28), petals[3])
        column("Lantern tassel", (lx, y - 1.21, 1.66), (lx, y - 1.21, 1.88), .033, .063, timber)
        for z in (1.86, 2.27):
            column("Lantern cap", (lx, y - 1.21, z - .036), (lx, y - 1.21, z + .036), .14, .14, brass)
    box("Front beam", (x, y - 1.04, 2.43), (4.75, .27, .26), timber, .075)
    for i in range(11):
        bx = x + (i - 5) * .395
        box("Painted frieze block", (bx, y - 1.215, 2.43), (.33, .10, .14), timber, .025)
        box("Brass frieze pin", (bx, y - 1.28, 2.43), (.073, .036, .071), brass, .018)
    for side in (-1, 1):
        for i in range(7):
            rail_x = x + side * (1.54 + i * .35)
            rail_y = y + .55 + .1 * sin(i * .53)
            box("Plaster garden screen", (rail_x, rail_y, .68), (.43, .23, .97), plaster, .10)
            wedge_roof(rail_x, rail_y - .28, 1.11 + .12 * sin(i * .57), .45, .48)
        lx, ly = x + side * 2.0, y - 2.15
        for z, width in [(.13,.64),(.26,.49),(.40,.35),(.75,.55)]:
            box("Carved stone lantern tier", (lx,ly,z), (width,width,.20), stones[2], .06)
        ellipsoid("Honey lantern window", (lx,ly,.57), (.21,.20,.15), petals[3])
        for corner in (-1,1):
            for back in (-1,1):
                column("Stone lantern stile", (lx+corner*.18,ly+back*.18,.47), (lx+corner*.18,ly+back*.18,.72),.032,.032,stones[2],.012)
        ellipsoid("Stone lantern finial", (lx,ly,.91), (.12,.12,.11), stones[1])

    box("Roof fascia", (x, y, 2.63), (5.50, 3.33, .20), dark, .13)
    for i in range(15):
        tx = x + (i - 7) * .36
        end_lift = abs((i - 7) / 7) ** 5 * .34
        for row in range(3):
            wedge_roof(tx, y - 1.79 + row * .58, 2.66 + row * .29 + end_lift, .39, .70)
            wedge_roof(tx, y + .05 + row * .55, 3.29 - row * .23 + end_lift, .39, .67)
    column("Ceramic ridge", (x - 2.67, y + .23, 3.54), (x + 2.67, y + .23, 3.54), .11, .11, tiles[3])
    for side in (-1, 1):
        ellipsoid("Gilded finial", (x + side * 2.57, y + .23, 3.75), (.19, .19, .31), brass)
    box("Carved plaque", (x, y - 1.21, 2.41), (1.0, .12, .35), dark, .07)
    box("Gold emblem", (x, y - 1.285, 2.41), (.19, .056, .19), brass, .036).rotation_euler.y = pi / 4
    column("Incense bowl foot", (x, y - .82, .43), (x, y - .82, .65), .36, .30, dark)
    column("Incense bowl", (x, y - .82, .63), (x, y - .82, .84), .27, .48, brass)


def tree(x, y, scale=1):
    column("Tapered trunk", (x, y, .01), (x + .12 * scale, y, 1.6 * scale), .34 * scale, .19 * scale, dark)
    for direction in (-1, 1):
        column("Carved branch", (x, y, .83 * scale), (x + direction * .58 * scale, y + .12, 1.71 * scale), .13 * scale, .054 * scale, dark)
        ellipsoid("Root flare", (x + direction * .21 * scale, y, .07), (.34 * scale, .22 * scale, .12), dark)
    ellipsoid("Inner foliage", (x, y, 1.76 * scale), (1.11 * scale, .95 * scale, .86 * scale), leaves[1])
    for i in range(7):
        turn = tau * i / 7 + RNG.uniform(-.24,.24)
        radius = RNG.uniform(.45,.74) * scale
        center = (x + cos(turn) * radius, y + sin(turn) * radius, RNG.uniform(1.7,2.18) * scale)
        ellipsoid("Rounded foliage cluster", center, (.68 * scale, .61 * scale, .63 * scale), RNG.choice(leaves[1:]))
        if i % 2 == 0:
            fx, fy, fz = center[0] + cos(turn) * .53 * scale, center[1] + sin(turn) * .49 * scale, center[2] - .24 * scale
            ellipsoid("Glazed fruit", (fx, fy, fz), (.15 * scale, .15 * scale, .16 * scale), fruit, 12)
            ellipsoid("Fruit leaf", (fx + .04, fy, fz + .15 * scale), (.11 * scale, .045 * scale, .037), leaves[4], 10)
    ellipsoid("Upper crown", (x - .19 * scale, y + .10 * scale, 2.44 * scale), (.73 * scale, .68 * scale, .57 * scale), leaves[4])
    for i in range(19):
        a = i * 2.39996
        radius = (.29 + (i % 5) * .17) * scale
        z = (2.67 + .21 * cos(radius / scale * 1.95)) * scale
        leaf = ellipsoid("Painted canopy leaf", (x + radius * cos(a), y + radius * sin(a), z),
                         (.24 * scale, .114 * scale, .064 * scale), leaves[2 + i % 4], 12)
        leaf.rotation_euler = (.14 * sin(a), .35, a)



def garden_patch(x, y, width, depth, color):
    for i in range(3):
        ellipsoid("Painted meadow patch", (x + (i - 1) * width * .29, y + sin(i) * .21, -.010),
                  (width * .44, depth * .50, .027), color, 20)


def flower(x, y, petal, size):
    column("Flower stalk", (x, y, 0), (x, y, .16 * size), .018, .014, leaves[2], 0)
    for direction in (-1, 1):
        leaf = ellipsoid("Flower leaf", (x + .08 * direction * size, y, .079 * size), (.10 * size, .033 * size, .028 * size), leaves[3], 10)
        leaf.rotation_euler.y = direction * -.3
    for i in range(5):
        angle = tau * i / 5
        ellipsoid("Rounded blossom petal", (x + cos(angle) * .077 * size, y + sin(angle) * .077 * size, .17 * size),
                  (.055 * size, .055 * size, .031 * size), petal, 10)
    ellipsoid("Flower center", (x, y, .19 * size), (.046 * size, .048 * size, .033 * size), petals[3], 10)


def shoreline():
    box("Jade water base", (0, 0, -1.59), (110, 110, .10), sea, .015)
    island_layer("Shallows", 18.6, 17.5, -1.54, -1.44, [shoal], [sea])
    island_layer("Beach", 16.05, 15.25, -1.47, -1.03, [sand], [pavers[0], sand])
    island_layer("Cut earth", 14.29, 14.21, -1.11, -.10, ledge, ledge)
    island_layer("Grassy rim", 14.34, 14.25, -.20, 0, [turfs[1]], [turfs[0], leaves[2]])
    for i in range(43):
        angle = i * tau / 43
        x, y = coast(angle, 14.33, 14.25)
        rock = box("Scalloped shoreline block", (x, y, -.62), (RNG.uniform(1.0,1.57), .53, RNG.uniform(.65,.94)),
                   RNG.choice(ledge), .23, angle + pi / 2)
        rock.rotation_euler.x = RNG.uniform(-.13,.13)
    for i in range(110):
        angle = i * tau / 110 + RNG.uniform(-.06,.06)
        x, y = coast(angle, RNG.uniform(16.6,19.4), RNG.uniform(16,18.7))
        if i % 7:
            wave = ellipsoid("Painted wavelet", (x, y, -1.416 if abs(x) < 18 else -1.526),
                             (RNG.uniform(.12,.45), RNG.uniform(.021,.041), .012), foam, 10)
            wave.rotation_euler.z = RNG.uniform(-.21,.21)


def environment():
    shoreline()
    shrine(0, 10.5)
    for side in (-1, 1):
        for row in range(2):
            x, y = side * (6.78 + row * .26), 10.1 + 1.55 * row
            box("Raised earthen hill", (x, y, .18 + row * .16), (5.9, 2.62, .49 + row * .32), ledge[row], .22)
            box("Sod lip", (x, y, .45 + row * .31), (6.02, 2.72, .23), turfs[2 + row], .17)
        for i in range(6):
            tree(side * (8.8 + RNG.uniform(.2,2.75)), -10.8 + i * 4.5 + RNG.uniform(-.75,.75), RNG.uniform(.80,1.30))
    for row in range(33):
        y = -12.3 + row * .69
        for i in range(4):
            x = (i - 1.5) * .72 + .55 * sin(y * .35) + (row % 2) * .16
            box("Hand-set pathway stone", (x, y + RNG.uniform(-.11,.11), .025),
                (RNG.uniform(.59,.78), RNG.uniform(.48,.69), RNG.uniform(.11,.18)), RNG.choice(pavers), .115, RNG.uniform(-.12,.12))
    for i in range(59):
        side = 1 if i % 2 else -1
        x, y = side * RNG.uniform(2.6,12.8), RNG.uniform(-12.4,8.5)
        if -9.6 < x < -5.1 and -4.2 < y < -.20:
            continue
        garden_patch(x, y, RNG.uniform(.9,2.2), RNG.uniform(.52,1.15), RNG.choice(turfs[2:]))
        if i % 3 == 0:
            for j in range(3):
                scale = RNG.uniform(.18,.38)
                stone = ellipsoid("Painted field stone", (x + j * .25, y + sin(j) * .28, scale * .48),
                                  (scale * 1.3, scale, scale * .82), RNG.choice(stones))
                stone.rotation_euler.z = RNG.uniform(0,tau)
        else:
            for j in range(RNG.randint(2,4)):
                flower(x + RNG.uniform(-.44,.44), y + RNG.uniform(-.42,.42), petals[i % 4], RNG.uniform(.75,1.25))
    x, y = -7.25, -2.15
    island_layer("Lotus pond stone rim", 2.19, 1.86, -.09, .153, [stones[1]], stones, (x,y))
    island_layer("Lotus pond water", 2.00, 1.67, .05, .171, [shoal], [sea], (x,y))
    for i in range(14):
        a = i * tau / 14
        rx, ry = coast(a, 2.1, 1.78)
        size = RNG.uniform(.20,.34)
        ellipsoid("Pond rim pebble", (x + rx, y + ry, .13), (size, size * .81, size * .69), RNG.choice(stones))
    for px, py in [(-8.1,-1.7),(-6.5,-2.4),(-7.3,-3.0),(-7,-1.3)]:
        ellipsoid("Lotus pad", (px, py, .182), (.33, .24, .024), leaves[2])
        for i in range(7):
            a = i * tau / 7
            petal = ellipsoid("Lotus petal", (px + .09 * cos(a), py + .09 * sin(a), .235),
                              (.12, .050, .04), petals[1 + i % 2], 12)
            petal.rotation_euler.z = a
        ellipsoid("Lotus heart", (px, py, .274), (.062,.062,.049), petals[3])
    for cx,cy in [(-3.7,7.45),(3.7,7.52),(-9.5,-1.2),(-5.25,-2.0)]:
        for i in range(11):
            a = i * 2.39996
            r = .17 + i * .07
            flower(cx + r*cos(a), cy + r*sin(a), petals[(i//2) % 3], RNG.uniform(1.04,1.74))
    for side in (-1,1):
        for i in range(4):
            x, y = side * (5.8+i*.72), 9.45 + .15*sin(i)
            ellipsoid("Terrace shrub", (x,y,.78), (.51,.39,.38), leaves[3+i%2])
            ellipsoid("Terrace shrub tips", (x-.12,y+.07,1.03), (.28,.23,.18), leaves[4])
    for x, y in [(-2.72,-9.2),(2.82,-9.25),(-8.7,-4.1),(-9.2,-3.95)]:
        column("Glazed planter", (x,y,.03), (x,y,.47), .23,.30,shoal)
        column("Planter collar", (x,y,.38), (x,y,.47), .30,.32,plaster)
        for i in range(5):
            a = i * tau/5
            ellipsoid("Planter leaves", (x+.16*cos(a),y+.16*sin(a),.51),(.19,.12,.15),leaves[2],12)
            ellipsoid("Planter flower", (x+.15*cos(a),y+.15*sin(a),.62+.09*(i%2)),(.105,.102,.09),petals[2],12)
    for i in range(8):
        box("Cedar jetty plank", (11.1 + i * .54, -9.1, -.025 - i * .025), (.49, 1.52, .17), dark if i % 3 == 0 else ledge[1], .055)
        if i % 2 == 0:
            for side in (-1, 1):
                column("Jetty piling", (11.1 + i * .54, -9.1 + side * .64, -1.51),
                       (11.1 + i * .54, -9.1 + side * .64, .24), .105, .13, dark)


def named_group(name, xyz=(0,0,0)):
    node = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(node)
    node.location = xyz
    return node


def parent_at(obj, anchor):
    bpy.context.view_layer.update()
    local = anchor.matrix_world.inverted() @ obj.matrix_world
    obj.parent = anchor
    obj.matrix_parent_inverse = Matrix.Identity(4)
    obj.matrix_basis = local


def hero():
    coat = material("Grass-green robe", "627f2d", .44)
    trim = material("Ivory silk", "f6dda5", .61)
    skin = material("Painted bisque", "edab78", .49)
    boots = material("Leather", "624430", .51)
    hair = material("Chestnut hair", "794427", .45)
    eyes = material("Inked eyes", "362521", .30)
    blush = material("Rosy cheeks", "dc8c64", .56)
    steel = material("Polished sword", "b0d9e1", .28, .21)
    cape = material("Scarlet silk", "b65739", .57)
    base = named_group("Disciple")
    chest = named_group("Body")
    parent_at(chest, base)
    parts = [
        ellipsoid("Robe", (0,0,.88), (.47,.375,.63), coat),
        ellipsoid("Upper coat", (0,0,1.37), (.40,.32,.38), coat),
        ellipsoid("Silk collar", (0,-.288,1.43), (.29,.067,.20), trim),
        ellipsoid("Leather belt", (0,0,.95), (.483,.384,.09), boots),
        box("Etched brass buckle", (0,-.386,.961), (.22,.07,.15), brass,.04),
        ellipsoid("Head", (0,-.055,1.94), (.468,.41,.45), skin),
        ellipsoid("Hair cap", (0,.06,2.11), (.48,.39,.33), hair),
        ellipsoid("Green cap", (0,.13,2.26), (.49,.43,.25), coat),
        ellipsoid("Folded cap tail", (.08,.41,2.27), (.27,.32,.15), coat),
    ]
    for side in (-1,1):
        parts += [
            ellipsoid("Pointed ear", (side*.431,-.03,1.98), (.115,.086,.13), skin),
            ellipsoid("Inlaid eye", (side*.15,-.443,2.0), (.041,.025,.060), eyes),
            ellipsoid("Blush", (side*.267,-.383,1.918), (.060,.017,.030), blush),
            ellipsoid("Hair lock", (side*.27,-.31,2.19), (.183,.15,.118), hair),
        ]
    parts += [
        ellipsoid("Button nose", (0,-.47,1.936), (.053,.038,.043), skin),
        ellipsoid("Small smile", (0,-.425,1.848), (.055,.017,.018), eyes),
        ellipsoid("Left sleeve", (-.43,-.02,1.26), (.19,.174,.34), coat),
        ellipsoid("Left mitten", (-.49,-.051,1.0), (.127,.116,.139), skin),
    ]
    for obj in parts:
        parent_at(obj,chest)
    for side, name in [(-1,"LeftFoot"),(1,"RightFoot")]:
        pivot = named_group(name,(side*.22,0,.58))
        parent_at(pivot,chest)
        for obj in [
            ellipsoid("Trouser leg", (side*.22,0,.39), (.165,.17,.26), trim),
            ellipsoid("Rounded boot", (side*.22,-.084,.18), (.181,.26,.17), boots),
            ellipsoid("Boot strap", (side*.22,-.113,.252), (.18,.21,.047), brass),
        ]:
            parent_at(obj,pivot)
    arm = named_group("SwordArm",(.39,0,1.46))
    parent_at(arm,chest)
    for obj in [
        ellipsoid("Sword sleeve", (.48,-.055,1.23), (.18,.17,.32), coat),
        ellipsoid("Sword hand", (.58,-.18,1.0), (.125,.127,.128), skin),
        column("Sword grip", (.57,-.105,.89), (.59,-.275,1.11), .046,.051, boots),
        ellipsoid("Sword guard", (.59,-.27,1.10), (.237,.077,.073), brass),
        column("Fullered blade", (.59,-.30,1.12), (.63,-.83,1.77), .119,.079, steel, .022),
        column("Sword point", (.63,-.83,1.77), (.64,-1.01,1.98), .079,.003, steel, .012),
    ]:
        parent_at(obj,arm)
    scarf = named_group("Scarf",(0,.30,1.45))
    parent_at(scarf,chest)
    parent_at(ellipsoid("Silk ribbon", (0,.47,1.41), (.14,.26,.078), cape),scarf)
    return base


def objects_under(root):
    return [root,*root.children_recursive]


def export(path, objects):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(path), use_selection=True, export_apply=True, export_yup=True)


environment()
world_objects = list(bpy.context.scene.objects)
character = hero()
OUT.mkdir(parents=True, exist_ok=True)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "art" / "miniature-island.blend"))
export(OUT / "miniature-island.glb", world_objects)
export(OUT / "island-disciple.glb", objects_under(character))
