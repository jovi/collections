extends "res://jade_world.gd"

static func level(item: Dictionary) -> Dictionary:
	item.root.position.y = 0
	return item

static func can_walk(x: float, z: float) -> bool:
	var pool := Vector2((x + 7.25) / 2.16, (z - 2.15) / 1.83).length_squared() < 1
	var shrine := absf(x) < 2.53 and z < -9.35
	var terraces := absf(absf(x) - 6.9) < 2.98 and z < -8.87
	var on_grass := pow(absf(x) / 14.1, 3.2) + pow(absf(z) / 14.1, 3.2) < 0.98
	return on_grass and not (pool or shrine or terraces)

static func import_scene(path: String) -> Node3D:
	# Runtime loading also works from a fresh checkout before the editor imports the GLBs.
	var document := GLTFDocument.new()
	var state := GLTFState.new()
	var error := document.append_from_file(path, state)
	assert(error == OK, "Unable to load " + path)
	return document.generate_scene(state)

static func build_detailed_island(parent: Node3D) -> Dictionary:
	var land := import_scene("res://assets/miniature-island.glb")
	parent.add_child(land)
	var water_shader := Shader.new()
	water_shader.code = """
shader_type spatial;
render_mode diffuse_burley;
uniform vec4 water_tint : source_color;
varying vec3 world_position;
void vertex() {
	world_position = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}
void fragment() {
	vec2 p = world_position.xz;
	float wave = sin(p.x * 3.7 + p.y * 5.8 + sin(p.y * 1.9 + TIME * 0.4) - TIME * 1.5);
	float crest = smoothstep(0.78, 1.0, wave) * smoothstep(0.45, 0.95, sin(p.x * 2.2 - p.y * 1.7));
	ALBEDO = water_tint.rgb * (1.0 + 0.10 * sin(p.x * 0.8 - p.y * 0.95 + TIME * 0.6));
	ALBEDO += crest * vec3(0.035, 0.082, 0.075);
	ROUGHNESS = 0.44;
}
"""
	var water: Dictionary = {}
	for name in ["Deep jade sea", "Turquoise shallows"]:
		var mat := ShaderMaterial.new()
		mat.shader = water_shader
		mat.set_shader_parameter("water_tint", Color("#3297a4") if name == "Deep jade sea" else Color("#59b9b4"))
		water[name] = mat
	for node in land.find_children("*", "MeshInstance3D", true, false):
		var model := node as MeshInstance3D
		for index in model.mesh.get_surface_count():
			var mat := model.mesh.surface_get_material(index)
			if mat and water.has(mat.resource_name):
				model.set_surface_override_material(index, water[mat.resource_name])
	var shrine := group(parent, Vector3(0, 0, -10.5))
	var core := gem(shrine, Color("#8bffd7"), 0.32, Vector3(0, 1.24, 0.82))
	return {"root": shrine, "core": core}

static func detailed_player(parent: Node3D) -> Dictionary:
	var asset := import_scene("res://assets/island-disciple.glb")
	var root := group(parent, Vector3(0, 0, 10))
	root.add_child(asset)
	return {
		"root": root,
		"model": asset.find_child("Body", true, false),
		"arm": asset.find_child("SwordArm", true, false),
		"legs": [asset.find_child("LeftFoot", true, false), asset.find_child("RightFoot", true, false)],
		"scarf": asset.find_child("Scarf", true, false),
	}
