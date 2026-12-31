class_name Car2D
extends Node2D

var vehicle_data: Dictionary = {}
var px_per_m: float = 36.0
var steer_angle_rad: float = 0.0
var braking: bool = false
var reversing: bool = false
var headlights_on: bool = false
var headlight_style: String = "warm_oem"
var exhaust_style: String = "oem"
var rim_id: String = "oem"
var caliper_id: String = "silver"
var paint_cfg: Dictionary = {}
var is_ghost: bool = false
var ghost_color: Color = Color(0.31, 0.82, 1.0, 0.42)
var slip_amount: float = 0.0
var brake_heat_ratio: float = 0.0
var slipstream_active: bool = false

var _shadow_sprite: Sprite2D
var _body_sprite: Sprite2D
var _paint_mat: ShaderMaterial
var _left_light: PointLight2D
var _right_light: PointLight2D
var _backfire_light: PointLight2D
var _smoke_l: CPUParticles2D
var _smoke_r: CPUParticles2D
var _backfire_particles: CPUParticles2D
var _lights_ready: bool = false
var _hit_flash_timer: float = 0.0

func _ready() -> void:
	_build_nodes()
	_lights_ready = true
	refresh_visuals()

func _build_nodes() -> void:
	_shadow_sprite = Sprite2D.new()
	_shadow_sprite.texture = LightTextureFactory.get_car_shadow(128, 64)
	_shadow_sprite.position = Vector2(3.0, 5.0)
	_shadow_sprite.z_index = -1
	add_child(_shadow_sprite)

	_body_sprite = Sprite2D.new()
	var sh := ResourceLoader.load("res://shaders/car_paint.gdshader") as Shader
	_paint_mat = ShaderMaterial.new()
	_paint_mat.shader = sh
	_body_sprite.material = _paint_mat
	_body_sprite.z_index = 2
	add_child(_body_sprite)

	var p_tex := LightTextureFactory.get_soft_particle(32)
	_smoke_l = _make_smoke_emitter(p_tex)
	_smoke_r = _make_smoke_emitter(p_tex)
	add_child(_smoke_l)
	add_child(_smoke_r)

	_backfire_particles = CPUParticles2D.new()
	_backfire_particles.emitting = false
	_backfire_particles.one_shot = true
	_backfire_particles.amount = 16
	_backfire_particles.lifetime = 0.24
	_backfire_particles.explosiveness = 0.92
	_backfire_particles.texture = p_tex
	_backfire_particles.direction = Vector2(-1, 0)
	_backfire_particles.spread = 26.0
	_backfire_particles.initial_velocity_min = 65.0
	_backfire_particles.initial_velocity_max = 185.0
	_backfire_particles.scale_amount_min = 0.45
	_backfire_particles.scale_amount_max = 1.15
	var bf_grad := Gradient.new()
	bf_grad.colors = PackedColorArray([Color(1.0, 0.95, 0.55, 1.0), Color(0.25, 0.72, 1.0, 0.92), Color(1.0, 0.32, 0.05, 0.0)])
	bf_grad.offsets = PackedFloat32Array([0.0, 0.45, 1.0])
	_backfire_particles.color_ramp = bf_grad
	_backfire_particles.z_index = 3
	add_child(_backfire_particles)

	var cone := LightTextureFactory.get_headlight_cone(256, 128)
	_left_light = PointLight2D.new()
	_left_light.texture = cone
	_left_light.offset = Vector2(128, 0)
	_left_light.texture_scale = 2.6
	_left_light.energy = 2.25
	_left_light.enabled = false
	_left_light.blend_mode = Light2D.BLEND_MODE_ADD
	add_child(_left_light)

	_right_light = PointLight2D.new()
	_right_light.texture = cone
	_right_light.offset = Vector2(128, 0)
	_right_light.texture_scale = 2.6
	_right_light.energy = 2.25
	_right_light.enabled = false
	_right_light.blend_mode = Light2D.BLEND_MODE_ADD
	add_child(_right_light)

	_backfire_light = PointLight2D.new()
	_backfire_light.texture = LightTextureFactory.get_radial_light(128)
	_backfire_light.texture_scale = 0.95
	_backfire_light.color = Color(1.0, 0.55, 0.15)
	_backfire_light.energy = 0.0
	_backfire_light.enabled = false
	_backfire_light.blend_mode = Light2D.BLEND_MODE_ADD
	add_child(_backfire_light)

func _make_smoke_emitter(tex: Texture2D) -> CPUParticles2D:
	var p := CPUParticles2D.new()
	p.emitting = false
	p.amount = 40
	p.lifetime = 0.70
	p.texture = tex
	p.direction = Vector2(-1, 0)
	p.spread = 35.0
	p.initial_velocity_min = 14.0
	p.initial_velocity_max = 46.0
	p.scale_amount_min = 0.70
	p.scale_amount_max = 2.25
	p.gravity = Vector2.ZERO
	var grad := Gradient.new()
	grad.colors = PackedColorArray([Color(0.92, 0.94, 0.98, 0.58), Color(0.84, 0.87, 0.92, 0.0)])
	p.color_ramp = grad
	p.z_index = 1
	return p

func apply_visual_spec(vis: Dictionary) -> void:
	paint_cfg = GameData.get_paint_cfg(str(vis.get("paint", vis.get("paintId", "factory"))))
	rim_id = str(vis.get("rims", vis.get("rimsId", "oem")))
	caliper_id = str(vis.get("calipers", vis.get("caliperId", "silver")))
	headlight_style = str(vis.get("headlights", vis.get("headlightId", "warm_oem")))
	exhaust_style = str(vis.get("exhaustAero", vis.get("exhaustAeroId", "oem")))
	if _lights_ready:
		refresh_visuals()

func setup(v_data: Dictionary, scale_px_per_m: float = 36.0) -> void:
	vehicle_data = v_data
	px_per_m = scale_px_per_m
	if v_data.has("visual") and typeof(v_data["visual"]) == TYPE_DICTIONARY:
		apply_visual_spec(v_data["visual"])
	elif _lights_ready:
		refresh_visuals()

func refresh_visuals() -> void:
	if not _lights_ready or vehicle_data.is_empty():
		return
	var len_m := float(vehicle_data.get("length", 4.55))
	var wid_m := float(vehicle_data.get("width", 1.78))
	var tr_m := float(vehicle_data.get("track", 1.54))
	var sprite_key := str(vehicle_data.get("spriteKey", "mazda3_sedan"))

	# Soft elliptical shadow scaling
	_shadow_sprite.visible = not is_ghost
	_shadow_sprite.scale = Vector2((len_m * px_per_m * 1.12) / 128.0, (wid_m * px_per_m * 1.18) / 64.0)

	var tex := GameData.get_car_texture(sprite_key)
	_body_sprite.texture = tex
	if tex != null:
		var tw := float(tex.get_width())
		var th := float(tex.get_height())
		var target_len := len_m * px_per_m * 1.03
		var target_wid := wid_m * px_per_m * 1.08
		if tw >= th:
			_body_sprite.rotation = 0.0
			_body_sprite.scale = Vector2(target_len / maxf(1.0, tw), target_wid / maxf(1.0, th))
		else:
			_body_sprite.rotation = PI * 0.5
			_body_sprite.scale = Vector2(target_len / maxf(1.0, th), target_wid / maxf(1.0, tw))

	var target_hue_var: Variant = paint_cfg.get("targetHue", null)
	if not is_ghost and target_hue_var != null:
		_paint_mat.set_shader_parameter("recolor_enabled", true)
		_paint_mat.set_shader_parameter("base_hue", float(vehicle_data.get("basePaintHue", 2.0)))
		_paint_mat.set_shader_parameter("target_hue", float(target_hue_var))
		_paint_mat.set_shader_parameter("sat_mul", float(paint_cfg.get("satMul", 1.1)))
		_paint_mat.set_shader_parameter("lum_shift", float(paint_cfg.get("lumShift", 0.0)))
	else:
		_paint_mat.set_shader_parameter("recolor_enabled", false)

	_body_sprite.modulate = ghost_color if is_ghost else Color.WHITE

	var rear_x := -(len_m * 0.5 - float(vehicle_data.get("rearOverhang", 0.9))) * px_per_m
	var half_tr := tr_m * 0.48 * px_per_m
	_smoke_l.position = Vector2(rear_x, -half_tr)
	_smoke_r.position = Vector2(rear_x, half_tr)
	_backfire_particles.position = Vector2(-len_m * 0.52 * px_per_m, half_tr * 0.55)
	_backfire_light.position = _backfire_particles.position

	var front_x := (len_m * 0.48) * px_per_m
	var lamp_y := (wid_m * 0.34) * px_per_m
	_left_light.position = Vector2(front_x, -lamp_y)
	_right_light.position = Vector2(front_x, lamp_y)
	var l_col := Color(1.0, 0.95, 0.80)
	if headlight_style == "jdm_yellow":
		l_col = Color(1.0, 0.84, 0.20)
	elif headlight_style == "xenon_ice" or headlight_style == "hid_6000k":
		l_col = Color(0.74, 0.92, 1.0)
	_left_light.color = l_col
	_right_light.color = l_col
	var cone_scale := clampf((px_per_m / 26.0) * 2.15, 1.1, 3.8)
	_left_light.texture_scale = cone_scale
	_right_light.texture_scale = cone_scale
	_left_light.enabled = headlights_on and not is_ghost
	_right_light.enabled = headlights_on and not is_ghost
	queue_redraw()

func trigger_backfire() -> void:
	if is_ghost or not _lights_ready:
		return
	_backfire_particles.restart()
	_backfire_particles.emitting = true
	_backfire_light.enabled = true
	_backfire_light.energy = 2.8
	var tw := create_tween()
	tw.tween_property(_backfire_light, "energy", 0.0, 0.18)
	tw.tween_callback(func(): _backfire_light.enabled = false)
	AudioManager.play_backfire()

func trigger_hit_flash() -> void:
	_hit_flash_timer = 0.18
	if _paint_mat != null:
		_paint_mat.set_shader_parameter("tint_flash", true)

func _process(delta: float) -> void:
	if not _lights_ready:
		return
	if _hit_flash_timer > 0.0:
		_hit_flash_timer -= delta
		if _hit_flash_timer <= 0.0 and _paint_mat != null:
			_paint_mat.set_shader_parameter("tint_flash", false)

	_left_light.enabled = headlights_on and not is_ghost
	_right_light.enabled = headlights_on and not is_ghost
	var smoking := slip_amount > 0.20 and not is_ghost
	_smoke_l.emitting = smoking
	_smoke_r.emitting = smoking
	queue_redraw()

func _draw() -> void:
	if vehicle_data.is_empty():
		return
	var len_m := float(vehicle_data.get("length", 4.55))
	var wid_m := float(vehicle_data.get("width", 1.78))
	var wb_m := float(vehicle_data.get("wheelbase", 2.7))
	var r_ov := float(vehicle_data.get("rearOverhang", 0.9))
	var tr_m := float(vehicle_data.get("track", 1.54))

	var hl := len_m * 0.5 * px_per_m
	var hw := wid_m * 0.5 * px_per_m

	var rear_x := (-hl + r_ov * px_per_m)
	var front_x := rear_x + wb_m * px_per_m
	var half_tr := tr_m * 0.5 * px_per_m
	var tire_l := 0.66 * px_per_m
	var tire_w := 0.25 * px_per_m
	var ack := Geometry2DHelper.compute_ackermann_angles(steer_angle_rad, vehicle_data)

	var rim_cfg := GameData.get_rim_cfg(rim_id)
	var cal_cfg := GameData.get_caliper_cfg(caliper_id)
	var rim_col := Color.from_string(str(rim_cfg.get("rimCol", "#9CA3AF")), Color(0.62, 0.65, 0.70))
	var cal_col := Color.from_string(str(cal_cfg.get("color", "#9CA3AF")), Color(0.70, 0.72, 0.75))
	var tire_col := Color(0.09, 0.10, 0.12, 0.42 if is_ghost else 1.0)

	_draw_wheel(Vector2(rear_x, -half_tr), 0.0, tire_l, tire_w, tire_col, rim_col, cal_col)
	_draw_wheel(Vector2(rear_x, half_tr), 0.0, tire_l, tire_w, tire_col, rim_col, cal_col)
	_draw_wheel(Vector2(front_x, -half_tr), ack.x, tire_l, tire_w, tire_col, rim_col, cal_col)
	_draw_wheel(Vector2(front_x, half_tr), ack.y, tire_l, tire_w, tire_col, rim_col, cal_col)

	if is_ghost:
		return

	# Slipstream aero wind streaks
	if slipstream_active:
		var w_col := Color(0.55, 0.90, 1.0, 0.36)
		draw_line(Vector2(hl, -hw * 0.95), Vector2(-hl * 1.35, -hw * 1.05), w_col, 2.0)
		draw_line(Vector2(hl, hw * 0.95), Vector2(-hl * 1.35, hw * 1.05), w_col, 2.0)

	# Optional carbon splitter + GT Wing + JDM Cannon
	var has_aero := exhaust_style == "touge_aero" or exhaust_style == "gt_wing" or exhaust_style == "touge_kit"
	var has_cannon := has_aero or exhaust_style == "jdm_cannon"
	if has_aero:
		# Front carbon lip splitter
		draw_rect(Rect2(hl - 1.0, -hw * 0.92, 0.14 * px_per_m, hw * 1.84), Color(0.07, 0.08, 0.11, 0.95))
		# Rear GT carbon wing
		draw_rect(Rect2(-hl - 2.5, -hw * 0.98, 0.24 * px_per_m, hw * 1.96), Color(0.08, 0.09, 0.12, 0.96))
		draw_rect(Rect2(-hl - 3.0, -hw * 1.0, 0.28 * px_per_m, 3.0), Color(0.92, 0.22, 0.18))
		draw_rect(Rect2(-hl - 3.0, hw * 1.0 - 3.0, 0.28 * px_per_m, 3.0), Color(0.92, 0.22, 0.18))

	if has_cannon:
		draw_rect(Rect2(-hl - 5.0, hw * 0.44, 6.0, 0.19 * px_per_m), Color(0.78, 0.84, 0.92))

	if braking:
		var glow := Color(1.0, 0.10, 0.10, 0.96)
		var halo := Color(1.0, 0.08, 0.08, 0.38)
		draw_circle(Vector2(-hl, -hw * 0.65), 0.46 * px_per_m, halo)
		draw_circle(Vector2(-hl, hw * 0.65), 0.46 * px_per_m, halo)
		draw_rect(Rect2(-hl - 1.5, -hw * 0.82, 4.0, hw * 0.42), glow)
		draw_rect(Rect2(-hl - 1.5, hw * 0.40, 4.0, hw * 0.42), glow)

	if reversing:
		draw_rect(Rect2(-hl - 1.5, -hw * 0.38, 4.0, hw * 0.20), Color(1, 1, 1, 0.95))
		draw_rect(Rect2(-hl - 1.5, hw * 0.18, 4.0, hw * 0.20), Color(1, 1, 1, 0.95))

func _draw_wheel(pos: Vector2, rot: float, l: float, w: float, tire_col: Color, rim_col: Color, cal_col: Color) -> void:
	draw_set_transform(pos, rot, Vector2.ONE)
	draw_rect(Rect2(-l * 0.5, -w * 0.5, l, w), tire_col)
	if not is_ghost:
		# Rim face edge + caliper flash + glowing hot brake disc
		draw_rect(Rect2(-l * 0.30, -w * 0.52, l * 0.60, w * 1.04), Color(rim_col.r, rim_col.g, rim_col.b, 0.85))
		draw_rect(Rect2(l * 0.08, -w * 0.48, l * 0.18, w * 0.96), cal_col)
		if brake_heat_ratio > 0.35:
			var heat_a := clampf((brake_heat_ratio - 0.35) * 1.3, 0.0, 0.85)
			draw_circle(Vector2.ZERO, w * 0.72, Color(1.0, 0.36, 0.06, heat_a))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
