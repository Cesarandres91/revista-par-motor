extends Node2D

## Interactive HUD Steering Wheel + Telemetry (also accepts touch/mouse rotary drag directly!)
class SteeringTelemetryWidget extends Control:
	signal wheel_dragged(norm_steer: float)
	var steer_deg: float = 0.0
	var max_deg: float = 36.0
	var gear_str: String = "1"
	var clearance_cm: float = 120.0
	var is_manual: bool = false

	var _dragging: bool = false
	var _last_ang: float = 0.0
	var _accum_deg: float = 0.0

	func _gui_input(event: InputEvent) -> void:
		var wc := Vector2(44, 48)
		if event is InputEventScreenTouch:
			var st := event as InputEventScreenTouch
			if st.pressed and st.position.x < 92.0:
				_dragging = true
				_last_ang = (st.position - wc).angle()
				_accum_deg = steer_deg
				accept_event()
			elif not st.pressed and _dragging:
				_dragging = false
				accept_event()
		elif event is InputEventScreenDrag and _dragging:
			var sd := event as InputEventScreenDrag
			var cur: float = (sd.position - wc).angle()
			var d: float = rad_to_deg(Geometry2DHelper.normalize_angle(cur - _last_ang))
			_last_ang = cur
			_accum_deg = clampf(_accum_deg + d * 0.22, -max_deg, max_deg)
			wheel_dragged.emit(_accum_deg / maxf(1.0, max_deg))
			accept_event()
		elif event is InputEventMouseButton:
			var mb := event as InputEventMouseButton
			if mb.button_index == MOUSE_BUTTON_LEFT:
				if mb.pressed and mb.position.x < 92.0:
					_dragging = true
					_last_ang = (mb.position - wc).angle()
					_accum_deg = steer_deg
					accept_event()
				elif not mb.pressed and _dragging:
					_dragging = false
		elif event is InputEventMouseMotion and _dragging:
			var mm := event as InputEventMouseMotion
			var cur_m: float = (mm.position - wc).angle()
			var dm: float = rad_to_deg(Geometry2DHelper.normalize_angle(cur_m - _last_ang))
			_last_ang = cur_m
			_accum_deg = clampf(_accum_deg + dm * 0.22, -max_deg, max_deg)
			wheel_dragged.emit(_accum_deg / maxf(1.0, max_deg))
			accept_event()

	func _draw() -> void:
		draw_rect(Rect2(Vector2.ZERO, size), Color(0.035, 0.048, 0.075, 0.92))
		draw_rect(Rect2(Vector2.ZERO, size), ThemeFactory.AMBER if _dragging else Color(0.24, 0.34, 0.48, 0.68), false, 1.5)

		var wc := Vector2(44, 48)
		var wr: float = 29.0
		draw_arc(wc, wr, 0.0, TAU, 32, Color(0.75, 0.80, 0.88, 0.92), 5.0)
		draw_circle(wc, 7.0, Color(0.22, 0.28, 0.38))

		var wheel_rot: float = deg_to_rad(steer_deg * 10.5)
		var spoke_top: Vector2 = wc + Vector2(cos(wheel_rot - PI * 0.5), sin(wheel_rot - PI * 0.5)) * wr
		for sp in [wheel_rot + PI * 0.85, wheel_rot + PI * 0.15, wheel_rot + PI * 0.5]:
			draw_line(wc, wc + Vector2(cos(sp), sin(sp)) * wr, Color(0.55, 0.62, 0.72), 3.0)
		draw_circle(spoke_top, 4.5, ThemeFactory.AMBER)

		var font: Font = ThemeDB.fallback_font
		var g_disp: String = (gear_str + "ª") if gear_str in ["1", "2"] else gear_str
		var g_col: Color = ThemeFactory.EMERALD if gear_str in ["1", "2"] else (ThemeFactory.CRIMSON if gear_str == "R" else ThemeFactory.AMBER)
		draw_string(font, Vector2(84, 24), "%s [%s]" % [g_disp, "MT" if is_manual else "AT"], HORIZONTAL_ALIGNMENT_LEFT, 118, 13, g_col)
		draw_string(font, Vector2(84, 46), "VOLANTE: %+.0f°" % steer_deg, HORIZONTAL_ALIGNMENT_LEFT, 118, 11, ThemeFactory.CYAN)
		var c_col: Color = ThemeFactory.EMERALD if clearance_cm > 65.0 else (ThemeFactory.AMBER if clearance_cm > 25.0 else ThemeFactory.CRIMSON)
		draw_string(font, Vector2(84, 66), "LIBRE: %.0f cm" % clearance_cm, HORIZONTAL_ALIGNMENT_LEFT, 118, 11, c_col)
		draw_string(font, Vector2(84, 84), "Arrastra el aro", HORIZONTAL_ALIGNMENT_LEFT, 118, 9, ThemeFactory.TEXT_MUTED)

## Dashboard Reverse Camera PIP Monitor (shows rear-bumper view + dynamic curved guide lines!)
class ReverseCamWidget extends Control:
	var steer_rad: float = 0.0
	var rear_clear_m: float = 3.0

	func _draw() -> void:
		var w: float = size.x
		var h: float = size.y
		draw_rect(Rect2(Vector2.ZERO, size), Color(0.05, 0.065, 0.09, 0.94))
		draw_rect(Rect2(Vector2.ZERO, size), ThemeFactory.CRIMSON if rear_clear_m < 0.40 else ThemeFactory.CYAN, false, 2.0)

		# Simulated rear asphalt perspective trapezoid
		var b_y: float = h - 14.0
		var t_y: float = 24.0
		draw_colored_polygon(PackedVector2Array([
			Vector2(12, b_y), Vector2(w - 12, b_y), Vector2(w - 38, t_y), Vector2(38, t_y)
		]), Color(0.14, 0.16, 0.20))

		# Dynamic steering trajectory curves (yellow)
		var bend: float = clampf(steer_rad / 0.65, -1.0, 1.0) * 44.0
		var left_pts := PackedVector2Array()
		var right_pts := PackedVector2Array()
		for i in range(9):
			var u: float = float(i) / 8.0
			var y: float = lerpf(b_y, t_y + 6.0, u)
			var half_span: float = lerpf(w * 0.36, w * 0.20, u)
			var cx: float = w * 0.5 + bend * u * u
			left_pts.append(Vector2(cx - half_span, y))
			right_pts.append(Vector2(cx + half_span, y))
		draw_polyline(left_pts, ThemeFactory.AMBER, 2.2)
		draw_polyline(right_pts, ThemeFactory.AMBER, 2.2)

		# Distance rungs (Green 2.0m, Amber 1.0m, Red 0.35m STOP)
		for rung in [[0.22, ThemeFactory.CRIMSON, "0.3m STOP"], [0.55, ThemeFactory.AMBER, "1.0m"], [0.85, ThemeFactory.EMERALD, "2.0m"]]:
			var ru: float = float(rung[0])
			var ry_line: float = lerpf(b_y, t_y + 6.0, ru)
			var hs: float = lerpf(w * 0.34, w * 0.20, ru)
			var cx_r: float = w * 0.5 + bend * ru * ru
			draw_line(Vector2(cx_r - hs, ry_line), Vector2(cx_r + hs, ry_line), rung[1], 2.0)

		# Obstacle proximity warning bar inside monitor
		if rear_clear_m < 2.2:
			var obs_u: float = clampf(rear_clear_m / 2.2, 0.05, 1.0)
			var oy: float = lerpf(b_y, t_y + 6.0, obs_u)
			draw_line(Vector2(28, oy), Vector2(w - 28, oy), Color(1.0, 0.22, 0.18, 0.92), 4.5)

		var font: Font = ThemeDB.fallback_font
		draw_string(font, Vector2(8, 15), "CÁMARA REVERSA · %.0f cm" % (rear_clear_m * 100.0), HORIZONTAL_ALIGNMENT_LEFT, w - 16, 10, Color.WHITE)

var _phase: String = "practice" # "reception" | "delivery" | "practice"
var _case_id: String = ""
var _case: Dictionary = {}
var _challenge_id: String = "paralelo"
var _challenge: Dictionary = {}
var _vehicle_id: String = "mazda3-sedan"
var _vehicle: Dictionary = {}
var _is_free_roam: bool = false

const PX_PER_M := 44.0

# Physics state (rear axle in meters) — preserved for smoke tests
var rx: float = 0.0
var ry: float = 0.0
var theta: float = 0.0
var speed: float = 0.0
var steer_rad: float = 0.0
var gear: String = "1" # "R" | "N" | "1" | "2"
var manual_mode: bool = false
var sim_rpm: float = 800.0
var scrapes: int = 0
var min_clearance_m: float = 5.0
var corner_clearances: Array[float] = [4.0, 4.0, 4.0, 4.0]
var completed: bool = false
var elapsed_s: float = 0.0

# Recycled Ghost System: 4 routes x 3 coach modes + personal ghost recording!
var _ghost_route: String = "easy" # "easy" | "ideal" | "personal" | "off"
var _ghost_coach: String = "shadow" # "shadow" | "follow" | "demo"
var _ghost_t: float = 0.0
var _ghost_playing: bool = true
var _ghost_speed_mul: float = 1.0
var _follow_step_idx: int = 0
var _step_frames: Array[int] = []

# Player breadcrumb trail & personal recording
var _player_trail_rear: PackedVector2Array = PackedVector2Array()
var _player_trail_front: PackedVector2Array = PackedVector2Array()
var _trail_accum: float = 0.0
var _recorded_frames: Array = []
var _record_accum: float = 0.0

# Free Roam multi-box targets
var _free_roam_targets: Array[Dictionary] = []
var _free_roam_cooldown: float = 0.0

var _cam_follow: bool = false
var _show_rev_cam: bool = true
var _hud_wheel_override: float = 0.0
var _hud_wheel_timer: float = 0.0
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
var _eval_lbl: Label
var _radar_bar: ProgressBar
var _coach_lbl: Label
var _steer_widget: SteeringTelemetryWidget
var _rev_cam_widget: ReverseCamWidget
var _demo_bar: PanelContainer
var _demo_slider: HSlider
var _demo_play_btn: Button
var _manual_gear_btns: Dictionary = {}
var _challenge_opt: OptionButton
var _vehicle_opt: OptionButton
var _toast_banner: PanelContainer
var _toast_lbl: Label
var _finish_modal: Control

func _ready() -> void:
	_phase = str(SceneManager.scene_params.get("phase", "practice"))
	_case_id = str(SceneManager.scene_params.get("case_id", ""))
	if not _case_id.is_empty():
		_case = GameData.get_case(_case_id)
	_challenge_id = str(SceneManager.scene_params.get("challenge_id", _case.get("parkingChallengeId", "paralelo")))
	_vehicle_id = str(SceneManager.scene_params.get("vehicle_id", _case.get("vehicleId", "mazda3-sedan")))
	manual_mode = bool(SaveManager.data.get("settings", {}).get("parking_manual", false))
	if _phase == "practice" and bool(SceneManager.scene_params.get("free_roam", false)):
		_challenge_id = "free-roam"

	_load_challenge(_challenge_id, _vehicle_id)
	_build_world()
	_build_ui()
	_compute_initial_clearance()
	_sync_car_transform()
	_sync_ghost_transform()
	_refresh_hud_labels()
	AudioManager.start_engine()

func _make_free_roam_challenge() -> Dictionary:
	_free_roam_targets = [
		{"id": "box-paralelo", "label": "BOX A · PARALELO VEREDA", "cx": 11.2, "cy": 18.8, "length": 6.4, "width": 2.4, "angle": 0.0, "angleTolDeg": 9.5},
		{"id": "box-90-rev", "label": "BOX B · BATERÍA 90° COLUMNAS", "cx": 9.6, "cy": 3.8, "length": 5.3, "width": 2.75, "angle": PI * 0.5, "angleTolDeg": 9.5},
		{"id": "box-45-diag", "label": "BOX C · ESPINA DIAGONAL 45°", "cx": 23.0, "cy": 4.2, "length": 5.4, "width": 2.65, "angle": -PI * 0.25, "angleTolDeg": 10.5},
		{"id": "box-muelle-k", "label": "BOX D · MUELLE VUELTA EN K", "cx": 30.2, "cy": 11.4, "length": 5.5, "width": 2.8, "angle": PI, "angleTolDeg": 9.5},
	]
	return {
		"id": "free-roam",
		"number": "00",
		"shortTitle": "Patio Libre Multi-Box",
		"title": "00 · Patio Abierto de Manejo & Parking Libre (4 Boxes Activos)",
		"difficulty": "Libre sin límite",
		"worldW": 34.0,
		"worldH": 22.0,
		"start": {"cx": 17.0, "cy": 11.4, "theta": 0.0},
		"target": _free_roam_targets[0],
		"hint": "MODO LIBRE: Maneja sin presión, prueba Caja Manual (R·N·1ª·2ª), cambia entre los 12 vehículos y estaciona en cualquiera de los 4 boxes verdes (Paralelo, 90° Columnas, Diagonal 45° o Muelle).",
		"markings": {"centerLineY": 11.4},
		"idealPath": [],
		"easyPath": [],
		"obstacles": [
			{"id": "n-wall", "kind": "curb", "cx": 17.0, "cy": 0.55, "w": 34.0, "h": 1.1, "angle": 0.0},
			{"id": "s-wall", "kind": "curb", "cx": 17.0, "cy": 21.3, "w": 34.0, "h": 1.4, "angle": 0.0},
			{"id": "w-wall", "kind": "curb", "cx": 0.55, "cy": 11.0, "w": 1.1, "h": 22.0, "angle": 0.0},
			{"id": "e-wall", "kind": "curb", "cx": 33.45, "cy": 11.0, "w": 1.1, "h": 22.0, "angle": 0.0},
			# Parallel street parked cars flanking Box A
			{"id": "fr-par-1", "kind": "car", "cx": 5.2, "cy": 18.8, "w": 4.5, "h": 1.8, "angle": 0.0},
			{"id": "fr-par-2", "kind": "car", "cx": 17.3, "cy": 18.8, "w": 4.55, "h": 1.8, "angle": 0.0},
			{"id": "fr-par-3", "kind": "car", "cx": 24.5, "cy": 18.8, "w": 4.4, "h": 1.78, "angle": 0.0},
			# 90-degree structural pillars + neighbor car flanking Box B
			{"id": "fr-pil-1", "kind": "pillar", "cx": 7.85, "cy": 5.6, "w": 0.55, "h": 0.55, "angle": 0.0},
			{"id": "fr-pil-2", "kind": "pillar", "cx": 11.35, "cy": 5.6, "w": 0.55, "h": 0.55, "angle": 0.0},
			{"id": "fr-90-car", "kind": "car", "cx": 6.1, "cy": 3.8, "w": 4.5, "h": 1.8, "angle": PI * 0.5},
			{"id": "fr-90-car2", "kind": "car", "cx": 13.1, "cy": 3.8, "w": 4.5, "h": 1.8, "angle": PI * 0.5},
			# 45-degree neighbor car next to Box C
			{"id": "fr-45-car", "kind": "car", "cx": 19.6, "cy": 4.2, "w": 4.4, "h": 1.78, "angle": -PI * 0.25},
			# Dock walls flanking Box D
			{"id": "fr-dock-n", "kind": "pillar", "cx": 30.2, "cy": 9.3, "w": 5.2, "h": 0.55, "angle": 0.0},
			{"id": "fr-dock-s", "kind": "pillar", "cx": 30.2, "cy": 13.5, "w": 5.2, "h": 0.55, "angle": 0.0},
		],
	}

func _resolve_vehicle(veh_id: String) -> Dictionary:
	if veh_id == "my-project-car":
		var g: Dictionary = SaveManager.data.get("garage", {})
		var cid: String = str(g.get("selected_car", "mazda3-bp"))
		var spec: Dictionary = GameData.compute_effective_car_spec(cid, g)
		if not spec.is_empty():
			spec["id"] = "my-project-car"
			return spec
	return GameData.get_vehicle(veh_id)

func _load_challenge(ch_id: String, veh_id: String) -> void:
	_challenge_id = ch_id
	_is_free_roam = (ch_id == "free-roam")
	if _is_free_roam:
		_challenge = _make_free_roam_challenge()
		_cam_follow = true
	else:
		_free_roam_targets.clear()
		_challenge = GameData.get_parking_challenge(ch_id)

	_vehicle_id = veh_id
	_vehicle = _resolve_vehicle(veh_id)

	_obstacles_polys.clear()
	for obs_var in _challenge.get("obstacles", []):
		var obs: Dictionary = obs_var
		_obstacles_polys.append(Geometry2DHelper.get_rect_corners(
			float(obs.get("cx", 0.0)), float(obs.get("cy", 0.0)),
			float(obs.get("w", 1.0)), float(obs.get("h", 1.0)),
			float(obs.get("angle", 0.0))
		))
	_build_step_checkpoints()
	_reset_car()

func _get_active_ghost_array() -> Array:
	if _is_free_roam or _ghost_route == "off":
		return []
	if _ghost_route == "personal":
		var pg: Dictionary = SaveManager.get_parking_ghost(_challenge_id)
		return pg.get("frames", [])
	return _challenge.get("idealPath" if _ghost_route == "ideal" else "easyPath", [])

func _build_step_checkpoints() -> void:
	_step_frames.clear()
	var arr: Array = _get_active_ghost_array()
	if arr.is_empty():
		return
	var last_tag: String = str((arr[0] as Dictionary).get("tag", ""))
	var last_pin_pt := Vector2(-999.0, -999.0)
	for i in range(1, arr.size()):
		var f_i: Dictionary = arr[i]
		var cur_tag: String = str(f_i.get("tag", ""))
		if cur_tag != last_tag and not cur_tag.is_empty():
			var prev_f: Dictionary = arr[i - 1]
			var pt := Vector2(float(prev_f.get("x", 0.0)), float(prev_f.get("y", 0.0)))
			if pt.distance_to(last_pin_pt) > 0.85 and _step_frames.size() < 4:
				_step_frames.append(i - 1)
				last_pin_pt = pt
			last_tag = cur_tag
	var final_f: Dictionary = arr[arr.size() - 1]
	var final_pt := Vector2(float(final_f.get("x", 0.0)), float(final_f.get("y", 0.0)))
	if _step_frames.is_empty() or final_pt.distance_to(last_pin_pt) > 0.85:
		_step_frames.append(arr.size() - 1)
	_follow_step_idx = 0

func _compute_initial_clearance() -> void:
	var car_poly: PackedVector2Array = Geometry2DHelper.get_car_corners(rx, ry, theta, _vehicle)
	min_clearance_m = 4.0
	corner_clearances = [4.0, 4.0, 4.0, 4.0]
	for obs_poly in _obstacles_polys:
		var d: float = Geometry2DHelper.min_distance_polys(car_poly, obs_poly)
		if d < min_clearance_m:
			min_clearance_m = d
		for ci in range(mini(4, car_poly.size())):
			var cd: float = Geometry2DHelper.point_to_poly_dist(car_poly[ci], obs_poly)
			if cd < corner_clearances[ci]:
				corner_clearances[ci] = cd

func _reset_car() -> void:
	var st: Dictionary = _challenge.get("start", {"cx": 10.0, "cy": 6.0, "theta": 0.0})
	theta = float(st.get("theta", 0.0))
	var ra: Vector2 = Geometry2DHelper.center_to_rear_axle(float(st.get("cx", 10.0)), float(st.get("cy", 6.0)), theta, _vehicle)
	rx = ra.x
	ry = ra.y
	speed = 0.0
	steer_rad = 0.0
	gear = "1"
	sim_rpm = 800.0
	scrapes = 0
	completed = false
	elapsed_s = 0.0
	_ghost_t = 0.0
	_follow_step_idx = 0
	_player_trail_rear.clear()
	_player_trail_front.clear()
	_recorded_frames.clear()
	_record_accum = 0.0
	if _car_node != null:
		_car_node.setup(_vehicle, PX_PER_M)
	if _ghost_car != null:
		_ghost_car.setup(_vehicle, PX_PER_M)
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
		street_lamp.texture_scale = 4.5
		street_lamp.color = Color(1.0, 0.78, 0.42)
		street_lamp.energy = 1.2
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
	var parked_keys: Array[String] = ["corolla_sedan", "golf_gti", "corsa_hb", "volvo_245", "mazda3_hb", "prius_hybrid", "subaru_wrx"]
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

	canvas.draw_rect(Rect2(-600, -600, ww + 1200, wh + 1200), Color(0.085, 0.105, 0.125))
	canvas.draw_rect(Rect2(-24, -24, ww + 48, wh + 48), Color(0.24, 0.26, 0.30))
	canvas.draw_rect(Rect2(0, 0, ww, wh), Color(0.145, 0.162, 0.195))

	var w_m: int = int(ceil(float(_challenge.get("worldW", 22.0))))
	var h_m: int = int(ceil(float(_challenge.get("worldH", 14.0))))
	for gx in range(w_m + 1):
		canvas.draw_line(Vector2(gx * PX_PER_M, 0), Vector2(gx * PX_PER_M, wh), Color(1, 1, 1, 0.032), 1.0)
	for gy in range(h_m + 1):
		canvas.draw_line(Vector2(0, gy * PX_PER_M), Vector2(ww, gy * PX_PER_M), Color(1, 1, 1, 0.032), 1.0)

	var markings: Dictionary = _challenge.get("markings", {})
	var center_y: float = float(markings.get("centerLineY", -1.0))
	if center_y > 0.0:
		for dx in range(1, w_m - 1, 2):
			canvas.draw_line(Vector2(dx * PX_PER_M, center_y * PX_PER_M), Vector2((dx + 1) * PX_PER_M, center_y * PX_PER_M), Color(1, 1, 1, 0.28), 3.0)

	for tx in [2.5, 10.5, 18.5, 27.5]:
		if tx < float(w_m):
			var tp := Vector2(tx * PX_PER_M, -1.3 * PX_PER_M)
			canvas.draw_circle(tp + Vector2(4, 5), 24.0, Color(0, 0, 0, 0.28))
			canvas.draw_circle(tp, 23.0, Color(0.12, 0.28, 0.18))
			canvas.draw_circle(tp - Vector2(4, 4), 14.0, Color(0.18, 0.38, 0.24))

	# Obstacles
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

		if kind == "curb" and float(obs.get("w", 1.0)) > 8.0:
			var cy_px: float = float(obs.get("cy", 0.0)) * PX_PER_M
			var hh_px: float = float(obs.get("h", 1.0)) * 0.5 * PX_PER_M
			for sx_m in range(1, w_m):
				canvas.draw_line(Vector2(sx_m * PX_PER_M, cy_px - hh_px), Vector2(sx_m * PX_PER_M, cy_px + hh_px), Color(0.22, 0.24, 0.28, 0.55), 1.5)

		var outline := poly.duplicate()
		outline.append(poly[0])
		canvas.draw_polyline(outline, ThemeFactory.AMBER if kind == "pillar" else Color(0.72, 0.76, 0.82, 0.55), 3.0 if kind == "pillar" else 2.0)

	# Target Parking Bay(s) (4 active boxes in Free Roam, 1 target box in Challenges!)
	var targets_to_draw: Array = _free_roam_targets if _is_free_roam else [_challenge.get("target", {})]
	var font: Font = ThemeDB.fallback_font
	for tg_var in targets_to_draw:
		var tg: Dictionary = tg_var
		if tg.is_empty():
			continue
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
		var tip: Vector2 = tc + dir * 30.0
		canvas.draw_line(tc - dir * 22.0, tip, ThemeFactory.EMERALD, 4.0)
		canvas.draw_colored_polygon(PackedVector2Array([tip + dir * 10.0, tip - dir * 8.0 + nrm * 10.0, tip - dir * 8.0 - nrm * 10.0]), ThemeFactory.EMERALD)
		var lbl_s: String = str(tg.get("label", ""))
		if not lbl_s.is_empty():
			canvas.draw_string(font, tc + Vector2(-75, -tg_wid * 0.5 * PX_PER_M - 8.0), lbl_s, HORIZONTAL_ALIGNMENT_CENTER, 150, 11, ThemeFactory.EMERALD)

	# Player Breadcrumb Trail (emerald rear axle + subtle amber front sweep)
	if _player_trail_rear.size() >= 2:
		canvas.draw_polyline(_player_trail_rear, Color(0.27, 0.87, 0.55, 0.52), 2.2)
	if _player_trail_front.size() >= 2:
		canvas.draw_polyline(_player_trail_front, Color(0.96, 0.74, 0.15, 0.34), 1.6)

	# Ghost Trajectory Curve + Waypoint Step Pins!
	var path_arr: Array = _get_active_ghost_array()
	if path_arr.size() >= 2:
		var g_pts := PackedVector2Array()
		for f_var in path_arr:
			var f: Dictionary = f_var
			var fc: Vector2 = Geometry2DHelper.rear_axle_to_center(float(f.get("x", 0.0)), float(f.get("y", 0.0)), float(f.get("theta", 0.0)), _vehicle)
			g_pts.append(fc * PX_PER_M)
		canvas.draw_polyline(g_pts, Color(0.28, 0.84, 1.0, 0.65), 3.0)

		# Draw numbered step pins along the trajectory
		for s_idx in range(_step_frames.size()):
			var fi: int = clampi(_step_frames[s_idx], 0, path_arr.size() - 1)
			var sf: Dictionary = path_arr[fi]
			var sc: Vector2 = Geometry2DHelper.rear_axle_to_center(float(sf.get("x", 0.0)), float(sf.get("y", 0.0)), float(sf.get("theta", 0.0)), _vehicle) * PX_PER_M
			var is_cur_step: bool = (_ghost_coach == "follow" and s_idx == _follow_step_idx)
			var pin_col: Color = ThemeFactory.AMBER if is_cur_step else ThemeFactory.CYAN
			canvas.draw_circle(sc, 14.0 if is_cur_step else 9.0, Color(pin_col.r, pin_col.g, pin_col.b, 0.32))
			canvas.draw_circle(sc, 7.0, pin_col)
			canvas.draw_string(font, sc + Vector2(-5, 4), str(s_idx + 1), HORIZONTAL_ALIGNMENT_CENTER, 10, 10, Color(0.03, 0.04, 0.07))

	# Live Projected Ackermann Wheel Sweep Arcs
	if _ghost_route != "off" and absf(steer_rad) > 0.025:
		var sim_rx: float = rx
		var sim_ry: float = ry
		var sim_th: float = theta
		var step_dir: float = -1.0 if (gear == "R" or speed < -0.05) else 1.0
		var wb: float = maxf(1.8, float(_vehicle.get("wheelbase", 2.7)))
		var rear_arc := PackedVector2Array()
		var front_outer_arc := PackedVector2Array()
		for _s_i in range(18):
			var corners: PackedVector2Array = Geometry2DHelper.get_car_corners(sim_rx, sim_ry, sim_th, _vehicle)
			rear_arc.append(Vector2(sim_rx, sim_ry) * PX_PER_M)
			var outer_idx: int = 0 if steer_rad < 0.0 else 1
			front_outer_arc.append(corners[outer_idx] * PX_PER_M)
			var ds: float = 0.22 * step_dir
			sim_th = Geometry2DHelper.normalize_angle(sim_th + (ds / wb) * tan(steer_rad))
			sim_rx += cos(sim_th) * ds
			sim_ry += sin(sim_th) * ds
		canvas.draw_polyline(rear_arc, Color(0.96, 0.74, 0.15, 0.65), 2.2)
		canvas.draw_polyline(front_outer_arc, Color(0.95, 0.30, 0.25, 0.62), 2.2)

	# 4-Corner Ultrasonic Bumper Proximity Arcs on Player Car
	var p_corners: PackedVector2Array = Geometry2DHelper.get_car_corners(rx, ry, theta, _vehicle)
	for ci in range(mini(4, p_corners.size())):
		var cd_m: float = corner_clearances[ci]
		if cd_m < 1.15:
			var c_pos: Vector2 = p_corners[ci] * PX_PER_M
			var c_col: Color = ThemeFactory.CRIMSON if cd_m < 0.28 else (ThemeFactory.AMBER if cd_m < 0.65 else ThemeFactory.EMERALD)
			canvas.draw_circle(c_pos, 7.5, Color(c_col.r, c_col.g, c_col.b, 0.78))

func _build_ui() -> void:
	_ui_layer = CanvasLayer.new()
	_ui_layer.layer = 10
	add_child(_ui_layer)

	var root := Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.theme = ThemeFactory.build_base_theme()
	_ui_layer.add_child(root)

	# Row 1: Main Top Bar
	var top := PanelContainer.new()
	top.position = Vector2(12, 8)
	top.size = Vector2(1256, 50)
	ThemeFactory.style_panel(top, Color(0.04, 0.055, 0.09, 0.94), ThemeFactory.EMERALD, 10, 10, 5)
	root.add_child(top)

	var th := HBoxContainer.new()
	th.add_theme_constant_override("separation", 6)
	th.alignment = BoxContainer.ALIGNMENT_CENTER
	top.add_child(th)

	var back_b := Button.new()
	back_b.text = "◀ Menú" if _phase == "practice" else "◀ Taller"
	ThemeFactory.style_button(back_b, ThemeFactory.TEXT_MUTED, false, 11, 8, 4)
	back_b.pressed.connect(func():
		AudioManager.silence_all_sfx()
		if _phase == "practice":
			SceneManager.go_to("res://scenes/TitleScreen.tscn")
		else:
			SceneManager.go_to("res://scenes/WorkshopHub.tscn", {"case_id": _case_id})
	)
	th.add_child(back_b)

	var phase_tag: String = "RECEPCIÓN" if _phase == "reception" else ("ENTREGA" if _phase == "delivery" else ("MANEJO LIBRE" if _is_free_roam else "ESCUELA PARKING"))
	th.add_child(ThemeFactory.make_badge(phase_tag, ThemeFactory.EMERALD if _phase != "practice" else ThemeFactory.CYAN, 10))

	_status_lbl = ThemeFactory.make_label("", 12, Color.WHITE)
	_status_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_status_lbl.clip_text = true
	th.add_child(_status_lbl)

	# Manual / Auto Gearbox Toggle + On-Screen Direct Gear Pills [R] [N] [1ª] [2ª]
	var gb_btn := Button.new()
	gb_btn.text = "Caja: MT" if manual_mode else "Caja: AT"
	ThemeFactory.style_button(gb_btn, ThemeFactory.AMBER, manual_mode, 11, 8, 4)
	gb_btn.pressed.connect(func():
		AudioManager.play_ui_click()
		manual_mode = not manual_mode
		SaveManager.data["settings"]["parking_manual"] = manual_mode
		SaveManager.save_game()
		gb_btn.text = "Caja: MT" if manual_mode else "Caja: AT"
		ThemeFactory.style_button(gb_btn, ThemeFactory.AMBER, manual_mode, 11, 8, 4)
		if _touch != null:
			_touch.set_manual_mode_ui(manual_mode, gear)
		_refresh_gear_pills()
	)
	th.add_child(gb_btn)

	for g_code in ["R", "N", "1", "2"]:
		var gp := Button.new()
		gp.text = g_code if g_code in ["R", "N"] else (g_code + "ª")
		gp.custom_minimum_size = Vector2(30, 26)
		var tg_c: String = g_code
		gp.pressed.connect(func(): _select_direct_gear(tg_c))
		th.add_child(gp)
		_manual_gear_btns[g_code] = gp

	# Ghost Route Toggle (Escuela / Ideal Pro / Mi Fantasma / Off)
	var route_b := Button.new()
	route_b.text = "Ruta: Escuela"
	ThemeFactory.style_button(route_b, ThemeFactory.CYAN, false, 11, 8, 4)
	route_b.pressed.connect(func():
		AudioManager.play_ui_click()
		var order: Array[String] = ["easy", "ideal", "personal", "off"]
		var ci: int = order.find(_ghost_route)
		_ghost_route = order[(ci + 1) % order.size()]
		var labels := {"easy": "Escuela", "ideal": "Ideal Pro", "personal": "Mi Fantasma", "off": "Off"}
		route_b.text = "Ruta: " + str(labels.get(_ghost_route, "Escuela"))
		_build_step_checkpoints()
		_ghost_t = 0.0
		_sync_ghost_transform()
		_world_draw.queue_redraw()
	)
	th.add_child(route_b)

	# Ghost Coach Mode Toggle (Sombra / Paso a Paso / Demo)
	var coach_b := Button.new()
	coach_b.text = "Coach: Sombra"
	ThemeFactory.style_button(coach_b, ThemeFactory.PURPLE, false, 11, 8, 4)
	coach_b.pressed.connect(func():
		AudioManager.play_ui_click()
		var c_ord: Array[String] = ["shadow", "follow", "demo"]
		var c_idx: int = c_ord.find(_ghost_coach)
		_ghost_coach = c_ord[(c_idx + 1) % c_ord.size()]
		var cl := {"shadow": "Sombra", "follow": "Paso a Paso", "demo": "Demo TV"}
		coach_b.text = "Coach: " + str(cl.get(_ghost_coach, "Sombra"))
		_follow_step_idx = 0
		_ghost_t = 0.0
		_demo_bar.visible = (_ghost_coach == "demo" and not _is_free_roam)
	)
	th.add_child(coach_b)

	# Mobile Wheel / Arrows / Off quick switcher
	var touch_b := Button.new()
	touch_b.text = "Volante"
	ThemeFactory.style_button(touch_b, ThemeFactory.CYAN, false, 11, 8, 4)
	touch_b.pressed.connect(func():
		AudioManager.play_ui_click()
		if _touch != null:
			touch_b.text = _touch.cycle_steer_or_visibility()
	)
	th.add_child(touch_b)

	var cam_b := Button.new()
	cam_b.text = "Cám: Auto" if _cam_follow else "Cám: Patio"
	ThemeFactory.style_button(cam_b, ThemeFactory.CYAN, false, 11, 8, 4)
	cam_b.pressed.connect(func():
		_cam_follow = not _cam_follow
		cam_b.text = "Cám: Auto" if _cam_follow else "Cám: Patio"
	)
	th.add_child(cam_b)

	if _phase != "practice":
		var skip_b := Button.new()
		skip_b.text = "Saltar → Banco" if _phase == "reception" else "Entrega Rápida"
		ThemeFactory.style_button(skip_b, ThemeFactory.AMBER, false, 11, 8, 4)
		skip_b.pressed.connect(func():
			AudioManager.silence_all_sfx()
			if _phase == "reception":
				SceneManager.go_to("res://scenes/DiagnosticWorkbench.tscn", {"case_id": _case_id})
			else:
				SceneManager.go_to("res://scenes/WorkshopHub.tscn")
		)
		th.add_child(skip_b)

	var rst_b := Button.new()
	rst_b.text = "↻"
	ThemeFactory.style_button(rst_b, ThemeFactory.AMBER, false, 13, 8, 3)
	rst_b.pressed.connect(_reset_car)
	th.add_child(rst_b)

	# Row 2 (Practice & Free Parking Mode): Direct Challenge Selector + 12-Vehicle Selector + Reverse Cam toggle!
	if _phase == "practice":
		var sub_bar := PanelContainer.new()
		sub_bar.position = Vector2(12, 64)
		sub_bar.size = Vector2(820, 38)
		ThemeFactory.style_panel(sub_bar, Color(0.045, 0.06, 0.10, 0.92), ThemeFactory.BORDER_SUBTLE, 8, 10, 4)
		root.add_child(sub_bar)

		var sh := HBoxContainer.new()
		sh.add_theme_constant_override("separation", 8)
		sub_bar.add_child(sh)

		sh.add_child(ThemeFactory.make_label("ESCENARIO:", 10, ThemeFactory.AMBER))
		_challenge_opt = OptionButton.new()
		_challenge_opt.fit_to_longest_item = false
		_challenge_opt.clip_text = true
		_challenge_opt.custom_minimum_size = Vector2(270, 0)
		_challenge_opt.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		_challenge_opt.add_item("00 · Patio Libre Multi-Box (Manejo Libre)", 0)
		_challenge_opt.set_item_metadata(0, "free-roam")
		var all_ch: Array = GameData.parking.get("challenges", [])
		var sel_c_idx: int = 0
		for i in range(all_ch.size()):
			var ch_d: Dictionary = all_ch[i]
			var cid_s: String = str(ch_d.get("id", ""))
			var st_cnt: int = int(SaveManager.data.get("parking_stars", {}).get(cid_s, 0))
			var star_badge: String = (" ★" + str(st_cnt)) if st_cnt > 0 else ""
			_challenge_opt.add_item(str(ch_d.get("title", cid_s)) + star_badge, i + 1)
			_challenge_opt.set_item_metadata(i + 1, cid_s)
			if cid_s == _challenge_id:
				sel_c_idx = i + 1
		if _is_free_roam:
			sel_c_idx = 0
		_challenge_opt.selected = sel_c_idx
		_challenge_opt.item_selected.connect(func(idx: int):
			var next_cid: String = str(_challenge_opt.get_item_metadata(idx))
			_cam_follow = (next_cid == "free-roam")
			_load_challenge(next_cid, _vehicle_id)
			_rebuild_obstacle_cars()
			_center_camera(true)
			_world_draw.queue_redraw()
		)
		sh.add_child(_challenge_opt)

		sh.add_child(ThemeFactory.make_label("AUTO:", 10, ThemeFactory.CYAN))
		_vehicle_opt = OptionButton.new()
		_vehicle_opt.fit_to_longest_item = false
		_vehicle_opt.clip_text = true
		_vehicle_opt.custom_minimum_size = Vector2(180, 0)
		_vehicle_opt.add_item("★ Mi Auto Proyecto (Garaje)", 0)
		_vehicle_opt.set_item_metadata(0, "my-project-car")
		var all_v: Array = GameData.parking.get("vehicles", [])
		var sel_v_idx: int = 0
		for vi in range(all_v.size()):
			var vd: Dictionary = all_v[vi]
			var vid_s: String = str(vd.get("id", ""))
			_vehicle_opt.add_item("%s (%.2fm)" % [str(vd.get("shortName", vid_s)), float(vd.get("length", 4.5))], vi + 1)
			_vehicle_opt.set_item_metadata(vi + 1, vid_s)
			if vid_s == _vehicle_id:
				sel_v_idx = vi + 1
		if _vehicle_id == "my-project-car":
			sel_v_idx = 0
		_vehicle_opt.selected = sel_v_idx
		_vehicle_opt.item_selected.connect(func(v_idx: int):
			var next_vid: String = str(_vehicle_opt.get_item_metadata(v_idx))
			_load_challenge(_challenge_id, next_vid)
			_world_draw.queue_redraw()
		)
		sh.add_child(_vehicle_opt)

		var rcam_b := Button.new()
		rcam_b.text = "Cám.R: ON"
		ThemeFactory.style_button(rcam_b, ThemeFactory.EMERALD, false, 10, 7, 3)
		rcam_b.pressed.connect(func():
			_show_rev_cam = not _show_rev_cam
			rcam_b.text = "Cám.R: ON" if _show_rev_cam else "Cám.R: OFF"
		)
		sh.add_child(rcam_b)

	# Ultrasonic Radar + Live Evaluation Strip (top-right above Steering Widget)
	var eval_p := PanelContainer.new()
	eval_p.position = Vector2(842, 64)
	eval_p.size = Vector2(214, 38)
	ThemeFactory.style_panel(eval_p, Color(0.045, 0.06, 0.10, 0.92), ThemeFactory.BORDER_SUBTLE, 8, 8, 4)
	var ev_h := HBoxContainer.new()
	ev_h.add_theme_constant_override("separation", 6)
	_radar_bar = ProgressBar.new()
	_radar_bar.min_value = 0
	_radar_bar.max_value = 100
	_radar_bar.value = 0
	_radar_bar.show_percentage = false
	_radar_bar.custom_minimum_size = Vector2(46, 12)
	_radar_bar.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ThemeFactory.style_progress_bar(_radar_bar, ThemeFactory.AMBER)
	ev_h.add_child(_radar_bar)
	_eval_lbl = ThemeFactory.make_label("En maniobra", 10, ThemeFactory.TEXT_MAIN)
	_eval_lbl.clip_text = true
	_eval_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ev_h.add_child(_eval_lbl)
	eval_p.add_child(ev_h)
	root.add_child(eval_p)

	# Interactive Rotating Steering Wheel & Gear Widget (top-right)
	_steer_widget = SteeringTelemetryWidget.new()
	_steer_widget.position = Vector2(1062, 64)
	_steer_widget.size = Vector2(206, 94)
	_steer_widget.max_deg = float(_vehicle.get("maxSteerDeg", 36.0))
	_steer_widget.wheel_dragged.connect(func(norm_s: float):
		_hud_wheel_override = norm_s
		_hud_wheel_timer = 1.5
	)
	root.add_child(_steer_widget)

	# Dashboard Reverse Camera Monitor PIP (left side below selector bar, visible when gear == "R")
	_rev_cam_widget = ReverseCamWidget.new()
	_rev_cam_widget.position = Vector2(16, 110)
	_rev_cam_widget.size = Vector2(196, 124)
	_rev_cam_widget.visible = false
	root.add_child(_rev_cam_widget)

	# Demo TV Scrubber Bar (above coach bar when Coach == Demo)
	_demo_bar = PanelContainer.new()
	_demo_bar.visible = false
	_demo_bar.anchor_left = 0.5
	_demo_bar.anchor_right = 0.5
	_demo_bar.anchor_top = 1.0
	_demo_bar.anchor_bottom = 1.0
	_demo_bar.offset_left = -260
	_demo_bar.offset_right = 260
	_demo_bar.offset_top = -104
	_demo_bar.offset_bottom = -66
	ThemeFactory.style_panel(_demo_bar, Color(0.04, 0.055, 0.09, 0.94), ThemeFactory.PURPLE, 8, 10, 4)
	var db_h := HBoxContainer.new()
	db_h.add_theme_constant_override("separation", 8)
	_demo_play_btn = Button.new()
	_demo_play_btn.text = "⏸"
	ThemeFactory.style_button(_demo_play_btn, ThemeFactory.AMBER, false, 12, 8, 2)
	_demo_play_btn.pressed.connect(func():
		_ghost_playing = not _ghost_playing
		_demo_play_btn.text = "⏸" if _ghost_playing else "▶"
	)
	db_h.add_child(_demo_play_btn)
	_demo_slider = HSlider.new()
	_demo_slider.min_value = 0.0
	_demo_slider.max_value = 1.0
	_demo_slider.step = 0.01
	_demo_slider.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_demo_slider.value_changed.connect(func(v: float):
		var arr: Array = _get_active_ghost_array()
		if arr.size() > 1 and not _ghost_playing:
			_ghost_t = (v * float(arr.size() - 1)) / 14.0
			_sync_ghost_transform()
	)
	db_h.add_child(_demo_slider)
	var spd_b := Button.new()
	spd_b.text = "1.0x"
	ThemeFactory.style_button(spd_b, ThemeFactory.CYAN, false, 11, 8, 2)
	spd_b.pressed.connect(func():
		_ghost_speed_mul = 0.5 if _ghost_speed_mul >= 0.9 else 1.0
		spd_b.text = "%.1fx" % _ghost_speed_mul
	)
	db_h.add_child(spd_b)
	_demo_bar.add_child(db_h)
	root.add_child(_demo_bar)

	# Non-blocking Free-Roam Celebration Toast
	_toast_banner = PanelContainer.new()
	_toast_banner.visible = false
	_toast_banner.anchor_left = 0.5
	_toast_banner.anchor_right = 0.5
	_toast_banner.offset_left = -270
	_toast_banner.offset_right = 270
	_toast_banner.offset_top = 110
	_toast_banner.offset_bottom = 152
	ThemeFactory.style_panel(_toast_banner, Color(0.05, 0.14, 0.10, 0.96), ThemeFactory.EMERALD, 10, 16, 8)
	_toast_lbl = ThemeFactory.make_label("", 13, ThemeFactory.EMERALD, false, HORIZONTAL_ALIGNMENT_CENTER)
	_toast_banner.add_child(_toast_lbl)
	root.add_child(_toast_banner)

	# Coach bar bottom center
	var coach_p := PanelContainer.new()
	coach_p.anchor_left = 0.5
	coach_p.anchor_right = 0.5
	coach_p.anchor_top = 1.0
	coach_p.anchor_bottom = 1.0
	coach_p.offset_left = -350
	coach_p.offset_right = 350
	coach_p.offset_top = -58
	coach_p.offset_bottom = -10
	ThemeFactory.style_panel(coach_p, Color(0.04, 0.055, 0.09, 0.90), ThemeFactory.CYAN, 9, 14, 6)
	root.add_child(coach_p)
	_coach_lbl = ThemeFactory.make_label(str(_challenge.get("hint", "")), 12, Color.WHITE, true, HORIZONTAL_ALIGNMENT_CENTER)
	coach_p.add_child(_coach_lbl)

	# Multi-Touch Controls (with Rotary Wheel + Direct Parking Gear Shifter!)
	_touch = TouchControls.new()
	_touch.parking_shifter_mode = true
	_touch.hold_wheel_when_stopped = true
	_touch.direct_gear_requested.connect(_select_direct_gear)
	root.add_child(_touch)
	_touch.set_manual_mode_ui(manual_mode, gear)

	_finish_modal = ColorRect.new()
	_finish_modal.set_anchors_preset(Control.PRESET_FULL_RECT)
	_finish_modal.color = Color(0.02, 0.03, 0.05, 0.84)
	_finish_modal.visible = false
	_ui_layer.add_child(_finish_modal)

	_refresh_gear_pills()

func _select_direct_gear(g_code: String) -> void:
	if gear != g_code:
		AudioManager.play_gear_shift(g_code == "R")
	gear = g_code
	if _touch != null:
		_touch.set_manual_mode_ui(manual_mode, gear)
	_refresh_gear_pills()

func _shift_parking_seq(delta_g: int) -> void:
	var order: Array[String] = ["R", "N", "1", "2"]
	var cur: int = maxi(0, order.find(gear))
	var nxt: int = clampi(cur + delta_g, 0, order.size() - 1)
	_select_direct_gear(order[nxt])

func _refresh_gear_pills() -> void:
	for k in _manual_gear_btns.keys():
		var gs: String = str(k)
		var b: Button = _manual_gear_btns[gs]
		var act: bool = (gs == gear)
		var col: Color = ThemeFactory.CRIMSON if gs == "R" else (ThemeFactory.AMBER if gs == "N" else ThemeFactory.EMERALD)
		ThemeFactory.style_button(b, col, act, 10, 5, 2)

func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("shift_up"):
		manual_mode = true
		_shift_parking_seq(1)
	elif event.is_action_pressed("shift_down"):
		manual_mode = true
		_shift_parking_seq(-1)
	elif event is InputEventKey and event.pressed and not event.echo:
		if event.keycode == KEY_R:
			_select_direct_gear("R")
		elif event.keycode == KEY_N:
			_select_direct_gear("N")
		elif event.keycode == KEY_1:
			_select_direct_gear("1")
		elif event.keycode == KEY_2:
			_select_direct_gear("2")

func _sync_ghost_transform() -> void:
	if _ghost_car == null:
		return
	var g_arr: Array = _get_active_ghost_array()
	if g_arr.size() > 0:
		_ghost_car.visible = true
		var idx: int = 0
		if _ghost_coach == "follow" and _step_frames.size() > 0:
			var target_fi: int = _step_frames[clampi(_follow_step_idx, 0, _step_frames.size() - 1)]
			idx = mini(int(_ghost_t * 14.0), target_fi)
		else:
			idx = int(fmod(maxf(0.0, _ghost_t * 14.0), float(g_arr.size())))
			if _demo_slider != null and _ghost_coach == "demo" and _ghost_playing:
				_demo_slider.set_value_no_signal(float(idx) / maxf(1.0, float(g_arr.size() - 1)))

		var gf: Dictionary = g_arr[clampi(idx, 0, g_arr.size() - 1)]
		var gx: float = float(gf.get("x", 0.0))
		var gy: float = float(gf.get("y", 0.0))
		var gth: float = float(gf.get("theta", 0.0))
		var gc: Vector2 = Geometry2DHelper.rear_axle_to_center(gx, gy, gth, _vehicle)
		_ghost_car.position = gc * PX_PER_M
		_ghost_car.rotation = gth
		_ghost_car.steer_angle_rad = deg_to_rad(float(gf.get("steerDeg", 0.0)))
		var tip: String = str(gf.get("coachTip", ""))
		if _coach_lbl != null and not tip.is_empty():
			var prefix: String = ("[PASO %d/%d] " % [_follow_step_idx + 1, _step_frames.size()]) if _ghost_coach == "follow" else ""
			_coach_lbl.text = prefix + tip
	else:
		_ghost_car.visible = false
		if _car_node != null:
			_ghost_car.position = _car_node.position

func _refresh_hud_labels() -> void:
	if _status_lbl != null:
		_status_lbl.text = "%s  ·  %.1f km/h  ·  Roces: %d  ·  %s (%.2fm)" % [
			str(_challenge.get("shortTitle", "")),
			absf(speed) * 3.6,
			scrapes,
			str(_vehicle.get("shortName", "")),
			float(_vehicle.get("length", 4.5)),
		]
	if _steer_widget != null:
		_steer_widget.steer_deg = rad_to_deg(steer_rad)
		_steer_widget.gear_str = gear
		_steer_widget.is_manual = manual_mode
		_steer_widget.clearance_cm = min_clearance_m * 100.0
		_steer_widget.queue_redraw()

func _physics_process(delta: float) -> void:
	if completed:
		return
	elapsed_s += delta
	if _free_roam_cooldown > 0.0:
		_free_roam_cooldown -= delta
	if _hit_cooldown > 0.0:
		_hit_cooldown -= delta
	if _hud_wheel_timer > 0.0:
		_hud_wheel_timer -= delta

	# Advance ghost timer according to Coach Mode
	if _ghost_coach == "demo":
		if _ghost_playing:
			_ghost_t += delta * _ghost_speed_mul
	elif _ghost_coach == "follow":
		_ghost_t += delta * 1.15
		var g_arr_f: Array = _get_active_ghost_array()
		if _step_frames.size() > 0 and g_arr_f.size() > 0:
			var fi: int = _step_frames[clampi(_follow_step_idx, 0, _step_frames.size() - 1)]
			var sf: Dictionary = g_arr_f[fi]
			var dist_step: float = Vector2(rx, ry).distance_to(Vector2(float(sf.get("x", 0.0)), float(sf.get("y", 0.0))))
			var ang_step: float = absf(Geometry2DHelper.normalize_angle(theta - float(sf.get("theta", 0.0))))
			if dist_step < 0.95 and ang_step < deg_to_rad(22.0) and _follow_step_idx < _step_frames.size() - 1:
				_follow_step_idx += 1
				AudioManager.play_success_chime()
	else:
		_ghost_t += delta

	# Combine keyboard, gamepad, mobile touch wheel/arrows, AND top-right HUD wheel drag!
	var kb_steer: float = Input.get_axis("drive_left", "drive_right")
	var touch_steer: float = _touch.steer_input if _touch != null else 0.0
	var steer_in: float = kb_steer if absf(kb_steer) > 0.05 else (touch_steer if absf(touch_steer) > 0.02 else (_hud_wheel_override if _hud_wheel_timer > 0.0 else 0.0))
	steer_in = clampf(steer_in, -1.0, 1.0)

	var accel_in: float = clampf(Input.get_action_strength("drive_accel") + (_touch.accel_input if _touch != null else 0.0), 0.0, 1.0)
	var brake_in: float = clampf(Input.get_action_strength("drive_brake") + (_touch.brake_input if _touch != null else 0.0), 0.0, 1.0)
	var handbrake: bool = Input.is_action_pressed("drive_handbrake") or (_touch != null and _touch.handbrake_pressed)

	var max_steer: float = deg_to_rad(float(_vehicle.get("maxSteerDeg", 36.0)))
	steer_rad = lerpf(steer_rad, steer_in * max_steer, delta * 8.5)

	var mod: String = str(_case.get("parkingMod", "none"))
	var accel_rate: float = 2.5 if mod == "slowStart" else 3.4
	var brake_rate: float = 3.0 if mod == "softBrake" else 6.4

	var prev_gear: String = gear
	if handbrake:
		speed = move_toward(speed, 0.0, 9.5 * delta)
	elif manual_mode:
		# TRUE MANUAL GEARBOX (R / N / 1 / 2): Gas drives in selected gear; Brake ALWAYS brakes!
		if brake_in > 0.05:
			speed = move_toward(speed, 0.0, brake_rate * brake_in * delta)
		elif gear == "N":
			speed = move_toward(speed, 0.0, 1.8 * delta)
		elif gear == "R":
			if speed > 0.05:
				speed = move_toward(speed, 0.0, brake_rate * 1.8 * delta)
			elif accel_in > 0.05:
				speed = move_toward(speed, -3.5 * accel_in, accel_rate * delta)
			else:
				speed = move_toward(speed, 0.0, 2.0 * delta)
		elif gear == "1":
			if speed < -0.05:
				speed = move_toward(speed, 0.0, brake_rate * 1.8 * delta)
			elif accel_in > 0.05:
				speed = move_toward(speed, 4.3 * accel_in, accel_rate * delta)
			else:
				speed = move_toward(speed, 0.0, 2.0 * delta)
		elif gear == "2":
			if speed < -0.05:
				speed = move_toward(speed, 0.0, brake_rate * 1.8 * delta)
			elif accel_in > 0.05:
				speed = move_toward(speed, 8.8 * accel_in, accel_rate * 1.15 * delta)
			else:
				speed = move_toward(speed, 0.0, 1.8 * delta)
	else:
		# INTUITIVE AUTO MODE: Gas = Forward (1ª), Brake/R = Brake to 0 then Reverse (R)!
		if accel_in > 0.05:
			if speed < -0.08:
				speed = move_toward(speed, 0.0, brake_rate * delta)
			else:
				speed = move_toward(speed, 4.6 * accel_in, accel_rate * delta)
				gear = "1"
		elif brake_in > 0.05:
			if speed > 0.08:
				speed = move_toward(speed, 0.0, brake_rate * delta)
			else:
				speed = move_toward(speed, -3.4 * brake_in, accel_rate * 0.9 * delta)
				gear = "R"
		else:
			speed = move_toward(speed, 0.0, 2.3 * delta)

	if gear != prev_gear:
		_refresh_gear_pills()
		if _touch != null:
			_touch.set_manual_mode_ui(manual_mode, gear)

	var wb: float = maxf(1.6, float(_vehicle.get("wheelbase", 2.7)))
	theta = Geometry2DHelper.normalize_angle(theta + (speed / wb) * tan(steer_rad) * delta)
	rx += cos(theta) * speed * delta
	ry += sin(theta) * speed * delta

	# EXACT SAT COLLISION WITH MINIMUM TRANSLATION VECTOR (MTV) PUSH-OUT!
	# Never freezes theta or traps reverse — cleanly pushes car out by MTV and only cancels inward velocity!
	var hit: bool = false
	var total_push := Vector2.ZERO
	for _pass in range(2):
		var car_poly_check: PackedVector2Array = Geometry2DHelper.get_car_corners(rx, ry, theta, _vehicle)
		var step_push := Vector2.ZERO
		for obs_poly in _obstacles_polys:
			var mtv: Vector2 = Geometry2DHelper.compute_mtv(car_poly_check, obs_poly)
			if mtv.length_squared() > 1e-8:
				hit = true
				step_push += mtv
		if step_push.length_squared() > 1e-8:
			rx += step_push.x
			ry += step_push.y
			total_push += step_push
		else:
			break

	if hit and total_push.length_squared() > 1e-8:
		var push_nrm: Vector2 = total_push.normalized()
		var vel_vec: Vector2 = Vector2(cos(theta), sin(theta)) * speed
		var into_wall: float = vel_vec.dot(-push_nrm)
		if into_wall > 0.0:
			if into_wall > 0.22 and _hit_cooldown <= 0.0:
				scrapes += 1
				_hit_cooldown = 0.50
				_shake = 8.5
				_car_node.trigger_hit_flash()
				AudioManager.play_metal_hit(clampf(into_wall / 2.8, 0.28, 0.88))
				Input.start_joy_vibration(0, 0.4, 0.65, 0.14)
			# Stop ONLY the inward speed immediately; reversing away from the wall has into_wall <= 0 and is 100% unblocked!
			speed = 0.0

	# Recompute 4-corner & minimum clearance after push-out
	_compute_initial_clearance()

	if min_clearance_m < 1.30:
		var urgency: float = clampf(1.0 - min_clearance_m / 1.30, 0.0, 1.0)
		_radar_bar.value = urgency * 100.0
		_radar_timer -= delta
		if _radar_timer <= 0.0 and absf(speed) > 0.03:
			AudioManager.play_radar_beep(urgency)
			_radar_timer = lerpf(0.60, 0.11, urgency)
	else:
		_radar_bar.value = 0.0

	if _touch != null:
		_touch.current_speed_abs = absf(speed)

	# Breadcrumb trail & personal ghost recording
	_trail_accum += delta
	if _trail_accum >= 0.12 and absf(speed) > 0.08:
		_trail_accum = 0.0
		_player_trail_rear.append(Vector2(rx, ry) * PX_PER_M)
		var p_c: PackedVector2Array = Geometry2DHelper.get_car_corners(rx, ry, theta, _vehicle)
		_player_trail_front.append(((p_c[0] + p_c[1]) * 0.5) * PX_PER_M)
		if _player_trail_rear.size() > 260:
			_player_trail_rear.remove_at(0)
			_player_trail_front.remove_at(0)

	_record_accum += delta
	if _record_accum >= 0.14 and not _is_free_roam:
		_record_accum = 0.0
		_recorded_frames.append({
			"x": snappedf(rx, 0.01),
			"y": snappedf(ry, 0.01),
			"theta": snappedf(theta, 0.005),
			"steerDeg": snappedf(rad_to_deg(steer_rad), 0.5),
			"coachTip": "Tu mejor maniobra personal grabada.",
		})

	_car_node.steer_angle_rad = steer_rad
	_car_node.braking = (brake_in > 0.05 and (manual_mode or speed > 0.05)) or handbrake
	_car_node.reversing = (gear == "R") or (speed < -0.06)
	_sync_car_transform()
	_sync_ghost_transform()

	# Realistic engine RPM audio (supports free revving in Neutral!)
	var target_rpm: float = 780.0 + absf(speed) * (420.0 if gear == "2" else 620.0)
	if gear == "N":
		target_rpm = 780.0 + accel_in * 3600.0
	elif accel_in > 0.05:
		target_rpm += accel_in * 680.0
	sim_rpm = lerpf(sim_rpm, target_rpm, delta * 9.0)
	AudioManager.update_engine(sim_rpm, accel_in if (manual_mode or gear != "R") else maxf(accel_in, brake_in * 0.65), 0.0, 0.0, 0.55 if mod == "idleJitter" else 0.0, 6500.0, _car_node.reversing)

	# Reverse Camera PIP visibility & rear clearance
	if _rev_cam_widget != null:
		_rev_cam_widget.visible = _show_rev_cam and _car_node.reversing
		if _rev_cam_widget.visible:
			_rev_cam_widget.steer_rad = steer_rad
			_rev_cam_widget.rear_clear_m = minf(corner_clearances[2], corner_clearances[3])
			_rev_cam_widget.queue_redraw()

	_refresh_hud_labels()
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
	var fit_z: float = minf(1140.0 / maxf(1.0, ww), 535.0 / maxf(1.0, wh))
	var active_follow_z: float = 1.02 if _is_free_roam else 1.26
	var target_zoom: Vector2 = Vector2(active_follow_z, active_follow_z) if _cam_follow else Vector2(fit_z, fit_z)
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
	var car_c: Vector2 = Geometry2DHelper.rear_axle_to_center(rx, ry, theta, _vehicle)
	if _is_free_roam:
		if _free_roam_cooldown > 0.0:
			return
		var best_d: float = 99.0
		for ft in _free_roam_targets:
			var tc := Vector2(float(ft["cx"]), float(ft["cy"]))
			var d_box: float = car_c.distance_to(tc)
			if d_box < best_d:
				best_d = d_box
			var ang_e: float = absf(Geometry2DHelper.normalize_angle(theta - float(ft["angle"])))
			# Allow either nose-in or reverse-in alignment in Free Roam boxes!
			var ang_rev: float = absf(Geometry2DHelper.normalize_angle(theta + PI - float(ft["angle"])))
			var min_ang: float = minf(ang_e, ang_rev)
			if d_box < 0.72 and min_ang <= deg_to_rad(10.5) and absf(speed) < 0.16:
				_free_roam_cooldown = 5.0
				AudioManager.play_success_chime()
				SaveManager.set_parking_star("free-roam", 3)
				_show_free_roam_toast("★ ¡%s PERFECTO! (%.0f cm · %.1f°) — ¡Sigue practicando!" % [str(ft["label"]), d_box * 100.0, rad_to_deg(min_ang)])
				break
		if _eval_lbl != null:
			_eval_lbl.text = "Box más cercano: %.1fm" % best_d
		return

	var tg: Dictionary = _challenge.get("target", {})
	var tg_c := Vector2(float(tg.get("cx", 10.0)), float(tg.get("cy", 10.0)))
	var tg_ang: float = float(tg.get("angle", 0.0))
	var tol: float = deg_to_rad(float(tg.get("angleTolDeg", 10.0)))
	var dist: float = car_c.distance_to(tg_c)
	var ang_err: float = absf(Geometry2DHelper.normalize_angle(theta - tg_ang))

	if _eval_lbl != null:
		if dist < 0.75 and ang_err <= tol + 0.05:
			_eval_lbl.text = "✓ En cajón: ¡Frena!"
		else:
			_eval_lbl.text = "Meta: %.1fm · %.0f°" % [dist, rad_to_deg(ang_err)]

	if absf(speed) <= 0.18 and dist < 0.72 and ang_err <= tol + 0.05:
		completed = true
		AudioManager.stop_engine()
		AudioManager.play_success_chime()
		var stars: int = 3 if scrapes == 0 and dist < 0.40 else (2 if scrapes <= 1 else 1)
		var prev_stars: int = int(SaveManager.data.get("parking_stars", {}).get(_challenge_id, 0))
		if stars >= prev_stars and _recorded_frames.size() >= 6:
			SaveManager.save_parking_ghost(_challenge_id, _recorded_frames, _vehicle_id)
		SaveManager.set_parking_star(_challenge_id, stars)
		if _phase == "delivery":
			SaveManager.add_parking_bonus(30 if scrapes == 0 else 15, 4 if scrapes == 0 else 1)
		_show_finish_modal(stars, dist, rad_to_deg(ang_err))

func _show_free_roam_toast(msg: String) -> void:
	if _toast_banner == null:
		return
	_toast_lbl.text = msg
	_toast_banner.visible = true
	_toast_banner.modulate.a = 1.0
	var tw := create_tween()
	tw.tween_interval(3.0)
	tw.tween_property(_toast_banner, "modulate:a", 0.0, 0.4)
	tw.tween_callback(func(): _toast_banner.visible = false)

func _show_finish_modal(stars: int, dist_m: float, ang_deg: float) -> void:
	for ch in _finish_modal.get_children():
		ch.queue_free()
	_finish_modal.visible = true

	var pc := PanelContainer.new()
	pc.anchor_left = 0.5
	pc.anchor_top = 0.5
	pc.anchor_right = 0.5
	pc.anchor_bottom = 0.5
	pc.offset_left = -290
	pc.offset_right = 290
	pc.offset_top = -185
	pc.offset_bottom = 185
	ThemeFactory.style_panel(pc, ThemeFactory.BG_DARK, ThemeFactory.EMERALD, 16, 26, 22)
	_finish_modal.add_child(pc)

	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 10)
	pc.add_child(v)

	var star_str: String = "★".repeat(stars) + "☆".repeat(3 - stars)
	v.add_child(ThemeFactory.make_label("¡MANIOBRA ACKERMANN COMPLETADA!", 20, ThemeFactory.EMERALD, false, HORIZONTAL_ALIGNMENT_CENTER))
	v.add_child(ThemeFactory.make_label(star_str, 38, ThemeFactory.AMBER, false, HORIZONTAL_ALIGNMENT_CENTER))
	v.add_child(ThemeFactory.make_label("Precisión: %.0f cm  ·  Ángulo: %.1f°  ·  Roces: %d  ·  Tiempo: %.1fs\n[✓ Tu Fantasma Personal quedó grabado]" % [dist_m * 100.0, ang_deg, scrapes, elapsed_s], 13, ThemeFactory.TEXT_MAIN, true, HORIZONTAL_ALIGNMENT_CENTER))

	var btn_row := HBoxContainer.new()
	btn_row.add_theme_constant_override("separation", 10)
	v.add_child(btn_row)

	var retry_b := Button.new()
	retry_b.text = "↻ Repetir"
	retry_b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_button(retry_b, ThemeFactory.CYAN, false, 13, 12, 10)
	retry_b.pressed.connect(func():
		_finish_modal.visible = false
		_reset_car()
		AudioManager.start_engine()
	)
	btn_row.add_child(retry_b)

	if _phase == "practice":
		var nxt_c_b := Button.new()
		nxt_c_b.text = "▶ Siguiente Cajón"
		nxt_c_b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		ThemeFactory.style_button(nxt_c_b, ThemeFactory.AMBER, true, 13, 12, 10)
		nxt_c_b.pressed.connect(func():
			_finish_modal.visible = false
			if _challenge_opt != null:
				var ni: int = (_challenge_opt.selected + 1) % _challenge_opt.item_count
				if ni == 0 and _challenge_opt.item_count > 1:
					ni = 1
				_challenge_opt.selected = ni
				var next_cid: String = str(_challenge_opt.get_item_metadata(ni))
				_load_challenge(next_cid, _vehicle_id)
				_rebuild_obstacle_cars()
				_center_camera(true)
				_world_draw.queue_redraw()
			AudioManager.start_engine()
		)
		btn_row.add_child(nxt_c_b)

	var next_b := Button.new()
	next_b.text = "▶ Ir al Banco" if _phase == "reception" else ("Patio Libre" if _phase == "practice" else "▶ Volver al Taller")
	next_b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_button(next_b, ThemeFactory.EMERALD, _phase != "practice", 13, 12, 10)
	next_b.pressed.connect(func():
		if _phase == "reception":
			SceneManager.go_to("res://scenes/DiagnosticWorkbench.tscn", {"case_id": _case_id})
		elif _phase == "practice":
			_finish_modal.visible = false
			if _challenge_opt != null:
				_challenge_opt.selected = 0
			_load_challenge("free-roam", _vehicle_id)
			_rebuild_obstacle_cars()
			_center_camera(true)
			_world_draw.queue_redraw()
			AudioManager.start_engine()
		else:
			SceneManager.go_to("res://scenes/WorkshopHub.tscn")
	)
	btn_row.add_child(next_b)
