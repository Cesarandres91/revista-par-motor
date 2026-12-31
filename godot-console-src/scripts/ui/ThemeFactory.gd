class_name ThemeFactory
extends RefCounted

const BG_DARK := Color(0.039, 0.051, 0.078, 0.96)
const BG_PANEL := Color(0.067, 0.086, 0.129, 0.95)
const BG_CARD := Color(0.098, 0.125, 0.184, 0.96)
const BG_PAPER := Color(0.935, 0.910, 0.845, 0.98)
const INK_DARK := Color(0.11, 0.12, 0.15, 1.0)
const BORDER_SUBTLE := Color(0.24, 0.32, 0.45, 0.68)
const TEXT_MAIN := Color(0.953, 0.969, 0.988, 1.0)
const TEXT_MUTED := Color(0.64, 0.71, 0.81, 1.0)

const AMBER := Color(0.965, 0.737, 0.145, 1.0)
const CYAN := Color(0.275, 0.835, 1.0, 1.0)
const EMERALD := Color(0.267, 0.867, 0.553, 1.0)
const CRIMSON := Color(0.945, 0.282, 0.235, 1.0)
const PURPLE := Color(0.690, 0.518, 0.988, 1.0)
const PLATINUM := Color(0.84, 0.91, 1.0, 1.0)

static var _h_scrim_tex: Texture2D = null

static func get_horizontal_scrim(w: int = 256) -> Texture2D:
	if _h_scrim_tex != null:
		return _h_scrim_tex
	var img := Image.create(w, 4, false, Image.FORMAT_RGBA8)
	for x in range(w):
		var u := float(x) / float(w - 1)
		var a := pow(clampf(1.0 - u, 0.0, 1.0), 1.45) * 0.88
		for y in range(4):
			img.set_pixel(x, y, Color(0.02, 0.03, 0.055, a))
	_h_scrim_tex = ImageTexture.create_from_image(img)
	return _h_scrim_tex

static func make_box(bg: Color, border: Color = BORDER_SUBTLE, radius: int = 10, border_w: int = 1, pad_h: int = 14, pad_v: int = 10) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	sb.set_border_width_all(border_w)
	sb.set_corner_radius_all(radius)
	sb.content_margin_left = pad_h
	sb.content_margin_right = pad_h
	sb.content_margin_top = pad_v
	sb.content_margin_bottom = pad_v
	sb.shadow_color = Color(0, 0, 0, 0.36)
	sb.shadow_size = 7
	sb.shadow_offset = Vector2(0, 3)
	return sb

static func make_paper_box(border: Color = Color(0.58, 0.52, 0.40, 0.85), pad_h: int = 14, pad_v: int = 12) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = BG_PAPER
	sb.border_color = border
	sb.set_border_width_all(2)
	sb.set_corner_radius_all(4)
	sb.content_margin_left = pad_h
	sb.content_margin_right = pad_h
	sb.content_margin_top = pad_v
	sb.content_margin_bottom = pad_v
	sb.shadow_color = Color(0, 0, 0, 0.42)
	sb.shadow_size = 8
	sb.shadow_offset = Vector2(2, 4)
	return sb

static func style_button(btn: Button, accent: Color = CYAN, filled: bool = false, font_size: int = 14, pad_h: int = 14, pad_v: int = 8) -> void:
	var base_bg := accent.darkened(0.06) if filled else Color(0.088, 0.116, 0.172, 0.96)
	var hover_bg := accent.lightened(0.10) if filled else Color(accent.r * 0.24 + 0.07, accent.g * 0.24 + 0.09, accent.b * 0.24 + 0.14, 0.98)
	var press_bg := accent.darkened(0.22) if filled else accent.darkened(0.55)
	var border_col := accent.lightened(0.22) if filled else Color(accent.r, accent.g, accent.b, 0.78)
	var txt_col := Color(0.035, 0.045, 0.065) if filled else TEXT_MAIN

	var n := make_box(base_bg, border_col, 8, 2 if filled else 1, pad_h, pad_v)
	var h := make_box(hover_bg, accent.lightened(0.15), 8, 2, pad_h, pad_v)
	var p := make_box(press_bg, Color.WHITE, 8, 2, pad_h, pad_v)
	var d := make_box(Color(0.07, 0.08, 0.11, 0.68), Color(0.22, 0.26, 0.33, 0.42), 8, 1, pad_h, pad_v)

	btn.add_theme_stylebox_override("normal", n)
	btn.add_theme_stylebox_override("hover", h)
	btn.add_theme_stylebox_override("pressed", p)
	btn.add_theme_stylebox_override("focus", h)
	btn.add_theme_stylebox_override("disabled", d)
	btn.add_theme_color_override("font_color", txt_col)
	btn.add_theme_color_override("font_hover_color", txt_col if filled else Color.WHITE)
	btn.add_theme_color_override("font_pressed_color", txt_col if filled else Color.WHITE)
	btn.add_theme_color_override("font_disabled_color", Color(0.45, 0.51, 0.60, 0.68))
	btn.add_theme_font_size_override("font_size", font_size)
	btn.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	if not btn.has_meta("hover_sound_bound"):
		btn.set_meta("hover_sound_bound", true)
		btn.mouse_entered.connect(func():
			if not btn.disabled and Engine.get_main_loop() is SceneTree:
				var tree := Engine.get_main_loop() as SceneTree
				var am := tree.root.get_node_or_null("AudioManager")
				if am != null and am.has_method("play_ui_hover"):
					am.play_ui_hover()
		)

static func style_panel(panel: PanelContainer, bg: Color = BG_PANEL, border: Color = BORDER_SUBTLE, radius: int = 12, pad_h: int = 14, pad_v: int = 11) -> void:
	panel.add_theme_stylebox_override("panel", make_box(bg, border, radius, 1, pad_h, pad_v))

static func style_progress_bar(bar: ProgressBar, fill_col: Color = EMERALD, bg_col: Color = Color(0.05, 0.07, 0.11, 0.95)) -> void:
	var bg := StyleBoxFlat.new()
	bg.bg_color = bg_col
	bg.border_color = Color(fill_col.r, fill_col.g, fill_col.b, 0.45)
	bg.set_border_width_all(1)
	bg.set_corner_radius_all(5)
	var fg := StyleBoxFlat.new()
	fg.bg_color = fill_col
	fg.set_corner_radius_all(4)
	bar.add_theme_stylebox_override("background", bg)
	bar.add_theme_stylebox_override("fill", fg)

static func make_label(text: String, font_size: int = 14, color: Color = TEXT_MAIN, wrap: bool = false, align: HorizontalAlignment = HORIZONTAL_ALIGNMENT_LEFT) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_size_override("font_size", font_size)
	l.add_theme_color_override("font_color", color)
	l.horizontal_alignment = align
	if wrap:
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	return l

static func make_badge(text: String, accent: Color = AMBER, font_size: int = 11) -> PanelContainer:
	var pc := PanelContainer.new()
	pc.add_theme_stylebox_override("panel", make_box(Color(accent.r, accent.g, accent.b, 0.18), Color(accent.r, accent.g, accent.b, 0.78), 6, 1, 9, 3))
	var lbl := make_label(text, font_size, accent.lightened(0.22))
	pc.add_child(lbl)
	return pc

static func make_pp_badge(pp: int, drivetrain: String = "FWD") -> PanelContainer:
	var col := EMERALD if pp < 450 else (CYAN if pp < 540 else (AMBER if pp < 610 else CRIMSON))
	var pc := PanelContainer.new()
	pc.add_theme_stylebox_override("panel", make_box(Color(0.05, 0.07, 0.11, 0.96), col, 6, 2, 10, 4))
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 6)
	h.add_child(make_label(drivetrain.to_upper(), 11, TEXT_MUTED))
	h.add_child(make_label("PP %d" % pp, 13, col))
	pc.add_child(h)
	return pc

static func make_key_prompt(key_txt: String, action_txt: String, accent: Color = CYAN) -> HBoxContainer:
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 6)
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", make_box(Color(0.12, 0.16, 0.23, 0.98), accent, 5, 1, 7, 2))
	p.add_child(make_label(key_txt, 11, accent.lightened(0.2)))
	h.add_child(p)
	h.add_child(make_label(action_txt, 12, TEXT_MUTED))
	return h

static func build_base_theme() -> Theme:
	var t := Theme.new()
	t.default_font_size = 14
	t.set_color("font_color", "Label", TEXT_MAIN)
	t.set_stylebox("panel", "PanelContainer", make_box(BG_PANEL, BORDER_SUBTLE, 12, 1, 12, 10))
	t.set_stylebox("panel", "PopupPanel", make_box(BG_DARK, AMBER, 12, 2, 16, 14))
	t.set_stylebox("panel", "TabContainer", make_box(Color(0.05, 0.065, 0.10, 0.96), BORDER_SUBTLE, 10, 1, 10, 10))
	t.set_stylebox("tab_selected", "TabContainer", make_box(Color(0.12, 0.18, 0.28, 1.0), CYAN, 7, 2, 14, 7))
	t.set_stylebox("tab_unselected", "TabContainer", make_box(Color(0.06, 0.08, 0.12, 0.90), BORDER_SUBTLE, 7, 1, 12, 6))
	t.set_stylebox("tab_hovered", "TabContainer", make_box(Color(0.10, 0.14, 0.22, 0.96), AMBER, 7, 1, 12, 6))
	t.set_color("font_selected_color", "TabContainer", Color.WHITE)
	t.set_color("font_unselected_color", "TabContainer", TEXT_MUTED)
	return t
