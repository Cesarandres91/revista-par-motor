class_name TouchControls
extends Control

signal shift_up_requested
signal shift_down_requested
signal direct_gear_requested(gear_name: String)

## Multi-touch Rotary Virtual Steering Wheel widget (works on Android/iOS WebGL touch AND desktop mouse drag!)
class RotaryWheelWidget extends Control:
	var steer_norm: float = 0.0 # -1.0 .. +1.0
	var max_visual_rad: float = PI * 2.15 # ~387 deg visual lock
	var hold_when_stopped: bool = false
	var car_speed_abs: float = 0.0

	var _dragging: bool = false
	var _pointer_id: int = -99
	var _last_angle: float = 0.0
	var _wheel_rad: float = 0.0

	func reset_center() -> void:
		_wheel_rad = 0.0
		steer_norm = 0.0
		_dragging = false
		_pointer_id = -99
		queue_redraw()

	func _gui_input(event: InputEvent) -> void:
		var c: Vector2 = size * 0.5
		if event is InputEventScreenTouch:
			var st := event as InputEventScreenTouch
			if st.pressed and not _dragging:
				var d: float = st.position.distance_to(c)
				if d < 22.0:
					# Tap center horn cap -> instant 0° straighten!
					reset_center()
					accept_event()
					return
				_dragging = true
				_pointer_id = st.index
				_last_angle = (st.position - c).angle()
				accept_event()
			elif not st.pressed and st.index == _pointer_id:
				_dragging = false
				_pointer_id = -99
				accept_event()
		elif event is InputEventScreenDrag:
			var sd := event as InputEventScreenDrag
			if _dragging and sd.index == _pointer_id:
				var cur_ang: float = (sd.position - c).angle()
				var d_ang: float = Geometry2DHelper.normalize_angle(cur_ang - _last_angle)
				_last_angle = cur_ang
				_wheel_rad = clampf(_wheel_rad + d_ang * 1.35, -max_visual_rad, max_visual_rad)
				steer_norm = clampf(_wheel_rad / max_visual_rad, -1.0, 1.0)
				queue_redraw()
				accept_event()
		elif event is InputEventMouseButton:
			var mb := event as InputEventMouseButton
			if mb.button_index == MOUSE_BUTTON_LEFT:
				if mb.pressed:
					if mb.position.distance_to(c) < 22.0:
						reset_center()
						accept_event()
						return
					_dragging = true
					_pointer_id = -1
					_last_angle = (mb.position - c).angle()
					accept_event()
				elif _pointer_id == -1:
					_dragging = false
					_pointer_id = -99
					accept_event()
		elif event is InputEventMouseMotion:
			var mm := event as InputEventMouseMotion
			if _dragging and _pointer_id == -1:
				var cur_m_ang: float = (mm.position - c).angle()
				var dm_ang: float = Geometry2DHelper.normalize_angle(cur_m_ang - _last_angle)
				_last_angle = cur_m_ang
				_wheel_rad = clampf(_wheel_rad + dm_ang * 1.35, -max_visual_rad, max_visual_rad)
				steer_norm = clampf(_wheel_rad / max_visual_rad, -1.0, 1.0)
				queue_redraw()
				accept_event()

	func _process(delta: float) -> void:
		if not _dragging and absf(_wheel_rad) > 0.005:
			# Realistic caster self-centering when rolling; stays put when stationary in Parking mode so you can pre-turn lock!
			if not hold_when_stopped or car_speed_abs > 0.35:
				var return_rate: float = (3.2 + car_speed_abs * 1.4) if hold_when_stopped else 6.8
				_wheel_rad = move_toward(_wheel_rad, 0.0, return_rate * delta)
				steer_norm = clampf(_wheel_rad / max_visual_rad, -1.0, 1.0)
				queue_redraw()

	func _draw() -> void:
		var c: Vector2 = size * 0.5
		var r: float = minf(size.x, size.y) * 0.43
		# Outer soft touch halo
		draw_circle(c, r + 9.0, Color(0.03, 0.045, 0.075, 0.72))
		draw_arc(c, r + 9.0, 0.0, TAU, 48, ThemeFactory.AMBER if _dragging else Color(0.28, 0.84, 1.0, 0.48), 2.0)

		# Steering lock progress arc
		if absf(steer_norm) > 0.02:
			var a0: float = -PI * 0.5
			var a1: float = a0 + steer_norm * PI * 0.95
			draw_arc(c, r + 5.0, minf(a0, a1), maxf(a0, a1), 24, ThemeFactory.AMBER, 3.5)

		# Leather wheel rim
		draw_arc(c, r, 0.0, TAU, 48, Color(0.14, 0.17, 0.23, 0.96), 13.0)
		draw_arc(c, r, 0.0, TAU, 48, Color(0.68, 0.75, 0.86, 0.82), 2.2)

		# 3 rotating metallic spokes
		var rot: float = _wheel_rad
		for sp_ang in [rot + PI * 0.88, rot + PI * 0.12, rot + PI * 0.50]:
			var p_end: Vector2 = c + Vector2(cos(sp_ang), sin(sp_ang)) * (r - 5.0)
			draw_line(c, p_end, Color(0.46, 0.53, 0.64, 0.95), 7.0)
			draw_line(c, p_end, Color(0.75, 0.82, 0.90, 0.65), 2.0)

		# Top yellow JDM rally center-tape stripe!
		var top_pos: Vector2 = c + Vector2(cos(rot - PI * 0.5), sin(rot - PI * 0.5)) * r
		draw_circle(top_pos, 6.8, ThemeFactory.AMBER)

		# Center horn button ("0°" tap-to-center)
		draw_circle(c, 21.0, Color(0.08, 0.10, 0.15, 0.98))
		draw_arc(c, 21.0, 0.0, TAU, 28, ThemeFactory.CYAN, 1.8)
		var font: Font = ThemeDB.fallback_font
		var deg_txt: String = "%+.0f°" % (steer_norm * 36.0)
		draw_string(font, c + Vector2(-20, 5), "0°" if absf(steer_norm) < 0.03 else deg_txt, HORIZONTAL_ALIGNMENT_CENTER, 40, 12, Color.WHITE)

## Multi-touch Pedal button that tracks touch fingers directly so Wheel + Gas/Brake work simultaneously!
class MultiTouchHoldButton extends Button:
	var is_held: bool = false
	var _active_touches: Dictionary = {}
	var _mouse_down: bool = false
	signal hold_changed(held: bool)

	func _gui_input(event: InputEvent) -> void:
		if event is InputEventScreenTouch:
			var st := event as InputEventScreenTouch
			if st.pressed:
				_active_touches[st.index] = true
			else:
				_active_touches.erase(st.index)
			_update_held()
			accept_event()
		elif event is InputEventMouseButton:
			var mb := event as InputEventMouseButton
			if mb.button_index == MOUSE_BUTTON_LEFT:
				_mouse_down = mb.pressed
				_update_held()

	func _notification(what: int) -> void:
		if what == NOTIFICATION_MOUSE_EXIT and _mouse_down and not Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):
			_mouse_down = false
			_update_held()

	func _update_held() -> void:
		var next: bool = _mouse_down or not _active_touches.is_empty()
		if next != is_held:
			is_held = next
			hold_changed.emit(is_held)

var steer_input: float = 0.0
var accel_input: float = 0.0
var brake_input: float = 0.0
var handbrake_pressed: bool = false
var show_gear_buttons: bool = true
var parking_shifter_mode: bool = false # When true, shows [R] [N] [1ª] [2ª] direct gear selector
var hold_wheel_when_stopped: bool = false
var current_speed_abs: float = 0.0
var active_gear_label: String = "1"

static var _runtime_touch_detected: bool = false

var _steer_mode: String = "wheel" # "wheel" | "arrows"
var _wheel_widget: RotaryWheelWidget
var _arrows_box: HBoxContainer
var _mode_toggle_btn: Button
var _brake_btn: MultiTouchHoldButton
var _gas_btn: MultiTouchHoldButton
var _hb_btn: MultiTouchHoldButton
var _left_btn: MultiTouchHoldButton
var _right_btn: MultiTouchHoldButton
var _gear_btns: Dictionary = {}
var _manual_display: bool = false

func _ready() -> void:
	anchor_left = 0.0
	anchor_top = 0.0
	anchor_right = 1.0
	anchor_bottom = 1.0
	offset_left = 0.0
	offset_top = 0.0
	offset_right = 0.0
	offset_bottom = 0.0
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	_steer_mode = str(SaveManager.data.get("settings", {}).get("steer_ui_mode", "wheel"))
	if _steer_mode != "wheel" and _steer_mode != "arrows":
		_steer_mode = "wheel"
	_build_ui()
	refresh_visibility()

func _input(event: InputEvent) -> void:
	if event is InputEventScreenTouch and not _runtime_touch_detected:
		_runtime_touch_detected = true
		refresh_visibility()

func set_manual_mode_ui(is_manual: bool, cur_gear: String = "1") -> void:
	_manual_display = is_manual
	active_gear_label = cur_gear
	if _brake_btn != null:
		_brake_btn.text = "FRENO" if is_manual else "FRENO / R"
	_refresh_gear_highlights()

func cycle_steer_or_visibility() -> String:
	var tm: String = str(SaveManager.data.get("settings", {}).get("touch_mode", "auto"))
	if not visible:
		SaveManager.data["settings"]["touch_mode"] = "on"
		_steer_mode = "wheel"
	elif _steer_mode == "wheel":
		_steer_mode = "arrows"
	elif _steer_mode == "arrows" and tm == "on":
		SaveManager.data["settings"]["touch_mode"] = "off"
	else:
		_steer_mode = "wheel"
		SaveManager.data["settings"]["touch_mode"] = "on"
	SaveManager.data["settings"]["steer_ui_mode"] = _steer_mode
	SaveManager.save_game()
	_apply_steer_mode()
	refresh_visibility()
	if not visible:
		return "Controles: OFF"
	return "Táctil: VOLANTE" if _steer_mode == "wheel" else "Táctil: FLECHAS"

func refresh_visibility() -> void:
	var mode: String = str(SaveManager.data.get("settings", {}).get("touch_mode", "auto"))
	if mode == "on":
		visible = true
	elif mode == "off":
		visible = false
	else:
		var has_hw_touch: bool = DisplayServer.is_touchscreen_available() or OS.has_feature("android") or OS.has_feature("ios") or _runtime_touch_detected
		if not has_hw_touch and OS.has_feature("web"):
			# In mobile browsers, JavaScriptBridge accurately checks navigator.maxTouchPoints > 0 on frame 1!
			var pts: Variant = JavaScriptBridge.eval("(navigator.maxTouchPoints || 0) > 0")
			if typeof(pts) == TYPE_BOOL and bool(pts):
				has_hw_touch = true
		visible = has_hw_touch
	_apply_steer_mode()

func _apply_steer_mode() -> void:
	if _wheel_widget != null:
		_wheel_widget.visible = (_steer_mode == "wheel")
		_wheel_widget.hold_when_stopped = hold_wheel_when_stopped
	if _arrows_box != null:
		_arrows_box.visible = (_steer_mode == "arrows")
	if _mode_toggle_btn != null:
		_mode_toggle_btn.text = "◉ Volante → Flechas" if _steer_mode == "wheel" else "◀▶ Flechas → Volante"

func _build_ui() -> void:
	# LEFT STEERING CLUSTER (Rotary Steering Wheel OR Left/Right Arrows + 1-tap Switcher!)
	var left_col := VBoxContainer.new()
	left_col.alignment = BoxContainer.ALIGNMENT_END
	left_col.add_theme_constant_override("separation", 6)
	left_col.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(left_col)
	left_col.anchor_left = 0.0
	left_col.anchor_right = 0.0
	left_col.anchor_top = 1.0
	left_col.anchor_bottom = 1.0
	left_col.grow_vertical = Control.GROW_DIRECTION_BEGIN
	left_col.offset_left = 18.0
	left_col.offset_right = 204.0
	left_col.offset_top = -226.0
	left_col.offset_bottom = -14.0

	_mode_toggle_btn = Button.new()
	_mode_toggle_btn.text = "◉ Volante → Flechas"
	_mode_toggle_btn.focus_mode = Control.FOCUS_NONE
	ThemeFactory.style_button(_mode_toggle_btn, ThemeFactory.CYAN, false, 11, 8, 4)
	_mode_toggle_btn.modulate.a = 0.86
	_mode_toggle_btn.pressed.connect(func():
		AudioManager.play_ui_click()
		_steer_mode = "arrows" if _steer_mode == "wheel" else "wheel"
		SaveManager.data["settings"]["steer_ui_mode"] = _steer_mode
		SaveManager.save_game()
		if _wheel_widget != null:
			_wheel_widget.reset_center()
		_apply_steer_mode()
	)
	left_col.add_child(_mode_toggle_btn)

	_wheel_widget = RotaryWheelWidget.new()
	_wheel_widget.custom_minimum_size = Vector2(174, 174)
	_wheel_widget.hold_when_stopped = hold_wheel_when_stopped
	left_col.add_child(_wheel_widget)

	_arrows_box = HBoxContainer.new()
	_arrows_box.add_theme_constant_override("separation", 12)
	_left_btn = _make_hold_btn("◀", ThemeFactory.CYAN, Vector2(84, 84), 26)
	_right_btn = _make_hold_btn("▶", ThemeFactory.CYAN, Vector2(84, 84), 26)
	_arrows_box.add_child(_left_btn)
	_arrows_box.add_child(_right_btn)
	left_col.add_child(_arrows_box)

	# RIGHT PEDALS & GEAR SHIFTER CLUSTER
	var right_pad := VBoxContainer.new()
	right_pad.alignment = BoxContainer.ALIGNMENT_END
	right_pad.add_theme_constant_override("separation", 8)
	right_pad.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(right_pad)
	right_pad.anchor_left = 1.0
	right_pad.anchor_right = 1.0
	right_pad.anchor_top = 1.0
	right_pad.anchor_bottom = 1.0
	right_pad.grow_horizontal = Control.GROW_DIRECTION_BEGIN
	right_pad.grow_vertical = Control.GROW_DIRECTION_BEGIN
	right_pad.offset_left = -286.0
	right_pad.offset_right = -18.0
	right_pad.offset_top = -186.0
	right_pad.offset_bottom = -14.0

	if parking_shifter_mode:
		var p_gear_row := HBoxContainer.new()
		p_gear_row.alignment = BoxContainer.ALIGNMENT_END
		p_gear_row.add_theme_constant_override("separation", 6)
		_hb_btn = _make_hold_btn("MANO", ThemeFactory.PURPLE, Vector2(66, 40), 12)
		p_gear_row.add_child(_hb_btn)
		for g_str in ["R", "N", "1", "2"]:
			var gb := Button.new()
			gb.text = g_str if g_str in ["R", "N"] else (g_str + "ª")
			gb.custom_minimum_size = Vector2(44, 40)
			gb.focus_mode = Control.FOCUS_NONE
			var target_g: String = g_str
			ThemeFactory.style_button(gb, ThemeFactory.CRIMSON if g_str == "R" else ThemeFactory.AMBER, false, 13, 6, 4)
			gb.pressed.connect(func():
				AudioManager.play_gear_shift(target_g == "R")
				direct_gear_requested.emit(target_g)
			)
			p_gear_row.add_child(gb)
			_gear_btns[g_str] = gb
		right_pad.add_child(p_gear_row)
	elif show_gear_buttons:
		var gear_row := HBoxContainer.new()
		gear_row.alignment = BoxContainer.ALIGNMENT_END
		gear_row.add_theme_constant_override("separation", 8)
		_hb_btn = _make_hold_btn("MANO", ThemeFactory.PURPLE, Vector2(82, 42), 13)
		var g_dn := Button.new()
		g_dn.text = "M- / R"
		g_dn.custom_minimum_size = Vector2(72, 42)
		g_dn.focus_mode = Control.FOCUS_NONE
		ThemeFactory.style_button(g_dn, ThemeFactory.AMBER, false, 14, 8, 6)
		g_dn.pressed.connect(func(): shift_down_requested.emit())
		var g_up := Button.new()
		g_up.text = "M+"
		g_up.custom_minimum_size = Vector2(68, 42)
		g_up.focus_mode = Control.FOCUS_NONE
		ThemeFactory.style_button(g_up, ThemeFactory.AMBER, false, 14, 8, 6)
		g_up.pressed.connect(func(): shift_up_requested.emit())
		gear_row.add_child(_hb_btn)
		gear_row.add_child(g_dn)
		gear_row.add_child(g_up)
		right_pad.add_child(gear_row)
	else:
		var hb_row := HBoxContainer.new()
		hb_row.alignment = BoxContainer.ALIGNMENT_END
		_hb_btn = _make_hold_btn("FRENO MANO", ThemeFactory.PURPLE, Vector2(114, 38), 12)
		hb_row.add_child(_hb_btn)
		right_pad.add_child(hb_row)

	var pedal_row := HBoxContainer.new()
	pedal_row.alignment = BoxContainer.ALIGNMENT_END
	pedal_row.add_theme_constant_override("separation", 12)
	_brake_btn = _make_hold_btn("FRENO / R", ThemeFactory.CRIMSON, Vector2(110, 84), 14)
	_gas_btn = _make_hold_btn("GAS", ThemeFactory.EMERALD, Vector2(118, 94), 18)
	pedal_row.add_child(_brake_btn)
	pedal_row.add_child(_gas_btn)
	right_pad.add_child(pedal_row)

	_apply_steer_mode()

func _refresh_gear_highlights() -> void:
	for k in _gear_btns.keys():
		var gs: String = str(k)
		var b: Button = _gear_btns[gs]
		var act: bool = (gs == active_gear_label)
		var col: Color = ThemeFactory.CRIMSON if gs == "R" else (ThemeFactory.TEXT_MUTED if gs == "N" else ThemeFactory.EMERALD)
		ThemeFactory.style_button(b, col, act, 13, 6, 4)

func _make_hold_btn(text: String, accent: Color, min_sz: Vector2, font_sz: int = 24) -> MultiTouchHoldButton:
	var b := MultiTouchHoldButton.new()
	b.text = text
	b.custom_minimum_size = min_sz
	b.focus_mode = Control.FOCUS_NONE
	ThemeFactory.style_button(b, accent, false, font_sz, 10, 8)
	b.modulate.a = 0.84
	return b

func _process(_delta: float) -> void:
	if _wheel_widget != null:
		_wheel_widget.car_speed_abs = current_speed_abs
	if _steer_mode == "wheel" and _wheel_widget != null:
		steer_input = _wheel_widget.steer_norm
	else:
		var l: float = 1.0 if (_left_btn != null and _left_btn.is_held) else 0.0
		var r: float = 1.0 if (_right_btn != null and _right_btn.is_held) else 0.0
		steer_input = r - l
	accel_input = 1.0 if (_gas_btn != null and _gas_btn.is_held) else 0.0
	brake_input = 1.0 if (_brake_btn != null and _brake_btn.is_held) else 0.0
	handbrake_pressed = (_hb_btn != null and _hb_btn.is_held)
