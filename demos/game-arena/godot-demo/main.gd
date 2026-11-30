extends Node3D

const World := preload("res://world.gd")
const Jade := preload("res://jade_world.gd")
const Island := preload("res://island_world.gd")
const Lotus := preload("res://lotus_world.gd")
const COURT_FOCUS := Vector3(0.30, 1.17, 0.52)
const GOLD := Color("#f5cf92")
const MINT := Color("#b7ead0")
const MIN_RANGE := 3.1
const MAX_RANGE := 16.0

@export var cartoon := false
@export var island := false
@export var lotus := false

var court_layout: Dictionary
var miniature: bool
var prop_scale := 1.0

var trial_name: String
var camera_offset: Vector3
var player: Dictionary
var altar: Dictionary
var crystals: Array[Dictionary]
var dummy: Dictionary
var ward: Dictionary
var camera: Camera3D
var camera_dof: CameraAttributesPractical
var facing := Vector3.FORWARD
var quest: Label
var prompt: Label
var notice: Label
var controls: Label
var markers: Array[Dictionary] = []
var effects: Array[Dictionary] = []
var projectile: Dictionary = {}
var slash_timer := 0.0
var cast_timer := 0.0
var notice_timer := 0.0
var elapsed := 0.0
var completed := false
var ui: Control
var capture_path := ""
var capture_frames := 0

func _ready() -> void:
	miniature = island or lotus
	prop_scale = Lotus.SIZE if lotus else 1.0
	build_lighting()
	trial_name = "莲庭听瀑" if lotus else ("浮翠灵屿" if island else ("云桃剑门" if cartoon else "青岚试剑"))
	camera_offset = Vector3(0, 15.2, 15.6) if island else (Vector3(0, 9.5, 12.5) if cartoon else Vector3(0, 8.7, 13))
	if lotus:
		camera_offset = Vector3(0.11, 11.45, 20.75)
		court_layout = Lotus.read_layout()
		altar = Lotus.build_court(self, court_layout)
		player = Lotus.court_player(self)
		for site in court_layout.crystals:
			crystals.append(Lotus.place(Jade.jade_crystal(self, site[0], site[1]), site, court_layout))
		var melee_site: Array = court_layout.dummy
		var ranged_site: Array = court_layout.ward
		dummy = Lotus.place(Jade.jade_target(self, melee_site[0], melee_site[1], false), melee_site, court_layout)
		ward = Lotus.place(Jade.jade_target(self, ranged_site[0], ranged_site[1], true), ranged_site, court_layout)
		ward.root.position.y = 0.08
	elif island:
		altar = Island.build_detailed_island(self)
		player = Island.detailed_player(self)
		crystals.assign([
			Island.level(Jade.jade_crystal(self, -3.8, 7)),
			Island.level(Jade.jade_crystal(self, 4.4, 1)),
			Island.level(Jade.jade_crystal(self, -4.6, -5.3)),
		])
		dummy = Island.level(Jade.jade_target(self, 1.7, 5, false))
		ward = Island.level(Jade.jade_target(self, 3, -5.2, true))
	elif cartoon:
		Jade.jade_terrain(self)
		Jade.jade_decorate(self)
		altar = Jade.jade_shrine(self)
		player = Jade.jade_player(self)
		crystals.assign([
			Jade.jade_crystal(self, -4.3, 6.5),
			Jade.jade_crystal(self, 4.8, -0.8),
			Jade.jade_crystal(self, -5.2, -6.2),
		])
		dummy = Jade.jade_target(self, 1.8, 3.8, false)
		ward = Jade.jade_target(self, 3, -6.7, true)
	else:
		var rng := RandomNumberGenerator.new()
		rng.seed = 1717
		World.terrain(self, rng)
		World.decorate(self, rng)
		altar = World.shrine(self)
		player = World.player(self)
		crystals.assign([
			World.crystal(self, -3.2, 5.8),
			World.crystal(self, 3.8, 0.6),
			World.crystal(self, -4.6, -5.5),
		])
		dummy = World.target(self, 1.3, 4, Color("#ffbe77"))
		ward = World.target(self, 2.3, -5.8, Color("#7bd9ff"))
	camera = Camera3D.new()
	camera.fov = 24.0 if lotus else 48.0
	camera.far = 125
	if lotus:
		camera.projection = Camera3D.PROJECTION_PERSPECTIVE
		camera_dof = CameraAttributesPractical.new()
		camera_dof.dof_blur_far_enabled = true
		camera_dof.dof_blur_far_distance = 26.8
		camera_dof.dof_blur_far_transition = 5.2
		camera_dof.dof_blur_near_enabled = true
		camera_dof.dof_blur_near_distance = 19.6
		camera_dof.dof_blur_near_transition = 4.2
		camera_dof.dof_blur_amount = 0.14
		camera.attributes = camera_dof
		add_tilt_shift_vignette()
	elif miniature:
		camera.projection = Camera3D.PROJECTION_ORTHOGONAL
		camera.size = 21.8
		add_miniature_blur()
	if cartoon or miniature:
		get_window().title = trial_name
	add_child(camera)
	camera.make_current()
	build_ui()
	reset_game()
	var args := OS.get_cmdline_user_args()
	for i in args.size():
		if args[i] == "--screenshot" and i + 1 < args.size():
			capture_path = args[i + 1]
			capture_frames = 25

func resize_court_camera() -> void:
	var size := get_viewport().get_visible_rect().size
	camera.size = maxf(9.6, 16.0 * size.y / maxf(1.0, size.x))

func build_lighting() -> void:
	var environment := Environment.new()
	if lotus:
		var sky_mat := ProceduralSkyMaterial.new()
		sky_mat.sky_top_color = Color("#6abfd4")
		sky_mat.sky_horizon_color = Color("#fce5be")
		sky_mat.sky_curve = 0.18
		sky_mat.ground_bottom_color = Color("#2f7e86")
		sky_mat.ground_horizon_color = Color("#7ec9c8")
		sky_mat.sun_angle_max = 18.0
		var sky_res := Sky.new()
		sky_res.sky_material = sky_mat
		environment.background_mode = Environment.BG_SKY
		environment.sky = sky_res
		environment.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
		environment.ambient_light_sky_contribution = 0.72
		environment.ambient_light_color = Color("#e8dfd0")
		environment.ambient_light_energy = 0.62
		environment.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
		environment.tonemap_mode = Environment.TONE_MAPPER_AGX
		environment.tonemap_exposure = 1.06
		environment.tonemap_white = 2.0
		environment.ssao_enabled = true
		environment.ssao_radius = 0.44
		environment.ssao_intensity = 2.2
		environment.ssao_power = 1.65
		environment.ssao_detail = 0.70
		environment.ssao_horizon = 0.06
		environment.ssil_enabled = true
		environment.ssil_radius = 2.6
		environment.ssil_intensity = 0.62
		environment.ssil_sharpness = 0.85
		environment.glow_enabled = true
		environment.glow_intensity = 0.38
		environment.glow_strength = 0.88
		environment.glow_bloom = 0.12
		environment.glow_hdr_threshold = 1.15
		environment.glow_blend_mode = Environment.GLOW_BLEND_MODE_SOFTLIGHT
		environment.adjustment_enabled = true
		environment.adjustment_contrast = 1.13
		environment.adjustment_saturation = 1.24
		environment.fog_enabled = true
		environment.fog_light_color = Color("#7ed3d6")
		environment.fog_density = 0.0009
	else:
		environment.background_mode = Environment.BG_COLOR
		environment.background_color = Color("#98d5db") if miniature else (Color("#9bd9ef") if cartoon else Color("#a6c4b2"))
		environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
		environment.ambient_light_color = Color("#bccdf0") if cartoon else Color("#c5dfd4")
		environment.ambient_light_energy = 0.31 if island else 0.60
		environment.fog_enabled = true
		environment.fog_light_color = environment.background_color
		environment.fog_density = 0.007 if miniature else (0.017 if cartoon else 0.025)
	var sky := WorldEnvironment.new()
	sky.environment = environment
	add_child(sky)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-48, -42, 0) if lotus else Vector3(-53, -37, 0)
	sun.light_color = Color("#ffdfb0") if lotus else Color("#ffe2b6")
	sun.light_energy = 1.68 if lotus else (0.64 if island else 0.96)
	sun.shadow_enabled = true
	sun.shadow_blur = 1.8 if lotus else 1.0
	sun.shadow_bias = 0.015
	sun.shadow_normal_bias = 0.9
	sun.directional_shadow_max_distance = 36 if lotus else 52
	add_child(sun)
	if lotus:
		# Warm golden rim backlight matching lotus-court.blend studio rig
		var rim := DirectionalLight3D.new()
		rim.rotation_degrees = Vector3(-36, 142, 0)
		rim.light_color = Color("#ffd591")
		rim.light_energy = 0.44
		rim.shadow_enabled = false
		add_child(rim)
		# Cool turquoise water bounce fill
		var water_fill := DirectionalLight3D.new()
		water_fill.rotation_degrees = Vector3(-24, 52, 0)
		water_fill.light_color = Color("#89d8eb")
		water_fill.light_energy = 0.25
		water_fill.shadow_enabled = false
		add_child(water_fill)

func add_tilt_shift_vignette() -> void:
	var overlay := CanvasLayer.new()
	overlay.layer = 0
	add_child(overlay)
	var filter := ColorRect.new()
	filter.mouse_filter = Control.MOUSE_FILTER_IGNORE
	overlay.add_child(filter)
	filter.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var shader := Shader.new()
	shader.code = """
shader_type canvas_item;
uniform sampler2D view_texture : hint_screen_texture, repeat_disable, filter_linear;
void fragment() {
	vec2 uv = SCREEN_UV;
	vec2 px = SCREEN_PIXEL_SIZE;
	// Subtle macro-lens tilt edge softness to complement physical Circle Bokeh DOF
	float band = smoothstep(0.30, 0.50, abs(uv.y - 0.52));
	float r = band * 2.2;
	vec3 col = texture(view_texture, uv).rgb * 0.28;
	vec2 offsets[8] = vec2[8](
		vec2(1.0, 0.0), vec2(-1.0, 0.0), vec2(0.0, 1.0), vec2(0.0, -1.0),
		vec2(0.707, 0.707), vec2(-0.707, 0.707), vec2(0.707, -0.707), vec2(-0.707, -0.707)
	);
	for (int i = 0; i < 8; i++) {
		col += texture(view_texture, uv + offsets[i] * px * r).rgb * 0.09;
	}
	// Gentle warm photographic vignette
	float vig = smoothstep(0.95, 0.36, length((uv - 0.5) * vec2(1.15, 1.0)));
	col *= mix(0.87, 1.0, vig);
	COLOR = vec4(col, 1.0);
}
"""
	var filter_material := ShaderMaterial.new()
	filter_material.shader = shader
	filter.material = filter_material

func add_miniature_blur() -> void:
	var overlay := CanvasLayer.new()
	overlay.layer = 0
	add_child(overlay)
	var filter := ColorRect.new()
	filter.mouse_filter = Control.MOUSE_FILTER_IGNORE
	overlay.add_child(filter)
	filter.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var shader := Shader.new()
	shader.code = """
shader_type canvas_item;
uniform sampler2D view_texture : hint_screen_texture, repeat_disable, filter_linear_mipmap;
void fragment() {
	float edge = smoothstep(0.28, 0.49, abs(SCREEN_UV.y - 0.5));
	COLOR = vec4(textureLod(view_texture, SCREEN_UV, edge * 2.65).rgb, 1.0);
}
"""
	var filter_material := ShaderMaterial.new()
	filter_material.shader = shader
	filter.material = filter_material

func styled_label(parent: Control, caption: String, size: int, color: Color) -> Label:
	var label := Label.new()
	label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	label.text = caption
	label.add_theme_font_size_override("font_size", size)
	label.add_theme_color_override("font_color", color)
	label.add_theme_color_override("font_shadow_color", Color("#132e29"))
	label.add_theme_constant_override("shadow_offset_x", 1)
	label.add_theme_constant_override("shadow_offset_y", 2)
	parent.add_child(label)
	return label

func panel(parent: Control, margins: Vector2i) -> PanelContainer:
	var container := PanelContainer.new()
	container.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var style := StyleBoxFlat.new()
	style.bg_color = Color("#102822eb")
	style.border_color = Color("#ceae768c")
	style.set_border_width_all(1)
	if miniature:
		style.bg_color = Color("#3c3527ed")
		style.border_color = Color("#e7c7899c")
		style.set_corner_radius_all(7)
	elif cartoon:
		style.bg_color = Color("#202d56ee")
		style.border_color = Color("#9bafe099")
		style.set_corner_radius_all(10)
		style.border_width_bottom = 3
	style.content_margin_left = margins.x
	style.content_margin_right = margins.x
	style.content_margin_top = margins.y
	style.content_margin_bottom = margins.y
	container.add_theme_stylebox_override("panel", style)
	parent.add_child(container)
	return container

func build_ui() -> void:
	var overlay := CanvasLayer.new()
	add_child(overlay)
	ui = Control.new()
	ui.mouse_filter = Control.MOUSE_FILTER_IGNORE
	overlay.add_child(ui)
	ui.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var title := VBoxContainer.new()
	ui.add_child(title)
	title.position = Vector2(38, 31)
	styled_label(title, "莲花殿 · 归晶试炼" if lotus else ("浮翠岛 · 灵泉试炼" if island else ("云上桃园 · 剑门试炼" if cartoon else "青岚山 · 外门试炼")), 16, GOLD)
	styled_label(title, trial_name, 37, Color("#f5f3e5"))
	var journal := panel(ui, Vector2i(19, 12))
	journal.set_anchors_and_offsets_preset(Control.PRESET_TOP_RIGHT)
	journal.offset_left = -264
	journal.offset_right = -30
	journal.offset_top = 30
	var column := VBoxContainer.new()
	journal.add_child(column)
	styled_label(column, "灵屿手札" if island else ("剑门试炼" if cartoon else "试炼手札"), 17, GOLD)
	quest = styled_label(column, "", 16, Color("#f2f0df"))
	var bar := panel(ui, Vector2i(13, 8))
	bar.set_anchors_and_offsets_preset(Control.PRESET_CENTER_BOTTOM)
	bar.offset_left = -286
	bar.offset_right = 286
	bar.offset_top = -63
	bar.offset_bottom = -22
	controls = styled_label(bar, "", 15, GOLD)
	controls.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	notice = message_label(-104, Color("#f2f0df"))
	prompt = message_label(-145, GOLD)
	for crystal in crystals:
		add_marker(crystal, "灵晶", MINT, 1.64 * prop_scale)
	add_marker(dummy, "剑桩", GOLD, 2.35 * prop_scale)
	add_marker(ward, "远端剑阵", Color("#c5e9ff"), 2.35 * prop_scale)
	add_marker(altar, "聚灵坛", GOLD, 1.28 if lotus else 4.12)

func message_label(offset: float, color: Color) -> Label:
	var holder := panel(ui, Vector2i(12, 5))
	holder.set_anchors_and_offsets_preset(Control.PRESET_CENTER_BOTTOM)
	holder.offset_left = -220
	holder.offset_right = 220
	holder.offset_top = offset
	holder.offset_bottom = offset + 35
	var label := styled_label(holder, "", 16, color)
	label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	return label

func add_marker(item: Dictionary, title: String, color: Color, height: float) -> void:
	var holder := panel(ui, Vector2i(7, 3))
	var label := styled_label(holder, title, 13, color)
	markers.append({"item": item, "title": title, "height": height, "holder": holder, "label": label})

func count_crystals() -> int:
	var total := 0
	for crystal in crystals:
		total += int(crystal.collected)
	return total

func update_quest() -> void:
	var total := count_crystals()
	quest.text = "%s 采集灵晶 %d/3\n%s 挥剑击破剑桩\n%s 御剑击破远端剑阵\n%s 将灵晶归还聚灵坛" % [
		check(total == 3), total, check(dummy.hp == 0), check(ward.hp == 0), check(completed),
	]

func check(done: bool) -> String:
	return "◆" if done else "◇"

func show_notice(message: String, duration: float = 2.4) -> void:
	notice.text = message
	notice.get_parent().show()
	notice_timer = duration

func distance_to(node: Node3D) -> float:
	var offset: Vector3 = node.position - player.root.position
	return Vector2(offset.x, offset.z).length()

func nearby() -> Dictionary:
	for crystal in crystals:
		if not crystal.collected and distance_to(crystal.root) < 1.8 * prop_scale:
			return crystal
	if distance_to(altar.root) < 3.1 * prop_scale:
		return altar
	return {}

func interact() -> void:
	var item := nearby()
	if item.is_empty():
		show_notice("靠近灵晶或聚灵坛后按 E。")
		return
	if item == altar:
		if completed:
			return
		if count_crystals() != 3 or dummy.hp > 0 or ward.hp > 0:
			show_notice("集齐三枚灵晶，并完成两项试剑。")
			return
		completed = true
		altar.core.scale = Vector3.ONE * 1.75
		burst(altar.core.global_position, GOLD)
		show_notice(("%s试炼完成 · 灵晶归坛" % trial_name) if cartoon or miniature else "青岚试炼完成 · 灵晶归坛", 8)
	else:
		burst(item.gem.global_position, MINT)
		item.collected = true
		item.root.hide()
		show_notice("已采集灵晶")
	update_quest()

func face(node: Node3D) -> void:
	var offset: Vector3 = node.position - player.root.position
	offset.y = 0
	facing = offset.normalized() if offset.length_squared() > 0.01 else Vector3.FORWARD

func hit(item: Dictionary) -> void:
	item.hp -= 1
	burst(item.orb.global_position, item.color)
	item.orb.scale = Vector3(0.69, 0.87, 0.69)
	item.orb.visible = item.hp > 0
	item.ring.visible = item.hp > 0
	if item.hp > 0:
		show_notice("命中 · 再击一次")
	else:
		show_notice("剑桩已破" if item == dummy else "远端剑阵已破")
	update_quest()

func burst(origin: Vector3, color: Color) -> void:
	var root := World.group(self, origin)
	var shards: Array[Dictionary] = []
	for index in 11:
		var angle := index * 2.39996
		var direction := Vector3(cos(angle), 0.18 + (index % 4) * 0.24, sin(angle))
		var shard := World.gem(root, color, 0.13, Vector3.ZERO)
		shards.append({"part": shard, "direction": direction})
	effects.append({"root": root, "time": 0.0, "life": 0.48, "shards": shards})

func melee() -> void:
	if slash_timer > 0:
		return
	var in_range := int(dummy.hp) > 0 and distance_to(dummy.root) < 2.65 * prop_scale
	if in_range:
		face(dummy.root)
	slash_timer = 0.44
	var root := World.group(self, player.root.position + Vector3.UP * 1.05 * prop_scale)
	root.scale = Vector3.ONE * prop_scale
	root.rotation.y = atan2(facing.x, facing.z)
	var surface := SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	for step in 24:
		var a := -1.75 + step * 3.5 / 24.0
		var b := -1.75 + (step + 1) * 3.5 / 24.0
		var inner_a := Vector3(sin(a), 0, cos(a)) * 0.95
		var outer_a := Vector3(sin(a), 0, cos(a)) * 1.68
		var inner_b := Vector3(sin(b), 0, cos(b)) * 0.95
		var outer_b := Vector3(sin(b), 0, cos(b)) * 1.68
		for vertex in [inner_a, outer_a, outer_b, inner_a, outer_b, inner_b]:
			surface.add_vertex(vertex)
	surface.generate_normals()
	var mat := World.material(GOLD, 1)
	mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	var arc := World.part(root, surface.commit(), mat, Vector3.ZERO)
	arc.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	effects.append({"root": root, "time": 0.0, "life": 0.27, "shards": []})
	if in_range:
		hit(dummy)

func cast() -> void:
	if cast_timer > 0:
		return
	var distance := distance_to(ward.root)
	var min_range := 1.85 if lotus else MIN_RANGE
	var max_range := 7.0 if lotus else MAX_RANGE
	var locked := int(ward.hp) > 0 and distance >= min_range and distance <= max_range
	if locked:
		face(ward.root)
	cast_timer = 1.1
	var start: Vector3 = player.root.position + Vector3.UP * 1.35 * prop_scale
	var end: Vector3 = ward.orb.global_position if locked else start + facing * max_range
	var shot := World.group(self, start)
	if cartoon or miniature:
		Jade.jade_sword(shot, true)
	else:
		World.sword(shot, true)
	World.cylinder(shot, World.JADE, 0.12, 0.02, 1.28, 6, Vector3(0, -0.74, 0))
	shot.basis = Basis(Quaternion(Vector3.UP, (end - start).normalized())).scaled(Vector3.ONE * prop_scale)
	projectile = {"shot": shot, "start": start, "end": end, "time": 0.0, "life": maxf(0.12, start.distance_to(end) / 24.0), "locked": locked}
	if ward.hp and not locked:
		show_notice("退开一些，再对剑阵施放御剑。" if distance < min_range else "远端剑阵超出御剑范围，向前靠近。")

func reset_game() -> void:
	completed = false
	if lotus:
		var entry: Array = court_layout.spawn
		player.root.position = Lotus.floor_point(entry[0], entry[1], court_layout)
	else:
		player.root.position = Vector3(0, 0, 10) if island else World.ground(World.SPAWN.x, World.SPAWN.y)
	facing = Vector3.FORWARD
	player.model.rotation.y = PI
	camera.position = (COURT_FOCUS if lotus else (Vector3(0, 0, 3.8) if island else player.root.position)) + camera_offset
	altar.core.scale = Vector3.ONE
	for crystal in crystals:
		crystal.collected = false
		crystal.root.show()
	for item in [dummy, ward]:
		item.hp = 2
		item.orb.scale = Vector3(1, 1.27, 1)
		item.orb.show()
		item.ring.show()
	for effect in effects:
		effect.root.queue_free()
	effects.clear()
	if not projectile.is_empty():
		projectile.shot.queue_free()
		projectile = {}
	slash_timer = 0
	cast_timer = 0
	update_quest()
	show_notice("过桥进入莲庭，靠近灵晶按 E 采集。" if lotus else "沿山径前行。靠近灵晶按 E 采集。", 4)

func _unhandled_key_input(event: InputEvent) -> void:
	if not event is InputEventKey or not event.pressed or event.echo:
		return
	match event.physical_keycode:
		KEY_E: interact()
		KEY_J: melee()
		KEY_Q: cast()
		KEY_R: reset_game()

func _physics_process(delta: float) -> void:
	elapsed += delta
	slash_timer = maxf(0, slash_timer - delta)
	cast_timer = maxf(0, cast_timer - delta)
	notice_timer = maxf(0, notice_timer - delta)
	if notice_timer == 0:
		notice.get_parent().hide()
	var movement := Vector3(
		float(Input.is_physical_key_pressed(KEY_D)) - float(Input.is_physical_key_pressed(KEY_A)),
		0,
		float(Input.is_physical_key_pressed(KEY_S)) - float(Input.is_physical_key_pressed(KEY_W))
	).normalized()
	var moving := movement != Vector3.ZERO
	if moving:
		var pos: Vector3 = player.root.position + movement * delta * (2.75 if lotus else 5.65)
		var limit := 8.0 if lotus else (12.0 if island else World.LAND_LIMIT)
		var x := clampf(pos.x, -limit, limit)
		var z := clampf(pos.z, -limit, limit)
		if lotus:
			var current: Vector3 = player.root.position
			if Lotus.can_walk(x, current.z, court_layout):
				current.x = x
			if Lotus.can_walk(current.x, z, court_layout):
				current.z = z
			player.root.position = Lotus.floor_point(current.x, current.z, court_layout)
		elif island:
			var current: Vector3 = player.root.position
			if Island.can_walk(x, current.z):
				current.x = x
			if Island.can_walk(current.x, z):
				current.z = z
			player.root.position = current
		else:
			player.root.position = World.ground(x, z)
		if slash_timer == 0:
			facing = movement
	player.model.rotation.y = atan2(facing.x, facing.z)
	player.model.position.y = absf(sin(elapsed * 13)) * 0.055 * prop_scale if moving else 0.0
	for index in 2:
		player.legs[index].rotation.x = sin(elapsed * 13 + index * PI) * 0.52 if moving else 0.0
	player.arm.rotation.z = sin((1 - slash_timer / 0.44) * PI) * 1.9 if slash_timer > 0 else 0.07
	player.arm.rotation.y = 1.2 - slash_timer * 5.5 if slash_timer > 0 else 0.0
	player.scarf.rotation.x = sin(elapsed * 6) * 0.16
	var focus: Vector3 = player.root.position
	if lotus:
		focus = COURT_FOCUS
	elif island:
		focus.x *= 0.62
		focus.z = clampf(focus.z, -6, 3.8)
	var camera_goal: Vector3 = focus + camera_offset
	camera.position = camera.position.lerp(camera_goal, 1.0 - exp(-7 * delta))
	var aim_offset := Vector3.ZERO if lotus else Vector3(0, 0.82, -2.65 if island else -2.4)
	camera.look_at(camera.position - camera_offset + aim_offset)
	if lotus and camera_dof != null:
		var player_dist := camera.global_position.distance_to(player.root.global_position)
		var focus_dist := lerpf(23.6, player_dist, 0.25)
		camera_dof.dof_blur_near_distance = maxf(2.0, focus_dist - 3.6)
		camera_dof.dof_blur_far_distance = focus_dist + 3.4
	animate_world(delta)
	update_overlay()
	if capture_frames > 0:
		capture_frames -= 1
		if capture_frames == 0 and capture_path != "":
			get_viewport().get_texture().get_image().save_png(capture_path)
			get_tree().quit()

func animate_world(delta: float) -> void:
	for crystal in crystals:
		crystal.gem.position.y = 0.91 + sin(elapsed * 2.7 + crystal.root.position.x) * 0.13
		crystal.gem.rotation.y = elapsed * 1.25
	altar.core.rotation.y = elapsed * 0.68
	for item in [dummy, ward]:
		item.orb.rotation.y = elapsed * 1.45
		item.ring.rotation = Vector3(elapsed * 0.6, elapsed, PI / 2)
	for index in range(effects.size() - 1, -1, -1):
		var effect := effects[index]
		effect.time += delta
		var ratio: float = effect.time / effect.life
		if ratio >= 1:
			effect.root.queue_free()
			effects.remove_at(index)
			continue
		for shard in effect.shards:
			shard.part.position = shard.direction * ratio * 1.6
			shard.part.scale = Vector3.ONE * (1 - ratio * 0.65)
	if not projectile.is_empty():
		projectile.time += delta
		var ratio := minf(1, projectile.time / projectile.life)
		projectile.shot.position = projectile.start.lerp(projectile.end, ratio)
		if ratio == 1:
			if projectile.locked and ward.hp > 0:
				hit(ward)
			projectile.shot.queue_free()
			projectile = {}

func update_overlay() -> void:
	var cooldown := " %.1fs" % cast_timer if cast_timer > 0 else ""
	controls.text = "W A S D  行走     E  交互     J  挥剑     Q  御剑%s     R  重开" % cooldown
	var item := nearby()
	prompt.get_parent().visible = not item.is_empty() and not (item == altar and completed)
	if prompt.get_parent().visible:
		prompt.text = "E · 归还灵晶" if item == altar else "E · 采集灵晶"
	var bounds := get_viewport().get_visible_rect().grow(-15)
	for marker in markers:
		var target: Dictionary = marker.item
		var world_pos: Vector3 = target.root.position + Vector3.UP * marker.height
		var screen := camera.unproject_position(world_pos)
		var visible_now: bool = target.root.visible and not camera.is_position_behind(world_pos) and bounds.has_point(screen)
		if target.has("hp"):
			visible_now = visible_now and target.hp > 0
			marker.label.text = "%s %d/2" % [marker.title, target.hp]
		elif target == altar:
			marker.label.text = "试炼完成" if completed else marker.title
		marker.holder.visible = visible_now
		marker.holder.position = screen - Vector2(marker.holder.size.x / 2.0, marker.holder.size.y)
