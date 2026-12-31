extends Node2D

class SteeringTelemetryWidget extends Control:
	var steer_deg: float = 0.0
	var max_deg: float = 36.0
	var gear_str: String = "1"
	var clearance_cm: float = 120.0

	func _draw() -> void:
		draw_rect(Rect2(Vector2.ZERO, size), Color(0.035, 0.048, 0.075, 0.90))
		draw_rect(Rect2(Vector2.ZERO, size), Color(0.24, 0.34, 0.48, 0.68), false, 1.5)

		# Rotating Steering Wheel Rim on left
		var wc := Vector2(44, 48)
		var wr: float = 28.0
		draw_arc(wc, wr, 0.0, TAU, 32, Color(0.75, 0.80, 0.88, 0.92), 4.5)
		draw_circle(wc, 7.0, Color(0.22, 0.28, 0.38))

		var wheel_rot: float = deg_to_rad(steer_deg * 10.5) # Realistic ~1.1 turns visual
		var spoke_top: Vector2 = wc + Vector2(cos(wheel_rot - PI * 0.5), sin(wheel_rot - PI * 0.5)) * wr
		var spoke_l: Vector2 = wc + Vector2(cos(wheel_rot + PI * 0.85), sin(wheel_rot + PI * 0.85)) * wr
		var spoke_r: Vector2 = wc + Vector2(cos(wheel_rot + PI * 0.15), sin(wheel_rot + PI * 0.15)) * wr
		var spoke_b: Vector2 = wc + Vector2(cos(wheel_rot + PI * 0.5), sin(wheel_rot + PI * 0.5)) * wr
		draw_line(wc, spoke_l, Color(0.55, 0.62, 0.72), 3.0)
		draw_line(wc, spoke_r, Color(0.55, 0.62, 0.72), 3.0)
		draw_line(wc, spoke_b, Color(0.55, 0.62, 0.72), 3.0)
		# Yellow top rally tape marker!
		draw_circle(spoke_top, 4.2, ThemeFactory.AMBER)

		var font: Font = ThemeDB.fallback_font
		var g_col: Color = ThemeFactory.EMERALD if gear_str == "1" else (ThemeFactory.CRIMSON if gear_str == "R" else ThemeFactory.TEXT_MUTED)
		draw_string(font, Vector2(86, 30), "MARCHA: " + gear_str, HORIZONTAL_ALIGNMENT_LEFT, 100, 14, g_col)
		draw_string(font, Vector2(86, 52), "GIRO: %+.0f°" % steer_deg, HORIZONTAL_ALIGNMENT_LEFT, 100, 12, ThemeFactory.CYAN)
		var c_col: Color = ThemeFactory.EMERALD if clearance_cm > 65.0 else (ThemeFactory.AMBER if clearance_cm > 25.0 else ThemeFactory.CRIMSON)
		draw_string(font, Vector2(86, 74), "LIBRE: %.0f cm" % clearance_cm, HORIZONTAL_ALIGNMENT_LEFT, 110, 12, c_col)

var _phase: String = "practice" # "reception" | "delivery" | "practice"
var _case_id: String = ""
var _case: Dictionary = {}
var _challenge_id: String = "paralelo"
var _challenge: Dictionary = {}
var _vehicle_id: String = "mazda3-sedan"
var _vehicle: Dictionary = {}

const PX_PER_M := 44.0

# Physics state (rear axle in meters) — preserved for smoke tests
var rx: float = 0.0
var ry: float = 0.0
var theta: float = 0.0
var speed: float = 0.0
var steer_rad: float = 0.0
var gear: String = "1"
var scrapes: int = 0
var min_clearance_m: float = 5.0
var completed: bool = false
var elapsed_s: float = 0.0
var _ghost_mode: String = "easy" # "off" | "easy" | "ideal"
var _ghost_t: float = 0.0
var _cam_follow: bool = false
var _radar_timer: float = 0.0
var _hit_cooldown: float = 0.0
var _shake: float = 0.0

# Nodes
var _world_draw: Node2D
var _car_node: Car2D
var _ghost_car: Car2D
var _camera: Camera2D
var _obstacles_polys: Array[PackedVector2Array] = []
var _obstacle_cars: Array[Node2D] = []
var _touch: TouchControls

# HUD
var _ui_layer: CanvasLayer
var _status_lbl: Label
var _radar_bar: ProgressBar
var _coach_lbl: Label
var _steer_widget: SteeringTelemetryWidget
var _finish_modal: Control

func _ready() -> void:
	_phase = str(SceneManager.scene_params.get("phase", "practice"))
	_case_id = str(SceneManager.scene_params.get("case_id", ""))
	if not _case_id.is_empty():
		_case = GameData.get_case(_case_id)
	_challenge_id = str(SceneManager.scene_params.get("challenge_id", _case.get("parkingChallengeId", "paralelo")))
	_vehicle_id = str(_case.get("vehicleId", "mazda3-sedan"))
	_load_challenge(_challenge_id, _vehicle_id)
	_build_world()
	_build_ui()
	_compute_initial_clearance()
	_sync_car_transform()
	_sync_ghost_transform()
	_status_lbl.text = "%s  ·  0.0 km/h  ·  Roces: 0  ·  %s" % [
		str(_challenge.get("title", _challenge.get("shortTitle", ""))),
		str(_vehicle.get("shortName", "")),
	]
	if _steer_widget != null:
		_steer_widget.steer_deg = 0.0
		_steer_widget.gear_str = gear
		_steer_widget.clearance_cm = min_clearance_m * 100.0
		_steer_widget.queue_redraw()
	AudioManager.start_engine()

func _load_challenge(ch_id: String, veh_id: String) -> void:
	_challenge_id = ch_id
	_challenge = GameData.get_parking_challenge(ch_id)
	_vehicle_id = veh_id
	_vehicle = GameData.get_vehicle(veh_id)

	_obstacles_polys.clear()
	for obs_var in _challenge.get("obstacles", []):
		var obs: Dictionary = obs_var
		_obstacles_polys.append(Geometry2DHelper.get_rect_corners(
			float(obs.get("cx", 0.0)), float(obs.get("cy", 0.0)),
			float(obs.get("w", 1.0)), float(obs.get("h", 1.0)),
			float(obs.get("angle", 0.0))
		))
	_reset_car()

func _compute_initial_clearance() -> void:
	var car_poly: PackedVector2Array = Geometry2DHelper.get_car_corners(rx, ry, theta, _vehicle)
	min_clearance_m = 4.0
	for obs_poly in _obstacles_polys:
		var d: float = Geometry2DHelper.min_distance_polys(car_poly, obs_poly)
		if d < min_clearance_m:
			min_clearance_m = d

func _reset_car() -> void:
	var st: Dictionary = _challenge.get("start", {"cx": 10.0, "cy": 6.0, "theta": 0.0})
	theta = float(st.get("theta", 0.0))
	var ra: Vector2 = Geometry2DHelper.center_to_rear_axle(float(st.get("cx", 10.0)), float(st.get("cy", 6.0)), theta, _vehicle)
	rx = ra.x
	ry = ra.y
	speed = 0.0
	steer_rad = 0.0
	gear = "1"
	scrapes = 0
	completed = false
	elapsed_s = 0.0
	_ghost_t = 0.0
	_sync_car_transform()
	_sync_ghost_transform()
	_compute_initial_clearance()

func _build_world() -> void:
	_camera = Camera2D.new()
	_camera.enabled = true
	add_child(_camera)

	var lot_drawer := Node2D.new()
	lot_drawer.set_script(_make_lot_draw_script())
	lot_drawer.set("stage", self)
	lot_drawer.z_index = 0
	add_child(lot_drawer)
	_world_draw = lot_drawer

	_rebuild_obstacle_cars()

	if bool(_case.get("isNightTouge", false)):
		var cm := CanvasModulate.new()
		cm.color = Color(0.42, 0.48, 0.68)
		add_child(cm)
		var street_lamp := PointLight2D.new()
		street_lamp.texture = LightTextureFactory.get_radial_light(256)
		street_lamp.position = Vector2(float(_challenge.get("worldW", 22.0)) * 0.5, 2.0) * PX_PER_M
		street_lamp.texture_scale = 4.2
		street_lamp.color = Color(1.0, 0.78, 0.42)
		street_lamp.energy = 1.15
		street_lamp.blend_mode = Light2D.BLEND_MODE_ADD
		add_child(street_lamp)

	_ghost_car = Car2D.new()
	_ghost_car.is_ghost = true
	_ghost_car.ghost_color = Color(0.31, 0.85, 1.0, 0.40)
	_ghost_car.z_index = 3
	add_child(_ghost_car)
	_ghost_car.setup(_vehicle, PX_PER_M)

	_car_node = Car2D.new()
	_car_node.headlights_on = bool(_case.get("isNightTouge", false))
	_car_node.z_index = 5
	add_child(_car_node)
	_car_node.setup(_vehicle, PX_PER_M)

	_sync_car_transform()
	_sync_ghost_transform()
	_center_camera(true)

func _rebuild_obstacle_cars() -> void:
	for n in _obstacle_cars:
		if is_instance_valid(n):
			n.queue_free()
	_obstacle_cars.clear()
	var parked_keys: Array[String] = ["corolla_sedan", "golf_gti", "corsa_hb", "volvo_245", "mazda3_hb"]
	var idx: int = 0
	for obs_var in _challenge.get("obstacles", []):
		var obs: Dictionary = obs_var
		if str(obs.get("kind", "")) == "car":
			var c := Car2D.new()
			var sk: String = parked_keys[idx % parked_keys.size()]
			idx += 1
			var v_mock := {
				"spriteKey": sk,
				"length": float(obs.get("w", 4.5)),
				"width": float(obs.get("h", 1.8)),
				"wheelbase": float(obs.get("w", 4.5)) * 0.58,
				"rearOverhang": float(obs.get("w", 4.5)) * 0.21,
				"track": float(obs.get("h", 1.8)) * 0.85,
			}
			c.position = Vector2(float(obs.get("cx", 0.0)), float(obs.get("cy", 0.0))) * PX_PER_M
			c.rotation = float(obs.get("angle", 0.0))
			c.z_index = 4
			add_child(c)
			c.setup(v_mock, PX_PER_M)
			_obstacle_cars.append(c)

func _make_lot_draw_script() -> GDScript:
	var s := GDScript.new()
	s.source_code = """extends Node2D
var stage
func _draw():
	if stage == null:
		return
	stage.draw_lot(self)
"""
	s.reload()
	return s

func draw_lot(canvas: Node2D) -> void:
	var ww: float = float(_challenge.get("worldW", 22.0)) * PX_PER_M
	var wh: float = float(_challenge.get("worldH", 14.0)) * PX_PER_M

	# Japanese Garage Courtyard Surroundings (sidewalk & greenery border)
	canvas.draw_rect(Rect2(-500, -500, ww + 1000, wh + 1000), Color(0.085, 0.105, 0.125))
	canvas.draw_rect(Rect2(-24, -24, ww + 48, wh + 48), Color(0.24, 0.26, 0.30))
	canvas.draw_rect(Rect2(0, 0, ww, wh), Color(0.145, 0.162, 0.195))

	# Subtle 1m metric grid & lane center dashes
	var w_m: int = int(ceil(float(_challenge.get("worldW", 22.0))))
	var h_m: int = int(ceil(float(_challenge.get("worldH", 14.0))))
	for gx in range(w_m + 1):
		canvas.draw_line(Vector2(gx * PX_PER_M, 0), Vector2(gx * PX_PER_M, wh), Color(1, 1, 1, 0.032), 1.0)
	for gy in range(h_m + 1):
		canvas.draw_line(Vector2(0, gy * PX_PER_M), Vector2(ww, gy * PX_PER_M), Color(1, 1, 1, 0.032), 1.0)

	var markings: Dictionary = _challenge.get("markings", {})
	var center_y: float = float(markings.get("centerLineY", -1.0))
	if center_y > 0.0:
		for dx in range(1, w_m, 2):
			canvas.draw_line(Vector2(dx * PX_PER_M, center_y * PX_PER_M), Vector2((dx + 1) * PX_PER_M, center_y * PX_PER_M), Color(1, 1, 1, 0.28), 3.0)

	# Decorative courtyard trees outside perimeter
	for tx in [2.5, 9.5, 17.5]:
		var tp := Vector2(tx * PX_PER_M, -1.3 * PX_PER_M)
		canvas.draw_circle(tp + Vector2(4, 5), 24.0, Color(0, 0, 0, 0.28))
		canvas.draw_circle(tp, 23.0, Color(0.12, 0.28, 0.18))
		canvas.draw_circle(tp - Vector2(4, 4), 14.0, Color(0.18, 0.38, 0.24))

	# Obstacles (sidewalk curbs with tile joints, concrete pillars with hazard stripes, walls)
	for obs_var in _challenge.get("obstacles", []):
		var obs: Dictionary = obs_var
		var kind: String = str(obs.get("kind", ""))
		if kind == "car":
			continue
		var poly_m: PackedVector2Array = Geometry2DHelper.get_rect_corners(
			float(obs.get("cx", 0.0)), float(obs.get("cy", 0.0)),
			float(obs.get("w", 1.0)), float(obs.get("h", 1.0)),
			float(obs.get("angle", 0.0))
		)
		var poly := PackedVector2Array()
		for p in poly_m:
			poly.append(p * PX_PER_M)
		var col := Color(0.32, 0.35, 0.40)
		if kind == "pillar" or kind == "wall":
			col = Color(0.42, 0.41, 0.39)
		elif kind == "tree":
			col = Color(0.14, 0.34, 0.20)
		canvas.draw_colored_polygon(poly, col)

		# Sidewalk tile joints
		if kind == "curb" and float(obs.get("w", 1.0)) > 8.0:
			var cy_px: float = float(obs.get("cy", 0.0)) * PX_PER_M
			var hh_px: float = float(obs.get("h", 1.0)) * 0.5 * PX_PER_M
			for sx_m in range(1, w_m):
				canvas.draw_line(Vector2(sx_m * PX_PER_M, cy_px - hh_px), Vector2(sx_m * PX_PER_M, cy_px + hh_px), Color(0.22, 0.24, 0.28, 0.55), 1.5)

		var outline := poly.duplicate()
		outline.append(poly[0])
		canvas.draw_polyline(outline, ThemeFactory.AMBER if kind == "pillar" else Color(0.72, 0.76, 0.82, 0.55), 3.0 if kind == "pillar" else 2.0)

	# Target Parking Bay + Concrete Wheel Stopper + Box Stencil
	var tg: Dictionary = _challenge.get("target", {})
	var tg_cx: float = float(tg.get("cx", 10.0))
	var tg_cy: float = float(tg.get("cy", 10.0))
	var tg_len: float = float(tg.get("length", 5.5))
	var tg_wid: float = float(tg.get("width", 2.5))
	var tg_ang: float = float(tg.get("angle", 0.0))
	var tg_poly_m: PackedVector2Array = Geometry2DHelper.get_rect_corners(tg_cx, tg_cy, tg_len, tg_wid, tg_ang)
	var tg_poly := PackedVector2Array()
	for p in tg_poly_m:
		tg_poly.append(p * PX_PER_M)
	var pulse: float = 0.16 + 0.08 * sin(Time.get_ticks_msec() * 0.005)
	canvas.draw_colored_polygon(tg_poly, Color(0.267, 0.867, 0.553, pulse))
	var tg_out := tg_poly.duplicate()
	tg_out.append(tg_poly[0])
	canvas.draw_polyline(tg_out, ThemeFactory.EMERALD, 3.5)

	var tc: Vector2 = Vector2(tg_cx, tg_cy) * PX_PER_M
	var dir := Vector2(cos(tg_ang), sin(tg_ang))
	var nrm := Vector2(-dir.y, dir.x)
	var tip: Vector2 = tc + dir * 32.0
	canvas.draw_line(tc - dir * 24.0, tip, ThemeFactory.EMERALD, 4.0)
	canvas.draw_colored_polygon(PackedVector2Array([tip + dir * 10.0, tip - dir * 8.0 + nrm * 10.0, tip - dir * 8.0 - nrm * 10.0]), ThemeFactory.EMERALD)

	# Ghost Trajectory Curve (convert rear-axle f.x/f.y to body center!)
	if _ghost_mode != "off":
		var path_arr: Array = _challenge.get("idealPath" if _ghost_mode == "ideal" else "easyPath", [])
		if path_arr.size() >= 2:
			var g_pts := PackedVector2Array()
			for f_var in path_arr:
				var f: Dictionary = f_var
				var fx: float = float(f.get("x", 0.0))
				var fy: float = float(f.get("y", 0.0))
				var fth: float = float(f.get("theta", 0.0))
				var fc: Vector2 = Geometry2DHelper.rear_axle_to_center(fx, fy, fth, _vehicle)
				g_pts.append(fc * PX_PER_M)
			canvas.draw_polyline(g_pts, Color(0.28, 0.84, 1.0, 0.62), 3.0)

	# Live Projected Ackermann Wheel Sweep Arcs (teaches real front-bumper sweep vs rear pivot!)
	if _ghost_mode != "off" and absf(steer_rad) > 0.025:
		var sim_rx: float = rx
		var sim_ry: float = ry
		var sim_th: float = theta
		var step_dir: float = -1.0 if (gear == "R" or speed < -0.05) else 1.0
		var wb: float = maxf(1.8, float(_vehicle.get("wheelbase", 2.7)))
		var rear_arc := PackedVector2Array()
		var front_outer_arc := PackedVector2Array()
		for s_i in range(18):
			var corners: PackedVector2Array = Geometry2DHelper.get_car_corners(sim_rx, sim_ry, sim_th, _vehicle)
			rear_arc.append(Vector2(sim_rx, sim_ry) * PX_PER_M)
			# Outer sweeping front bumper corner
			var outer_idx: int = 0 if steer_rad < 0.0 else 1
			front_outer_arc.append(corners[outer_idx] * PX_PER_M)
			var ds: float = 0.22 * step_dir
			sim_th = Geometry2DHelper.normalize_angle(sim_th + (ds / wb) * tan(steer_rad))
			sim_rx += cos(sim_th) * ds
			sim_ry += sin(sim_th) * ds
		canvas.draw_polyline(rear_arc, Color(0.96, 0.74, 0.15, 0.65), 2.2)
		canvas.draw_polyline(front_outer_arc, Color(0.95, 0.30, 0.25, 0.62), 2.2)

func _build_ui() -> void:
	_ui_layer = CanvasLayer.new()
	_ui_layer.layer = 10
	add_child(_ui_layer)

	var root := Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.theme = ThemeFactory.build_base_theme()
	_ui_layer.add_child(root)

	# Top Bar
	var top := PanelContainer.new()
	top.position = Vector2(14, 10)
	top.size = Vector2(1252, 56)
	ThemeFactory.style_panel(top, Color(0.04, 0.055, 0.09, 0.93), ThemeFactory.EMERALD, 10, 12, 6)
	root.add_child(top)

	var th := HBoxContainer.new()
	th.add_theme_constant_override("separation", 8)
	th.alignment = BoxContainer.ALIGNMENT_CENTER
	top.add_child(th)

	var back_b := Button.new()
	back_b.text = "◀ Volver"
	ThemeFactory.style_button(back_b, ThemeFactory.TEXT_MUTED, false, 12, 10, 4)
	back_b.pressed.connect(func():
		AudioManager.stop_engine()
		if _phase == "practice":
			SceneManager.go_to("res://scenes/ArcadeBlacklist.tscn", {"tab": 3})
		else:
			SceneManager.go_to("res://scenes/WorkshopHub.tscn", {"case_id": _case_id})
	)
	th.add_child(back_b)

	var phase_tag: String = "RECEPCIÓN" if _phase == "reception" else ("ENTREGA" if _phase == "delivery" else "ACKERMANN 1:1")
	th.add_child(ThemeFactory.make_badge(phase_tag, ThemeFactory.EMERALD if _phase != "practice" else ThemeFactory.PURPLE, 11))

	_status_lbl = ThemeFactory.make_label("", 13, Color.WHITE)
	_status_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	th.add_child(_status_lbl)

	th.add_child(ThemeFactory.make_label("RADAR:", 11, ThemeFactory.AMBER))
	_radar_bar = ProgressBar.new()
	_radar_bar.min_value = 0
	_radar_bar.max_value = 100
	_radar_bar.value = 0
	_radar_bar.show_percentage = false
	_radar_bar.custom_minimum_size = Vector2(88, 13)
	_radar_bar.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ThemeFactory.style_progress_bar(_radar_bar, ThemeFactory.AMBER)
	th.add_child(_radar_bar)

	var ghost_b := Button.new()
	ghost_b.text = "Guía: Escuela"
	ThemeFactory.style_button(ghost_b, ThemeFactory.CYAN, false, 11, 8, 4)
	ghost_b.pressed.connect(func():
		_ghost_mode = "ideal" if _ghost_mode == "easy" else ("off" if _ghost_mode == "ideal" else "easy")
		ghost_b.text = "Guía: " + ("Escuela" if _ghost_mode == "easy" else ("Ideal Pro" if _ghost_mode == "ideal" else "Off"))
		_sync_ghost_transform()
		_world_draw.queue_redraw()
	)
	th.add_child(ghost_b)

	var cam_b := Button.new()
	cam_b.text = "Cám: Patio"
	ThemeFactory.style_button(cam_b, ThemeFactory.CYAN, false, 11, 8, 4)
	cam_b.pressed.connect(func():
		_cam_follow = not _cam_follow
		cam_b.text = "Cám: Auto" if _cam_follow else "Cám: Patio"
	)
	th.add_child(cam_b)

	if _phase == "practice":
		var next_ch := Button.new()
		next_ch.text = "Cajón ▸"
		ThemeFactory.style_button(next_ch, ThemeFactory.PURPLE, false, 11, 8, 4)
		next_ch.pressed.connect(func():
			var all_ch: Array = GameData.parking.get("challenges", [])
			var cur: int = 0
			for i in range(all_ch.size()):
				var ch_d: Dictionary = all_ch[i]
				if str(ch_d.get("id", "")) == _challenge_id:
					cur = i
					break
			var nxt_d: Dictionary = all_ch[(cur + 1) % all_ch.size()]
			_load_challenge(str(nxt_d.get("id", "paralelo")), _vehicle_id)
			_rebuild_obstacle_cars()
			_center_camera(true)
			_world_draw.queue_redraw()
		)
		th.add_child(next_ch)
	else:
		var skip_b := Button.new()
		skip_b.text = "Saltar → Banco" if _phase == "reception" else "Entrega Rápida"
		ThemeFactory.style_button(skip_b, ThemeFactory.AMBER, false, 11, 8, 4)
		skip_b.pressed.connect(func():
			AudioManager.stop_engine()
			if _phase == "reception":
				SceneManager.go_to("res://scenes/DiagnosticWorkbench.tscn", {"case_id": _case_id})
			else:
				SceneManager.go_to("res://scenes/WorkshopHub.tscn")
		)
		th.add_child(skip_b)

	var rst_b := Button.new()
	rst_b.text = "↻"
	ThemeFactory.style_button(rst_b, ThemeFactory.AMBER, false, 13, 8, 4)
	rst_b.pressed.connect(_reset_car)
	th.add_child(rst_b)

	# Rotating Steering Wheel & Gear Widget (top-right below HUD bar — never covered!)
	_steer_widget = SteeringTelemetryWidget.new()
	_steer_widget.position = Vector2(1062, 74)
	_steer_widget.size = Vector2(204, 92)
	_steer_widget.max_deg = float(_vehicle.get("maxSteerDeg", 36.0))
	root.add_child(_steer_widget)

	# Coach bar bottom center
	var coach_p := PanelContainer.new()
	coach_p.anchor_left = 0.5
	coach_p.anchor_right = 0.5
	coach_p.anchor_top = 1.0
	coach_p.anchor_bottom = 1.0
	coach_p.offset_left = -380
	coach_p.offset_right = 380
	coach_p.offset_top = -60
	coach_p.offset_bottom = -12
	ThemeFactory.style_panel(coach_p, Color(0.04, 0.055, 0.09, 0.90), ThemeFactory.CYAN, 9, 14, 7)
	root.add_child(coach_p)
	_coach_lbl = ThemeFactory.make_label(str(_challenge.get("hint", "")), 12, Color.WHITE, true, HORIZONTAL_ALIGNMENT_CENTER)
	coach_p.add_child(_coach_lbl)

	_touch = TouchControls.new()
	_touch.show_gear_buttons = false
	root.add_child(_touch)

	_finish_modal = ColorRect.new()
	_finish_modal.set_anchors_preset(Control.PRESET_FULL_RECT)
	_finish_modal.color = Color(0.02, 0.03, 0.05, 0.84)
	_finish_modal.visible = false
	_ui_layer.add_child(_finish_modal)

func _sync_ghost_transform() -> void:
	if _ghost_car == null:
		return
	var g_arr: Array = _challenge.get("idealPath" if _ghost_mode == "ideal" else "easyPath", [])
	if _ghost_mode != "off" and g_arr.size() > 0:
		_ghost_car.visible = true
		var idx: int = int(fmod(_ghost_t * 14.0, float(g_arr.size())))
		var gf: Dictionary = g_arr[idx]
		var gx: float = float(gf.get("x", 0.0))
		var gy: float = float(gf.get("y", 0.0))
		var gth: float = float(gf.get("theta", 0.0))
		var gc: Vector2 = Geometry2DHelper.rear_axle_to_center(gx, gy, gth, _vehicle)
		_ghost_car.position = gc * PX_PER_M
		_ghost_car.rotation = gth
		_ghost_car.steer_angle_rad = deg_to_rad(float(gf.get("steerDeg", 0.0)))
		var tip: String = str(gf.get("coachTip", ""))
		if _coach_lbl != null and not tip.is_empty():
			_coach_lbl.text = tip
	else:
		_ghost_car.visible = false
		if _car_node != null:
			_ghost_car.position = _car_node.position

func _physics_process(delta: float) -> void:
	if completed:
		return
	elapsed_s += delta
	_ghost_t += delta
	if _hit_cooldown > 0.0:
		_hit_cooldown -= delta

	var steer_in: float = clampf(Input.get_axis("drive_left", "drive_right") + _touch.steer_input, -1.0, 1.0)
	var accel_in: float = clampf(Input.get_action_strength("drive_accel") + _touch.accel_input, 0.0, 1.0)
	var brake_in: float = clampf(Input.get_action_strength("drive_brake") + _touch.brake_input, 0.0, 1.0)
	var handbrake: bool = Input.is_action_pressed("drive_handbrake") or _touch.handbrake_pressed

	var max_steer: float = deg_to_rad(float(_vehicle.get("maxSteerDeg", 36.0)))
	steer_rad = lerpf(steer_rad, steer_in * max_steer, delta * 7.5)

	var mod: String = str(_case.get("parkingMod", "none"))
	var accel_rate: float = 2.4 if mod == "slowStart" else 3.2
	var brake_rate: float = 2.6 if mod == "softBrake" else 5.2

	if handbrake:
		speed = move_toward(speed, 0.0, 8.5 * delta)
		gear = "N"
	elif accel_in > 0.05:
		if speed < -0.1:
			speed = move_toward(speed, 0.0, brake_rate * delta)
		else:
			speed = move_toward(speed, 4.2 * accel_in, accel_rate * delta)
			gear = "1"
	elif brake_in > 0.05:
		if speed > 0.1:
			speed = move_toward(speed, 0.0, brake_rate * delta)
		else:
			speed = move_toward(speed, -3.2 * brake_in, accel_rate * 0.85 * delta)
			gear = "R"
	else:
		speed = move_toward(speed, 0.0, 2.2 * delta)

	var prev_rx: float = rx
	var prev_ry: float = ry
	var prev_theta: float = theta

	var wb: float = float(_vehicle.get("wheelbase", 2.7))
	theta = Geometry2DHelper.normalize_angle(theta + (speed / maxf(1.5, wb)) * tan(steer_rad) * delta)
	rx += cos(theta) * speed * delta
	ry += sin(theta) * speed * delta

	var car_poly: PackedVector2Array = Geometry2DHelper.get_car_corners(rx, ry, theta, _vehicle)
	var hit: bool = false
	min_clearance_m = 4.0
	for obs_poly in _obstacles_polys:
		var d: float = Geometry2DHelper.min_distance_polys(car_poly, obs_poly)
		if d < min_clearance_m:
			min_clearance_m = d
		if d <= 0.001:
			hit = true

	if hit:
		rx = prev_rx
		ry = prev_ry
		theta = prev_theta
		if absf(speed) > 0.25 and _hit_cooldown <= 0.0:
			scrapes += 1
			_hit_cooldown = 0.55
			_shake = 10.0
			_car_node.trigger_hit_flash()
			AudioManager.play_metal_hit(clampf(absf(speed) / 3.0, 0.3, 0.9))
			Input.start_joy_vibration(0, 0.45, 0.7, 0.16)
		speed = -speed * 0.18

	if min_clearance_m < 1.35:
		var urgency: float = clampf(1.0 - min_clearance_m / 1.35, 0.0, 1.0)
		_radar_bar.value = urgency * 100.0
		_radar_timer -= delta
		if _radar_timer <= 0.0:
			AudioManager.play_radar_beep(urgency)
			_radar_timer = lerpf(0.62, 0.11, urgency)
	else:
		_radar_bar.value = 0.0

	_car_node.steer_angle_rad = steer_rad
	_car_node.braking = (brake_in > 0.05 and speed > 0.05) or handbrake
	_car_node.reversing = speed < -0.08 or gear == "R"
	_sync_car_transform()
	_sync_ghost_transform()

	var sim_rpm: float = 820.0 + absf(speed) * 480.0
	AudioManager.update_engine(sim_rpm, maxf(accel_in, brake_in * 0.6), 0.0, 0.0, 0.55 if mod == "idleJitter" else 0.0)

	_status_lbl.text = "%s  ·  %.1f km/h  ·  Roces: %d  ·  %s" % [
		str(_challenge.get("title", _challenge.get("shortTitle", ""))),
		absf(speed) * 3.6,
		scrapes,
		str(_vehicle.get("shortName", "")),
	]

	if _steer_widget != null:
		_steer_widget.steer_deg = rad_to_deg(steer_rad)
		_steer_widget.gear_str = gear
		_steer_widget.clearance_cm = min_clearance_m * 100.0
		_steer_widget.queue_redraw()

	_center_camera(false)
	_world_draw.queue_redraw()
	_check_parked_success()

func _sync_car_transform() -> void:
	if _car_node == null:
		return
	var c: Vector2 = Geometry2DHelper.rear_axle_to_center(rx, ry, theta, _vehicle)
	_car_node.position = c * PX_PER_M
	_car_node.rotation = theta

func _center_camera(instant: bool) -> void:
	var ww: float = float(_challenge.get("worldW", 22.0)) * PX_PER_M
	var wh: float = float(_challenge.get("worldH", 14.0)) * PX_PER_M
	var target_pos: Vector2 = _car_node.position if _cam_follow else Vector2(ww * 0.5, wh * 0.5)
	var fit_z: float = minf(1140.0 / maxf(1.0, ww), 560.0 / maxf(1.0, wh))
	var target_zoom: Vector2 = Vector2(1.28, 1.28) if _cam_follow else Vector2(fit_z, fit_z)
	if instant:
		_camera.position = target_pos
		_camera.zoom = target_zoom
	else:
		_camera.position = _camera.position.lerp(target_pos, 0.12)
		_camera.zoom = _camera.zoom.lerp(target_zoom, 0.10)
	if _shake > 0.1:
		_camera.offset = Vector2(randf_range(-_shake, _shake), randf_range(-_shake, _shake))
		_shake = lerpf(_shake, 0.0, 0.18)
	else:
		_camera.offset = Vector2.ZERO

func _check_parked_success() -> void:
	if absf(speed) > 0.22:
		return
	var tg: Dictionary = _challenge.get("target", {})
	var tg_c := Vector2(float(tg.get("cx", 10.0)), float(tg.get("cy", 10.0)))
	var tg_ang: float = float(tg.get("angle", 0.0))
	var tol: float = deg_to_rad(float(tg.get("angleTolDeg", 10.0)))
	var car_c: Vector2 = Geometry2DHelper.rear_axle_to_center(rx, ry, theta, _vehicle)
	var dist: float = car_c.distance_to(tg_c)
	var ang_err: float = absf(Geometry2DHelper.normalize_angle(theta - tg_ang))
	if dist < 0.72 and ang_err <= tol + 0.05:
		completed = true
		AudioManager.stop_engine()
		AudioManager.play_success_chime()
		var stars: int = 3 if scrapes == 0 and dist < 0.38 else (2 if scrapes <= 1 else 1)
		SaveManager.set_parking_star(_challenge_id, stars)
		if _phase == "delivery":
			SaveManager.add_parking_bonus(30 if scrapes == 0 else 15, 4 if scrapes == 0 else 1)
		_show_finish_modal(stars, dist, rad_to_deg(ang_err))

func _show_finish_modal(stars: int, dist_m: float, ang_deg: float) -> void:
	for ch in _finish_modal.get_children():
		ch.queue_free()
	_finish_modal.visible = true

	var pc := PanelContainer.new()
	pc.anchor_left = 0.5
	pc.anchor_top = 0.5
	pc.anchor_right = 0.5
	pc.anchor_bottom = 0.5
	pc.offset_left = -280
	pc.offset_right = 280
	pc.offset_top = -175
	pc.offset_bottom = 175
	ThemeFactory.style_panel(pc, ThemeFactory.BG_DARK, ThemeFactory.EMERALD, 16, 26, 22)
	_finish_modal.add_child(pc)

	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 12)
	pc.add_child(v)

	var star_str: String = "★".repeat(stars) + "☆".repeat(3 - stars)
	v.add_child(ThemeFactory.make_label("¡MANIOBRA ACKERMANN COMPLETADA!", 20, ThemeFactory.EMERALD, false, HORIZONTAL_ALIGNMENT_CENTER))
	v.add_child(ThemeFactory.make_label(star_str, 38, ThemeFactory.AMBER, false, HORIZONTAL_ALIGNMENT_CENTER))
	v.add_child(ThemeFactory.make_label("Precisión: %.0f cm  ·  Ángulo: %.1f°  ·  Roces: %d  ·  Tiempo: %.1fs" % [dist_m * 100.0, ang_deg, scrapes, elapsed_s], 13, ThemeFactory.TEXT_MAIN, false, HORIZONTAL_ALIGNMENT_CENTER))

	var btn_row := HBoxContainer.new()
	btn_row.add_theme_constant_override("separation", 10)
	v.add_child(btn_row)

	var retry_b := Button.new()
	retry_b.text = "↻ Repetir"
	retry_b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_button(retry_b, ThemeFactory.CYAN, false, 14, 14, 10)
	retry_b.pressed.connect(func():
		_finish_modal.visible = false
		_reset_car()
		AudioManager.start_engine()
	)
	btn_row.add_child(retry_b)

	var next_b := Button.new()
	next_b.text = "▶ Ir al Banco de Diagnóstico" if _phase == "reception" else ("▶ Más Maniobras" if _phase == "practice" else "▶ Volver al Taller")
	next_b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_button(next_b, ThemeFactory.EMERALD, true, 14, 14, 10)
	next_b.pressed.connect(func():
		if _phase == "reception":
			SceneManager.go_to("res://scenes/DiagnosticWorkbench.tscn", {"case_id": _case_id})
		elif _phase == "practice":
			SceneManager.go_to("res://scenes/ArcadeBlacklist.tscn", {"tab": 3})
		else:
			SceneManager.go_to("res://scenes/WorkshopHub.tscn")
	)
	btn_row.add_child(next_b)
