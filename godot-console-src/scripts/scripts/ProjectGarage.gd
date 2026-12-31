extends Control

class TurntableStage extends Control:
	var spin_angle: float = 0.0
	var rev_pulse: float = 0.0
	var accent_col: Color = ThemeFactory.CYAN

	func _draw() -> void:
		var w: float = size.x
		var h: float = size.y
		if w <= 4.0 or h <= 4.0:
			return

		# Deep showroom studio backdrop
		draw_rect(Rect2(0.0, 0.0, w, h), Color(0.032, 0.044, 0.072, 0.99))

		# Subtle horizon band & studio floor gridlines
		var horizon_y: float = h * 0.24
		draw_rect(Rect2(0.0, 0.0, w, horizon_y), Color(0.022, 0.030, 0.052, 0.95))
		draw_line(Vector2(0.0, horizon_y), Vector2(w, horizon_y), Color(0.20, 0.30, 0.46, 0.40), 1.0)

		var grid_col: Color = Color(0.16, 0.24, 0.36, 0.18)
		for row_i: int in range(1, 5):
			var gy: float = lerpf(horizon_y, h, float(row_i) / 4.5)
			draw_line(Vector2(0.0, gy), Vector2(w, gy), grid_col, 1.0)
		var cx: float = w * 0.50
		for col_i: int in range(-4, 5):
			var top_x: float = cx + float(col_i) * 58.0
			var bot_x: float = cx + float(col_i) * 112.0
			draw_line(Vector2(top_x, horizon_y), Vector2(bot_x, h), grid_col, 1.0)

		# Overhead showroom spotlight cones
		var spot_alpha: float = 0.048 + rev_pulse * 0.045
		var spot_col: Color = Color(accent_col.r, accent_col.g, accent_col.b, spot_alpha)
		var cone_l: PackedVector2Array = PackedVector2Array([
			Vector2(w * 0.22, 0.0),
			Vector2(w * 0.34, 0.0),
			Vector2(cx + 120.0, h * 0.86),
			Vector2(cx - 195.0, h * 0.86),
		])
		var cone_r: PackedVector2Array = PackedVector2Array([
			Vector2(w * 0.66, 0.0),
			Vector2(w * 0.78, 0.0),
			Vector2(cx + 195.0, h * 0.86),
			Vector2(cx - 120.0, h * 0.86),
		])
		draw_colored_polygon(cone_l, spot_col)
		draw_colored_polygon(cone_r, spot_col)

		# Illuminated turntable platform & spotlight floor rings
		var center: Vector2 = Vector2(cx, h * 0.57)
		var rx_outer: float = minf(w * 0.42, 214.0)
		var ry_outer: float = minf(h * 0.37, 82.0)

		_draw_filled_ellipse(center, rx_outer * 1.10, ry_outer * 1.12, Color(accent_col.r, accent_col.g, accent_col.b, 0.06 + rev_pulse * 0.06))
		_draw_filled_ellipse(center, rx_outer, ry_outer, Color(0.062, 0.084, 0.130, 0.94))
		_draw_filled_ellipse(center, rx_outer * 0.84, ry_outer * 0.84, Color(0.046, 0.062, 0.098, 0.96))

		# Dyno roller drums under front and rear axle zones
		var roller_col: Color = Color(0.14, 0.19, 0.28, 0.65)
		var roller_hi: Color = Color(0.32, 0.44, 0.62, 0.45 + rev_pulse * 0.35)
		for side_i: int in range(2):
			var side: float = -1.0 if side_i == 0 else 1.0
			var rx_pos: float = center.x + side * (rx_outer * 0.44)
			var r_rect: Rect2 = Rect2(rx_pos - 14.0, center.y - ry_outer * 0.68, 28.0, ry_outer * 1.36)
			draw_rect(r_rect, roller_col)
			draw_line(Vector2(rx_pos - 6.0, r_rect.position.y), Vector2(rx_pos - 6.0, r_rect.end.y), roller_hi, 1.2)
			draw_line(Vector2(rx_pos + 6.0, r_rect.position.y), Vector2(rx_pos + 6.0, r_rect.end.y), roller_hi, 1.2)

		# Crosshair alignment lines
		var cross_col: Color = Color(0.28, 0.40, 0.58, 0.26)
		draw_line(Vector2(center.x - rx_outer * 0.94, center.y), Vector2(center.x + rx_outer * 0.94, center.y), cross_col, 1.0)
		draw_line(Vector2(center.x, center.y - ry_outer * 0.92), Vector2(center.x, center.y + ry_outer * 0.92), cross_col, 1.0)

		# Concentric glowing turntable rings
		var rim_col: Color = accent_col.lerp(ThemeFactory.AMBER, rev_pulse * 0.75)
		_draw_ring_ellipse(center, rx_outer, ry_outer, Color(rim_col.r, rim_col.g, rim_col.b, 0.78), 2.0)
		_draw_ring_ellipse(center, rx_outer * 0.84, ry_outer * 0.84, Color(0.32, 0.48, 0.68, 0.42), 1.2)
		_draw_ring_ellipse(center, rx_outer * 0.54, ry_outer * 0.54, Color(rim_col.r, rim_col.g, rim_col.b, 0.24), 1.0)

		# Rotating degree ticks around turntable perimeter
		var tick_count: int = 36
		for ti: int in range(tick_count):
			var ang: float = spin_angle * 0.35 + (float(ti) / float(tick_count)) * TAU
			var major: bool = (ti % 3) == 0
			var r_in: float = 0.90 if major else 0.94
			var p0: Vector2 = center + Vector2(cos(ang) * rx_outer * r_in, sin(ang) * ry_outer * r_in)
			var p1: Vector2 = center + Vector2(cos(ang) * rx_outer * 0.99, sin(ang) * ry_outer * 0.99)
			var t_col: Color = ThemeFactory.AMBER if (ti % 9 == 0) else (rim_col if major else Color(0.55, 0.66, 0.82, 0.36))
			draw_line(p0, p1, t_col, 1.8 if major else 1.0)

	func _draw_filled_ellipse(center: Vector2, rx: float, ry: float, col: Color) -> void:
		var pts: PackedVector2Array = PackedVector2Array()
		var segs: int = 48
		for i: int in range(segs):
			var a: float = (float(i) / float(segs)) * TAU
			pts.append(center + Vector2(cos(a) * rx, sin(a) * ry))
		draw_colored_polygon(pts, col)

	func _draw_ring_ellipse(center: Vector2, rx: float, ry: float, col: Color, width: float) -> void:
		var pts: PackedVector2Array = PackedVector2Array()
		var segs: int = 56
		for i: int in range(segs + 1):
			var a: float = (float(i) / float(segs)) * TAU
			pts.append(center + Vector2(cos(a) * rx, sin(a) * ry))
		draw_polyline(pts, col, width, true)


class DynoChart extends Control:
	var curve: Array = []
	var redline_rpm: float = 6500.0
	var live_rpm: float = -1.0

	func _draw() -> void:
		var w: float = size.x
		var h: float = size.y
		if w <= 10.0 or h <= 10.0:
			return

		# Outer console telemetry frame
		draw_rect(Rect2(0.0, 0.0, w, h), Color(0.036, 0.049, 0.078, 0.98))
		draw_rect(Rect2(0.5, 0.5, w - 1.0, h - 1.0), Color(0.24, 0.34, 0.48, 0.72), false, 1.0)

		var font: Font = ThemeDB.fallback_font
		draw_string(font, Vector2(12.0, 17.0), "◆ BANCO DYNO · TELEMETRÍA", HORIZONTAL_ALIGNMENT_LEFT, 220, 11, ThemeFactory.PLATINUM)
		draw_string(font, Vector2(w - 236.0, 17.0), "— Potencia (HP)", HORIZONTAL_ALIGNMENT_LEFT, 115, 11, ThemeFactory.CYAN)
		draw_string(font, Vector2(w - 114.0, 17.0), "— Torque (Nm)", HORIZONTAL_ALIGNMENT_LEFT, 110, 11, ThemeFactory.AMBER)

		var left_pad: float = 42.0
		var right_pad: float = 18.0
		var top_pad: float = 26.0
		var bot_pad: float = 22.0
		var pw: float = maxf(20.0, w - left_pad - right_pad)
		var ph: float = maxf(20.0, h - top_pad - bot_pad)
		var x0: float = left_pad
		var y0: float = top_pad
		var x1: float = left_pad + pw
		var y1: float = top_pad + ph

		draw_rect(Rect2(x0, y0, pw, ph), Color(0.025, 0.035, 0.058, 0.92))

		if curve.size() < 2:
			return

		var first_pt: Dictionary = curve[0] as Dictionary
		var last_pt: Dictionary = curve[curve.size() - 1] as Dictionary
		var min_rpm: float = minf(1000.0, float(first_pt.get("rpm", 1000.0)))
		var max_rpm: float = maxf(min_rpm + 1000.0, maxf(redline_rpm, float(last_pt.get("rpm", 6500.0))))

		var raw_max: float = 200.0
		var peak_hp: float = 0.0
		var peak_hp_rpm: float = min_rpm
		var peak_hp_idx: int = 0
		var peak_tq: float = 0.0
		var peak_tq_rpm: float = min_rpm
		var peak_tq_idx: int = 0

		for i: int in range(curve.size()):
			var pt: Dictionary = curve[i] as Dictionary
			var hp_v: float = float(pt.get("hp", 0.0))
			var tq_v: float = float(pt.get("torque", 0.0))
			var rpm_v: float = float(pt.get("rpm", min_rpm))
			raw_max = maxf(raw_max, maxf(hp_v, tq_v))
			if hp_v >= peak_hp:
				peak_hp = hp_v
				peak_hp_rpm = rpm_v
				peak_hp_idx = i
			if tq_v >= peak_tq:
				peak_tq = tq_v
				peak_tq_rpm = rpm_v
				peak_tq_idx = i

		var y_step: float = 50.0 if raw_max <= 260.0 else (100.0 if raw_max <= 520.0 else 150.0)
		var max_val: float = ceilf((raw_max * 1.18) / y_step) * y_step

		# Horizontal value gridlines & Y-axis labels
		var num_y_ticks: int = maxi(2, int(round(max_val / y_step)))
		for yi: int in range(num_y_ticks + 1):
			var val_y: float = float(yi) * y_step
			if val_y > max_val + 1.0:
				break
			var py: float = lerpf(y1, y0, val_y / max_val)
			draw_line(Vector2(x0, py), Vector2(x1, py), Color(0.22, 0.30, 0.42, 0.28), 1.0)
			draw_string(font, Vector2(4.0, py + 3.5), "%d" % int(round(val_y)), HORIZONTAL_ALIGNMENT_RIGHT, left_pad - 8.0, 9, ThemeFactory.TEXT_MUTED)

		# Vertical RPM gridlines (1.000 RPM steps + Redline marker)
		var last_drawn_lbl_x: float = -999.0
		var rpm_tick: int = 1000
		while float(rpm_tick) <= max_rpm + 1.0:
			var u_x: float = clampf((float(rpm_tick) - min_rpm) / (max_rpm - min_rpm), 0.0, 1.0)
			var px: float = lerpf(x0, x1, u_x)
			draw_line(Vector2(px, y0), Vector2(px, y1), Color(0.22, 0.30, 0.42, 0.26), 1.0)
			if px - last_drawn_lbl_x >= 38.0 and px <= x1 - 14.0:
				var r_txt: String = _fmt_thousands(rpm_tick)
				draw_string(font, Vector2(px - 18.0, h - 6.0), r_txt, HORIZONTAL_ALIGNMENT_CENTER, 36.0, 9, ThemeFactory.TEXT_MUTED)
				last_drawn_lbl_x = px
			rpm_tick += 1000

		# Redline vertical marker & label
		draw_line(Vector2(x1, y0), Vector2(x1, y1), Color(ThemeFactory.CRIMSON.r, ThemeFactory.CRIMSON.g, ThemeFactory.CRIMSON.b, 0.72), 1.5)
		if x1 - last_drawn_lbl_x >= 34.0:
			draw_string(font, Vector2(x1 - 34.0, h - 6.0), _fmt_thousands(int(round(max_rpm))), HORIZONTAL_ALIGNMENT_RIGHT, 34.0, 9, ThemeFactory.CRIMSON.lightened(0.2))

		# Build curve polylines & area fills
		var hp_pts: PackedVector2Array = PackedVector2Array()
		var tq_pts: PackedVector2Array = PackedVector2Array()
		var hp_poly: PackedVector2Array = PackedVector2Array()
		var tq_poly: PackedVector2Array = PackedVector2Array()

		for i: int in range(curve.size()):
			var pt: Dictionary = curve[i] as Dictionary
			var rpm_v: float = float(pt.get("rpm", min_rpm))
			var u: float = clampf((rpm_v - min_rpm) / (max_rpm - min_rpm), 0.0, 1.0)
			var px: float = lerpf(x0, x1, u)
			var py_hp: float = lerpf(y1, y0, clampf(float(pt.get("hp", 0.0)) / max_val, 0.0, 1.0))
			var py_tq: float = lerpf(y1, y0, clampf(float(pt.get("torque", 0.0)) / max_val, 0.0, 1.0))
			hp_pts.append(Vector2(px, py_hp))
			tq_pts.append(Vector2(px, py_tq))
			hp_poly.append(Vector2(px, py_hp))
			tq_poly.append(Vector2(px, py_tq))

		hp_poly.append(Vector2(hp_pts[hp_pts.size() - 1].x, y1))
		hp_poly.append(Vector2(hp_pts[0].x, y1))
		tq_poly.append(Vector2(tq_pts[tq_pts.size() - 1].x, y1))
		tq_poly.append(Vector2(tq_pts[0].x, y1))

		draw_colored_polygon(tq_poly, Color(ThemeFactory.AMBER.r, ThemeFactory.AMBER.g, ThemeFactory.AMBER.b, 0.07))
		draw_colored_polygon(hp_poly, Color(ThemeFactory.CYAN.r, ThemeFactory.CYAN.g, ThemeFactory.CYAN.b, 0.09))

		draw_polyline(tq_pts, ThemeFactory.AMBER, 2.4, true)
		draw_polyline(hp_pts, ThemeFactory.CYAN, 2.8, true)

		# Live dyno rev sweep cursor
		if live_rpm >= min_rpm:
			var u_live: float = clampf((live_rpm - min_rpm) / (max_rpm - min_rpm), 0.0, 1.0)
			var lx: float = lerpf(x0, x1, u_live)
			draw_line(Vector2(lx, y0), Vector2(lx, y1), Color(1.0, 1.0, 1.0, 0.72), 1.6)
			var f_idx: float = u_live * float(curve.size() - 1)
			var idx0: int = clampi(int(floor(f_idx)), 0, curve.size() - 1)
			var idx1: int = clampi(idx0 + 1, 0, curve.size() - 1)
			var frac: float = f_idx - float(idx0)
			var live_hp_p: Vector2 = hp_pts[idx0].lerp(hp_pts[idx1], frac)
			var live_tq_p: Vector2 = tq_pts[idx0].lerp(tq_pts[idx1], frac)
			draw_circle(live_tq_p, 4.5, ThemeFactory.AMBER)
			draw_circle(live_hp_p, 4.5, ThemeFactory.CYAN)

		# Peak HP & Peak Nm markers + non-overlapping callout pills
		var p_hp: Vector2 = hp_pts[peak_hp_idx]
		var p_tq: Vector2 = tq_pts[peak_tq_idx]

		draw_circle(p_tq, 6.5, Color(ThemeFactory.AMBER.r, ThemeFactory.AMBER.g, ThemeFactory.AMBER.b, 0.28))
		draw_circle(p_tq, 3.8, ThemeFactory.AMBER)
		draw_circle(p_tq, 1.6, Color.WHITE)

		draw_circle(p_hp, 6.5, Color(ThemeFactory.CYAN.r, ThemeFactory.CYAN.g, ThemeFactory.CYAN.b, 0.28))
		draw_circle(p_hp, 3.8, ThemeFactory.CYAN)
		draw_circle(p_hp, 1.6, Color.WHITE)

		var hp_callout: String = "Peak %d HP @ %d" % [int(round(peak_hp)), int(round(peak_hp_rpm))]
		var tq_callout: String = "Peak %d Nm @ %d" % [int(round(peak_tq)), int(round(peak_tq_rpm))]
		var hp_w: float = font.get_string_size(hp_callout, HORIZONTAL_ALIGNMENT_LEFT, -1, 10).x + 12.0
		var tq_w: float = font.get_string_size(tq_callout, HORIZONTAL_ALIGNMENT_LEFT, -1, 10).x + 12.0
		var box_h: float = 16.0

		var hp_bx: float = clampf(p_hp.x - hp_w * 0.5, x0 + 4.0, x1 - hp_w - 4.0)
		var hp_by: float = p_hp.y - box_h - 7.0
		if hp_by < y0 + 3.0:
			hp_by = minf(y1 - box_h - 3.0, p_hp.y + 8.0)
		var hp_rect: Rect2 = Rect2(hp_bx, hp_by, hp_w, box_h)

		var tq_bx: float = clampf(p_tq.x - tq_w * 0.5, x0 + 4.0, x1 - tq_w - 4.0)
		var tq_by: float = p_tq.y - box_h - 7.0
		if tq_by < y0 + 3.0:
			tq_by = minf(y1 - box_h - 3.0, p_tq.y + 8.0)
		var tq_rect: Rect2 = Rect2(tq_bx, tq_by, tq_w, box_h)

		if hp_rect.grow(3.0).intersects(tq_rect):
			var below_y: float = p_tq.y + 9.0
			if below_y + box_h <= y1 - 2.0:
				tq_rect.position.y = below_y
			else:
				tq_rect.position.y = clampf(hp_rect.position.y + box_h + 4.0, y0 + 3.0, y1 - box_h - 3.0)
			if hp_rect.grow(2.0).intersects(tq_rect):
				tq_rect.position.x = clampf(x0 + 6.0, x0 + 4.0, x1 - tq_w - 4.0)
				hp_rect.position.x = clampf(x1 - hp_w - 6.0, x0 + 4.0, x1 - hp_w - 4.0)

		_draw_callout_pill(font, p_tq, tq_rect, tq_callout, ThemeFactory.AMBER)
		_draw_callout_pill(font, p_hp, hp_rect, hp_callout, ThemeFactory.CYAN)

		# Axis frame border
		draw_rect(Rect2(x0, y0, pw, ph), Color(0.28, 0.38, 0.54, 0.52), false, 1.0)

	func _draw_callout_pill(font: Font, anchor: Vector2, rect: Rect2, txt: String, col: Color) -> void:
		var target_pt: Vector2 = Vector2(clampf(anchor.x, rect.position.x + 6.0, rect.end.x - 6.0), rect.end.y if rect.position.y < anchor.y else rect.position.y)
		draw_line(anchor, target_pt, Color(col.r, col.g, col.b, 0.55), 1.0)
		draw_rect(rect, Color(0.028, 0.038, 0.062, 0.92))
		draw_rect(rect, Color(col.r, col.g, col.b, 0.82), false, 1.0)
		draw_string(font, Vector2(rect.position.x + 6.0, rect.position.y + 11.5), txt, HORIZONTAL_ALIGNMENT_LEFT, rect.size.x - 8.0, 10, col.lightened(0.18))

	func _fmt_thousands(val: int) -> String:
		if val < 1000:
			return "%d" % val
		var th: int = int(floor(float(val) / 1000.0))
		var rem: int = val % 1000
		return "%d.%03d" % [th, rem]


var _selected_car_id: String = "mazda3-bp"
var _current_spec: Dictionary = {}

var _header_pp_holder: HBoxContainer
var _cash_lbl: Label

var _car_count_lbl: Label
var _car_list: VBoxContainer
var _car_pp_labels: Dictionary = {}

var _turntable: TurntableStage
var _car_preview: Car2D
var _stage_title_lbl: Label
var _stage_sub_lbl: Label
var _stage_tags_lbl: Label

var _spec_strip_lbl: Label
var _bar_power: ProgressBar
var _bar_power_val: Label
var _bar_grip: ProgressBar
var _bar_grip_val: Label
var _bar_brakes: ProgressBar
var _bar_brakes_val: Label
var _bar_chassis: ProgressBar
var _bar_chassis_val: Label

var _dyno: DynoChart
var _note_lbl: Label

var _mech_list: VBoxContainer
var _setup_list: VBoxContainer
var _vis_list: VBoxContainer
var _gear_preview_lbl: Label = null

var _spin_t: float = 0.0
var _rev_timer: float = 0.0
var _rev_duration: float = 0.88
var _rev_idle_rpm: float = 800.0
var _rev_peak_rpm: float = 6500.0
var _rev_has_boost: bool = false
var _rev_bov_played: bool = false


func _ready() -> void:
	theme = ThemeFactory.build_base_theme()
	var g: Dictionary = SaveManager.data.get("garage", {})
	_selected_car_id = str(g.get("selected_car", "mazda3-bp"))
	SaveManager.ensure_car_cfg(_selected_car_id)
	_build_ui()
	_refresh_all()


func _exit_tree() -> void:
	if _rev_timer > 0.0:
		AudioManager.stop_engine()


func _build_ui() -> void:
	var bg: ColorRect = ColorRect.new()
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	bg.color = Color(0.036, 0.048, 0.075, 1.0)
	add_child(bg)

	var margin: MarginContainer = MarginContainer.new()
	margin.set_anchors_preset(Control.PRESET_FULL_RECT)
	margin.add_theme_constant_override("margin_left", 14)
	margin.add_theme_constant_override("margin_right", 14)
	margin.add_theme_constant_override("margin_top", 10)
	margin.add_theme_constant_override("margin_bottom", 10)
	add_child(margin)

	var root_v: VBoxContainer = VBoxContainer.new()
	root_v.add_theme_constant_override("separation", 8)
	margin.add_child(root_v)

	# 1. Top Console Dealership Header (1280 wide)
	var top: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(top, ThemeFactory.BG_PANEL, ThemeFactory.AMBER, 10, 12, 7)
	root_v.add_child(top)

	var th: HBoxContainer = HBoxContainer.new()
	th.add_theme_constant_override("separation", 8)
	th.alignment = BoxContainer.ALIGNMENT_CENTER
	top.add_child(th)

	var back_taller: Button = Button.new()
	back_taller.text = "[◀ TALLER]"
	ThemeFactory.style_button(back_taller, ThemeFactory.TEXT_MUTED, false, 11, 9, 5)
	back_taller.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/WorkshopHub.tscn")
	)
	th.add_child(back_taller)

	var back_menu: Button = Button.new()
	back_menu.text = "[◀ MENÚ]"
	ThemeFactory.style_button(back_menu, ThemeFactory.TEXT_MUTED, false, 11, 9, 5)
	back_menu.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/TitleScreen.tscn")
	)
	th.add_child(back_menu)

	var title_lbl: Label = ThemeFactory.make_label("CONCESIONARIO, TUNING & BANCO DYNO", 15, ThemeFactory.AMBER)
	th.add_child(title_lbl)

	var sp: Control = Control.new()
	sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	th.add_child(sp)

	_header_pp_holder = HBoxContainer.new()
	_header_pp_holder.alignment = BoxContainer.ALIGNMENT_CENTER
	th.add_child(_header_pp_holder)

	var cash_box: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(cash_box, Color(0.05, 0.09, 0.08, 0.96), ThemeFactory.EMERALD, 6, 10, 4)
	_cash_lbl = ThemeFactory.make_label("$300", 14, ThemeFactory.EMERALD)
	cash_box.add_child(_cash_lbl)
	th.add_child(cash_box)

	var test_b: Button = Button.new()
	test_b.text = "[▶ PROBAR EN PISTA TOUGE]"
	ThemeFactory.style_button(test_b, ThemeFactory.CYAN, true, 11, 10, 5)
	test_b.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/TougeStage.tscn", {"track_id": "b1-curva-escuela", "is_drift": false})
	)
	th.add_child(test_b)

	var bl_b: Button = Button.new()
	bl_b.text = "[◆ RETAR BLACKLIST]"
	ThemeFactory.style_button(bl_b, ThemeFactory.CRIMSON, false, 11, 10, 5)
	bl_b.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/ArcadeBlacklist.tscn")
	)
	th.add_child(bl_b)

	# 3-Column Console Body
	var body: HBoxContainer = HBoxContainer.new()
	body.size_flags_vertical = Control.SIZE_EXPAND_FILL
	body.add_theme_constant_override("separation", 10)
	root_v.add_child(body)

	# 2. Left Column (255px wide): 8-Car Dealership & My Garage Selector
	var left_p: PanelContainer = PanelContainer.new()
	left_p.custom_minimum_size = Vector2(255, 0)
	ThemeFactory.style_panel(left_p, ThemeFactory.BG_PANEL, ThemeFactory.BORDER_SUBTLE, 10, 9, 9)
	body.add_child(left_p)

	var lv: VBoxContainer = VBoxContainer.new()
	lv.add_theme_constant_override("separation", 7)
	left_p.add_child(lv)

	var lh: HBoxContainer = HBoxContainer.new()
	lh.add_child(ThemeFactory.make_label("◆ AUTOS & SHOWROOM", 11, ThemeFactory.CYAN))
	var lsp: Control = Control.new()
	lsp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	lh.add_child(lsp)
	_car_count_lbl = ThemeFactory.make_label("1/8", 11, ThemeFactory.AMBER)
	lh.add_child(_car_count_lbl)
	lv.add_child(lh)

	var car_sc: ScrollContainer = ScrollContainer.new()
	car_sc.size_flags_vertical = Control.SIZE_EXPAND_FILL
	car_sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	lv.add_child(car_sc)

	_car_list = VBoxContainer.new()
	_car_list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_car_list.add_theme_constant_override("separation", 7)
	car_sc.add_child(_car_list)

	# 3. Center Column: Turntable + GT Stat Bars + Dual-Curve Dyno + Kenji Note
	var mid_v: VBoxContainer = VBoxContainer.new()
	mid_v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	mid_v.add_theme_constant_override("separation", 7)
	body.add_child(mid_v)

	var showcase: PanelContainer = PanelContainer.new()
	showcase.custom_minimum_size = Vector2(0, 225)
	ThemeFactory.style_panel(showcase, Color(0.032, 0.044, 0.072, 0.99), ThemeFactory.CYAN, 10, 2, 2)
	mid_v.add_child(showcase)

	_turntable = TurntableStage.new()
	_turntable.clip_contents = true
	_turntable.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_turntable.size_flags_vertical = Control.SIZE_EXPAND_FILL
	showcase.add_child(_turntable)

	_car_preview = Car2D.new()
	_car_preview.z_index = 2
	_car_preview.position = Vector2(270.0, 128.0)
	_turntable.add_child(_car_preview)

	var stage_hud: MarginContainer = MarginContainer.new()
	stage_hud.set_anchors_preset(Control.PRESET_FULL_RECT)
	stage_hud.mouse_filter = Control.MOUSE_FILTER_IGNORE
	stage_hud.z_index = 8
	stage_hud.add_theme_constant_override("margin_left", 10)
	stage_hud.add_theme_constant_override("margin_right", 10)
	stage_hud.add_theme_constant_override("margin_top", 8)
	stage_hud.add_theme_constant_override("margin_bottom", 8)
	_turntable.add_child(stage_hud)

	var hud_v: VBoxContainer = VBoxContainer.new()
	hud_v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	stage_hud.add_child(hud_v)

	var hud_top: HBoxContainer = HBoxContainer.new()
	hud_top.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud_v.add_child(hud_top)

	var title_stack: VBoxContainer = VBoxContainer.new()
	title_stack.mouse_filter = Control.MOUSE_FILTER_IGNORE
	title_stack.add_theme_constant_override("separation", 1)
	_stage_title_lbl = ThemeFactory.make_label("", 13, Color.WHITE)
	_stage_sub_lbl = ThemeFactory.make_label("", 10, ThemeFactory.CYAN)
	title_stack.add_child(_stage_title_lbl)
	title_stack.add_child(_stage_sub_lbl)
	hud_top.add_child(title_stack)

	var hud_sp_h: Control = Control.new()
	hud_sp_h.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hud_sp_h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud_top.add_child(hud_sp_h)

	_stage_tags_lbl = ThemeFactory.make_label("", 10, ThemeFactory.AMBER, false, HORIZONTAL_ALIGNMENT_RIGHT)
	hud_top.add_child(_stage_tags_lbl)

	var hud_sp_v: Control = Control.new()
	hud_sp_v.size_flags_vertical = Control.SIZE_EXPAND_FILL
	hud_sp_v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud_v.add_child(hud_sp_v)

	var hud_bot: HBoxContainer = HBoxContainer.new()
	hud_bot.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud_v.add_child(hud_bot)

	var floor_tag: Label = ThemeFactory.make_label("PLATAFORMA ROTATORIA · ESCALA 1:1", 9, ThemeFactory.TEXT_MUTED)
	hud_bot.add_child(floor_tag)

	var bot_sp: Control = Control.new()
	bot_sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bot_sp.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud_bot.add_child(bot_sp)

	var rev_btn: Button = Button.new()
	rev_btn.text = "[▶ ACELERAR EN DYNO]"
	ThemeFactory.style_button(rev_btn, ThemeFactory.AMBER, false, 11, 10, 4)
	rev_btn.pressed.connect(func() -> void:
		_trigger_dyno_rev(true)
	)
	hud_bot.add_child(rev_btn)

	# Compact Gran Turismo Spec Strip + 4 Stat Progress Bars
	var stats_panel: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(stats_panel, ThemeFactory.BG_PANEL, ThemeFactory.BORDER_SUBTLE, 8, 10, 6)
	mid_v.add_child(stats_panel)

	var stats_v: VBoxContainer = VBoxContainer.new()
	stats_v.add_theme_constant_override("separation", 5)
	stats_panel.add_child(stats_v)

	_spec_strip_lbl = ThemeFactory.make_label("", 10, ThemeFactory.PLATINUM, true, HORIZONTAL_ALIGNMENT_CENTER)
	stats_v.add_child(_spec_strip_lbl)

	var bars_grid: GridContainer = GridContainer.new()
	bars_grid.columns = 2
	bars_grid.add_theme_constant_override("h_separation", 14)
	bars_grid.add_theme_constant_override("v_separation", 5)
	stats_v.add_child(bars_grid)

	var pw_refs: Dictionary = _make_stat_bar_cell("POTENCIA / PESO", ThemeFactory.CYAN)
	_bar_power = pw_refs["bar"] as ProgressBar
	_bar_power_val = pw_refs["val"] as Label
	bars_grid.add_child(pw_refs["box"] as Control)

	var gr_refs: Dictionary = _make_stat_bar_cell("AGARRE LATERAL (μ)", ThemeFactory.EMERALD)
	_bar_grip = gr_refs["bar"] as ProgressBar
	_bar_grip_val = gr_refs["val"] as Label
	bars_grid.add_child(gr_refs["box"] as Control)

	var br_refs: Dictionary = _make_stat_bar_cell("FRENADA & FADE", ThemeFactory.AMBER)
	_bar_brakes = br_refs["bar"] as ProgressBar
	_bar_brakes_val = br_refs["val"] as Label
	bars_grid.add_child(br_refs["box"] as Control)

	var ch_refs: Dictionary = _make_stat_bar_cell("AGILIDAD CHASIS", ThemeFactory.PURPLE)
	_bar_chassis = ch_refs["bar"] as ProgressBar
	_bar_chassis_val = ch_refs["val"] as Label
	bars_grid.add_child(ch_refs["box"] as Control)

	# Upgraded Dual-Curve DynoChart
	_dyno = DynoChart.new()
	_dyno.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_dyno.custom_minimum_size = Vector2(0, 165)
	mid_v.add_child(_dyno)

	# Kenji's Mechanic Tuning Note
	var note_panel: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(note_panel, Color(0.075, 0.088, 0.125, 0.96), Color(ThemeFactory.AMBER.r, ThemeFactory.AMBER.g, ThemeFactory.AMBER.b, 0.65), 8, 10, 6)
	mid_v.add_child(note_panel)

	var note_v: VBoxContainer = VBoxContainer.new()
	note_v.add_theme_constant_override("separation", 2)
	note_panel.add_child(note_v)
	note_v.add_child(ThemeFactory.make_label("◆ NOTA TÉCNICA DE KENJI", 10, ThemeFactory.AMBER))
	_note_lbl = ThemeFactory.make_label("", 11, ThemeFactory.TEXT_MAIN, true)
	note_v.add_child(_note_lbl)

	# 4. Right Column (430px wide): 3 Rich Tabs
	var right_p: PanelContainer = PanelContainer.new()
	right_p.custom_minimum_size = Vector2(430, 0)
	ThemeFactory.style_panel(right_p, ThemeFactory.BG_PANEL, ThemeFactory.BORDER_SUBTLE, 10, 8, 8)
	body.add_child(right_p)

	var tabs: TabContainer = TabContainer.new()
	tabs.size_flags_vertical = Control.SIZE_EXPAND_FILL
	tabs.add_theme_font_size_override("font_size", 12)
	tabs.add_theme_stylebox_override("tab_selected", ThemeFactory.make_box(Color(0.12, 0.18, 0.28, 1.0), ThemeFactory.CYAN, 7, 2, 10, 6))
	tabs.add_theme_stylebox_override("tab_unselected", ThemeFactory.make_box(Color(0.06, 0.08, 0.12, 0.90), ThemeFactory.BORDER_SUBTLE, 7, 1, 9, 5))
	tabs.add_theme_stylebox_override("tab_hovered", ThemeFactory.make_box(Color(0.10, 0.14, 0.22, 0.96), ThemeFactory.AMBER, 7, 1, 9, 5))
	tabs.tab_changed.connect(func(_idx: int) -> void:
		AudioManager.play_ui_click()
	)
	right_p.add_child(tabs)

	# Tab 1: Piezas (NFS)
	var m_sc: ScrollContainer = ScrollContainer.new()
	m_sc.name = "Piezas (NFS)"
	m_sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	tabs.add_child(m_sc)
	_mech_list = VBoxContainer.new()
	_mech_list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_mech_list.add_theme_constant_override("separation", 8)
	m_sc.add_child(_mech_list)

	# Tab 2: Setup & ECU
	var s_sc: ScrollContainer = ScrollContainer.new()
	s_sc.name = "Setup & ECU"
	s_sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	tabs.add_child(s_sc)
	_setup_list = VBoxContainer.new()
	_setup_list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_setup_list.add_theme_constant_override("separation", 8)
	s_sc.add_child(_setup_list)

	# Tab 3: Estética & Trofeos
	var v_sc: ScrollContainer = ScrollContainer.new()
	v_sc.name = "Estética & Trofeos"
	v_sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	tabs.add_child(v_sc)
	_vis_list = VBoxContainer.new()
	_vis_list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_vis_list.add_theme_constant_override("separation", 8)
	v_sc.add_child(_vis_list)


func _make_stat_bar_cell(label_txt: String, col: Color) -> Dictionary:
	var box: VBoxContainer = VBoxContainer.new()
	box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	box.add_theme_constant_override("separation", 2)

	var hdr: HBoxContainer = HBoxContainer.new()
	hdr.add_child(ThemeFactory.make_label(label_txt, 9, ThemeFactory.TEXT_MUTED))
	var sp: Control = Control.new()
	sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hdr.add_child(sp)
	var val_lbl: Label = ThemeFactory.make_label("", 10, col.lightened(0.18))
	hdr.add_child(val_lbl)
	box.add_child(hdr)

	var bar: ProgressBar = ProgressBar.new()
	bar.min_value = 0.0
	bar.max_value = 100.0
	bar.show_percentage = false
	bar.custom_minimum_size = Vector2(0, 7)
	ThemeFactory.style_progress_bar(bar, col)
	box.add_child(bar)

	return {"box": box, "bar": bar, "val": val_lbl}


func _style_slider(slider: HSlider, accent: Color) -> void:
	var track: StyleBoxFlat = StyleBoxFlat.new()
	track.bg_color = Color(0.05, 0.07, 0.11, 0.96)
	track.border_color = Color(accent.r, accent.g, accent.b, 0.42)
	track.set_border_width_all(1)
	track.set_corner_radius_all(4)
	track.content_margin_top = 4
	track.content_margin_bottom = 4

	var fill: StyleBoxFlat = StyleBoxFlat.new()
	fill.bg_color = accent.darkened(0.12)
	fill.set_corner_radius_all(4)
	fill.content_margin_top = 4
	fill.content_margin_bottom = 4

	var fill_hi: StyleBoxFlat = StyleBoxFlat.new()
	fill_hi.bg_color = accent.lightened(0.08)
	fill_hi.set_corner_radius_all(4)
	fill_hi.content_margin_top = 4
	fill_hi.content_margin_bottom = 4

	slider.add_theme_stylebox_override("slider", track)
	slider.add_theme_stylebox_override("grabber_area", fill)
	slider.add_theme_stylebox_override("grabber_area_highlight", fill_hi)
	slider.custom_minimum_size = Vector2(0, 20)
	slider.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND


func _process(delta: float) -> void:
	_spin_t += delta
	var pulse: float = 0.0

	if _rev_timer > 0.0:
		_rev_timer = maxf(0.0, _rev_timer - delta)
		var prog: float = 1.0 - (_rev_timer / maxf(0.01, _rev_duration))
		var cur_rpm: float = _rev_idle_rpm
		var throttle: float = 0.0
		var boost: float = 0.0
		if prog < 0.56:
			var u_up: float = clampf(prog / 0.56, 0.0, 1.0)
			cur_rpm = lerpf(_rev_idle_rpm + 250.0, _rev_peak_rpm, ease(u_up, 0.65))
			throttle = 0.96
			boost = 0.88 if _rev_has_boost else 0.0
			pulse = sin(u_up * PI * 0.5)
		else:
			if not _rev_bov_played:
				_rev_bov_played = true
				if _rev_has_boost:
					AudioManager.play_bov_pssh()
			var u_dn: float = clampf((prog - 0.56) / 0.44, 0.0, 1.0)
			cur_rpm = lerpf(_rev_peak_rpm, _rev_idle_rpm + 200.0, u_dn)
			throttle = 0.08
			boost = 0.0
			pulse = 1.0 - u_dn

		AudioManager.update_engine(cur_rpm, throttle, 0.15 * pulse, boost, 0.35 * pulse)
		if _dyno != null:
			_dyno.live_rpm = cur_rpm
			_dyno.queue_redraw()

		if _rev_timer <= 0.0:
			AudioManager.stop_engine()
			if _dyno != null:
				_dyno.live_rpm = -1.0
				_dyno.queue_redraw()

	if _turntable != null:
		_turntable.spin_angle = _spin_t
		_turntable.rev_pulse = pulse
		_turntable.queue_redraw()
		if _car_preview != null:
			_car_preview.position = Vector2(_turntable.size.x * 0.50, _turntable.size.y * 0.57)
			var torque_rock: float = sin(_spin_t * 44.0) * 0.018 * pulse
			_car_preview.rotation = sin(_spin_t * 0.62) * 0.25 + torque_rock
			_car_preview.steer_angle_rad = sin(_spin_t * 1.05) * 0.32
			_car_preview.slip_amount = 0.28 if pulse > 0.55 else 0.0
			_car_preview.brake_heat_ratio = pulse * 0.72


func _trigger_dyno_rev(with_backfire: bool) -> void:
	_rev_duration = 0.88
	_rev_timer = _rev_duration
	_rev_idle_rpm = float(_current_spec.get("idleRpm", 800.0))
	_rev_peak_rpm = float(_current_spec.get("redlineRpm", 6500.0))
	_rev_has_boost = bool(_current_spec.get("hasTurboWhistle", false)) or float(_current_spec.get("boostMapPct", 0.0)) > 2.0
	_rev_bov_played = false
	AudioManager.start_engine()
	AudioManager.update_engine(_rev_idle_rpm + 400.0, 0.95, 0.0, 0.6 if _rev_has_boost else 0.0, 0.2)
	if with_backfire and _car_preview != null:
		_car_preview.trigger_backfire()


func _get_pp_color(pp: int) -> Color:
	if pp < 450:
		return ThemeFactory.EMERALD
	if pp < 540:
		return ThemeFactory.CYAN
	if pp < 610:
		return ThemeFactory.AMBER
	return ThemeFactory.CRIMSON


func _format_short_drivetrain(pc: Dictionary) -> String:
	var dt: String = str(pc.get("drivetrain", "fwd")).to_upper()
	var gears_arr: Array = pc.get("gears", [])
	var g_tag: String = "5MT"
	if "OD" in gears_arr:
		g_tag = "4V+OD"
	elif gears_arr.size() > 0:
		g_tag = "%dMT" % gears_arr.size()
	return "%s · %s" % [dt, g_tag]


func _format_gear_speeds_text(spec: Dictionary) -> String:
	var gears: Array = spec.get("gears", [])
	var vmax_arr: Array = spec.get("gearMaxKmh", [])
	var parts: PackedStringArray = PackedStringArray()
	var count: int = mini(gears.size(), vmax_arr.size())
	for i: int in range(count):
		var g_name: String = str(gears[i])
		var suffix: String = "" if g_name == "OD" else "ª"
		parts.append("%s%s %d" % [g_name, suffix, int(round(float(vmax_arr[i])))])
	if parts.is_empty():
		return ""
	return "Desarrollos (km/h): " + " · ".join(parts)


func _refresh_telemetry_only() -> void:
	_cash_lbl.text = "$%d" % int(SaveManager.data.get("cash", 0))
	var g: Dictionary = SaveManager.data.get("garage", {})
	var owned_cars: Array = g.get("owned_cars", [])
	_car_count_lbl.text = "%d/8" % owned_cars.size()

	var spec: Dictionary = GameData.compute_effective_car_spec(_selected_car_id, g)
	_current_spec = spec

	var pp: int = int(spec.get("pp", 400))
	var dt: String = str(spec.get("drivetrain", "fwd"))

	# Update Header Gran Turismo PP Badge
	for ch: Node in _header_pp_holder.get_children():
		ch.queue_free()
	_header_pp_holder.add_child(ThemeFactory.make_pp_badge(pp, dt))

	# Update active car card PP label in Left Column if present
	if _car_pp_labels.has(_selected_car_id):
		var card_pp_lbl: Label = _car_pp_labels[_selected_car_id] as Label
		if is_instance_valid(card_pp_lbl):
			card_pp_lbl.text = "PP %d" % pp
			card_pp_lbl.add_theme_color_override("font_color", _get_pp_color(pp))

	# Update Live Turntable Showcase & Car2D (paint shader, rims, calipers, headlights, GT aero)
	_turntable.accent_col = _get_pp_color(pp)
	_turntable.queue_redraw()
	_car_preview.headlights_on = true
	_car_preview.setup(spec, 66.0)

	_stage_title_lbl.text = str(spec.get("name", spec.get("shortName", "")))
	_stage_sub_lbl.text = "%s  ·  %s" % [str(spec.get("origin", "")), str(spec.get("drivetrainLabel", dt.to_upper()))]

	var eng_id: String = str(spec.get("engineChar", "balanced_oem"))
	var eng_tag: String = "[STOCK OEM]"
	if eng_id == "itb_highrev":
		eng_tag = "[ITBs ALTA RPM]"
	elif eng_id == "big_turbo":
		eng_tag = "[TURBO GRUPO A]"
	elif eng_id == "supercharger_mid":
		eng_tag = "[COMPRESOR ROOTS]"
	var bal_id: String = str(spec.get("balance", "neutral")).to_upper()
	_stage_tags_lbl.text = "%s  [%s]" % [eng_tag, bal_id]

	# Update Compact Gran Turismo Spec Strip + 4 Stat Progress Bars
	var hp_val: int = int(spec.get("powerHp", 150))
	var tq_val: int = int(spec.get("torqueNm", 200))
	var mass_val: int = int(spec.get("massKg", 1300))
	var z100_val: float = float(spec.get("zeroTo100", 8.0))
	var mu_val: float = float(spec.get("mu", 0.93))
	var redline_val: int = int(spec.get("redlineRpm", 6500))
	var fade_val: int = int(spec.get("fadeTempC", 245))
	var brake_val: float = float(spec.get("brakeDecel", 8.6))
	var turn_val: float = float(spec.get("turnResponse", 7.4))

	_spec_strip_lbl.text = "Potencia: %d HP  ·  Torque: %d Nm  ·  Peso: %d kg  ·  0-100: %.1fs  ·  Agarre: %.2f μ  ·  Corte: %d RPM  ·  Frenos Fade: %d°C" % [
		hp_val, tq_val, mass_val, z100_val, mu_val, redline_val, fade_val
	]

	var ptw_ton: float = (float(hp_val) / maxf(650.0, float(mass_val))) * 1000.0
	_bar_power.value = clampf((ptw_ton - 70.0) / 210.0 * 100.0, 8.0, 100.0)
	_bar_power_val.text = "%d HP/t · %.1fs" % [int(round(ptw_ton)), z100_val]

	_bar_grip.value = clampf((mu_val - 0.84) / 0.38 * 100.0, 8.0, 100.0)
	_bar_grip_val.text = "%.2f μ" % mu_val

	var brake_score: float = ((brake_val - 7.6) / 4.2 * 0.55 + (float(fade_val) - 215.0) / 235.0 * 0.45) * 100.0
	_bar_brakes.value = clampf(brake_score, 8.0, 100.0)
	_bar_brakes_val.text = "%.1f m/s² · %d°C" % [brake_val, fade_val]

	_bar_chassis.value = clampf((turn_val - 5.5) / 7.2 * 100.0, 8.0, 100.0)
	_bar_chassis_val.text = "%.1f / 12.5" % turn_val

	# Update Live Dual-Curve Dyno Graph & Kenji Note
	_dyno.redline_rpm = float(redline_val)
	_dyno.curve = GameData.compute_dyno_curve(spec, 44)
	_dyno.queue_redraw()

	_note_lbl.text = str(spec.get("kenjiNote", ""))

	if _gear_preview_lbl != null and is_instance_valid(_gear_preview_lbl):
		_gear_preview_lbl.text = _format_gear_speeds_text(spec)


func _refresh_all() -> void:
	_refresh_telemetry_only()
	_rebuild_car_list()
	_rebuild_parts_tab()
	_rebuild_setup_tab()
	_rebuild_visuals_tab()


func _rebuild_car_list() -> void:
	for ch: Node in _car_list.get_children():
		ch.queue_free()
	_car_pp_labels.clear()

	var g: Dictionary = SaveManager.data.get("garage", {})
	var owned_cars: Array = g.get("owned_cars", [])
	var cash: int = int(SaveManager.data.get("cash", 0))

	for pc_var: Variant in GameData.get_all_project_cars():
		if not (pc_var is Dictionary):
			continue
		var pc: Dictionary = pc_var as Dictionary
		var cid: String = str(pc.get("id", ""))
		var owned: bool = cid in owned_cars
		var active: bool = cid == _selected_car_id
		var price: int = int(pc.get("unlockPrice", 0))
		var car_spec: Dictionary = GameData.compute_effective_car_spec(cid, g)
		var car_pp: int = int(car_spec.get("pp", 400))

		var border_col: Color = ThemeFactory.AMBER if active else (ThemeFactory.EMERALD if owned else ThemeFactory.BORDER_SUBTLE)
		var bg_col: Color = Color(0.11, 0.145, 0.22, 0.98) if active else ThemeFactory.BG_CARD
		var card: PanelContainer = PanelContainer.new()
		card.add_theme_stylebox_override("panel", ThemeFactory.make_box(bg_col, border_col, 8, 2 if active else 1, 8, 7))
		card.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND

		var cv: VBoxContainer = VBoxContainer.new()
		cv.add_theme_constant_override("separation", 4)
		card.add_child(cv)

		# Row 1: Swatch bar + Short Name + PP
		var r1: HBoxContainer = HBoxContainer.new()
		r1.add_theme_constant_override("separation", 6)
		var sw: ColorRect = ColorRect.new()
		sw.custom_minimum_size = Vector2(4, 15)
		sw.mouse_filter = Control.MOUSE_FILTER_IGNORE
		sw.color = Color.from_string(str(pc.get("bodyColor", "#38BDF8")), ThemeFactory.CYAN)
		r1.add_child(sw)

		var name_col: Color = ThemeFactory.AMBER if active else Color.WHITE
		var name_lbl: Label = ThemeFactory.make_label(str(pc.get("shortName", cid)), 12, name_col)
		name_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		r1.add_child(name_lbl)

		var pp_lbl: Label = ThemeFactory.make_label("PP %d" % car_pp, 11, _get_pp_color(car_pp))
		_car_pp_labels[cid] = pp_lbl
		r1.add_child(pp_lbl)
		cv.add_child(r1)

		# Row 2: Origin + Drivetrain (RWD · 5MT)
		var meta_txt: String = "%s  ·  %s" % [_format_short_drivetrain(pc), str(pc.get("origin", ""))]
		cv.add_child(ThemeFactory.make_label(meta_txt, 10, ThemeFactory.TEXT_MUTED))

		# Row 3: Action/Status Button ([ACTIVO] / [EN GARAJE] / [COMPRAR $X])
		var act_btn: Button = Button.new()
		var btn_accent: Color = ThemeFactory.TEXT_MUTED
		if active:
			act_btn.text = "★ [ACTIVO]"
			btn_accent = ThemeFactory.AMBER
		elif owned:
			act_btn.text = "✓ [EN GARAJE]"
			btn_accent = ThemeFactory.EMERALD
		else:
			act_btn.text = "◆ [COMPRAR $%d]" % price
			btn_accent = ThemeFactory.CYAN if cash >= price else ThemeFactory.TEXT_MUTED

		ThemeFactory.style_button(act_btn, btn_accent, active, 10, 8, 4)

		var target_cid: String = cid
		var is_owned_car: bool = owned
		var on_select_or_buy: Callable = func() -> void:
			if is_owned_car:
				AudioManager.play_ui_click()
				_selected_car_id = target_cid
				var g_ref: Dictionary = SaveManager.data.get("garage", {})
				g_ref["selected_car"] = target_cid
				SaveManager.ensure_car_cfg(target_cid)
				SaveManager.save_game()
				_refresh_all()
			elif SaveManager.buy_car(target_cid):
				_selected_car_id = target_cid
				AudioManager.play_success_chime()
				_refresh_all()
				_trigger_dyno_rev(false)
			else:
				AudioManager.play_error_buzz()

		act_btn.pressed.connect(on_select_or_buy)
		card.gui_input.connect(func(ev: InputEvent) -> void:
			if ev is InputEventMouseButton:
				var mb: InputEventMouseButton = ev as InputEventMouseButton
				if mb.button_index == MOUSE_BUTTON_LEFT and mb.pressed:
					on_select_or_buy.call()
		)
		cv.add_child(act_btn)
		_car_list.add_child(card)


func _rebuild_parts_tab() -> void:
	for ch: Node in _mech_list.get_children():
		ch.queue_free()

	var cfg: Dictionary = SaveManager.ensure_car_cfg(_selected_car_id)
	var upg_map: Dictionary = cfg.get("upgrades", {})
	var cash: int = int(SaveManager.data.get("cash", 0))

	_mech_list.add_child(ThemeFactory.make_label("◆ MEJORAS MECÁNICAS (ETAPAS TOUGE)", 11, ThemeFactory.CYAN))

	var categories: Array = GameData.garage_data.get("upgradeCategories", [])
	for cat_var: Variant in categories:
		if not (cat_var is Dictionary):
			continue
		var cat: Dictionary = cat_var as Dictionary
		var cat_id: String = str(cat.get("id", ""))
		var cat_name: String = str(cat.get("name", cat_id))
		var phys_target: String = str(cat.get("physicsTarget", ""))
		var tiers: Array = cat.get("tiers", [])
		if tiers.is_empty():
			continue

		var max_lvl: int = maxi(1, tiers.size() - 1)
		var cur_lvl: int = clampi(int(upg_map.get(cat_id, 0)), 0, max_lvl)
		var cur_tier: Dictionary = tiers[cur_lvl] as Dictionary
		var is_maxed: bool = cur_lvl >= max_lvl

		# Level pips: ■ ■ □ for 2/2, ■ □ □ for 1/2, □ □ □ for stock 0/2
		var pips_arr: PackedStringArray = PackedStringArray()
		for pi: int in range(3):
			pips_arr.append("■" if pi < cur_lvl else "□")
		var pips_txt: String = "%s  NV.%d/%d" % [" ".join(pips_arr), cur_lvl, max_lvl]

		var card: PanelContainer = PanelContainer.new()
		var c_border: Color = ThemeFactory.AMBER if is_maxed else ThemeFactory.BORDER_SUBTLE
		ThemeFactory.style_panel(card, ThemeFactory.BG_CARD, c_border, 8, 10, 8)
		var cv: VBoxContainer = VBoxContainer.new()
		cv.add_theme_constant_override("separation", 4)
		card.add_child(cv)

		var hdr: HBoxContainer = HBoxContainer.new()
		var title_lbl: Label = ThemeFactory.make_label(cat_name, 12, ThemeFactory.AMBER if is_maxed else Color.WHITE)
		title_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		hdr.add_child(title_lbl)
		hdr.add_child(ThemeFactory.make_label(pips_txt, 11, ThemeFactory.AMBER if cur_lvl > 0 else ThemeFactory.TEXT_MUTED))
		cv.add_child(hdr)

		if not phys_target.is_empty():
			cv.add_child(ThemeFactory.make_label("Física: %s" % phys_target, 9, ThemeFactory.TEXT_MUTED))

		var cur_badge: String = str(cur_tier.get("badge", "STOCK"))
		var cur_line: String = "Actual: %s  [%s]" % [str(cur_tier.get("name", "")), cur_badge]
		cv.add_child(ThemeFactory.make_label(cur_line, 10, ThemeFactory.EMERALD if cur_lvl > 0 else ThemeFactory.PLATINUM, true))

		var nxt: int = cur_lvl + 1
		if nxt < tiers.size():
			var next_tier: Dictionary = tiers[nxt] as Dictionary
			var nxt_name: String = str(next_tier.get("name", ""))
			var nxt_badge: String = str(next_tier.get("badge", ""))
			var nxt_desc: String = str(next_tier.get("desc", ""))
			var pr: int = int(next_tier.get("price", 150))

			var sep: ColorRect = ColorRect.new()
			sep.custom_minimum_size = Vector2(0, 1)
			sep.color = Color(0.24, 0.32, 0.45, 0.35)
			cv.add_child(sep)

			cv.add_child(ThemeFactory.make_label("▲ Etapa %d: %s  [%s]" % [nxt, nxt_name, nxt_badge], 11, ThemeFactory.CYAN, true))
			if not nxt_desc.is_empty():
				cv.add_child(ThemeFactory.make_label(nxt_desc, 10, ThemeFactory.TEXT_MUTED, true))

			var btn: Button = Button.new()
			var can_afford: bool = cash >= pr
			btn.text = "▶ %s  [INSTALAR $%d]" % [nxt_badge, pr]
			btn.disabled = not can_afford
			ThemeFactory.style_button(btn, ThemeFactory.EMERALD if can_afford else ThemeFactory.TEXT_MUTED, false, 11, 10, 5)
			var target_cat: String = cat_id
			var target_lvl: int = nxt
			var target_pr: int = pr
			btn.pressed.connect(func() -> void:
				if SaveManager.buy_car_upgrade(_selected_car_id, target_cat, target_lvl, target_pr):
					AudioManager.play_success_chime()
					_refresh_all()
				else:
					AudioManager.play_error_buzz()
			)
			cv.add_child(btn)
		else:
			var max_desc: String = str(cur_tier.get("desc", ""))
			if not max_desc.is_empty():
				cv.add_child(ThemeFactory.make_label(max_desc, 10, ThemeFactory.TEXT_MUTED, true))
			var done_btn: Button = Button.new()
			done_btn.text = "✓ ETAPA MÁXIMA INSTALADA [%s]" % cur_badge
			done_btn.disabled = true
			ThemeFactory.style_button(done_btn, ThemeFactory.AMBER, false, 10, 10, 4)
			cv.add_child(done_btn)

		_mech_list.add_child(card)

	# Engine Induction Characters
	var ind_hdr: Label = ThemeFactory.make_label("◆ CARÁCTER DE INDUCCIÓN (MOTOR)", 11, ThemeFactory.AMBER)
	_mech_list.add_child(ind_hdr)

	var cur_eng: String = str(cfg.get("engine_char", "balanced_oem"))
	if cur_eng == "stock_na" or cur_eng.is_empty():
		cur_eng = "balanced_oem"
	var unlocked_list: Array = SaveManager.data.get("unlocked_visuals", [])

	var eng_chars: Array = GameData.garage_data.get("engineCharacters", [])
	for ec_var: Variant in eng_chars:
		if not (ec_var is Dictionary):
			continue
		var ec: Dictionary = ec_var as Dictionary
		var eid: String = str(ec.get("id", ""))
		var ename: String = str(ec.get("name", eid))
		var ebadge: String = str(ec.get("badge", ""))
		var epros: String = str(ec.get("pros", ""))
		var econs: String = str(ec.get("cons", ""))
		var ep: int = int(ec.get("price", 0))

		var is_active: bool = (cur_eng == eid)
		var eng_key: String = "eng:%s:%s" % [_selected_car_id, eid]
		var is_owned: bool = (ep == 0) or (eng_key in unlocked_list)

		var ecard: PanelContainer = PanelContainer.new()
		ThemeFactory.style_panel(ecard, ThemeFactory.BG_CARD, ThemeFactory.AMBER if is_active else ThemeFactory.BORDER_SUBTLE, 8, 10, 8)
		var ev: VBoxContainer = VBoxContainer.new()
		ev.add_theme_constant_override("separation", 3)
		ecard.add_child(ev)

		ev.add_child(ThemeFactory.make_label(ename, 12, ThemeFactory.AMBER if is_active else Color.WHITE, true))
		ev.add_child(ThemeFactory.make_label("[%s]" % ebadge, 10, ThemeFactory.CYAN))
		if not epros.is_empty():
			ev.add_child(ThemeFactory.make_label("+ %s" % epros, 10, ThemeFactory.EMERALD.lightened(0.15), true))
		if not econs.is_empty():
			ev.add_child(ThemeFactory.make_label("- %s" % econs, 10, ThemeFactory.TEXT_MUTED, true))

		var eb: Button = Button.new()
		if is_active:
			eb.text = "★ [EQUIPADO]"
			ThemeFactory.style_button(eb, ThemeFactory.AMBER, true, 11, 10, 5)
		elif is_owned:
			eb.text = "▶ [EQUIPAR]"
			ThemeFactory.style_button(eb, ThemeFactory.CYAN, false, 11, 10, 5)
		else:
			eb.text = "▶ [COMPRAR $%d]" % ep
			eb.disabled = cash < ep
			ThemeFactory.style_button(eb, ThemeFactory.EMERALD if cash >= ep else ThemeFactory.TEXT_MUTED, false, 11, 10, 5)

		var target_eid: String = eid
		var target_ep: int = 0 if is_owned else ep
		var was_owned: bool = is_owned
		eb.pressed.connect(func() -> void:
			if SaveManager.set_car_engine_char(_selected_car_id, target_eid, target_ep):
				if was_owned:
					AudioManager.play_ui_click()
				else:
					AudioManager.play_success_chime()
				_refresh_all()
			else:
				AudioManager.play_error_buzz()
		)
		ev.add_child(eb)
		_mech_list.add_child(ecard)


func _rebuild_setup_tab() -> void:
	for ch: Node in _setup_list.get_children():
		ch.queue_free()
	_gear_preview_lbl = null

	var cfg: Dictionary = SaveManager.ensure_car_cfg(_selected_car_id)
	var presets: Dictionary = GameData.garage_data.get("setupPresets", {})

	# 1. Balance de Chasis
	var bal_card: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(bal_card, ThemeFactory.BG_CARD, ThemeFactory.BORDER_SUBTLE, 8, 10, 8)
	var bal_v: VBoxContainer = VBoxContainer.new()
	bal_v.add_theme_constant_override("separation", 5)
	bal_card.add_child(bal_v)
	bal_v.add_child(ThemeFactory.make_label("◆ BALANCE DE CHASIS (ALINEACIÓN)", 11, ThemeFactory.CYAN))

	var cur_bal: String = str(cfg.get("balance", "neutral"))
	var active_bal_desc: String = ""
	var bal_row: HBoxContainer = HBoxContainer.new()
	bal_row.add_theme_constant_override("separation", 5)
	bal_v.add_child(bal_row)

	var bal_list: Array = presets.get("balance", [])
	for b_var: Variant in bal_list:
		if not (b_var is Dictionary):
			continue
		var b_item: Dictionary = b_var as Dictionary
		var bid: String = str(b_item.get("id", ""))
		var blbl: String = str(b_item.get("label", bid))
		var is_sel: bool = (bid == cur_bal)
		if is_sel:
			active_bal_desc = str(b_item.get("desc", ""))

		var bb: Button = Button.new()
		bb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		bb.text = ("✓ " if is_sel else "") + blbl
		ThemeFactory.style_button(bb, ThemeFactory.CYAN if is_sel else ThemeFactory.TEXT_MUTED, is_sel, 10, 6, 5)
		var target_bid: String = bid
		bb.pressed.connect(func() -> void:
			AudioManager.play_ui_click()
			SaveManager.set_car_preset(_selected_car_id, "balance", target_bid)
			_refresh_all()
		)
		bal_row.add_child(bb)

	if not active_bal_desc.is_empty():
		bal_v.add_child(ThemeFactory.make_label(active_bal_desc, 10, ThemeFactory.TEXT_MUTED, true))
	_setup_list.add_child(bal_card)

	# 2. Relación Final de Caja
	var fd_card: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(fd_card, ThemeFactory.BG_CARD, ThemeFactory.BORDER_SUBTLE, 8, 10, 8)
	var fd_v: VBoxContainer = VBoxContainer.new()
	fd_v.add_theme_constant_override("separation", 5)
	fd_card.add_child(fd_v)
	fd_v.add_child(ThemeFactory.make_label("◆ RELACIÓN FINAL DE CAJA ( DIFERENCIAL )", 11, ThemeFactory.AMBER))

	var cur_fd: String = str(cfg.get("final_drive", "balanced"))
	var active_fd_desc: String = ""
	var fd_row: HBoxContainer = HBoxContainer.new()
	fd_row.add_theme_constant_override("separation", 6)
	fd_v.add_child(fd_row)

	var fd_list: Array = presets.get("finalDrive", [])
	for f_var: Variant in fd_list:
		if not (f_var is Dictionary):
			continue
		var f_item: Dictionary = f_var as Dictionary
		var fid: String = str(f_item.get("id", ""))
		var flbl: String = str(f_item.get("label", fid))
		var is_sel: bool = (fid == cur_fd)
		if is_sel:
			active_fd_desc = str(f_item.get("desc", ""))

		var fb: Button = Button.new()
		fb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		fb.text = ("✓ " if is_sel else "") + flbl
		ThemeFactory.style_button(fb, ThemeFactory.AMBER if is_sel else ThemeFactory.TEXT_MUTED, is_sel, 10, 8, 5)
		var target_fid: String = fid
		fb.pressed.connect(func() -> void:
			AudioManager.play_ui_click()
			SaveManager.set_car_preset(_selected_car_id, "final_drive", target_fid)
			_refresh_all()
		)
		fd_row.add_child(fb)

	if not active_fd_desc.is_empty():
		fd_v.add_child(ThemeFactory.make_label(active_fd_desc, 10, ThemeFactory.TEXT_MUTED, true))
	_gear_preview_lbl = ThemeFactory.make_label(_format_gear_speeds_text(_current_spec), 10, ThemeFactory.PLATINUM, true)
	fd_v.add_child(_gear_preview_lbl)
	_setup_list.add_child(fd_card)

	# 3. 4 Interactive Fine-Tuning Sliders (ECU & Chasis en Tiempo Real)
	var ft_card: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(ft_card, ThemeFactory.BG_CARD, ThemeFactory.BORDER_SUBTLE, 8, 10, 8)
	var ft_v: VBoxContainer = VBoxContainer.new()
	ft_v.add_theme_constant_override("separation", 7)
	ft_card.add_child(ft_v)

	var ft_hdr: HBoxContainer = HBoxContainer.new()
	var ft_title: Label = ThemeFactory.make_label("◆ AJUSTE FINO ECU & CHASIS (EN VIVO)", 11, ThemeFactory.EMERALD)
	ft_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ft_hdr.add_child(ft_title)

	var rst_btn: Button = Button.new()
	rst_btn.text = "[OEM]"
	ThemeFactory.style_button(rst_btn, ThemeFactory.TEXT_MUTED, false, 10, 8, 3)
	rst_btn.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		var defs: Dictionary = GameData.garage_data.get("fineTuneDefaults", {})
		SaveManager.set_car_fine_tune(_selected_car_id, "boostMapPct", float(defs.get("boostMapPct", 0.0)))
		SaveManager.set_car_fine_tune(_selected_car_id, "brakeBiasPct", float(defs.get("brakeBiasPct", 60.0)))
		SaveManager.set_car_fine_tune(_selected_car_id, "tirePsi", float(defs.get("tirePsi", 31.0)))
		SaveManager.set_car_fine_tune(_selected_car_id, "suspStiffness", float(defs.get("suspStiffness", 3.0)))
		_refresh_all()
	)
	ft_hdr.add_child(rst_btn)
	ft_v.add_child(ft_hdr)

	var fine: Dictionary = cfg.get("fine_tune", GameData.garage_data.get("fineTuneDefaults", {}))

	# Slider 1: Mapa de Boost / Avance ECU (-10% .. +15%)
	_add_fine_tune_slider(
		ft_v,
		"Mapa de Boost / Avance ECU",
		"boostMapPct",
		-10.0,
		15.0,
		1.0,
		float(fine.get("boostMapPct", 0.0)),
		ThemeFactory.CYAN,
		"-10% Conservador (frío)  ·  +15% Agresivo (+HP/Nm, menor margen de Fade)",
		func(v: float) -> String:
			var iv: int = int(round(v))
			if iv > 0:
				return "+%d%%" % iv
			if iv == 0:
				return "0% [OEM]"
			return "%d%%" % iv
	)

	# Slider 2: Reparto de Frenada (Delantero) (52% .. 68%)
	_add_fine_tune_slider(
		ft_v,
		"Reparto de Frenada (Delantero)",
		"brakeBiasPct",
		52.0,
		68.0,
		1.0,
		float(fine.get("brakeBiasPct", 60.0)),
		ThemeFactory.AMBER,
		"52% Rota la cola en trail-braking  ·  68% Máxima estabilidad recta",
		func(v: float) -> String:
			var f_pct: int = int(round(v))
			return "%d%% DEL / %d%% TRAS" % [f_pct, 100 - f_pct]
	)

	# Slider 3: Presión de Neumáticos (26 .. 36 PSI, sweet spot 30.5 PSI)
	_add_fine_tune_slider(
		ft_v,
		"Presión de Neumáticos",
		"tirePsi",
		26.0,
		36.0,
		0.5,
		float(fine.get("tirePsi", 31.0)),
		ThemeFactory.EMERALD,
		"Punto óptimo de huella térmica en montaña: 30.5 PSI (+0.03 μ)",
		func(v: float) -> String:
			var sweet: bool = absf(v - 30.5) < 0.26
			return "%.1f PSI %s" % [v, "[★ ÓPTIMO]" if sweet else ""]
	)

	# Slider 4: Rigidez de Coilovers (1 .. 5)
	_add_fine_tune_slider(
		ft_v,
		"Rigidez de Coilovers",
		"suspStiffness",
		1.0,
		5.0,
		0.5,
		float(fine.get("suspStiffness", 3.0)),
		ThemeFactory.PURPLE,
		"1.0 Absorbe baches y pianos  ·  5.0 Respuesta afilada en chicanas",
		func(v: float) -> String:
			return "Nv. %.1f / 5.0" % v
	)

	_setup_list.add_child(ft_card)


func _add_fine_tune_slider(
	parent: VBoxContainer,
	title_txt: String,
	ft_key: String,
	min_v: float,
	max_v: float,
	step_v: float,
	cur_v: float,
	accent: Color,
	hint_txt: String,
	fmt_fn: Callable
) -> void:
	var box: VBoxContainer = VBoxContainer.new()
	box.add_theme_constant_override("separation", 2)

	var top_r: HBoxContainer = HBoxContainer.new()
	var lbl: Label = ThemeFactory.make_label(title_txt, 11, Color.WHITE)
	lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top_r.add_child(lbl)

	var val_lbl: Label = ThemeFactory.make_label(str(fmt_fn.call(cur_v)), 11, accent.lightened(0.18))
	top_r.add_child(val_lbl)
	box.add_child(top_r)

	var sl: HSlider = HSlider.new()
	sl.min_value = min_v
	sl.max_value = max_v
	sl.step = step_v
	sl.value = clampf(cur_v, min_v, max_v)
	_style_slider(sl, accent)

	var target_key: String = ft_key
	sl.value_changed.connect(func(v: float) -> void:
		val_lbl.text = str(fmt_fn.call(v))
		SaveManager.set_car_fine_tune(_selected_car_id, target_key, v)
		_refresh_telemetry_only()
	)
	box.add_child(sl)
	box.add_child(ThemeFactory.make_label(hint_txt, 9, ThemeFactory.TEXT_MUTED, true))
	parent.add_child(box)


func _get_visual_swatch_color(cat_k: String, item: Dictionary) -> Color:
	if cat_k == "paints":
		var sw_var: Variant = item.get("swatch", null)
		if sw_var != null and not str(sw_var).is_empty():
			return Color.from_string(str(sw_var), ThemeFactory.PLATINUM)
		return Color.from_string(str(_current_spec.get("bodyColor", "#9CA3AF")), ThemeFactory.PLATINUM)
	if cat_k == "rims":
		return Color.from_string(str(item.get("rimCol", "#9CA3AF")), Color(0.62, 0.65, 0.70))
	if cat_k == "calipers":
		return Color.from_string(str(item.get("color", "#9CA3AF")), Color(0.62, 0.65, 0.70))
	if cat_k == "headlights":
		var hid: String = str(item.get("id", "warm_oem"))
		if hid == "jdm_yellow":
			return Color(1.0, 0.84, 0.18)
		if hid == "xenon_ice":
			return Color(0.72, 0.92, 1.0)
		return Color(1.0, 0.95, 0.76)
	var has_aero: bool = bool(item.get("hasAero", false))
	var has_cannon: bool = bool(item.get("hasCannon", false))
	if has_aero:
		return ThemeFactory.CRIMSON
	if has_cannon:
		return ThemeFactory.AMBER
	return Color(0.55, 0.60, 0.68)


func _rebuild_visuals_tab() -> void:
	for ch: Node in _vis_list.get_children():
		ch.queue_free()

	var vc: Dictionary = GameData.garage_data.get("visualCatalog", {})
	var cur_vis: Dictionary = _current_spec.get("visual", SaveManager.ensure_car_cfg(_selected_car_id).get("visual", {}))
	var defeated_rivals: Array = SaveManager.data.get("defeated_rivals", [])
	var unlocked_visuals: Array = SaveManager.data.get("unlocked_visuals", [])
	var cash: int = int(SaveManager.data.get("cash", 0))

	var groups: Array = [
		["paints", "paint", "PINTURA DE CARROCERÍA"],
		["rims", "rims", "LLANTAS FORJADAS"],
		["calipers", "calipers", "CÁLIPERS DE FRENO"],
		["headlights", "headlights", "ÓPTICAS Y NEBLINEROS JDM"],
		["exhaustAero", "exhaustAero", "ESCAPE INOX & AERO GT"],
	]

	for grp_var: Variant in groups:
		var grp: Array = grp_var as Array
		var cat_k: String = str(grp[0])
		var cfg_k: String = str(grp[1])
		var title_k: String = str(grp[2])

		var sec_card: PanelContainer = PanelContainer.new()
		ThemeFactory.style_panel(sec_card, ThemeFactory.BG_CARD, ThemeFactory.BORDER_SUBTLE, 8, 9, 8)
		var sv: VBoxContainer = VBoxContainer.new()
		sv.add_theme_constant_override("separation", 5)
		sec_card.add_child(sv)

		sv.add_child(ThemeFactory.make_label("◆ %s" % title_k, 11, ThemeFactory.PURPLE))

		var items: Array = vc.get(cat_k, [])
		for item_var: Variant in items:
			if not (item_var is Dictionary):
				continue
			var item: Dictionary = item_var as Dictionary
			var iid: String = str(item.get("id", ""))
			var iname: String = str(item.get("name", iid))
			var ip: int = int(item.get("price", 0))
			var boss_id: String = str(item.get("bossUnlockId", ""))
			var boss_lbl: String = str(item.get("bossLabel", "Jefe Blacklist"))

			var vis_key: String = "%s:%s" % [cfg_k, iid]
			var boss_defeated: bool = (not boss_id.is_empty()) and (boss_id in defeated_rivals)
			var bought_or_awarded: bool = vis_key in unlocked_visuals
			var is_free_stock: bool = (ip == 0) and boss_id.is_empty()
			var is_unlocked: bool = is_free_stock or boss_defeated or bought_or_awarded
			var is_boss_only_locked: bool = (ip == 0) and (not boss_id.is_empty()) and (not is_unlocked)
			var active: bool = (str(cur_vis.get(cfg_k, "")) == iid)

			var row: HBoxContainer = HBoxContainer.new()
			row.add_theme_constant_override("separation", 6)

			var swatch_frame: PanelContainer = PanelContainer.new()
			var sw_col: Color = _get_visual_swatch_color(cat_k, item)
			swatch_frame.add_theme_stylebox_override("panel", ThemeFactory.make_box(sw_col, Color(1, 1, 1, 0.35), 4, 1, 0, 0))
			swatch_frame.custom_minimum_size = Vector2(14, 24)
			row.add_child(swatch_frame)

			var vb: Button = Button.new()
			vb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			vb.alignment = HORIZONTAL_ALIGNMENT_LEFT

			if is_boss_only_locked:
				vb.text = "%s\n[TROFEO BLACKLIST: %s]" % [iname, boss_lbl]
				vb.disabled = true
				ThemeFactory.style_button(vb, ThemeFactory.CRIMSON, false, 10, 9, 5)
			elif active:
				vb.text = "✓ %s  [EQUIPADO]" % iname
				ThemeFactory.style_button(vb, ThemeFactory.PURPLE, true, 11, 9, 5)
			elif is_unlocked:
				var trophy_tag: String = " ★" if (not boss_id.is_empty()) else ""
				vb.text = "%s%s  [EQUIPAR]" % [iname, trophy_tag]
				ThemeFactory.style_button(vb, ThemeFactory.CYAN, false, 11, 9, 5)
			else:
				var extra_hint: String = ("\n" + boss_lbl) if (not boss_lbl.is_empty() and not boss_id.is_empty()) else ""
				vb.text = "%s  [COMPRAR $%d]%s" % [iname, ip, extra_hint]
				vb.disabled = cash < ip
				ThemeFactory.style_button(vb, ThemeFactory.EMERALD if cash >= ip else ThemeFactory.TEXT_MUTED, false, 10, 9, 5)

			var target_cfg_k: String = cfg_k
			var target_iid: String = iid
			var effective_price: int = 0 if is_unlocked else ip
			var was_unlocked: bool = is_unlocked
			vb.pressed.connect(func() -> void:
				if SaveManager.set_car_visual(_selected_car_id, target_cfg_k, target_iid, effective_price):
					if was_unlocked:
						AudioManager.play_ui_click()
					else:
						AudioManager.play_success_chime()
					_refresh_all()
				else:
					AudioManager.play_error_buzz()
			)
			row.add_child(vb)
			sv.add_child(row)

		_vis_list.add_child(sec_card)
