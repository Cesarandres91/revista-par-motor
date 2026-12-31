class_name TouchControls
extends Control

signal shift_up_requested
signal shift_down_requested

var steer_input: float = 0.0
var accel_input: float = 0.0
var brake_input: float = 0.0
var handbrake_pressed: bool = false
var show_gear_buttons: bool = true

var _left_held: bool = false
var _right_held: bool = false
var _accel_held: bool = false
var _brake_held: bool = false
var _hb_held: bool = false

func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	_build_ui()
	refresh_visibility()

func refresh_visibility() -> void:
	var mode := str(SaveManager.data.get("settings", {}).get("touch_mode", "auto"))
	if mode == "on":
		visible = true
	elif mode == "off":
		visible = false
	else:
		visible = DisplayServer.is_touchscreen_available() or OS.has_feature("android") or OS.has_feature("ios")

func _build_ui() -> void:
	var left_pad := HBoxContainer.new()
	left_pad.anchor_top = 1.0
	left_pad.anchor_bottom = 1.0
	left_pad.offset_left = 22
	left_pad.offset_bottom = -22
	left_pad.offset_top = -104
	left_pad.add_theme_constant_override("separation", 14)
	add_child(left_pad)

	var b_left := _make_pad_btn("◀", ThemeFactory.CYAN, Vector2(82, 78))
	b_left.button_down.connect(func(): _left_held = true; _sync())
	b_left.button_up.connect(func(): _left_held = false; _sync())
	left_pad.add_child(b_left)

	var b_right := _make_pad_btn("▶", ThemeFactory.CYAN, Vector2(82, 78))
	b_right.button_down.connect(func(): _right_held = true; _sync())
	b_right.button_up.connect(func(): _right_held = false; _sync())
	left_pad.add_child(b_right)

	var right_pad := VBoxContainer.new()
	right_pad.anchor_left = 1.0
	right_pad.anchor_right = 1.0
	right_pad.anchor_top = 1.0
	right_pad.anchor_bottom = 1.0
	right_pad.offset_right = -22
	right_pad.offset_bottom = -22
	right_pad.offset_left = -268
	right_pad.offset_top = -170
	right_pad.add_theme_constant_override("separation", 10)
	add_child(right_pad)

	if show_gear_buttons:
		var gear_row := HBoxContainer.new()
		gear_row.alignment = BoxContainer.ALIGNMENT_END
		gear_row.add_theme_constant_override("separation", 10)
		var g_dn := _make_pad_btn("M-", ThemeFactory.AMBER, Vector2(64, 44), 16)
		g_dn.pressed.connect(func(): shift_down_requested.emit())
		var g_up := _make_pad_btn("M+", ThemeFactory.AMBER, Vector2(64, 44), 16)
		g_up.pressed.connect(func(): shift_up_requested.emit())
		var hb := _make_pad_btn("FRENO", ThemeFactory.PURPLE, Vector2(92, 44), 14)
		hb.button_down.connect(func(): _hb_held = true; _sync())
		hb.button_up.connect(func(): _hb_held = false; _sync())
		gear_row.add_child(hb)
		gear_row.add_child(g_dn)
		gear_row.add_child(g_up)
		right_pad.add_child(gear_row)

	var pedal_row := HBoxContainer.new()
	pedal_row.alignment = BoxContainer.ALIGNMENT_END
	pedal_row.add_theme_constant_override("separation", 12)
	var b_brake := _make_pad_btn("FRENO / R", ThemeFactory.CRIMSON, Vector2(104, 82), 14)
	b_brake.button_down.connect(func(): _brake_held = true; _sync())
	b_brake.button_up.connect(func(): _brake_held = false; _sync())
	var b_gas := _make_pad_btn("GAS", ThemeFactory.EMERALD, Vector2(114, 92), 18)
	b_gas.button_down.connect(func(): _accel_held = true; _sync())
	b_gas.button_up.connect(func(): _accel_held = false; _sync())
	pedal_row.add_child(b_brake)
	pedal_row.add_child(b_gas)
	right_pad.add_child(pedal_row)

func _make_pad_btn(text: String, accent: Color, min_sz: Vector2, font_sz: int = 26) -> Button:
	var b := Button.new()
	b.text = text
	b.custom_minimum_size = min_sz
	b.focus_mode = Control.FOCUS_NONE
	ThemeFactory.style_button(b, accent, false, font_sz, 10, 8)
	b.modulate.a = 0.80
	return b

func _sync() -> void:
	steer_input = (1.0 if _right_held else 0.0) - (1.0 if _left_held else 0.0)
	accel_input = 1.0 if _accel_held else 0.0
	brake_input = 1.0 if _brake_held else 0.0
	handbrake_pressed = _hb_held
