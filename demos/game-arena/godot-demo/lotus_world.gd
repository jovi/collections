extends "res://jade_world.gd"

const Island := preload("res://island_world.gd")
const SIZE := 0.56

static func read_layout() -> Dictionary:
	return JSON.parse_string(FileAccess.get_file_as_string("res://assets/lotus-layout.json"))

static func contains(x: float, z: float, rect: Array) -> bool:
	return x >= rect[0] and x <= rect[2] and z >= rect[1] and z <= rect[3]

static func can_walk(x: float, z: float, layout: Dictionary) -> bool:
	if contains(x, z, layout.bridge):
		return true
	for rect in layout.walkways:
		if contains(x, z, rect):
			return true
	return false

static func surface_height(x: float, z: float, layout: Dictionary) -> float:
	if contains(x, z, layout.bridge) and z >= 4.02:
		return 0.22 + 0.36 * sin(PI * clampf((7.22 - z) / 3.55, 0, 1))
	if absf(x) < 1.06:
		if z < -1.40:
			return 0.865
		if z < -0.28:
			return 0.43 + 0.1 * clampf(floorf((-0.28 - z) / 0.188), 0, 4)
	return 0.358 - 0.045 * cos(x * 1.5) * sin(z * 1.4)

static func floor_point(x: float, z: float, layout: Dictionary) -> Vector3:
	return Vector3(x, surface_height(x, z, layout), z)

static func place(item: Dictionary, point: Array, layout: Dictionary) -> Dictionary:
	item.root.position = floor_point(point[0], point[1], layout)
	item.root.scale = Vector3.ONE * SIZE
	return item

static func build_court(parent: Node3D, layout: Dictionary) -> Dictionary:
	var land := Island.import_scene("res://assets/lotus-court.glb")
	parent.add_child(land)
	var water_shader := Shader.new()
	water_shader.code = """
shader_type spatial;
render_mode cull_disabled, blend_mix, depth_draw_always;

uniform sampler2D depth_texture : hint_depth_texture, filter_linear_mipmap;
uniform sampler2D screen_texture : hint_screen_texture, filter_linear_mipmap;
uniform vec4 shallow_color : source_color = vec4(0.32, 0.84, 0.80, 1.0);
uniform vec4 deep_color : source_color = vec4(0.11, 0.56, 0.62, 1.0);
uniform vec4 foam_color : source_color = vec4(0.92, 0.99, 0.98, 1.0);
uniform float depth_fade : hint_range(0.1, 4.0) = 1.15;
uniform float foam_width : hint_range(0.02, 0.6) = 0.22;

varying vec3 water_point;

float caustic_pattern(vec2 uv, float t) {
	vec2 p1 = uv * 3.8 + vec2(t * 0.45, -t * 0.35);
	vec2 p2 = uv * 5.2 - vec2(t * 0.30, t * 0.50);
	float c1 = sin(p1.x + sin(p1.y * 1.4)) * cos(p1.y + cos(p1.x * 1.3));
	float c2 = sin(p2.x - cos(p2.y * 1.2)) * cos(p2.y + sin(p2.x * 1.5));
	return smoothstep(0.38, 0.92, 0.5 + 0.25 * (c1 + c2));
}

void vertex() {
	water_point = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	VERTEX.y += sin(water_point.x * 2.4 + TIME * 1.4) * cos(water_point.z * 2.1 - TIME * 1.1) * 0.012;
}

void fragment() {
	float scene_depth_raw = texture(depth_texture, SCREEN_UV).r;
	vec3 ndc_scene = vec3(SCREEN_UV * 2.0 - 1.0, scene_depth_raw);
	vec4 view_scene = INV_PROJECTION_MATRIX * vec4(ndc_scene, 1.0);
	view_scene.xyz /= view_scene.w;
	float water_depth = max(0.0, VERTEX.z - view_scene.z);

	vec2 p = water_point.xz;
	float wave = sin(p.x * 6.8 + p.y * 7.6 + sin(p.x * 2.4 - p.y * 1.7) - TIME * 1.6);
	float ripple_n = cos(p.x * 6.8 + p.y * 7.6 - TIME * 1.6) * 0.04;
	vec2 refract_uv = clamp(SCREEN_UV + vec2(ripple_n, ripple_n * 0.7) * clamp(water_depth, 0.0, 0.6), vec2(0.002), vec2(0.998));
	vec3 under = texture(screen_texture, refract_uv).rgb;

	float depth_t = 1.0 - exp(-water_depth / depth_fade);
	vec3 body = mix(shallow_color.rgb, deep_color.rgb, clamp(depth_t, 0.0, 1.0));
	float caustics = caustic_pattern(p, TIME) * (1.0 - depth_t * 0.75);
	body += caustics * vec3(0.11, 0.20, 0.18);

	float shore_wave = sin(water_depth * 24.0 - TIME * 2.6 + sin(p.x * 4.0 + p.y * 4.0)) * 0.5 + 0.5;
	float shore_foam = smoothstep(foam_width, 0.02, water_depth) * (0.65 + 0.35 * shore_wave);
	float crest = smoothstep(0.86, 1.0, wave) * smoothstep(0.25, 0.90, sin(p.x * 11.0 - p.y * 5.0));

	float fresnel = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 3.4);
	vec3 col = mix(under, body, clamp(0.62 + depth_t * 0.35, 0.0, 0.97));
	col = mix(col, foam_color.rgb, clamp(shore_foam * 0.80 + crest * 0.32, 0.0, 0.90));
	col += fresnel * vec3(0.10, 0.16, 0.18);

	ALBEDO = col;
	ROUGHNESS = mix(0.11, 0.36, shore_foam);
	SPECULAR = 0.72;
	CLEARCOAT = 0.45;
	CLEARCOAT_ROUGHNESS = 0.12;
	ALPHA = 1.0;
}
"""
	var waterfall_shader := Shader.new()
	waterfall_shader.code = """
shader_type spatial;
render_mode cull_disabled;

uniform vec4 tint : source_color = vec4(0.38, 0.85, 0.87, 1.0);
varying vec3 water_point;

void vertex() {
	water_point = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	vec2 p = vec2(water_point.x * 4.5, -water_point.y * 2.6);
	float flow1 = sin(p.x * 6.5 + p.y * 7.2 - TIME * 8.5 + sin(p.y * 3.0) * 0.7);
	float flow2 = sin(p.x * 13.0 - p.y * 4.5 - TIME * 12.0);
	float streak = smoothstep(0.45, 0.96, flow1 * 0.65 + flow2 * 0.35);
	vec3 col = mix(tint.rgb * 0.92, vec3(0.92, 0.99, 1.0), streak * 0.72);
	ALBEDO = col;
	EMISSION = col * (0.12 + streak * 0.24);
	ROUGHNESS = 0.22;
	CLEARCOAT = 0.35;
}
"""
	var animated_materials: Dictionary = {}
	for child in land.find_children("*", "MeshInstance3D", true, false):
		var instance := child as MeshInstance3D
		var all_water := true
		for index in instance.mesh.get_surface_count():
			var material := instance.mesh.surface_get_material(index) as BaseMaterial3D
			if material == null:
				all_water = false
				continue
			var name := material.resource_name
			var waterfall := name.begins_with("瀑布水纹")
			if waterfall:
				if not animated_materials.has(name):
					var animated := ShaderMaterial.new()
					animated.shader = waterfall_shader
					animated.set_shader_parameter("tint", material.albedo_color)
					animated_materials[name] = animated
				instance.set_surface_override_material(index, animated_materials[name])
			elif name == "浅海·青碧" or name == "荷塘·碧玉":
				if not animated_materials.has(name):
					var animated := ShaderMaterial.new()
					animated.shader = water_shader
					var is_pond := name == "荷塘·碧玉"
					animated.set_shader_parameter("shallow_color", Color("#25bfb5") if is_pond else Color("#20b2b5"))
					animated.set_shader_parameter("deep_color", Color("#0d747a") if is_pond else Color("#0b6274"))
					animated.set_shader_parameter("depth_fade", 0.65 if is_pond else 1.15)
					animated.set_shader_parameter("foam_width", 0.14 if is_pond else 0.24)
					animated_materials[name] = animated
				instance.set_surface_override_material(index, animated_materials[name])
			else:
				if not name.begins_with("水沫"):
					all_water = false
				if name.begins_with("灯纸暖光"):
					material.emission_enabled = true
					material.emission = Color("#ffcf82")
					material.emission_energy_multiplier = 2.6
				elif name.begins_with("琉璃瓦"):
					material.clearcoat_enabled = true
					material.clearcoat = 0.42
					material.clearcoat_roughness = 0.26
				elif name.begins_with("阔叶") or name.begins_with("荷叶") or name.begins_with("桃花"):
					material.backlight_enabled = true
					material.backlight = Color("#6f7a3a") if not name.begins_with("桃花") else Color("#c97d93")
		if all_water:
			instance.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	# Warm miniature diorama lantern lights (matching lotus-court.blend)
	var lantern_lights := [
		[Vector3(0.0, 2.05, -2.35), Color("#ffcf86"), 1.65, 3.6],   # Main hall lotus altar
		[Vector3(-3.35, 1.48, 0.78), Color("#ffd28e"), 1.05, 2.5],  # Tea pavilion lantern
		[Vector3(2.95, 1.55, -0.55), Color("#ffd494"), 0.85, 2.4],  # Bell pavilion warm bounce
		[Vector3(2.45, 0.72, 1.35), Color("#ffcb7d"), 0.95, 2.2],   # Pond stone lantern
	]
	for spec in lantern_lights:
		var omni := OmniLight3D.new()
		omni.position = spec[0]
		omni.light_color = spec[1]
		omni.light_energy = spec[2]
		omni.omni_range = spec[3]
		omni.omni_attenuation = 1.6
		parent.add_child(omni)
	add_blossom_particles(parent)
	var altar: Array = layout.altar
	var shrine := group(parent, floor_point(altar[0], altar[1], layout))
	var core := gem(shrine, Color("#98ffdd"), 0.115, Vector3(0, 0.50, 0.24), 0.37)
	return {"root": shrine, "core": core}

static func add_blossom_particles(parent: Node3D) -> void:
	var particles := CPUParticles3D.new()
	particles.position = Vector3(-1.4, 3.6, 0.6)
	particles.amount = 36
	particles.lifetime = 6.5
	particles.preprocess = 3.0
	particles.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
	particles.emission_box_extents = Vector3(5.2, 1.0, 4.2)
	particles.direction = Vector3(0.6, -0.45, 0.35)
	particles.spread = 28.0
	particles.gravity = Vector3(0.08, -0.18, 0.04)
	particles.initial_velocity_min = 0.25
	particles.initial_velocity_max = 0.55
	particles.angular_velocity_min = -90.0
	particles.angular_velocity_max = 90.0
	var petal := QuadMesh.new()
	petal.size = Vector2(0.08, 0.05)
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color("#ffb8cc")
	mat.emission_enabled = true
	mat.emission = Color("#ffc8d8")
	mat.emission_energy_multiplier = 0.35
	mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	petal.material = mat
	particles.mesh = petal
	particles.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	parent.add_child(particles)

static func court_player(parent: Node3D) -> Dictionary:
	var asset := Island.import_scene("res://assets/lotus-disciple.glb")
	var root := group(parent, Vector3.ZERO)
	root.add_child(asset)
	return {
		"root": root,
		"model": asset.find_child("Body", true, false),
		"arm": asset.find_child("SwordArm", true, false),
		"legs": [asset.find_child("LeftFoot", true, false), asset.find_child("RightFoot", true, false)],
		"scarf": asset.find_child("Scarf", true, false),
	}
