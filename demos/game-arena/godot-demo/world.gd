extends RefCounted

const LAND_LIMIT := 23.0
const SPAWN := Vector2(0, 10)
const INK := Color("#252e35")
const WOOD := Color("#673d34")
const GOLD := Color("#e9b66e")
const ROBE := Color("#376a7f")
const SILK := Color("#e3eee0")
const JADE := Color("#89ffe3")
const STONE := Color("#677a74")

static func height(x: float, z: float) -> float:
	var bank := maxf(0, absf(x) - 2)
	return 0.22 * sin(z * 0.32) + 0.10 * cos(x * 0.65 + z * 0.19) \
		+ minf(1.9, bank * 0.13) * (0.65 + 0.35 * sin(z * 0.19 + x * 0.22))

static func ground(x: float, z: float) -> Vector3:
	return Vector3(x, height(x, z), z)

static func group(parent: Node3D, position: Vector3 = Vector3.ZERO) -> Node3D:
	var result := Node3D.new()
	parent.add_child(result)
	result.position = position
	return result

static func material(color: Color, glow: float = 0.0) -> StandardMaterial3D:
	var result := StandardMaterial3D.new()
	result.albedo_color = color
	result.roughness = 0.86
	if glow > 0:
		result.emission_enabled = true
		result.emission = color
		result.emission_energy_multiplier = glow
	return result

static func part(parent: Node3D, geometry: Mesh, mat: Material, pos: Vector3) -> MeshInstance3D:
	var result := MeshInstance3D.new()
	result.mesh = geometry
	result.material_override = mat
	parent.add_child(result)
	result.position = pos
	return result

static func box(parent: Node3D, color: Color, size: Vector3, pos: Vector3) -> MeshInstance3D:
	var geometry := BoxMesh.new()
	geometry.size = size
	return part(parent, geometry, material(color), pos)

static func cylinder(parent: Node3D, color: Color, top: float, bottom: float, length: float, sides: int, pos: Vector3) -> MeshInstance3D:
	var geometry := CylinderMesh.new()
	geometry.top_radius = top
	geometry.bottom_radius = bottom
	geometry.height = length
	geometry.radial_segments = sides
	geometry.rings = 1
	return part(parent, geometry, material(color), pos)

static func gem(parent: Node3D, color: Color, radius: float, pos: Vector3, glow: float = 0.55) -> MeshInstance3D:
	var surface := SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	var corners := [Vector3.RIGHT, Vector3.BACK, Vector3.LEFT, Vector3.FORWARD]
	for index in 4:
		var a: Vector3 = corners[index] * radius
		var b: Vector3 = corners[(index + 1) % 4] * radius
		surface.set_smooth_group(-1)
		for vertex in [a, b, Vector3.UP * radius, b, a, Vector3.DOWN * radius]:
			surface.add_vertex(vertex)
	surface.generate_normals()
	return part(parent, surface.commit(), material(color, glow), pos)

static func ring(parent: Node3D, color: Color, radius: float, pos: Vector3) -> MeshInstance3D:
	var geometry := TorusMesh.new()
	geometry.inner_radius = radius - 0.028
	geometry.outer_radius = radius + 0.028
	geometry.rings = 32
	geometry.ring_segments = 6
	return part(parent, geometry, material(color, 0.55), pos)

static func sword(parent: Node3D, luminous: bool = false) -> void:
	var blade_color := JADE if luminous else SILK
	box(parent, blade_color, Vector3(0.145, 0.96, 0.05), Vector3(0, 0.59, 0))
	var tip := gem(parent, blade_color, 0.1, Vector3(0, 1.06, 0), 0.6 if luminous else 0.0)
	tip.scale = Vector3(0.74, 2.15, 0.30)
	box(parent, GOLD, Vector3(0.38, 0.07, 0.10), Vector3(0, 0.10, 0))
	box(parent, INK, Vector3(0.074, 0.24, 0.076), Vector3(0, -0.06, 0))
	gem(parent, GOLD, 0.075, Vector3(0, -0.19, 0), 0)

static func player(parent: Node3D) -> Dictionary:
	var root := group(parent, ground(SPAWN.x, SPAWN.y))
	root.name = "Swordsman"
	var model := group(root)
	cylinder(model, ROBE, 0.33, 0.55, 0.95, 8, Vector3(0, 0.92, 0)).scale.z = 0.72
	cylinder(model, SILK, 0.26, 0.35, 0.49, 8, Vector3(0, 1.53, 0)).scale.z = 0.74
	cylinder(model, GOLD, 0.36, 0.37, 0.09, 8, Vector3(0, 1.16, 0)).scale.z = 0.8
	var face := Color("#e7ad86")
	var head := SphereMesh.new()
	head.radius = 0.24
	head.height = 0.48
	head.radial_segments = 10
	head.rings = 6
	part(model, head, material(face), Vector3(0, 1.97, 0))
	var hair := cylinder(model, INK, 0.12, 0.24, 0.19, 9, Vector3(0, 2.14, -0.025))
	hair.scale.z = 1.04
	gem(model, INK, 0.12, Vector3(0, 2.28, -0.10), 0)
	box(model, GOLD, Vector3(0.34, 0.045, 0.06), Vector3(0, 2.09, 0.13))
	var legs: Array[Node3D] = []
	for x in [-0.18, 0.18]:
		var leg := group(model, Vector3(x, 0.52, 0))
		box(leg, INK, Vector3(0.19, 0.47, 0.23), Vector3(0, -0.24, 0.045))
		legs.append(leg)
	cylinder(model, ROBE, 0.15, 0.12, 0.57, 7, Vector3(-0.39, 1.37, 0.05)).rotation.z = -0.29
	var arm := group(model, Vector3(0.32, 1.66, 0.04))
	cylinder(arm, ROBE, 0.14, 0.13, 0.57, 7, Vector3(0.10, -0.25, 0.02)).rotation.z = 0.28
	gem(arm, face, 0.12, Vector3(0.16, -0.51, 0.04), 0)
	var grip := group(arm, Vector3(0.16, -0.51, 0.04))
	grip.rotation = Vector3(1.45, 0, -0.3)
	sword(grip)
	var scarf := box(model, ROBE, Vector3(0.20, 0.065, 0.70), Vector3(0, 1.59, -0.38))
	return {"root": root, "model": model, "arm": arm, "legs": legs, "scarf": scarf}

static func terrain(parent: Node3D, rng: RandomNumberGenerator) -> void:
	var surface := SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	for x in range(-26, 26):
		for z in range(-26, 26):
			var a := ground(x, z)
			var b := ground(x + 1, z)
			var c := ground(x, z + 1)
			var d := ground(x + 1, z + 1)
			var path_x := sin((z + 3) * 0.20) * 1.35
			for triangle in [[a, b, c], [b, d, c]]:
				var grass := Color.from_hsv(rng.randf_range(0.38, 0.42), rng.randf_range(0.25, 0.39), rng.randf_range(0.37, 0.48))
				grass = grass.lerp(Color("#ae9671"), maxf(0, 1.0 - absf(x + 0.5 - path_x) / 2.7) * 0.87)
				surface.set_smooth_group(-1)
				for vertex in triangle:
					surface.set_color(grass)
					surface.add_vertex(vertex)
	surface.generate_normals()
	var mat := material(Color.WHITE)
	mat.vertex_color_use_as_albedo = true
	part(parent, surface.commit(), mat, Vector3.ZERO).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

static func decorate(parent: Node3D, rng: RandomNumberGenerator) -> void:
	var peaks := [Color("#537873"), Color("#668b83"), Color("#789993"), Color("#436a66")]
	for index in 28:
		var angle := TAU * index / 28.0
		var distance := rng.randf_range(32, 50)
		var peak_height := rng.randf_range(7, 25)
		var pos := Vector3(cos(angle) * distance, peak_height / 2 - 4, sin(angle) * distance)
		var peak := cylinder(parent, peaks[index % 4], rng.randf_range(0.2, 2), rng.randf_range(3, 10), peak_height, 5, pos)
		peak.rotation.z = rng.randf_range(-0.19, 0.19)
	var pines := [Color("#214e43"), Color("#2c6351"), Color("#47785c")]
	for index in 106:
		var x := rng.randf_range(-24.5, 24.5)
		var z := rng.randf_range(-24.5, 24.5)
		if absf(x) < 11 and z > -15 and z < 14:
			continue
		var base := ground(x, z)
		if index % 3 == 0:
			var rock := gem(parent, STONE, rng.randf_range(0.55, 1.55), base + Vector3.UP * 0.15, 0)
			rock.scale = Vector3(1.32, 0.64, 0.92)
			rock.rotation.y = rng.randf() * TAU
			continue
		var size := rng.randf_range(0.63, 1.75)
		cylinder(parent, Color("#574737"), 0.13 * size, 0.24 * size, 2.4 * size, 6, base + Vector3.UP * 1.2 * size)
		for tier in 3:
			var pos := base + Vector3(0.14 * tier, (1.65 + tier * 0.67) * size, 0)
			cylinder(parent, pines[tier], 0.08, (1.28 - tier * 0.26) * size, 1.33 * size, 6, pos).rotation.y = tier * 0.45
	for point in [Vector2(-5, -11), Vector2(5, -12), Vector2(-8, 8), Vector2(8, 5)]:
		var base := ground(point.x, point.y)
		cylinder(parent, WOOD, 0.16, 0.30, 2.5, 7, base + Vector3.UP * 1.2).rotation.z = 0.16
		for cluster in 6:
			var angle := TAU * cluster / 6.0
			var geometry := SphereMesh.new()
			geometry.radius = rng.randf_range(0.73, 1.08)
			geometry.height = geometry.radius * 1.4
			geometry.radial_segments = 7
			geometry.rings = 4
			var pos := base + Vector3(cos(angle) * 0.86, rng.randf_range(2.35, 3.20), sin(angle) * 0.72)
			part(parent, geometry, material(Color("#d58378")), pos)

static func shrine(parent: Node3D) -> Dictionary:
	var root := group(parent, ground(0, -11))
	root.name = "Altar"
	var roof := Color("#2c5454")
	cylinder(root, STONE, 2.3, 2.55, 0.30, 8, Vector3(0, 0.09, 0))
	cylinder(root, STONE, 2.02, 2.18, 0.24, 8, Vector3(0, 0.30, 0))
	for x in [-1.35, 1.35]:
		for z in [-1.12, 1.12]:
			cylinder(root, WOOD, 0.12, 0.16, 2.42, 8, Vector3(x, 1.58, z))
			cylinder(root, GOLD, 0.16, 0.17, 0.12, 8, Vector3(x, 2.52, z))
	for tier in [Vector2(2.85, 2.7), Vector2(3.50, 1.75)]:
		cylinder(root, roof, tier.y * 0.40, tier.y, 0.67, 4, Vector3(0, tier.x, 0)).rotation.y = PI / 4
		cylinder(root, GOLD, tier.y, tier.y, 0.065, 4, Vector3(0, tier.x - 0.32, 0)).rotation.y = PI / 4
	cylinder(root, INK, 0.64, 0.81, 0.54, 8, Vector3(0, 0.67, 0))
	var core := gem(root, JADE, 0.40, Vector3(0, 1.34, 0))
	ring(root, GOLD, 2.73, Vector3(0, 0.09, 0))
	for x in [-3.1, 3.1]:
		var base := ground(x, -8)
		cylinder(parent, WOOD, 0.07, 0.12, 1.63, 6, base + Vector3.UP * 0.79)
		box(parent, GOLD, Vector3(0.43, 0.47, 0.43), base + Vector3.UP * 1.55)
		cylinder(parent, roof, 0.02, 0.4, 0.26, 4, base + Vector3.UP * 1.88).rotation.y = PI / 4
	return {"root": root, "core": core}

static func crystal(parent: Node3D, x: float, z: float) -> Dictionary:
	var root := group(parent, ground(x, z))
	cylinder(root, INK, 0.49, 0.64, 0.21, 6, Vector3(0, 0.1, 0))
	ring(root, JADE, 0.69, Vector3.UP * 0.06)
	var stone := gem(root, JADE, 0.40, Vector3(0, 0.9, 0))
	stone.scale = Vector3(0.74, 1.32, 0.74)
	return {"root": root, "gem": stone, "collected": false}

static func target(parent: Node3D, x: float, z: float, color: Color) -> Dictionary:
	var root := group(parent, ground(x, z))
	cylinder(root, INK, 0.73, 0.91, 0.27, 8, Vector3(0, 0.15, 0))
	cylinder(root, WOOD, 0.15, 0.23, 1.05, 7, Vector3(0, 0.71, 0))
	var orb := gem(root, color, 0.51, Vector3(0, 1.45, 0))
	orb.scale.y = 1.27
	var orbit := ring(root, color, 0.63, Vector3(0, 1.45, 0))
	ring(root, color, 0.95, Vector3.UP * 0.06)
	return {"root": root, "orb": orb, "ring": orbit, "hp": 2, "color": color}
