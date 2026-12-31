extends Node2D

class TachometerWidget extends Control:
	var rpm: float = 900.0
	var redline: float = 6500.0
	var gear_str: String = "1"
	var is_manual: bool = false
	var speed_kmh: float = 0.0
	var boost: float = 0.0
	var brake_temp: float = 80.0
	var fade_temp: float = 240.0

	func _draw() -> void:
		var c: Vector2 = size * 0.5
		var r: float = minf(size.x, size.y) * 0.44
		draw_circle(c, r + 8.0, Color(0.035, 0.048, 0.075, 0.93))
		draw_arc(c, r + 8.0, 0.0, TAU, 48, Color(0.24, 0.34, 0.48, 0.72), 1.5)
		draw_arc(c, r, deg_to_rad(135.0), deg_to_rad(405.0), 42, Color(0.22, 0.28, 0.38, 0.85), 7.0)

		var max_k: int = maxi(6, int(ceil(redline / 1000.0)))
		for k in range(max_k + 1):
			var ku: float = float(k) / float(max_k)
			var ka: float = deg_to_rad(135.0 + ku * 270.0)
			var p_out: Vector2 = c + Vector2(cos(ka), sin(ka)) * (r + 3.0)
			var p_in: Vector2 = c + Vector2(cos(ka), sin(ka)) * (r - 7.0)
			draw_line(p_in, p_out, Color(0.85, 0.90, 0.96, 0.80) if ku < 0.82 else ThemeFactory.CRIMSON, 2.0)

		var red_start: float = deg_to_rad(135.0 + 270.0 * 0.82)
		draw_arc(c, r, red_start, deg_to_rad(405.0), 16, Color(0.95, 0.24, 0.20, 0.95), 7.5)

		var u: float = clampf(rpm / maxf(4000.0, redline * 1.06), 0.0, 1.0)
		var ang: float = deg_to_rad(135.0 + u * 270.0)
		var arc_col: Color = ThemeFactory.CYAN if u < 0.75 else (ThemeFactory.AMBER if u < 0.88 else ThemeFactory.CRIMSON)
		draw_arc(c, r, deg_to_rad(135.0), ang, 30, arc_col, 6.0)

		var needle: Vector2 = c + Vector2(cos(ang), sin(ang)) * (r - 9.0)
		draw_line(c - Vector2(cos(ang), sin(ang)) * 8.0, needle, Color(1.0, 0.82, 0.20), 3.2)
		draw_circle(c, 6.5, ThemeFactory.AMBER)

		var font: Font = ThemeDB.fallback_font
		var g_col: Color = ThemeFactory.CRIMSON if (gear_str == "R" or u >= 0.92) else (ThemeFactory.TEXT_MUTED if gear_str == "N" else ThemeFactory.AMBER)
		draw_string(font, c + Vector2(-24, -10), gear_str, HORIZONTAL_ALIGNMENT_CENTER, 48, 30, g_col)
		draw_string(font, c + Vector2(-36, -36), "MANUAL" if is_manual else "AUTO", HORIZONTAL_ALIGNMENT_CENTER, 72, 9, ThemeFactory.CYAN if is_manual else ThemeFactory.TEXT_MUTED)
		draw_string(font, c + Vector2(-42, 26), "%d km/h" % int(round(speed_kmh)), HORIZONTAL_ALIGNMENT_CENTER, 84, 15, Color.WHITE)
		draw_string(font, c + Vector2(-42, 41), "%d RPM" % int(round(rpm)), HORIZONTAL_ALIGNMENT_CENTER, 84, 10, ThemeFactory.TEXT_MUTED)

		draw_rect(Rect2(c.x - 44, c.y + r - 12, 40, 5), Color(0.13, 0.16, 0.22))
		draw_rect(Rect2(c.x - 44, c.y + r - 12, 40 * clampf(boost, 0.0, 1.0), 5), ThemeFactory.CYAN)
		var heat_u: float = clampf((brake_temp - 70.0) / maxf(100.0, fade_temp - 30.0), 0.0, 1.0)
		var heat_col: Color = ThemeFactory.EMERALD if heat_u < 0.55 else (ThemeFactory.AMBER if heat_u < 0.82 else ThemeFactory.CRIMSON)
		draw_rect(Rect2(c.x + 4, c.y + r - 12, 40, 5), Color(0.13, 0.16, 0.22))
		draw_rect(Rect2(c.x + 4, c.y + r - 12, 40 * heat_u, 5), heat_col)

class GForcePedalWidget extends Control:
	var lat_g: float = 0.0
	var long_g: float = 0.0
	var max_mu: float = 1.0
	var throttle_in: float = 0.0
	var brake_in: float = 0.0
	var steer_norm: float = 0.0

	func _draw() -> void:
		draw_rect(Rect2(Vector2.ZERO, size), Color(0.035, 0.048, 0.075, 0.90))
		draw_rect(Rect2(Vector2.ZERO, size), Color(0.24, 0.34, 0.48, 0.65), false, 1.5)

		var gc := Vector2(48, 52)
		var gr: float = 34.0
		draw_circle(gc, gr, Color(0.07, 0.10, 0.15, 0.95))
		draw_arc(gc, gr, 0.0, TAU, 36, Color(0.28, 0.84, 1.0, 0.65), 1.6)
		draw_arc(gc, gr * 0.5, 0.0, TAU, 24, Color(0.28, 0.84, 1.0, 0.22), 1.0)
		draw_line(gc + Vector2(-gr, 0), gc + Vector2(gr, 0), Color(1, 1, 1, 0.16), 1.0)
		draw_line(gc + Vector2(0, -gr), gc + Vector2(0, gr), Color(1, 1, 1, 0.16), 1.0)

		var g_vec: Vector2 = Vector2(lat_g, -long_g) / maxf(0.5, max_mu * 1.15)
		if g_vec.length() > 1.0:
			g_vec = g_vec.normalized()
		var load_ratio: float = g_vec.length()
		var dot_col: Color = ThemeFactory.EMERALD if load_ratio < 0.68 else (ThemeFactory.AMBER if load_ratio < 0.90 else ThemeFactory.CRIMSON)
		var dot_pos: Vector2 = gc + g_vec * (gr - 4.0)
		draw_line(gc, dot_pos, Color(dot_col.r, dot_col.g, dot_col.b, 0.55), 2.0)
		draw_circle(dot_pos, 4.8, dot_col)

		var font: Font = ThemeDB.fallback_font
		draw_string(font, Vector2(10, 14), "G-CIRCLE (%.2fG)" % sqrt(lat_g * lat_g + long_g * long_g), HORIZONTAL_ALIGNMENT_LEFT, 96, 10, ThemeFactory.CYAN)

		var bx_brk: float = 104.0
		var bx_gas: float = 126.0
		var bh: float = 60.0
		var by: float = 22.0
		draw_rect(Rect2(bx_brk, by, 14, bh), Color(0.12, 0.14, 0.20))
		draw_rect(Rect2(bx_brk, by + bh * (1.0 - brake_in), 14, bh * brake_in), ThemeFactory.CRIMSON)
		draw_rect(Rect2(bx_gas, by, 14, bh), Color(0.12, 0.14, 0.20))
		draw_rect(Rect2(bx_gas, by + bh * (1.0 - throttle_in), 14, bh * throttle_in), ThemeFactory.EMERALD)
		draw_string(font, Vector2(bx_brk, 94), "FRN", HORIZONTAL_ALIGNMENT_LEFT, 22, 9, ThemeFactory.TEXT_MUTED)
		draw_string(font, Vector2(bx_gas, 94), "GAS", HORIZONTAL_ALIGNMENT_LEFT, 24, 9, ThemeFactory.TEXT_MUTED)

		var sx: float = 14.0
		var sw: float = 68.0
		var sy: float = 90.0
		draw_rect(Rect2(sx, sy, sw, 4), Color(0.14, 0.18, 0.26))
		var mid: float = sx + sw * 0.5
		draw_rect(Rect2(minf(mid, mid + steer_norm * sw * 0.5), sy, absf(steer_norm) * sw * 0.5, 4), ThemeFactory.AMBER)

class MinimapWidget extends Control:
	var track_pts: PackedVector2Array = PackedVector2Array()
	var player_pos: Vector2 = Vector2.ZERO
	var rival_pos: Vector2 = Vector2.ZERO
	var ghost_pos: Vector2 = Vector2.ZERO
	var has_rival: bool = false
	var has_ghost: bool = false
	var bounds: Rect2 = Rect2(0, 0, 200, 200)

	func _draw() -> void:
		draw_rect(Rect2(Vector2.ZERO, size), Color(0.035, 0.048, 0.075, 0.84))
		draw_rect(Rect2(Vector2.ZERO, size), Color(0.24, 0.34, 0.48, 0.65), false, 1.5)
		if track_pts.size() < 2:
			return
		var pad: float = 12.0
		var sx: float = (size.x - pad * 2.0) / maxf(1.0, bounds.size.x)
		var sy: float = (size.y - pad * 2.0) / maxf(1.0, bounds.size.y)
		var sc: float = minf(sx, sy)
		var off: Vector2 = (size - bounds.size * sc) * 0.5
		var mapped := PackedVector2Array()
		for p in track_pts:
			mapped.append((p - bounds.position) * sc + off)
		draw_polyline(mapped, Color(0.22, 0.28, 0.38, 0.95), 5.0)
		draw_polyline(mapped, Color(0.75, 0.82, 0.92, 0.90), 2.5)
		if has_ghost:
			var gp: Vector2 = (ghost_pos - bounds.position) * sc + off
			draw_circle(gp, 3.8, Color(0.31, 0.85, 1.0, 0.80))
		if has_rival:
			var rp: Vector2 = (rival_pos - bounds.position) * sc + off
			draw_circle(rp, 4.6, ThemeFactory.CRIMSON)
		var pp: Vector2 = (player_pos - bounds.position) * sc + off
		draw_circle(pp, 5.2, ThemeFactory.EMERALD)

const PX_PER_M := 26.0

var _track_id: String = "b1-curva-escuela"
var _rival_id: String = ""
var _is_drift: bool = false
var _is_free_roam: bool = false
var _track: Dictionary = {}
var _rival: Dictionary = {}
var _car_spec: Dictionary = {}

# Physics state (meters) — kept exact for smoke tests
var pos_m: Vector2 = Vector2.ZERO
var vel_m: Vector2 = Vector2.ZERO
var theta: float = 0.0
var steer_rad: float = 0.0
var gear_idx: int = 0 # 0..gears.size()-1 when drive_state == 1
var drive_state: int = 1 # 1 = Forward gear_idx, 0 = Neutral (N), -1 = Reverse (R)
var _rev_engage_hold: float = 0.0
var rpm: float = 900.0
var boost: float = 0.0
var brake_temp_c: float = 80.0
var grade_pct: float = 0.0
var slip_deg: float = 0.0
var prev_throttle: float = 0.0
var prev_vel_m: Vector2 = Vector2.ZERO
var lat_g_smooth: float = 0.0
var long_g_smooth: float = 0.0

var auto_gearbox: bool = true
var show_racing_line: bool = true
var cam_mode: int = 0
var timer_s: float = 0.0
var finished: bool = false
var drift_score: int = 0
var drift_combo: int = 0
var drift_mult: float = 1.0
var _drift_bank_timer: float = 0.0
var _last_spine_idx: int = 0
var _shake: float = 0.0
var _wall_hit_cd: float = 0.0

var _countdown_t: float = 1.8
var _last_count_int: int = 4
var _cutin_cooldown: float = 0.0
var _was_behind_rival: bool = true

var _saved_ghost: Array = []
var _recorded_ghost: Array = []
var _ghost_sample_accum: float = 0.0
var _personal_ghost_node: Car2D

var _rival_dist: float = 0.0
var _rival_pos_m: Vector2 = Vector2.ZERO
var _rival_theta: float = 0.0
var _rival_finished: bool = false

var _trees_cache: Array[Dictionary] = []
var _chevrons_cache: Array[Dictionary] = []
var _curb_indices: Dictionary = {}

var _camera: Camera2D
var _road_canvas: Node2D
var _car_node: Car2D
var _rival_node: Car2D
var _skid_l: Line2D
var _skid_r: Line2D
var _skid_gap: bool = true
var _speed_mat: ShaderMaterial
var _tach: TachometerWidget
var _gforce_widget: GForcePedalWidget
var _minimap: MinimapWidget
var _hud_top: Label
var _gb_btn: Button
var _gap_banner: PanelContainer
var _gap_lbl: Label
var _stage_banner: PanelContainer
var _stage_title_lbl: Label
var _stage_sub_lbl: Label
var _cutin_card: PanelContainer
var _cutin_img: TextureRect
var _cutin_lbl: Label
var _drift_lbl: Label
var _finish_modal: Control
var _touch: TouchControls
var _spine: Array = []

func _ready() -> void:
	_track_id = str(SceneManager.scene_params.get("track_id", "b1-curva-escuela"))
	_rival_id = str(SceneManager.scene_params.get("rival_id", ""))
	_is_drift = bool(SceneManager.scene_params.get("is_drift", false))
	_is_free_roam = bool(SceneManager.scene_params.get("free_roam", false))
	_track = GameData.get_track(_track_id)
	if not _rival_id.is_empty():
		_rival = GameData.get_rival(_rival_id)
	_spine = _track.get("spine", [])
	_saved_ghost = SaveManager.get_personal_ghost(_track_id) if not _is_free_roam else []

	var g: Dictionary = SaveManager.data.get("garage", {})
	var car_id: String = str(g.get("selected_car", "mazda3-bp"))
	_car_spec = GameData.compute_effective_car_spec(car_id, g)
	auto_gearbox = bool(SaveManager.data.get("settings", {}).get("auto_gearbox", true))

	_build_scenery_cache()
	_build_world()
	_build_ui()
	_reset_run()
	AudioManager.start_engine()

func _build_scenery_cache() -> void:
	_trees_cache.clear()
	_chevrons_cache.clear()
	_curb_indices.clear()
	if _spine.size() < 4:
		return

	var half_w: float = float(_track.get("roadWidth", 10.0)) * 0.5
	var ideal: Array = _track.get("idealLine", [])
	var rng := RandomNumberGenerator.new()
	rng.seed = hash(_track_id)

	for i in range(_spine.size()):
		var sp: Dictionary = _spine[i]
		var sx: float = float(sp.get("x", 0.0))
		var sy: float = float(sp.get("y", 0.0))
		var nx: float = float(sp.get("nx", 0.0))
		var ny: float = float(sp.get("ny", 1.0))
		var ang: float = float(sp.get("angle", 0.0))

		var curv: float = 0.0
		if i < ideal.size():
			curv = float((ideal[i] as Dictionary).get("curvature", 0.0))
		elif i > 0 and i < _spine.size() - 1:
			var a0: float = float((_spine[i - 1] as Dictionary).get("angle", 0.0))
			var a1: float = float((_spine[i + 1] as Dictionary).get("angle", 0.0))
			curv = Geometry2DHelper.normalize_angle(a1 - a0) * 0.25

		if absf(curv) > 0.022:
			_curb_indices[i] = signf(curv)
		if absf(curv) > 0.036 and i % 7 == 0:
			var out_sign: float = -1.0 if curv > 0.0 else 1.0
			var cp: Vector2 = Vector2(sx + nx * (half_w + 2.0) * out_sign, sy + ny * (half_w + 2.0) * out_sign)
			_chevrons_cache.append({"pos": cp, "angle": ang})

		if i % 3 == 0:
			for side in [-1.0, 1.0]:
				var dist_out: float = half_w + rng.randf_range(5.5, 22.0)
				var tp: Vector2 = Vector2(sx + nx * dist_out * side, sy + ny * dist_out * side)
				var too_close: bool = false
				for j in range(0, _spine.size(), 5):
					var osp: Dictionary = _spine[j]
					if tp.distance_squared_to(Vector2(float(osp["x"]), float(osp["y"]))) < (half_w + 3.8) * (half_w + 3.8):
						too_close = true
						break
				if not too_close:
					_trees_cache.append({
						"pos": tp,
						"r": rng.randf_range(2.2, 4.4) * PX_PER_M,
						"shade": rng.randf_range(0.82, 1.18),
					})

func _build_world() -> void:
	_camera = Camera2D.new()
	_camera.enabled = true
	add_child(_camera)

	var env: String = str(_track.get("environment", "night_touge"))
	var is_night: bool = ("night" in env) or not _rival.is_empty() or _is_drift

	_road_canvas = Node2D.new()
	_road_canvas.z_index = 0
	var bg_script := GDScript.new()
	bg_script.source_code = """extends Node2D
var stage
func _draw():
	if stage != null:
		stage.draw_track(self)
"""
	bg_script.reload()
	_road_canvas.set_script(bg_script)
	_road_canvas.set("stage", self)
	add_child(_road_canvas)

	_skid_l = Line2D.new()
	_skid_l.width = 4.5
	_skid_l.default_color = Color(0.04, 0.04, 0.05, 0.58)
	_skid_l.z_index = 2
	add_child(_skid_l)

	_skid_r = Line2D.new()
	_skid_r.width = 4.5
	_skid_r.default_color = Color(0.04, 0.04, 0.05, 0.58)
	_skid_r.z_index = 2
	add_child(_skid_r)

	if is_night:
		var cm := CanvasModulate.new()
		cm.color = Color(0.28, 0.34, 0.52)
		add_child(cm)
		var lamp_tex: Texture2D = LightTextureFactory.get_radial_light(256)
		var half_w: float = float(_track.get("roadWidth", 10.0)) * 0.65
		for i in range(0, _spine.size(), 18):
			var sp: Dictionary = _spine[i]
			var lp: Vector2 = Vector2(
				float(sp["x"]) + float(sp["nx"]) * half_w,
				float(sp["y"]) + float(sp["ny"]) * half_w
			) * PX_PER_M
			var light := PointLight2D.new()
			light.texture = lamp_tex
			light.position = lp
			light.texture_scale = 2.2
			light.color = Color(1.0, 0.74, 0.32)
			light.energy = 1.2
			light.blend_mode = Light2D.BLEND_MODE_ADD
			add_child(light)

	_personal_ghost_node = Car2D.new()
	_personal_ghost_node.is_ghost = true
	_personal_ghost_node.ghost_color = Color(0.28, 0.86, 1.0, 0.36)
	_personal_ghost_node.z_index = 4
	_personal_ghost_node.visible = false
	add_child(_personal_ghost_node)
	_personal_ghost_node.setup(_car_spec, PX_PER_M)

	_car_node = Car2D.new()
	_car_node.headlights_on = is_night
	_car_node.z_index = 6
	add_child(_car_node)
	_car_node.setup(_car_spec, PX_PER_M)

	if not _rival.is_empty():
		_rival_node = Car2D.new()
		_rival_node.headlights_on = is_night
		_rival_node.headlight_style = "xenon_ice"
		_rival_node.exhaust_style = "touge_aero"
		_rival_node.z_index = 5
		add_child(_rival_node)
		var r_spec: Dictionary = _rival.get("carSpec", _car_spec)
		_rival_node.setup(r_spec, PX_PER_M)

func draw_track(canvas: Node2D) -> void:
	if _spine.size() < 2:
		return
	var left_edge: Array = _track.get("leftEdge", [])
	var right_edge: Array = _track.get("rightEdge", [])
	var ideal_line: Array = _track.get("idealLine", [])
	var ww: float = float(_track.get("worldW", 220.0)) * PX_PER_M
	var wh: float = float(_track.get("worldH", 160.0)) * PX_PER_M

	canvas.draw_rect(Rect2(-1600, -1600, ww + 3200, wh + 3200), Color(0.065, 0.115, 0.085))
	for band in range(8):
		var inset: float = float(band) * 140.0 - 500.0
		canvas.draw_rect(Rect2(inset, inset * 0.7, ww - inset * 1.4, wh - inset), Color(0.09, 0.16, 0.115, 0.22), false, 3.0)

	var seg_count: int = mini(left_edge.size(), right_edge.size()) - 1
	if seg_count < 1:
		return

	var l_first: Vector2 = Vector2(float((left_edge[0] as Dictionary)["x"]), float((left_edge[0] as Dictionary)["y"])) * PX_PER_M
	var r_first: Vector2 = Vector2(float((right_edge[0] as Dictionary)["x"]), float((right_edge[0] as Dictionary)["y"])) * PX_PER_M
	var l_second: Vector2 = Vector2(float((left_edge[1] as Dictionary)["x"]), float((left_edge[1] as Dictionary)["y"])) * PX_PER_M
	var dir_back: Vector2 = (l_first - l_second).normalized() * (24.0 * PX_PER_M)
	canvas.draw_colored_polygon(PackedVector2Array([l_first + dir_back, l_first, r_first, r_first + dir_back]), Color(0.145, 0.162, 0.195))
	canvas.draw_line(l_first + dir_back, l_first, Color(0.86, 0.90, 0.95, 0.85), 3.5)
	canvas.draw_line(r_first + dir_back, r_first, Color(0.86, 0.90, 0.95, 0.85), 3.5)

	var l_last: Vector2 = Vector2(float((left_edge[seg_count] as Dictionary)["x"]), float((left_edge[seg_count] as Dictionary)["y"])) * PX_PER_M
	var r_last: Vector2 = Vector2(float((right_edge[seg_count] as Dictionary)["x"]), float((right_edge[seg_count] as Dictionary)["y"])) * PX_PER_M
	var l_prev: Vector2 = Vector2(float((left_edge[seg_count - 1] as Dictionary)["x"]), float((left_edge[seg_count - 1] as Dictionary)["y"])) * PX_PER_M
	var dir_fwd: Vector2 = (l_last - l_prev).normalized() * (24.0 * PX_PER_M)
	canvas.draw_colored_polygon(PackedVector2Array([l_last, l_last + dir_fwd, r_last + dir_fwd, r_last]), Color(0.145, 0.162, 0.195))
	canvas.draw_line(l_last, l_last + dir_fwd, Color(0.86, 0.90, 0.95, 0.85), 3.5)
	canvas.draw_line(r_last, r_last + dir_fwd, Color(0.86, 0.90, 0.95, 0.85), 3.5)

	for i in range(seg_count):
		var l0_d: Dictionary = left_edge[i]
		var l1_d: Dictionary = left_edge[i + 1]
		var r0_d: Dictionary = right_edge[i]
		var r1_d: Dictionary = right_edge[i + 1]

		var l0: Vector2 = Vector2(float(l0_d["x"]), float(l0_d["y"])) * PX_PER_M
		var l1: Vector2 = Vector2(float(l1_d["x"]), float(l1_d["y"])) * PX_PER_M
		var r0: Vector2 = Vector2(float(r0_d["x"]), float(r0_d["y"])) * PX_PER_M
		var r1: Vector2 = Vector2(float(r1_d["x"]), float(r1_d["y"])) * PX_PER_M

		var n0: Vector2 = (r0 - l0).normalized() * (1.35 * PX_PER_M)
		var n1: Vector2 = (r1 - l1).normalized() * (1.35 * PX_PER_M)
		canvas.draw_colored_polygon(PackedVector2Array([l0 - n0, l1 - n1, r1 + n1, r0 + n0]), Color(0.11, 0.125, 0.11))

		var asp_col: Color = Color(0.155, 0.172, 0.205) if (i / 2) % 2 == 0 else Color(0.145, 0.162, 0.195)
		canvas.draw_colored_polygon(PackedVector2Array([l0, l1, r1, r0]), asp_col)

		if _curb_indices.has(i):
			var curb_col: Color = Color(0.90, 0.20, 0.18) if i % 2 == 0 else Color(0.94, 0.95, 0.97)
			var c_side: float = float(_curb_indices[i])
			if c_side > 0.0:
				var in0: Vector2 = r0.lerp(l0, 0.09)
				var in1: Vector2 = r1.lerp(l1, 0.09)
				canvas.draw_colored_polygon(PackedVector2Array([in0, in1, r1, r0]), curb_col)
			else:
				var in0_l: Vector2 = l0.lerp(r0, 0.09)
				var in1_l: Vector2 = l1.lerp(r1, 0.09)
				canvas.draw_colored_polygon(PackedVector2Array([l0, l1, in1_l, in0_l]), curb_col)

	var l_pts := PackedVector2Array()
	var r_pts := PackedVector2Array()
	for i in range(seg_count + 1):
		var ld: Dictionary = left_edge[i]
		var rd: Dictionary = right_edge[i]
		var lp: Vector2 = Vector2(float(ld["x"]), float(ld["y"])) * PX_PER_M
		var rp: Vector2 = Vector2(float(rd["x"]), float(rd["y"])) * PX_PER_M
		l_pts.append(lp)
		r_pts.append(rp)
		if i % 3 == 0:
			var out_dir: Vector2 = (rp - lp).normalized()
			canvas.draw_circle(lp - out_dir * 4.0, 3.2, Color(0.62, 0.68, 0.76))
			canvas.draw_circle(rp + out_dir * 4.0, 3.2, Color(0.62, 0.68, 0.76))

	canvas.draw_polyline(l_pts, Color(0.86, 0.90, 0.95, 0.88), 3.5)
	canvas.draw_polyline(r_pts, Color(0.86, 0.90, 0.95, 0.88), 3.5)

	for i in range(0, _spine.size() - 2, 4):
		var s0: Dictionary = _spine[i]
		var s2: Dictionary = _spine[i + 2]
		var a: Vector2 = Vector2(float(s0["x"]), float(s0["y"])) * PX_PER_M
		var b: Vector2 = Vector2(float(s2["x"]), float(s2["y"])) * PX_PER_M
		canvas.draw_line(a, b, Color(0.95, 0.74, 0.16, 0.72), 2.5)

	if show_racing_line and ideal_line.size() >= 2:
		for i in range(ideal_line.size() - 1):
			var p1: Dictionary = ideal_line[i]
			var p2: Dictionary = ideal_line[i + 1]
			var curv: float = absf(float(p2.get("curvature", 0.0)))
			var col: Color = Color(0.267, 0.867, 0.553, 0.52)
			if curv > 0.042:
				col = Color(0.95, 0.24, 0.20, 0.78)
			elif curv > 0.022:
				col = Color(0.96, 0.74, 0.15, 0.68)
			canvas.draw_line(
				Vector2(float(p1["x"]), float(p1["y"])) * PX_PER_M,
				Vector2(float(p2["x"]), float(p2["y"])) * PX_PER_M,
				col, 4.2
			)

	var fin: Dictionary = _track.get("finish", {})
	if not fin.is_empty():
		var fx: float = float(fin.get("x", 0.0)) * PX_PER_M
		var fy: float = float(fin.get("y", 0.0)) * PX_PER_M
		var nx: float = float(fin.get("nx", 0.0))
		var ny: float = float(fin.get("ny", 1.0))
		var hw: float = float(fin.get("halfW", 5.0)) * PX_PER_M
		var p_a: Vector2 = Vector2(fx - nx * hw, fy - ny * hw)
		var p_b: Vector2 = Vector2(fx + nx * hw, fy + ny * hw)
		for k in range(10):
			var u0: float = float(k) / 10.0
			var u1: float = float(k + 1) / 10.0
			canvas.draw_line(p_a.lerp(p_b, u0), p_a.lerp(p_b, u1), Color.WHITE if k % 2 == 0 else Color(0.08, 0.09, 0.12), 13.0)

	for chv in _chevrons_cache:
		var cp: Vector2 = (chv["pos"] as Vector2) * PX_PER_M
		var ca: float = float(chv["angle"])
		canvas.draw_set_transform(cp, ca, Vector2.ONE)
		canvas.draw_rect(Rect2(-8, -14, 16, 28), Color(0.92, 0.18, 0.16))
		canvas.draw_line(Vector2(-4, -8), Vector2(4, 0), Color.WHITE, 3.0)
		canvas.draw_line(Vector2(4, 0), Vector2(-4, 8), Color.WHITE, 3.0)
		canvas.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	for tr in _trees_cache:
		var tp: Vector2 = (tr["pos"] as Vector2) * PX_PER_M
		var rad: float = float(tr["r"])
		var sh: float = float(tr["shade"])
		canvas.draw_circle(tp + Vector2(6, 8), rad * 0.95, Color(0, 0, 0, 0.34))
		canvas.draw_circle(tp, rad, Color(0.14 * sh, 0.30 * sh, 0.20 * sh))
		canvas.draw_circle(tp - Vector2(rad * 0.16, rad * 0.16), rad * 0.62, Color(0.20 * sh, 0.42 * sh, 0.27 * sh))

func _build_ui() -> void:
	var ui := CanvasLayer.new()
	ui.layer = 10
	add_child(ui)

	var root := Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.theme = ThemeFactory.build_base_theme()
	ui.add_child(root)

	var sl_rect := ColorRect.new()
	sl_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
	sl_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_speed_mat = ShaderMaterial.new()
	_speed_mat.shader = ResourceLoader.load("res://shaders/speed_lines.gdshader") as Shader
	_speed_mat.set_shader_parameter("intensity", 0.0)
	sl_rect.material = _speed_mat
	root.add_child(sl_rect)

	var top := PanelContainer.new()
	top.position = Vector2(14, 10)
	top.size = Vector2(1252, 52)
	ThemeFactory.style_panel(top, Color(0.04, 0.055, 0.09, 0.92), ThemeFactory.CRIMSON if not _rival.is_empty() else ThemeFactory.CYAN, 10, 12, 6)
	root.add_child(top)

	var th := HBoxContainer.new()
	th.add_theme_constant_override("separation", 6)
	th.alignment = BoxContainer.ALIGNMENT_CENTER
	top.add_child(th)

	var back_b := Button.new()
	back_b.text = "◀ Arcade"
	ThemeFactory.style_button(back_b, ThemeFactory.TEXT_MUTED, false, 11, 8, 4)
	back_b.pressed.connect(func():
		AudioManager.silence_all_sfx()
		SceneManager.go_to("res://scenes/ArcadeBlacklist.tscn")
	)
	th.add_child(back_b)

	var hub_b := Button.new()
	hub_b.text = "◀ Taller"
	ThemeFactory.style_button(hub_b, ThemeFactory.TEXT_MUTED, false, 11, 8, 4)
	hub_b.pressed.connect(func():
		AudioManager.silence_all_sfx()
		SceneManager.go_to("res://scenes/WorkshopHub.tscn")
	)
	th.add_child(hub_b)

	th.add_child(ThemeFactory.make_pp_badge(int(_car_spec.get("pp", 400)), str(_car_spec.get("drivetrain", "fwd"))))

	_hud_top = ThemeFactory.make_label("", 12, Color.WHITE)
	_hud_top.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_hud_top.clip_text = true
	th.add_child(_hud_top)

	var touch_b := Button.new()
	touch_b.text = "Volante"
	ThemeFactory.style_button(touch_b, ThemeFactory.CYAN, false, 11, 7, 4)
	touch_b.pressed.connect(func():
		AudioManager.play_ui_click()
		if _touch != null:
			touch_b.text = _touch.cycle_steer_or_visibility()
	)
	th.add_child(touch_b)

	var cam_b := Button.new()
	cam_b.text = "[C] Touge"
	ThemeFactory.style_button(cam_b, ThemeFactory.PURPLE, false, 11, 7, 4)
	cam_b.pressed.connect(func(): _cycle_cam(cam_b))
	th.add_child(cam_b)

	var line_b := Button.new()
	line_b.text = "Trazada: ON"
	ThemeFactory.style_button(line_b, ThemeFactory.EMERALD, false, 11, 7, 4)
	line_b.pressed.connect(func():
		show_racing_line = not show_racing_line
		line_b.text = "Trazada: ON" if show_racing_line else "Trazada: OFF"
		_road_canvas.queue_redraw()
	)
	th.add_child(line_b)

	_gb_btn = Button.new()
	_gb_btn.text = "Caja: AT" if auto_gearbox else "Caja: MT"
	ThemeFactory.style_button(_gb_btn, ThemeFactory.AMBER, not auto_gearbox, 11, 8, 4)
	_gb_btn.pressed.connect(func():
		AudioManager.play_ui_click()
		auto_gearbox = not auto_gearbox
		SaveManager.data["settings"]["auto_gearbox"] = auto_gearbox
		SaveManager.save_game()
		_gb_btn.text = "Caja: AT" if auto_gearbox else "Caja: MT"
		ThemeFactory.style_button(_gb_btn, ThemeFactory.AMBER, not auto_gearbox, 11, 8, 4)
		if _touch != null:
			_touch.set_manual_mode_ui(not auto_gearbox)
	)
	th.add_child(_gb_btn)

	var free_b := Button.new()
	free_b.text = "Modo: LIBRE" if _is_free_roam else "Modo: META"
	ThemeFactory.style_button(free_b, ThemeFactory.EMERALD if _is_free_roam else ThemeFactory.TEXT_MUTED, _is_free_roam, 11, 7, 4)
	free_b.pressed.connect(func():
		AudioManager.play_ui_click()
		_is_free_roam = not _is_free_roam
		free_b.text = "Modo: LIBRE" if _is_free_roam else "Modo: META"
		ThemeFactory.style_button(free_b, ThemeFactory.EMERALD if _is_free_roam else ThemeFactory.TEXT_MUTED, _is_free_roam, 11, 7, 4)
	)
	th.add_child(free_b)

	var rst_b := Button.new()
	rst_b.text = "↻ [R]"
	ThemeFactory.style_button(rst_b, ThemeFactory.CYAN, false, 11, 7, 4)
	rst_b.pressed.connect(_reset_run)
	th.add_child(rst_b)

	_gap_banner = PanelContainer.new()
	_gap_banner.position = Vector2(430, 68)
	_gap_banner.size = Vector2(420, 32)
	_gap_banner.visible = not _rival.is_empty()
	ThemeFactory.style_panel(_gap_banner, Color(0.08, 0.04, 0.06, 0.92), ThemeFactory.CRIMSON, 8, 12, 4)
	_gap_lbl = ThemeFactory.make_label("", 12, ThemeFactory.AMBER, false, HORIZONTAL_ALIGNMENT_CENTER)
	_gap_banner.add_child(_gap_lbl)
	root.add_child(_gap_banner)

	_stage_banner = PanelContainer.new()
	_stage_banner.position = Vector2(360, 118)
	_stage_banner.size = Vector2(560, 82)
	_stage_banner.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ThemeFactory.style_panel(_stage_banner, Color(0.04, 0.055, 0.09, 0.92), ThemeFactory.AMBER, 10, 18, 10)
	var sb_v := VBoxContainer.new()
	sb_v.alignment = BoxContainer.ALIGNMENT_CENTER
	_stage_title_lbl = ThemeFactory.make_label("", 18, ThemeFactory.AMBER, false, HORIZONTAL_ALIGNMENT_CENTER)
	_stage_sub_lbl = ThemeFactory.make_label("", 22, Color.WHITE, false, HORIZONTAL_ALIGNMENT_CENTER)
	sb_v.add_child(_stage_title_lbl)
	sb_v.add_child(_stage_sub_lbl)
	_stage_banner.add_child(sb_v)
	root.add_child(_stage_banner)

	_cutin_card = PanelContainer.new()
	_cutin_card.position = Vector2(18, 74)
	_cutin_card.custom_minimum_size = Vector2(300, 68)
	_cutin_card.visible = false
	_cutin_card.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ThemeFactory.style_panel(_cutin_card, Color(0.05, 0.07, 0.12, 0.94), ThemeFactory.CYAN, 10, 10, 6)
	var ci_h := HBoxContainer.new()
	ci_h.add_theme_constant_override("separation", 10)
	_cutin_img = TextureRect.new()
	_cutin_img.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_cutin_img.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	_cutin_img.custom_minimum_size = Vector2(54, 54)
	ci_h.add_child(_cutin_img)
	_cutin_lbl = ThemeFactory.make_label("", 13, Color.WHITE, true)
	_cutin_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ci_h.add_child(_cutin_lbl)
	_cutin_card.add_child(ci_h)
	root.add_child(_cutin_card)

	_drift_lbl = ThemeFactory.make_label("", 22, ThemeFactory.PURPLE, false, HORIZONTAL_ALIGNMENT_CENTER)
	_drift_lbl.position = Vector2(450, 210)
	_drift_lbl.size = Vector2(380, 36)
	root.add_child(_drift_lbl)

	_minimap = MinimapWidget.new()
	_minimap.position = Vector2(1096, 72)
	_minimap.size = Vector2(170, 134)
	_minimap.has_rival = not _rival.is_empty()
	_minimap.has_ghost = _saved_ghost.size() > 1
	var pts := PackedVector2Array()
	var min_p := Vector2(INF, INF)
	var max_p := Vector2(-INF, -INF)
	for sp_var in _spine:
		var sp: Dictionary = sp_var
		var v := Vector2(float(sp["x"]), float(sp["y"]))
		pts.append(v)
		min_p.x = minf(min_p.x, v.x)
		min_p.y = minf(min_p.y, v.y)
		max_p.x = maxf(max_p.x, v.x)
		max_p.y = maxf(max_p.y, v.y)
	_minimap.track_pts = pts
	_minimap.bounds = Rect2(min_p, (max_p - min_p).max(Vector2(10, 10))).grow(16.0)
	root.add_child(_minimap)

	_gforce_widget = GForcePedalWidget.new()
	_gforce_widget.position = Vector2(18, 594)
	_gforce_widget.size = Vector2(154, 106)
	_gforce_widget.max_mu = float(_car_spec.get("mu", 0.95))
	root.add_child(_gforce_widget)

	_tach = TachometerWidget.new()
	_tach.position = Vector2(1084, 524)
	_tach.size = Vector2(182, 182)
	_tach.fade_temp = float(_car_spec.get("fadeTempC", 245.0))
	root.add_child(_tach)

	_touch = TouchControls.new()
	_touch.shift_up_requested.connect(func(): _shift_gear(1))
	_touch.shift_down_requested.connect(func(): _shift_gear(-1))
	root.add_child(_touch)
	_touch.set_manual_mode_ui(not auto_gearbox)

	_finish_modal = ColorRect.new()
	_finish_modal.set_anchors_preset(Control.PRESET_FULL_RECT)
	_finish_modal.color = Color(0.02, 0.03, 0.05, 0.86)
	_finish_modal.visible = false
	ui.add_child(_finish_modal)

func _cycle_cam(btn: Button = null) -> void:
	cam_mode = (cam_mode + 1) % 3
	var names: Array[String] = ["Touge", "Cercana GT", "Aérea"]
	if btn != null:
		btn.text = "[C] " + names[cam_mode]

func _trigger_cutin(text: String, mood_or_rival: String, accent: Color) -> void:
	if _cutin_cooldown > 0.0:
		return
	_cutin_cooldown = 3.2
	ThemeFactory.style_panel(_cutin_card, Color(0.05, 0.07, 0.12, 0.95), accent, 10, 10, 6)
	if mood_or_rival == "rival" and not _rival.is_empty():
		_cutin_img.texture = GameData.get_client_texture(str(_rival.get("portraitKey", "client_lucas")))
	else:
		_cutin_img.texture = GameData.get_mentor_texture(mood_or_rival)
	_cutin_lbl.text = text
	_cutin_card.visible = true
	_cutin_card.modulate.a = 1.0
	var tw := create_tween()
	tw.tween_interval(1.7)
	tw.tween_property(_cutin_card, "modulate:a", 0.0, 0.35)
	tw.tween_callback(func(): _cutin_card.visible = false)

func _reset_run() -> void:
	var st: Dictionary = _track.get("start", {"cx": 18.0, "cy": 120.0, "theta": -PI * 0.5})
	pos_m = Vector2(float(st.get("cx", 18.0)), float(st.get("cy", 120.0)))
	theta = float(st.get("theta", -PI * 0.5))
	vel_m = Vector2.ZERO
	prev_vel_m = Vector2.ZERO
	steer_rad = 0.0
	gear_idx = 0
	drive_state = 1
	_rev_engage_hold = 0.0
	rpm = float(_car_spec.get("idleRpm", 800.0))
	boost = 0.0
	brake_temp_c = 80.0
	timer_s = 0.0
	finished = false
	drift_score = 0
	drift_combo = 0
	drift_mult = 1.0
	_last_spine_idx = 0
	_countdown_t = 0.0 if _is_free_roam else 1.8
	_last_count_int = 4
	_cutin_cooldown = 0.0
	_wall_hit_cd = 0.0
	_was_behind_rival = true
	_recorded_ghost.clear()
	_ghost_sample_accum = 0.0
	_skid_l.clear_points()
	_skid_r.clear_points()
	_rival_dist = 13.0
	_rival_finished = false
	_finish_modal.visible = false

	if not _rival.is_empty():
		_update_rival(0.0)
	_update_personal_ghost(0.0)

	_stage_banner.visible = not _is_free_roam
	_stage_banner.modulate.a = 1.0
	if not _rival.is_empty():
		_stage_title_lbl.text = "BLACKLIST #%d · %s" % [int(_rival.get("blacklistRank", 5)), str(_rival.get("name", ""))]
		_gap_lbl.text = "VS %s   ·   ▼ PERSIGUIENDO (%.1f m)" % [str(_rival.get("name", "")), _rival_dist]
	else:
		_stage_title_lbl.text = "STAGE TOUGE · " + str(_track.get("title", ""))
	_stage_sub_lbl.text = "● ● ●  PREPARADO"
	_hud_top.text = "%s  ·  00.00s  ·  %s  ·  Pendiente: %s  ·  Frenos: %d°C" % [
		str(_track.get("shortTitle", "")),
		"PASEO LIBRE" if _is_free_roam else ("MODO DRIFT" if _is_drift else "Sector 1/3"),
		str(_track.get("slopeSummary", "0%")),
		int(brake_temp_c),
	]
	if _minimap != null:
		_minimap.player_pos = pos_m
		_minimap.rival_pos = _rival_pos_m
		_minimap.queue_redraw()

	_sync_nodes(true)

## Full sequential shifting supporting Reverse (R) <-> Neutral (N) <-> 1..6!
func _shift_gear(delta_g: int) -> void:
	var gears: Array = _car_spec.get("gearMaxKmh", [45, 80, 115, 150, 185])
	# Switching gear manually automatically enables Manual Transmission (MT)!
	if auto_gearbox:
		auto_gearbox = false
		SaveManager.data["settings"]["auto_gearbox"] = false
		if _gb_btn != null:
			_gb_btn.text = "Caja: MT"
			ThemeFactory.style_button(_gb_btn, ThemeFactory.AMBER, true, 11, 8, 4)
		if _touch != null:
			_touch.set_manual_mode_ui(true)

	if delta_g > 0:
		if drive_state == -1:
			drive_state = 0
			AudioManager.play_gear_shift(false)
		elif drive_state == 0:
			drive_state = 1
			gear_idx = 0
			AudioManager.play_gear_shift(false)
		elif gear_idx < gears.size() - 1:
			gear_idx += 1
			AudioManager.play_gear_shift(false)
	elif delta_g < 0:
		if drive_state == 1:
			if gear_idx > 0:
				if rpm > float(_car_spec.get("redlineRpm", 6500.0)) * 0.62:
					_car_node.trigger_backfire()
				gear_idx -= 1
				AudioManager.play_gear_shift(false)
			elif vel_m.length() < 6.0:
				drive_state = 0
				AudioManager.play_gear_shift(false)
		elif drive_state == 0:
			if vel_m.length() < 4.5:
				drive_state = -1
				AudioManager.play_gear_shift(true)

func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("shift_up"):
		_shift_gear(1)
	elif event.is_action_pressed("shift_down"):
		_shift_gear(-1)
	elif event is InputEventKey and event.pressed and not event.echo:
		if event.keycode == KEY_R:
			_reset_run()
		elif event.keycode == KEY_C:
			_cycle_cam()
		elif event.keycode == KEY_M:
			if _gb_btn != null:
				_gb_btn.pressed.emit()

func _physics_process(delta: float) -> void:
	if finished:
		return
	if _cutin_cooldown > 0.0:
		_cutin_cooldown -= delta
	if _wall_hit_cd > 0.0:
		_wall_hit_cd -= delta

	var kb_st: float = Input.get_axis("drive_left", "drive_right")
	var tch_st: float = _touch.steer_input if _touch != null else 0.0
	var steer_in: float = clampf(kb_st if absf(kb_st) > 0.05 else tch_st, -1.0, 1.0)
	var throttle: float = clampf(Input.get_action_strength("drive_accel") + (_touch.accel_input if _touch != null else 0.0), 0.0, 1.0)
	var brake: float = clampf(Input.get_action_strength("drive_brake") + (_touch.brake_input if _touch != null else 0.0), 0.0, 1.0)
	var handbrake: bool = Input.is_action_pressed("drive_handbrake") or (_touch != null and _touch.handbrake_pressed)

	var idle_rpm: float = float(_car_spec.get("idleRpm", 800.0))
	var redline: float = float(_car_spec.get("redlineRpm", 6500.0))

	# Keep G-Circle and Tachometer 100% unobstructed when mobile touch wheel/pedals are visible!
	if _touch != null:
		if _gforce_widget != null:
			_gforce_widget.visible = not _touch.visible
		if _tach != null:
			_tach.position = Vector2(1090, 214) if _touch.visible else Vector2(1084, 524)

	if _countdown_t > 0.0:
		_countdown_t -= delta
		var c_int: int = int(ceil(_countdown_t * 1.67))
		if c_int != _last_count_int and c_int >= 1 and c_int <= 3:
			_last_count_int = c_int
			_stage_sub_lbl.text = "● ".repeat(4 - c_int) + "  %d..." % c_int
			AudioManager.play_countdown_beep(false)
		rpm = lerpf(rpm, lerpf(idle_rpm, redline * 0.85, throttle), delta * 7.0)
		AudioManager.update_engine(rpm, throttle, 0.0, 0.0, 0.0, redline, false)
		if _countdown_t <= 0.0:
			_stage_sub_lbl.text = "▶ ¡LARGADA / GO!"
			AudioManager.play_countdown_beep(true)
			var tw := create_tween()
			tw.tween_interval(0.65)
			tw.tween_property(_stage_banner, "modulate:a", 0.0, 0.35)
			tw.tween_callback(func(): _stage_banner.visible = false)
		_tach.rpm = rpm
		_tach.redline = redline
		_tach.is_manual = not auto_gearbox
		_tach.queue_redraw()
		return

	timer_s += delta

	var max_steer: float = deg_to_rad(float(_car_spec.get("maxSteerDeg", 35.0)))
	steer_rad = lerpf(steer_rad, steer_in * max_steer, delta * 9.2)

	var fwd := Vector2(cos(theta), sin(theta))
	var right := Vector2(-fwd.y, fwd.x)
	var v_long: float = vel_m.dot(fwd)
	var v_lat: float = vel_m.dot(right)
	var speed_ms: float = vel_m.length()
	var speed_kmh: float = absf(v_long) * 3.6
	if _touch != null:
		_touch.current_speed_abs = speed_ms

	var gear_max: Array = _car_spec.get("gearMaxKmh", [45.0, 80.0, 115.0, 150.0, 185.0])
	var gear_labels: Array = _car_spec.get("gears", ["1", "2", "3", "4", "5"])

	# Automatic Transmission + Crash-Escape Reverse Assist
	if auto_gearbox:
		if drive_state == 1:
			if v_long <= 0.45 and brake > 0.25 and throttle < 0.1:
				_rev_engage_hold += delta
				if _rev_engage_hold >= 0.10:
					drive_state = -1
					AudioManager.play_gear_shift(true)
			else:
				_rev_engage_hold = 0.0
				if speed_kmh > float(gear_max[gear_idx]) * 0.90 and gear_idx < gear_max.size() - 1:
					gear_idx += 1
					AudioManager.play_gear_shift(false)
				elif gear_idx > 0 and speed_kmh < float(gear_max[gear_idx - 1]) * 0.68:
					gear_idx -= 1
					AudioManager.play_gear_shift(false)
		elif drive_state == -1:
			if throttle > 0.20 and brake < 0.1:
				if v_long >= -0.45:
					drive_state = 1
					gear_idx = 0
					_rev_engage_hold = 0.0
					AudioManager.play_gear_shift(false)
	else:
		# Manual Gearbox (MT): Also allow quick crash-escape reverse if stopped against wall holding Brake/R for 0.30s!
		if drive_state == 1 and gear_idx == 0 and absf(v_long) < 0.35 and brake > 0.45 and throttle < 0.05:
			_rev_engage_hold += delta
			if _rev_engage_hold >= 0.30:
				drive_state = -1
				_rev_engage_hold = 0.0
				AudioManager.play_gear_shift(true)
		else:
			_rev_engage_hold = 0.0

	# Compute realistic RPM per gear (including Manual Rev-Limiter & Neutral free-revving!)
	var cur_g_max: float = 36.0 if drive_state == -1 else maxf(25.0, float(gear_max[gear_idx]))
	if drive_state == 0:
		rpm = lerpf(rpm, lerpf(idle_rpm, redline * 1.01, throttle), delta * 9.5)
	else:
		var wheel_rpm: float = lerpf(idle_rpm, redline, speed_kmh / cur_g_max)
		if speed_kmh < 8.0 and throttle > 0.1:
			wheel_rpm = maxf(wheel_rpm, idle_rpm + throttle * 1650.0) # Clutch slip launch feel
		rpm = clampf(wheel_rpm, idle_rpm, redline * 1.02)

	var lag: float = float(_car_spec.get("turboLagSec", 0.0))
	if drive_state == 1 and (bool(_car_spec.get("hasTurboWhistle", false)) or float(_car_spec.get("boostMapPct", 0.0)) > 2.0):
		var target_b: float = throttle * smoothstep(2500.0, 4100.0, rpm)
		boost = move_toward(boost, target_b, delta / maxf(0.14, lag if lag > 0.0 else 0.25))
	else:
		boost = move_toward(boost, 0.0, delta * 5.0)

	if prev_throttle > 0.68 and throttle < 0.16:
		if boost > 0.35:
			AudioManager.play_bov_pssh()
			boost *= 0.25
		if rpm > redline * 0.74:
			_car_node.trigger_backfire()
	prev_throttle = throttle

	# Nearest spine lookup (full scan fallback if far so reversing / U-turns never lose track!)
	var best_idx: int = _last_spine_idx
	var best_d2: float = INF
	var lo: int = 0 if _is_free_roam else maxi(0, _last_spine_idx - 22)
	var hi: int = (_spine.size() - 1) if _is_free_roam else mini(_spine.size() - 1, _last_spine_idx + 28)
	for i in range(lo, hi + 1):
		var sp: Dictionary = _spine[i]
		var d2: float = pos_m.distance_squared_to(Vector2(float(sp["x"]), float(sp["y"])))
		if d2 < best_d2:
			best_d2 = d2
			best_idx = i
	_last_spine_idx = best_idx

	var cur_sp: Dictionary = _spine[best_idx] if _spine.size() > 0 else {}
	grade_pct = float(cur_sp.get("gradePct", 0.0))
	var grade_force: float = -9.81 * (grade_pct / 100.0)

	# Torque acceleration + Manual Rev-Limiter Cut + Reverse Drive!
	var tq_ratio: float = GameData.evaluate_torque_at_rpm(rpm, _car_spec) / maxf(100.0, float(_car_spec.get("torqueNm", 200.0)))
	var peak_acc: float = float(_car_spec.get("peakAccelMs2", 5.5))
	# Gear ratio torque multiplication: lower gears pull harder, stalling high gear uphill feels real in Manual!
	var gear_torque_mul: float = lerpf(1.18, 0.76, float(gear_idx) / maxf(1.0, float(gear_max.size() - 1)))
	var hit_limiter: bool = (not auto_gearbox) and drive_state == 1 and speed_kmh >= cur_g_max * 0.99
	var is_drafting: bool = false

	if not _rival.is_empty() and drive_state == 1:
		var dist_rv: float = pos_m.distance_to(_rival_pos_m)
		var to_rv: Vector2 = (_rival_pos_m - pos_m).normalized()
		if dist_rv < 18.0 and dist_rv > 4.2 and fwd.dot(to_rv) > 0.82 and speed_kmh > 65.0:
			is_drafting = true
			_trigger_cutin("◆ ¡SUCCIÓN / SLIPSTREAM!\nGanando velocidad tras el rival", "point", ThemeFactory.CYAN)

	var fade_temp: float = float(_car_spec.get("fadeTempC", 245.0))
	var cool_mul: float = float(_car_spec.get("coolMul", 1.0))
	if brake > 0.1 and speed_ms > 2.0:
		brake_temp_c = minf(fade_temp + 130.0, brake_temp_c + brake * 38.0 * delta)
	else:
		brake_temp_c = maxf(70.0, brake_temp_c - (12.0 + speed_ms * 0.36) * cool_mul * delta)
	var fade_mul: float = clampf(1.0 - maxf(0.0, brake_temp_c - fade_temp) / 220.0, 0.55, 1.0)
	var brake_decel: float = float(_car_spec.get("brakeDecel", 8.6)) * fade_mul

	# Longitudinal integration supporting Forward (1..6), Neutral (N), AND Reverse (R)!
	if drive_state == 1:
		var eff_acc: float = 0.0 if hit_limiter else (throttle * peak_acc * tq_ratio * gear_torque_mul * (1.0 + boost * 0.22) * (1.14 if is_drafting else 1.0))
		# Engine braking when off-throttle in manual lower gears!
		var eng_brk: float = (0.8 + (1.0 - float(gear_idx) / 5.0) * 1.4) if throttle < 0.05 else 0.0
		v_long += (eff_acc + grade_force) * delta
		if eng_brk > 0.0 and v_long > 0.5:
			v_long = move_toward(v_long, 0.0, eng_brk * delta)
		if brake > 0.05:
			v_long = move_toward(v_long, 0.0, brake * brake_decel * delta)
		v_long = clampf(v_long, -2.0, float(gear_max[gear_max.size() - 1]) / 3.6)
	elif drive_state == 0:
		v_long += grade_force * delta
		if brake > 0.05:
			v_long = move_toward(v_long, 0.0, brake * brake_decel * delta)
	elif drive_state == -1:
		# Reverse driving: in AT, holding Brake/R reverses; in MT, Gas reverses (or Brake/R if Gas isn't pressed!)
		var rev_cmd: float = brake if auto_gearbox else (throttle if throttle > 0.05 else brake)
		var brk_cmd: float = throttle if auto_gearbox else (brake if throttle > 0.05 else 0.0)
		if brk_cmd > 0.05:
			v_long = move_toward(v_long, 0.0, brk_cmd * brake_decel * delta)
		elif rev_cmd > 0.05:
			v_long = move_toward(v_long, -10.5 * rev_cmd, peak_acc * 0.85 * delta)
		else:
			v_long = move_toward(v_long, 0.0, 2.5 * delta)

	if handbrake:
		v_long = move_toward(v_long, 0.0, 5.2 * delta)
	v_long -= v_long * (0.012 + 0.00025 * absf(v_long)) * delta * 6.0

	var mu: float = float(_car_spec.get("mu", 0.93))
	var turn_resp: float = float(_car_spec.get("turnResponse", 7.0))
	var oversteer: float = float(_car_spec.get("oversteerBias", 0.0))
	var yaw_rate: float = (v_long / maxf(2.0, float(_car_spec.get("wheelbase", 2.6)))) * tan(steer_rad) * (0.68 + turn_resp * 0.055)
	if handbrake:
		yaw_rate *= 1.48
	theta = Geometry2DHelper.normalize_angle(theta + yaw_rate * delta)

	var lat_grip: float = mu * 10.6 * (0.28 if handbrake else (0.66 if absf(slip_deg) > 15.0 and throttle > 0.5 and oversteer > 0.08 else 1.0))
	v_lat = move_toward(v_lat, 0.0, lat_grip * delta)

	var new_fwd := Vector2(cos(theta), sin(theta))
	var new_right := Vector2(-new_fwd.y, new_fwd.x)
	vel_m = new_fwd * v_long + new_right * v_lat
	pos_m += vel_m * delta

	var dv: Vector2 = (vel_m - prev_vel_m) / maxf(0.004, delta)
	prev_vel_m = vel_m
	long_g_smooth = lerpf(long_g_smooth, dv.dot(new_fwd) / 9.81, delta * 8.0)
	lat_g_smooth = lerpf(lat_g_smooth, dv.dot(new_right) / 9.81, delta * 8.0)

	# WALL-SLIDING GUARDRAIL COLLISION (never traps reverse or steering!)
	var half_w: float = float(_track.get("roadWidth", 10.0)) * 0.5
	var center_p := Vector2(float(cur_sp.get("x", pos_m.x)), float(cur_sp.get("y", pos_m.y)))
	var nrm := Vector2(float(cur_sp.get("nx", 0.0)), float(cur_sp.get("ny", 1.0)))
	var lat_off: float = (pos_m - center_p).dot(nrm)

	if _curb_indices.has(best_idx) and absf(lat_off) > half_w * 0.72 and speed_kmh > 72.0:
		_shake = maxf(_shake, 2.2)
		_trigger_cutin("★ ¡ATAQUE AL PIANO / GUTTER CLIP!\nRotación máxima en el vértice", "proud", ThemeFactory.AMBER)

	var wall_limit: float = half_w - 0.78
	if absf(lat_off) > wall_limit:
		var side_s: float = signf(lat_off)
		var out_nrm: Vector2 = nrm * side_s
		pos_m = center_p + nrm * (side_s * (wall_limit - 0.04))
		var out_spd: float = vel_m.dot(out_nrm)
		if out_spd > 0.0:
			vel_m -= out_nrm * out_spd * 1.12
			vel_m *= 0.88
			if out_spd > 1.8 and _wall_hit_cd <= 0.0:
				_wall_hit_cd = 0.45
				_shake = 7.0
				drift_combo = 0
				drift_mult = 1.0
				_car_node.trigger_hit_flash()
				AudioManager.play_metal_hit(clampf(out_spd / 12.0, 0.28, 0.85))

	# Drift scoring & skidmarks (only when actually moving above 5 m/s so stopped crashes NEVER screech!)
	slip_deg = rad_to_deg(atan2(v_lat, maxf(1.5, absf(v_long)))) if speed_ms > 2.5 else 0.0
	var slipping: bool = drive_state == 1 and absf(slip_deg) > 11.0 and speed_ms > 5.5
	if slipping:
		_drift_bank_timer = 1.4
		drift_mult = minf(5.0, drift_mult + delta * 0.48)
		drift_combo += int(absf(slip_deg) * speed_ms * delta * 1.45 * drift_mult)
		_add_skidmark(new_fwd, new_right)
		if drift_mult >= 2.6:
			_trigger_cutin("▲ ¡DERRAPE CONTROLADO x%.1f!\nÁngulo limpio en apoyo" % drift_mult, "proud", ThemeFactory.PURPLE)
	else:
		_skid_gap = true
		if _drift_bank_timer > 0.0:
			_drift_bank_timer -= delta
			if _drift_bank_timer <= 0.0 and drift_combo > 0:
				drift_score += drift_combo
				drift_combo = 0
				drift_mult = 1.0

	var disp_gear: String = "R" if drive_state == -1 else ("N" if drive_state == 0 else str(gear_labels[gear_idx]))
	_car_node.steer_angle_rad = steer_rad
	_car_node.braking = (brake > 0.1 and drive_state != -1) or handbrake
	_car_node.reversing = (drive_state == -1)
	_car_node.slip_amount = clampf((absf(slip_deg) - 9.0) / 28.0, 0.0, 1.0) if speed_ms > 3.5 else 0.0
	_car_node.brake_heat_ratio = clampf((brake_temp_c - 130.0) / 210.0, 0.0, 1.0)
	_car_node.slipstream_active = is_drafting
	var active_thr: float = (brake if auto_gearbox else maxf(throttle, brake)) if drive_state == -1 else throttle
	AudioManager.update_engine(rpm, active_thr, _car_node.slip_amount, boost, 0.0, redline, drive_state == -1)

	if not _is_free_roam:
		_ghost_sample_accum += delta
		if _ghost_sample_accum >= 0.10:
			_ghost_sample_accum = 0.0
			_recorded_ghost.append({"t": snappedf(timer_s, 0.01), "x": snappedf(pos_m.x, 0.02), "y": snappedf(pos_m.y, 0.02), "a": snappedf(theta, 0.005)})
		_update_personal_ghost(timer_s)

	if not _rival.is_empty():
		_update_rival(delta)
		var player_dist: float = float(cur_sp.get("dist", 0.0))
		var gap_m: float = player_dist - _rival_dist
		if _was_behind_rival and gap_m > 2.5:
			_was_behind_rival = false
			_trigger_cutin("★ ¡ADELANTAMIENTO EN EL PASO!\n" + str(_rival.get("name", "")) + ": '¡¿Por esa línea?!'", "rival", ThemeFactory.EMERALD)
		elif gap_m < -3.0:
			_was_behind_rival = true
		_gap_lbl.text = "VS %s   ·   %s (%.1f m)" % [
			str(_rival.get("name", "")),
			"▲ LIDERANDO" if gap_m >= 0.0 else "▼ PERSIGUIENDO",
			absf(gap_m),
		]

	var sl_int: float = clampf((speed_kmh - 92.0) / 105.0 + _car_node.slip_amount * 0.45, 0.0, 0.95)
	_speed_mat.set_shader_parameter("intensity", sl_int)

	_sync_nodes(false)

	_hud_top.text = "%s  ·  %05.2fs  ·  %s  ·  Pendiente: %+.0f%%  ·  Frenos: %d°C" % [
		str(_track.get("shortTitle", "")), timer_s,
		"PASEO LIBRE (%d pts)" % (drift_score + drift_combo) if _is_free_roam else ("DRIFT: %d pts" % (drift_score + drift_combo) if _is_drift else "Sector %d/3" % clampi(1 + int(float(_last_spine_idx) / maxf(1.0, float(_spine.size())) * 3.0), 1, 3)),
		grade_pct, int(brake_temp_c),
	]
	_drift_lbl.text = ("DRIFT +%d  [x%.1f]" % [drift_combo, drift_mult]) if drift_combo > 0 else ""

	_tach.rpm = rpm
	_tach.redline = redline
	_tach.gear_str = disp_gear
	_tach.is_manual = not auto_gearbox
	_tach.speed_kmh = speed_ms * 3.6
	_tach.boost = boost
	_tach.brake_temp = brake_temp_c
	_tach.queue_redraw()

	_gforce_widget.lat_g = lat_g_smooth
	_gforce_widget.long_g = long_g_smooth
	_gforce_widget.throttle_in = throttle
	_gforce_widget.brake_in = brake
	_gforce_widget.steer_norm = steer_rad / maxf(0.1, max_steer)
	_gforce_widget.queue_redraw()

	_minimap.player_pos = pos_m
	_minimap.rival_pos = _rival_pos_m
	_minimap.queue_redraw()

	var fin_idx: int = int((_track.get("finish", {}) as Dictionary).get("spineIdx", _spine.size() - 6))
	if not _is_free_roam and _last_spine_idx >= fin_idx and timer_s > 3.0:
		_finish_run()

func _update_personal_ghost(t_now: float) -> void:
	if _saved_ghost.size() < 2 or _personal_ghost_node == null:
		return
	_personal_ghost_node.visible = true
	var idx: int = clampi(int(t_now / 0.10), 0, _saved_ghost.size() - 2)
	var f0: Dictionary = _saved_ghost[idx]
	var f1: Dictionary = _saved_ghost[idx + 1]
	var t0: float = float(f0.get("t", idx * 0.10))
	var t1: float = maxf(t0 + 0.01, float(f1.get("t", (idx + 1) * 0.10)))
	var u: float = clampf((t_now - t0) / (t1 - t0), 0.0, 1.0)
	var gp: Vector2 = Vector2(float(f0["x"]), float(f0["y"])).lerp(Vector2(float(f1["x"]), float(f1["y"])), u)
	_personal_ghost_node.position = gp * PX_PER_M
	_personal_ghost_node.rotation = lerp_angle(float(f0["a"]), float(f1["a"]), u)
	if _minimap != null:
		_minimap.ghost_pos = gp

func _add_skidmark(fwd: Vector2, right: Vector2) -> void:
	var rear_off: float = -float(_car_spec.get("length", 4.5)) * 0.34
	var half_tr: float = float(_car_spec.get("track", 1.54)) * 0.48
	var wl: Vector2 = (pos_m + fwd * rear_off - right * half_tr) * PX_PER_M
	var wr: Vector2 = (pos_m + fwd * rear_off + right * half_tr) * PX_PER_M
	if _skid_gap and _skid_l.get_point_count() > 280:
		_skid_l.remove_point(0)
		_skid_r.remove_point(0)
	_skid_l.add_point(wl)
	_skid_r.add_point(wr)
	_skid_gap = false

func _update_rival(delta: float) -> void:
	var ideal: Array = _track.get("idealLine", [])
	if ideal.size() < 2 or _rival_finished:
		return
	var pace: float = float(_rival.get("aiPaceFactor", 0.90))
	var idx: int = 0
	for i in range(ideal.size()):
		var pt_i: Dictionary = ideal[i]
		if float(pt_i.get("dist", 0.0)) >= _rival_dist:
			idx = i
			break
		idx = i
	var pt: Dictionary = ideal[idx]
	var curv: float = absf(float(pt.get("curvature", 0.0)))
	var target_spd: float = clampf((36.0 - curv * 480.0) * pace, 13.0, 44.0)
	_rival_dist += target_spd * delta
	_rival_pos_m = Vector2(float(pt["x"]), float(pt["y"]))
	_rival_theta = float(pt.get("angle", 0.0))
	if _rival_node != null:
		_rival_node.position = _rival_pos_m * PX_PER_M
		_rival_node.rotation = _rival_theta
		_rival_node.braking = curv > 0.032
	if idx >= ideal.size() - 6 and delta > 0.0:
		_rival_finished = true

func _sync_nodes(instant: bool) -> void:
	_car_node.position = pos_m * PX_PER_M
	_car_node.rotation = theta
	var look_mul: float = 4.2 if cam_mode == 0 else (2.4 if cam_mode == 1 else 5.5)
	var look: Vector2 = vel_m.normalized() * clampf(vel_m.length() * look_mul, 0.0, 145.0)
	var base_zoom: float = 1.05 if cam_mode == 0 else (1.32 if cam_mode == 1 else 0.64)
	var zoom_f: float = clampf(lerpf(base_zoom, base_zoom * 0.72, vel_m.length() / 45.0), 0.50, 1.38)
	if instant:
		_camera.position = _car_node.position
		_camera.zoom = Vector2(base_zoom, base_zoom)
	else:
		_camera.position = _camera.position.lerp(_car_node.position + look, 0.14)
		_camera.zoom = _camera.zoom.lerp(Vector2(zoom_f, zoom_f), 0.08)
	if _shake > 0.1:
		_camera.offset = Vector2(randf_range(-_shake, _shake), randf_range(-_shake, _shake))
		_shake = lerpf(_shake, 0.0, 0.18)
	else:
		_camera.offset = Vector2.ZERO

func _finish_run() -> void:
	finished = true
	drift_score += drift_combo
	drift_combo = 0
	AudioManager.stop_engine()
	AudioManager.play_success_chime()

	var recs: Dictionary = SaveManager.data.get("touge_records", {})
	var prev_best: float = float((recs.get(_track_id, {}) as Dictionary).get("best_time", 99999.0))
	if prev_best <= 0.0:
		prev_best = 99999.0
	var is_new_pb: bool = timer_s < prev_best
	if is_new_pb and _recorded_ghost.size() >= 6:
		SaveManager.save_personal_ghost(_track_id, _recorded_ghost)
		_saved_ghost = _recorded_ghost.duplicate(true)

	var medal: String = "bronze"
	var won_rival: bool = not _rival.is_empty() and not _rival_finished
	if _is_drift:
		var td: Dictionary = _track.get("targetDriftPts", {"gold": 3000, "silver": 1800, "bronze": 800})
		medal = "gold" if drift_score >= int(td["gold"]) else ("silver" if drift_score >= int(td["silver"]) else "bronze")
	else:
		var tt: Dictionary = _track.get("targetTimesSec", {"gold": 15.0, "silver": 18.0, "bronze": 24.0})
		medal = "gold" if timer_s <= float(tt["gold"]) else ("silver" if timer_s <= float(tt["silver"]) else "bronze")

	SaveManager.set_touge_record(_track_id, timer_s, medal, drift_score)
	if won_rival:
		var uv_dict: Dictionary = _rival.get("unlockVisual", {})
		SaveManager.mark_rival_defeated(str(_rival["id"]), int(_rival.get("cashPrize", 220)), uv_dict)
	else:
		SaveManager.add_parking_bonus(int(_track.get("cashReward", 90)), 3)

	_show_finish(medal, won_rival, is_new_pb)

func _show_finish(medal: String, won_rival: bool, is_new_pb: bool) -> void:
	for ch in _finish_modal.get_children():
		ch.queue_free()
	_finish_modal.visible = true

	var col: Color = ThemeFactory.AMBER if (medal == "gold" or won_rival) else ThemeFactory.CYAN
	var pc := PanelContainer.new()
	pc.anchor_left = 0.5
	pc.anchor_top = 0.5
	pc.anchor_right = 0.5
	pc.anchor_bottom = 0.5
	pc.offset_left = -310
	pc.offset_right = 310
	pc.offset_top = -190
	pc.offset_bottom = 190
	ThemeFactory.style_panel(pc, ThemeFactory.BG_DARK, col, 16, 26, 22)
	_finish_modal.add_child(pc)

	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 10)
	pc.add_child(v)

	var title: String = ("★ ¡JEFE DERROTADO: %s!" % str(_rival.get("name", ""))) if won_rival else ("◆ META · LICENCIA %s" % medal.to_upper())
	v.add_child(ThemeFactory.make_label(title, 22, col, true, HORIZONTAL_ALIGNMENT_CENTER))
	var pb_tag: String = "  [★ NUEVO RÉCORD + FANTASMA GUARDADO]" if is_new_pb else ""
	v.add_child(ThemeFactory.make_label("Tiempo: %.2fs%s   ·   Drift: %d pts" % [timer_s, pb_tag, drift_score], 14, Color.WHITE, true, HORIZONTAL_ALIGNMENT_CENTER))

	if won_rival:
		var uv: Dictionary = _rival.get("unlockVisual", {})
		v.add_child(ThemeFactory.make_label(str(_rival.get("winQuote", "")), 12, ThemeFactory.TEXT_MUTED, true, HORIZONTAL_ALIGNMENT_CENTER))
		v.add_child(ThemeFactory.make_label("Trofeo Desbloqueado en Garaje: %s  +  $%d" % [str(uv.get("label", "")), int(_rival.get("cashPrize", 0))], 14, ThemeFactory.EMERALD, true, HORIZONTAL_ALIGNMENT_CENTER))
	elif not _rival.is_empty():
		v.add_child(ThemeFactory.make_label(str(_rival.get("loseQuote", "El rival cruzó primero. Ajusta tu relación de caja o neumáticos en el Banco Dyno.")), 12, ThemeFactory.CRIMSON, true, HORIZONTAL_ALIGNMENT_CENTER))

	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 10)
	v.add_child(row)

	var re := Button.new()
	re.text = "↻ Correr contra tu Fantasma"
	re.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_button(re, ThemeFactory.CYAN, false, 13, 12, 10)
	re.pressed.connect(func():
		_minimap.has_ghost = _saved_ghost.size() > 1
		_reset_run()
		AudioManager.start_engine()
	)
	row.add_child(re)

	var arc := Button.new()
	arc.text = "◆ Licencias / Blacklist"
	arc.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_button(arc, ThemeFactory.PURPLE, false, 13, 12, 10)
	arc.pressed.connect(func(): SceneManager.go_to("res://scenes/ArcadeBlacklist.tscn"))
	row.add_child(arc)

	var hub := Button.new()
	hub.text = "▶ Taller"
	hub.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_button(hub, ThemeFactory.AMBER, true, 13, 12, 10)
	hub.pressed.connect(func(): SceneManager.go_to("res://scenes/WorkshopHub.tscn"))
	row.add_child(hub)
