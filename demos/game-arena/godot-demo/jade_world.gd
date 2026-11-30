extends "res://world.gd"

const NAVY := Color("#26335c")
const HAIR := Color("#3b2949")
const BLUE := Color("#2178d4")
const SKY_BLUE := Color("#4caaee")
const CREAM := Color("#ffe4b1")
const ORANGE := Color("#ffb544")
const SKIN := Color("#ffb77e")
const CORAL := Color("#e65a58")
const BARK := Color("#89466b")
const MINT := Color("#57eac0")
const ICE := Color("#9feaff")
const ROSE := [Color("#ed7090"), Color("#f99b91"), Color("#ffb693")]
const LEAVES := [Color("#239171"), Color("#38ab77"), Color("#71cb60")]
const STONES := [Color("#515b8e"), Color("#6a79a5"), Color("#91a7ca")]

static func ball(parent: Node3D, color: Color, pos: Vector3, dimensions: Vector3, glow: float = 0.0) -> MeshInstance3D:
	var shape := SphereMesh.new()
	shape.radius = 1
	shape.height = 2
	shape.radial_segments = 28
	shape.rings = 16
	var result := part(parent, shape, material(color, glow), pos)
	result.scale = dimensions
	return result

static func drum(parent: Node3D, color: Color, pos: Vector3, top: float, bottom: float, depth: float) -> MeshInstance3D:
	return cylinder(parent, color, top, bottom, depth, 32, pos)

static func trim(parent: Node3D, color: Color, radius: float, tube: float, y: float) -> MeshInstance3D:
	var shape := TorusMesh.new()
	shape.inner_radius = radius - tube
	shape.outer_radius = radius + tube
	shape.rings = 48
	shape.ring_segments = 12
	return part(parent, shape, material(color, 0.13), Vector3.UP * y)

static func jade_sword(parent: Node3D, luminous: bool = false) -> void:
	var color := MINT if luminous else ICE
	var glow := 0.35 if luminous else 0.14
	ball(parent, color, Vector3(0, 0.63, 0), Vector3(0.19, 0.72, 0.071), glow)
	ball(parent, CREAM if luminous else Color("#ddfbff"), Vector3(-0.055, 0.59, 0.058), Vector3(0.043, 0.47, 0.023), glow)
	ball(parent, ORANGE, Vector3(0, 0.12, 0), Vector3(0.29, 0.095, 0.095))
	drum(parent, NAVY, Vector3(0, -0.075, 0), 0.062, 0.082, 0.29)
	ball(parent, ORANGE, Vector3(0, -0.24, 0), Vector3.ONE * 0.093)
	ball(parent, BLUE, Vector3(0, 0.117, 0.077), Vector3(0.082, 0.074, 0.038))

static func jade_player(parent: Node3D, palette: Dictionary = {}) -> Dictionary:
	var coat: Color = palette.get("blue", BLUE)
	var fabric: Color = palette.get("sky", SKY_BLUE)
	var trim_color: Color = palette.get("gold", ORANGE)
	var boot_color: Color = palette.get("navy", NAVY)
	var hair_color: Color = palette.get("hair", HAIR)
	var root := group(parent, ground(SPAWN.x, SPAWN.y))
	root.name = "CloudDisciple"
	var model := group(root)
	ball(model, coat, Vector3(0, 0.91, 0), Vector3(0.60, 0.68, 0.46))
	ball(model, fabric, Vector3(0, 1.36, 0), Vector3(0.52, 0.46, 0.39))
	ball(model, CREAM, Vector3(0, 1.38, 0.31), Vector3(0.33, 0.30, 0.11))
	ball(model, boot_color, Vector3(0, 0.96, 0), Vector3(0.59, 0.125, 0.46))
	ball(model, trim_color, Vector3(0, 0.96, 0.425), Vector3(0.145, 0.12, 0.065))
	var head := group(model, Vector3(0, 1.99, 0.04))
	ball(head, SKIN, Vector3(0, 0, 0.06), Vector3(0.45, 0.43, 0.40))
	ball(head, hair_color, Vector3(0, 0.15, -0.12), Vector3(0.49, 0.42, 0.43))
	ball(head, coat, Vector3(0, 0.465, -0.24), Vector3(0.23, 0.072, 0.22))
	ball(head, hair_color, Vector3(0, 0.62, -0.25), Vector3(0.22, 0.20, 0.21))
	ball(head, trim_color, Vector3(0, 0.43, -0.12), Vector3(0.205, 0.056, 0.20))
	ball(head, hair_color, Vector3(-0.19, 0.21, 0.25), Vector3(0.27, 0.16, 0.19)).rotation.z = 0.42
	ball(head, hair_color, Vector3(0.20, 0.28, 0.19), Vector3(0.20, 0.13, 0.21)).rotation.z = -0.34
	for side in [-1.0, 1.0]:
		ball(head, SKIN, Vector3(side * 0.43, -0.025, 0), Vector3(0.10, 0.135, 0.09))
		ball(head, boot_color, Vector3(side * 0.148, -0.015, 0.424), Vector3(0.045, 0.067, 0.023))
		ball(head, hair_color, Vector3(side * 0.153, 0.077, 0.420), Vector3(0.078, 0.025, 0.025)).rotation.z = side * 0.14
		ball(head, CORAL, Vector3(side * 0.27, -0.104, 0.371), Vector3(0.061, 0.038, 0.021))
	ball(head, SKIN, Vector3(0, -0.082, 0.458), Vector3(0.061, 0.045, 0.051))
	ball(head, BARK, Vector3(0, -0.175, 0.414), Vector3(0.075, 0.021, 0.015))
	var legs: Array[Node3D] = []
	for x in [-0.25, 0.25]:
		var leg := group(model, Vector3(x, 0.50, 0))
		ball(leg, boot_color, Vector3(0, -0.21, 0.055), Vector3(0.23, 0.25, 0.30))
		ball(leg, fabric, Vector3(0, -0.14, -0.025), Vector3(0.21, 0.11, 0.24))
		legs.append(leg)
	var arm := group(model, Vector3(0.48, 1.47, 0.06))
	ball(arm, coat, Vector3(0.08, -0.19, 0), Vector3(0.23, 0.36, 0.24)).rotation.z = 0.38
	ball(arm, trim_color, Vector3(0.10, -0.025, 0), Vector3(0.24, 0.15, 0.25))
	ball(arm, SKIN, Vector3(0.21, -0.43, 0.08), Vector3(0.17, 0.16, 0.155))
	var grip := group(arm, Vector3(0.21, -0.43, 0.076))
	grip.rotation = Vector3(1.18, 0.12, -0.54)
	jade_sword(grip)
	ball(model, coat, Vector3(-0.52, 1.27, 0.05), Vector3(0.23, 0.37, 0.24)).rotation.z = -0.36
	ball(model, trim_color, Vector3(-0.55, 1.44, 0.06), Vector3(0.24, 0.15, 0.25))
	ball(model, SKIN, Vector3(-0.67, 1.03, 0.14), Vector3(0.16, 0.15, 0.15))
	var scarf := ball(model, CORAL, Vector3(0.07, 1.44, -0.49), Vector3(0.14, 0.09, 0.41))
	scarf.rotation.y = -0.3
	return {"root": root, "model": model, "arm": arm, "legs": legs, "scarf": scarf}

static func jade_terrain(parent: Node3D) -> void:
	var surface := SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	var grass := Color("#6acb56")
	var shade := Color("#2fa96e")
	var path := Color("#f8c77a")
	var step := 52.0 / 80
	for ix in 80:
		for iz in 80:
			var x := -26 + ix * step
			var z := -26 + iz * step
			var a := ground(x, z)
			var b := ground(x + step, z)
			var c := ground(x, z + step)
			var d := ground(x + step, z + step)
			for point in [a, b, c, b, d, c]:
				var color := grass.lerp(shade, (1 + sin(point.x * 0.36 + point.z * 0.2)) * 0.25)
				var edge := smoothstep(1.55, 2.56, absf(point.x - sin(point.z * 0.23) * 0.7))
				surface.set_color(color.lerp(path, 1 - edge))
				surface.add_vertex(point)
	surface.index()
	surface.generate_normals()
	var paint := material(Color.WHITE)
	paint.vertex_color_use_as_albedo = true
	part(parent, surface.commit(), paint, Vector3.ZERO).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

static func tree(parent: Node3D, data: Vector3, pink: bool) -> void:
	var root := group(parent, ground(data.x, data.y))
	root.scale = Vector3.ONE * data.z
	var palette := ROSE if pink else LEAVES
	drum(root, BARK, Vector3(0, 0.92, 0), 0.16, 0.32, 1.82).rotation.z = 0.12
	ball(root, BARK, Vector3(0.26, 1.38, -0.03), Vector3(0.105, 0.52, 0.13)).rotation.z = -0.64
	ball(root, palette[0], Vector3(0, 1.73, 0), Vector3(1.13, 0.78, 0.92))
	ball(root, palette[1], Vector3(-0.61, 1.91, 0.16), Vector3(0.81, 0.64, 0.75))
	ball(root, palette[1], Vector3(0.57, 2.03, 0.06), Vector3(0.79, 0.72, 0.75))
	ball(root, palette[2], Vector3(-0.16, 2.43, -0.06), Vector3(0.84, 0.65, 0.79))
	if pink:
		for fruit in [Vector3(-0.70, 1.8, 0.81), Vector3(0.62, 2.01, 0.73), Vector3(0.09, 2.57, 0.65)]:
			ball(root, CORAL, fruit, Vector3(0.17, 0.17, 0.15))
			ball(root, CREAM, fruit + Vector3(0.043, 0.06, 0.108), Vector3(0.045, 0.04, 0.029))

static func jade_decorate(parent: Node3D) -> void:
	for index in 14:
		var angle := TAU * index / 14.0
		var x := cos(angle) * (32 + index % 3 * 4)
		var z := sin(angle) * (32 + index % 3 * 4)
		ball(parent, STONES[1], Vector3(x, 1.5, z), Vector3(5 + index % 4, 7 + index % 4 * 1.5, 5))
		ball(parent, STONES[2], Vector3(x + 2.5, 0.8, z - 2), Vector3(4.5, 5.3, 4))
		for tuft in 3:
			var pos := Vector3(x + tuft * 2.5, 6 + index % 3 * 2 + tuft % 2, z - 4)
			var cloud := ball(parent, Color("#f0fafb"), pos, Vector3(3.8, 1.1 + tuft % 2 * 0.6, 2.1))
			cloud.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var trees := [
		Vector3(-8, 9, 1.35), Vector3(8, 6, 1.25), Vector3(-7, -7, 1.24), Vector3(7, -10, 1.33),
		Vector3(-6, -14, 1.08), Vector3(8, -2, 0.95), Vector3(-13, -10, 1.5), Vector3(13, -13, 1.54),
		Vector3(-13, 3, 1.25), Vector3(13, 11, 1.34), Vector3(-14, 13, 1.41), Vector3(12, -5, 1.40),
		Vector3(17, -8, 1.5), Vector3(-16, -15, 1.4), Vector3(-4, -19, 1.35), Vector3(5, -19, 1.46),
	]
	for index in trees.size():
		tree(parent, trees[index], index < 6)
	for index in 38:
		var x := sin(index * 2.39996) * (5.75 + index % 9 * 1.55)
		var z := cos(index * 2.39996) * (4.5 + index % 10 * 1.6)
		if absf(x) < 5.3:
			continue
		var root := group(parent, ground(x, z))
		if index % 4 == 0:
			ball(root, STONES[index % 3], Vector3(0, 0.23, 0), Vector3(0.64 + index % 5 * 0.10, 0.46, 0.46))
			ball(root, STONES[(index + 1) % 3], Vector3(0.48, 0.18, 0.31), Vector3(0.45, 0.31, 0.38))
		else:
			ball(root, LEAVES[index % 3], Vector3(0, 0.14, 0), Vector3(0.43, 0.31, 0.31))
			ball(root, LEAVES[(index + 1) % 3], Vector3(0.32, 0.12, 0.10), Vector3(0.25, 0.22, 0.24))
			if index % 3 == 0:
				ball(root, CREAM, Vector3(0.08, 0.39, 0.13), Vector3(0.095, 0.059, 0.095))
				ball(root, ORANGE, Vector3(0.08, 0.43, 0.13), Vector3(0.035, 0.039, 0.035))

static func jade_shrine(parent: Node3D) -> Dictionary:
	var root := group(parent, ground(0, -11))
	root.name = "CloudGate"
	drum(root, STONES[0], Vector3(0, 0.13, 0), 2.52, 2.68, 0.35)
	drum(root, STONES[2], Vector3(0, 0.35, 0), 2.32, 2.44, 0.23)
	trim(root, ORANGE, 2.35, 0.055, 0.47)
	for side in [-1.0, 1.0]:
		var x: float = side * 1.76
		drum(root, CORAL, Vector3(x, 1.67, 0), 0.24, 0.32, 2.75)
		drum(root, ORANGE, Vector3(x, 0.57, 0), 0.35, 0.38, 0.22)
		drum(root, ORANGE, Vector3(x, 2.78, 0), 0.31, 0.32, 0.17)
		ball(root, CORAL, Vector3(x, 2.56, 0.70), Vector3(0.27, 0.35, 0.27))
		trim(group(root, Vector3(x, 2.56, 0.70)), ORANGE, 0.255, 0.032, 0)
		ball(root, NAVY, Vector3(side * 1.21, 3.50, 0), Vector3(1.56, 0.35, 0.86)).rotation.z = side * -0.31
		ball(root, SKY_BLUE, Vector3(side * 1.21, 3.62, 0.20), Vector3(1.56, 0.15, 0.72)).rotation.z = side * -0.31
		ball(root, ORANGE, Vector3(side * 2.49, 3.14, 0.02), Vector3(0.21, 0.16, 0.89))
	box(root, BARK, Vector3(1.06, 0.54, 0.14), Vector3(0, 2.82, 0.94))
	gem(root, ORANGE, 0.18, Vector3(0, 2.81, 1.039))
	drum(root, NAVY, Vector3(0, 0.70, 0), 0.54, 0.73, 0.48)
	var core := gem(root, MINT, 0.48, Vector3(0, 1.44, 0), 0.37)
	core.scale.y = 1.25
	trim(root, MINT, 0.71, 0.042, 1.24)
	return {"root": root, "core": core}

static func jade_crystal(parent: Node3D, x: float, z: float) -> Dictionary:
	var root := group(parent, ground(x, z))
	drum(root, NAVY, Vector3(0, 0.13, 0), 0.54, 0.65, 0.26)
	trim(root, MINT, 0.62, 0.055, 0.17)
	var crystal_mesh := gem(root, MINT, 0.41, Vector3(0, 0.92, 0), 0.36)
	crystal_mesh.scale.y = 1.35
	ball(root, ICE, Vector3(0.48, 0.51, 0.11), Vector3(0.10, 0.16, 0.10), 0.22)
	return {"root": root, "gem": crystal_mesh, "collected": false}

static func jade_target(parent: Node3D, x: float, z: float, ranged: bool) -> Dictionary:
	var root := group(parent, ground(x, z))
	var pigment := BLUE if ranged else CORAL
	var accent := ICE if ranged else ORANGE
	drum(root, NAVY, Vector3(0, 0.18, 0), 0.76, 0.91, 0.35)
	trim(root, accent, 0.80, 0.055, 0.20)
	drum(root, pigment, Vector3(0, 0.82, 0), 0.22, 0.32, 1.15)
	var orb := group(root, Vector3(0, 1.56, 0))
	ball(orb, pigment, Vector3.ZERO, Vector3.ONE * 0.51)
	trim(orb, accent, 0.47, 0.085, 0)
	ball(orb, CREAM, Vector3(0, 0.06, 0.473), Vector3(0.31, 0.14, 0.085))
	for eye in [-0.11, 0.11]:
		ball(orb, NAVY, Vector3(eye, 0.06, 0.544), Vector3(0.043, 0.057, 0.025))
	var orbit := trim(root, accent, 0.66, 0.038, 1.57)
	return {"root": root, "orb": orb, "ring": orbit, "hp": 2, "color": accent}
