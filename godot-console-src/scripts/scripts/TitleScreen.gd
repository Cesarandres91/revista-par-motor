extends Control

var _bg: TextureRect
var _career_strip_lbl: Label
var _trophy_btn: Button
var _primary_cta_btn: Button
var _trophy_backdrop: ColorRect
var _trophy_list_grid: GridContainer
var _trophy_summary_lbl: Label
var _trophy_progress_bar: ProgressBar
var _settings_backdrop: ColorRect
var _reset_confirm_row: HBoxContainer
var _reset_trigger_btn: Button
var _t: float = 0.0

func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	theme = ThemeFactory.build_base_theme()
	_build_ui()
	if not SaveManager.state_changed.is_connected(_refresh_live_state):
		SaveManager.state_changed.connect(_refresh_live_state)

func _exit_tree() -> void:
	if SaveManager.state_changed.is_connected(_refresh_live_state):
		SaveManager.state_changed.disconnect(_refresh_live_state)

func _build_ui() -> void:
	# 1. Background hero artwork with gentle breathing zoom & cursor parallax
	_bg = TextureRect.new()
	_bg.texture = GameData.get_scene_texture("titleHero")
	_bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_bg.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	_bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	_bg.offset_left = -28.0
	_bg.offset_right = 28.0
	_bg.offset_top = -20.0
	_bg.offset_bottom = 20.0
	add_child(_bg)

	# Subtle full-screen contrast glaze so bright highlights stay legible
	var base_glaze: ColorRect = ColorRect.new()
	base_glaze.set_anchors_preset(Control.PRESET_FULL_RECT)
	base_glaze.color = Color(0.02, 0.03, 0.055, 0.24)
	base_glaze.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(base_glaze)

	# Seamless full-viewport feathered horizontal scrim (zero vertical seam!)
	var horiz_scrim: TextureRect = TextureRect.new()
	horiz_scrim.texture = ThemeFactory.get_horizontal_scrim(256)
	horiz_scrim.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	horiz_scrim.stretch_mode = TextureRect.STRETCH_SCALE
	horiz_scrim.set_anchors_preset(Control.PRESET_FULL_RECT)
	horiz_scrim.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(horiz_scrim)

	# Floating garage spark embers
	var sparks: CPUParticles2D = CPUParticles2D.new()
	sparks.position = Vector2(640.0, 740.0)
	sparks.amount = 34
	sparks.lifetime = 5.0
	sparks.texture = LightTextureFactory.get_soft_particle(24)
	sparks.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	sparks.emission_rect_extents = Vector2(640.0, 12.0)
	sparks.direction = Vector2(0.12, -1.0)
	sparks.spread = 18.0
	sparks.initial_velocity_min = 38.0
	sparks.initial_velocity_max = 95.0
	sparks.gravity = Vector2(12.0, -8.0)
	sparks.scale_amount_min = 0.14
	sparks.scale_amount_max = 0.34
	var g: Gradient = Gradient.new()
	g.colors = PackedColorArray([
		Color(1.0, 0.72, 0.20, 0.85),
		Color(0.31, 0.82, 1.0, 0.45),
		Color(1.0, 0.45, 0.12, 0.0)
	])
	g.offsets = PackedFloat32Array([0.0, 0.55, 1.0])
	sparks.color_ramp = g
	add_child(sparks)

	# Main console safe-area frame (1280x720 -> 1192x680)
	var margin: MarginContainer = MarginContainer.new()
	margin.set_anchors_preset(Control.PRESET_FULL_RECT)
	margin.add_theme_constant_override("margin_left", 44)
	margin.add_theme_constant_override("margin_right", 44)
	margin.add_theme_constant_override("margin_top", 22)
	margin.add_theme_constant_override("margin_bottom", 18)
	add_child(margin)

	var root_v: VBoxContainer = VBoxContainer.new()
	root_v.add_theme_constant_override("separation", 10)
	margin.add_child(root_v)

	# --- TOP CONSOLE BAR ---
	var top_bar: HBoxContainer = HBoxContainer.new()
	top_bar.add_theme_constant_override("separation", 10)
	top_bar.alignment = BoxContainer.ALIGNMENT_CENTER
	root_v.add_child(top_bar)

	var edition_pill: PanelContainer = ThemeFactory.make_badge("PAR MOTOR · CONSOLE EDITION", ThemeFactory.CYAN, 11)
	edition_pill.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	top_bar.add_child(edition_pill)

	var career_strip_panel: PanelContainer = PanelContainer.new()
	career_strip_panel.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ThemeFactory.style_panel(career_strip_panel, Color(0.05, 0.07, 0.11, 0.90), Color(0.96, 0.74, 0.15, 0.55), 7, 12, 5)
	_career_strip_lbl = ThemeFactory.make_label("", 12, ThemeFactory.TEXT_MAIN)
	career_strip_panel.add_child(_career_strip_lbl)
	top_bar.add_child(career_strip_panel)

	var top_sp: Control = Control.new()
	top_sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top_bar.add_child(top_sp)

	_trophy_btn = Button.new()
	_trophy_btn.text = "[TROFEOS PS]"
	_trophy_btn.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ThemeFactory.style_button(_trophy_btn, ThemeFactory.AMBER, false, 12, 12, 6)
	_trophy_btn.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		_open_trophy_modal()
	)
	top_bar.add_child(_trophy_btn)

	var radio: RadioWidget = RadioWidget.new()
	radio.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	top_bar.add_child(radio)

	# Upper flex spacer
	var mid_sp_top: Control = Control.new()
	mid_sp_top.size_flags_vertical = Control.SIZE_EXPAND_FILL
	root_v.add_child(mid_sp_top)

	# --- LEFT HERO STACK + GRAN TURISMO WORLD MODE CARDS ---
	var hero_col: VBoxContainer = VBoxContainer.new()
	hero_col.add_theme_constant_override("separation", 10)
	hero_col.custom_minimum_size = Vector2(620.0, 0.0)
	hero_col.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	root_v.add_child(hero_col)

	var kicker: Label = ThemeFactory.make_label(
		"TALLER ANTI-ESTAFAS · ESTACIONAMIENTO ACKERMANN 1:1 · TOUGE NOCTURNO",
		12,
		ThemeFactory.AMBER
	)
	hero_col.add_child(kicker)

	var title_row: HBoxContainer = HBoxContainer.new()
	title_row.add_theme_constant_override("separation", 14)
	hero_col.add_child(title_row)

	var title_lbl: Label = ThemeFactory.make_label("PAR MOTOR", 50, Color.WHITE)
	title_lbl.add_theme_color_override("font_shadow_color", Color(0.95, 0.55, 0.08, 0.45))
	title_lbl.add_theme_constant_override("shadow_offset_x", 3)
	title_lbl.add_theme_constant_override("shadow_offset_y", 4)
	title_row.add_child(title_lbl)

	var sub_lbl: Label = ThemeFactory.make_label("WORLD HUB", 20, ThemeFactory.CYAN)
	sub_lbl.size_flags_vertical = Control.SIZE_SHRINK_END
	title_row.add_child(sub_lbl)

	var desc: Label = ThemeFactory.make_label(
		"Diagnostica 33 casos clínicos con instrumental real, certifícate en la Academia de Kenji, domina 12 maniobras 1:1 y derrota a los 5 jefes de la Blacklist nocturna.",
		13,
		Color(0.85, 0.90, 0.97),
		true
	)
	desc.custom_minimum_size = Vector2(600.0, 0.0)
	hero_col.add_child(desc)

	# Primary Career CTA
	_primary_cta_btn = Button.new()
	_primary_cta_btn.custom_minimum_size = Vector2(620.0, 48.0)
	_primary_cta_btn.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/WorkshopHub.tscn")
	)
	hero_col.add_child(_primary_cta_btn)

	# 2x2 Gran Turismo Console Mode Grid
	var mode_grid: GridContainer = GridContainer.new()
	mode_grid.columns = 2
	mode_grid.add_theme_constant_override("h_separation", 10)
	mode_grid.add_theme_constant_override("v_separation", 10)
	hero_col.add_child(mode_grid)

	mode_grid.add_child(_make_world_mode_card(
		"[◆ ARCADE & LICENCIAS GT]",
		"8 Tramos Touge (B·A·S) · Drift · 12 Cajones",
		ThemeFactory.CYAN,
		func() -> void:
			AudioManager.play_ui_click()
			SceneManager.go_to("res://scenes/ArcadeBlacklist.tscn", {"tab": 0})
	))

	mode_grid.add_child(_make_world_mode_card(
		"[▲ BLACKLIST NOCTURNA (5 JEFES)]",
		"Duelos 1 vs 1 (#5 a #1) · Trofeos Visuales",
		ThemeFactory.CRIMSON,
		func() -> void:
			AudioManager.play_ui_click()
			SceneManager.go_to("res://scenes/ArcadeBlacklist.tscn", {"tab": 1})
	))

	mode_grid.add_child(_make_world_mode_card(
		"[● GARAJE PROYECTO & DYNO]",
		"8 Autos JDM/Euro · Curvas Par/CV · Setup",
		ThemeFactory.AMBER,
		func() -> void:
			AudioManager.play_ui_click()
			SceneManager.go_to("res://scenes/ProjectGarage.tscn")
	))

	mode_grid.add_child(_make_world_mode_card(
		"[★ ACADEMIA KENJI & ATLAS (36 PIEZAS)]",
		"10 Exámenes (+Bono $) · Enciclopedia Real",
		ThemeFactory.EMERALD,
		func() -> void:
			AudioManager.play_ui_click()
			SceneManager.go_to("res://scenes/AcademyAtlas.tscn")
	))

	# Dedicated 1-Click Free Parking & Driving Academy Row + Settings
	var bottom_actions: HBoxContainer = HBoxContainer.new()
	bottom_actions.add_theme_constant_override("separation", 10)
	hero_col.add_child(bottom_actions)

	var free_park_btn: Button = Button.new()
	free_park_btn.text = "[P] SOLO PARKING & MANEJO LIBRE 1:1 (FANTASMA)"
	free_park_btn.custom_minimum_size = Vector2(395.0, 40.0)
	ThemeFactory.style_button(free_park_btn, ThemeFactory.PURPLE, true, 13, 14, 8)
	free_park_btn.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/ParkingStage.tscn", {"phase": "practice", "challenge_id": "paralelo"})
	)
	bottom_actions.add_child(free_park_btn)

	var settings_btn: Button = Button.new()
	settings_btn.text = "[AJUSTES & VOLANTE]"
	settings_btn.custom_minimum_size = Vector2(215.0, 40.0)
	ThemeFactory.style_button(settings_btn, ThemeFactory.PLATINUM, false, 13, 12, 8)
	settings_btn.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		_open_settings_modal()
	)
	bottom_actions.add_child(settings_btn)

	# Lower flex spacer
	var mid_sp_bot: Control = Control.new()
	mid_sp_bot.size_flags_vertical = Control.SIZE_EXPAND_FILL
	root_v.add_child(mid_sp_bot)

	# --- BOTTOM DUALSHOCK / KEYBOARD PROMPT BAR ---
	var prompt_bar: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(prompt_bar, Color(0.04, 0.055, 0.09, 0.86), ThemeFactory.BORDER_SUBTLE, 8, 14, 6)
	root_v.add_child(prompt_bar)

	var prompt_row: HBoxContainer = HBoxContainer.new()
	prompt_row.add_theme_constant_override("separation", 20)
	prompt_row.alignment = BoxContainer.ALIGNMENT_CENTER
	prompt_bar.add_child(prompt_row)

	prompt_row.add_child(ThemeFactory.make_key_prompt("WASD / Stick", "Conducir", ThemeFactory.CYAN))
	prompt_row.add_child(ThemeFactory.make_key_prompt("Espacio / O", "Drift", ThemeFactory.AMBER))
	prompt_row.add_child(ThemeFactory.make_key_prompt("Q/E / L1 R1", "Marchas", ThemeFactory.EMERALD))
	prompt_row.add_child(ThemeFactory.make_key_prompt("1-9", "Herramientas", ThemeFactory.PURPLE))

	var prompt_sp: Control = Control.new()
	prompt_sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	prompt_row.add_child(prompt_sp)

	var platform_lbl: Label = ThemeFactory.make_label("DUALSHOCK · TECLADO · TÁCTIL", 11, ThemeFactory.TEXT_MUTED)
	prompt_row.add_child(platform_lbl)

	_build_trophy_modal()
	_build_settings_modal()
	_refresh_live_state()

func _make_world_mode_card(title_txt: String, sub_txt: String, accent: Color, on_press: Callable) -> Button:
	var btn: Button = Button.new()
	btn.text = ""
	btn.custom_minimum_size = Vector2(305.0, 64.0)
	btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_button(btn, accent, false, 13, 10, 8)
	btn.pressed.connect(on_press)

	var inner_m: MarginContainer = MarginContainer.new()
	inner_m.set_anchors_preset(Control.PRESET_FULL_RECT)
	inner_m.add_theme_constant_override("margin_left", 10)
	inner_m.add_theme_constant_override("margin_right", 8)
	inner_m.add_theme_constant_override("margin_top", 8)
	inner_m.add_theme_constant_override("margin_bottom", 8)
	inner_m.mouse_filter = Control.MOUSE_FILTER_IGNORE
	btn.add_child(inner_m)

	var vb: VBoxContainer = VBoxContainer.new()
	vb.add_theme_constant_override("separation", 3)
	vb.alignment = BoxContainer.ALIGNMENT_CENTER
	vb.mouse_filter = Control.MOUSE_FILTER_IGNORE
	inner_m.add_child(vb)

	var t_lbl: Label = ThemeFactory.make_label(title_txt, 11, accent.lightened(0.22))
	t_lbl.clip_text = true
	t_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vb.add_child(t_lbl)

	var s_lbl: Label = ThemeFactory.make_label(sub_txt, 11, ThemeFactory.TEXT_MUTED)
	s_lbl.clip_text = true
	s_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vb.add_child(s_lbl)

	return btn

func _refresh_live_state() -> void:
	var day_num: int = int(SaveManager.data.get("day", 1))
	var cash_num: int = int(SaveManager.data.get("cash", 300))
	var rep_num: int = int(SaveManager.data.get("reputation", 75))
	var catalog: Array = SaveManager.get_trophy_catalog()
	var total_trophies: int = catalog.size()
	var unlocked_arr: Array = SaveManager.data.get("unlocked_trophies", [])
	var unlocked_cnt: int = unlocked_arr.size()
	var completed_cases: Array = SaveManager.data.get("completed_cases", [])

	if _career_strip_lbl != null:
		_career_strip_lbl.text = "DÍA %d  ·  $%d  ·  REP %d  ·  TROFEOS %d/%d" % [
			day_num, cash_num, rep_num, unlocked_cnt, total_trophies
		]

	if _trophy_btn != null:
		_trophy_btn.text = "[TROFEOS PS]"

	if _primary_cta_btn != null:
		if SaveManager.has_progress():
			_primary_cta_btn.text = "[▶ CONTINUAR CARRERA · DÍA %d  ($%d · %d/33 CASOS)]" % [
				day_num, cash_num, completed_cases.size()
			]
			ThemeFactory.style_button(_primary_cta_btn, ThemeFactory.AMBER, true, 15, 18, 11)
		else:
			_primary_cta_btn.text = "[▶ MODO CARRERA · TALLER ANTI-ESTAFAS]"
			ThemeFactory.style_button(_primary_cta_btn, ThemeFactory.EMERALD, true, 15, 18, 11)

	if _trophy_backdrop != null and _trophy_backdrop.visible:
		_populate_trophy_cabinet()

func _build_trophy_modal() -> void:
	_trophy_backdrop = ColorRect.new()
	_trophy_backdrop.visible = false
	_trophy_backdrop.set_anchors_preset(Control.PRESET_FULL_RECT)
	_trophy_backdrop.color = Color(0.01, 0.015, 0.03, 0.82)
	add_child(_trophy_backdrop)

	var modal: PanelContainer = PanelContainer.new()
	modal.anchor_left = 0.5
	modal.anchor_top = 0.5
	modal.anchor_right = 0.5
	modal.anchor_bottom = 0.5
	modal.offset_left = -450.0
	modal.offset_right = 450.0
	modal.offset_top = -280.0
	modal.offset_bottom = 280.0
	ThemeFactory.style_panel(modal, ThemeFactory.BG_DARK, ThemeFactory.AMBER, 14, 20, 16)
	_trophy_backdrop.add_child(modal)

	var v: VBoxContainer = VBoxContainer.new()
	v.add_theme_constant_override("separation", 10)
	modal.add_child(v)

	var hdr: HBoxContainer = HBoxContainer.new()
	hdr.add_theme_constant_override("separation", 12)
	v.add_child(hdr)

	hdr.add_child(ThemeFactory.make_badge("[PS] TROPHY CABINET", ThemeFactory.CYAN, 11))
	hdr.add_child(ThemeFactory.make_label("GABINETE OFICIAL DE TROFEOS · PAR MOTOR", 18, ThemeFactory.AMBER))

	var sp: Control = Control.new()
	sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hdr.add_child(sp)

	var close_b: Button = Button.new()
	close_b.text = "[✕ CERRAR]"
	ThemeFactory.style_button(close_b, ThemeFactory.CRIMSON, false, 12, 12, 5)
	close_b.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		_trophy_backdrop.visible = false
	)
	hdr.add_child(close_b)

	var sum_row: HBoxContainer = HBoxContainer.new()
	sum_row.add_theme_constant_override("separation", 14)
	v.add_child(sum_row)

	_trophy_summary_lbl = ThemeFactory.make_label("", 13, ThemeFactory.TEXT_MAIN)
	sum_row.add_child(_trophy_summary_lbl)

	var sum_sp: Control = Control.new()
	sum_sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sum_row.add_child(sum_sp)

	_trophy_progress_bar = ProgressBar.new()
	_trophy_progress_bar.min_value = 0.0
	_trophy_progress_bar.max_value = 16.0
	_trophy_progress_bar.show_percentage = false
	_trophy_progress_bar.custom_minimum_size = Vector2(240.0, 14.0)
	_trophy_progress_bar.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ThemeFactory.style_progress_bar(_trophy_progress_bar, ThemeFactory.AMBER)
	sum_row.add_child(_trophy_progress_bar)

	var sc: ScrollContainer = ScrollContainer.new()
	sc.size_flags_vertical = Control.SIZE_EXPAND_FILL
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	v.add_child(sc)

	_trophy_list_grid = GridContainer.new()
	_trophy_list_grid.columns = 2
	_trophy_list_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_trophy_list_grid.add_theme_constant_override("h_separation", 10)
	_trophy_list_grid.add_theme_constant_override("v_separation", 10)
	sc.add_child(_trophy_list_grid)

func _open_trophy_modal() -> void:
	if _settings_backdrop != null:
		_settings_backdrop.visible = false
	_populate_trophy_cabinet()
	_trophy_backdrop.visible = true

func _populate_trophy_cabinet() -> void:
	if _trophy_list_grid == null:
		return
	for ch: Node in _trophy_list_grid.get_children():
		ch.queue_free()

	var catalog: Array = SaveManager.get_trophy_catalog()
	var unlocked_total: int = 0
	var cnt_plat: int = 0
	var cnt_gold: int = 0
	var cnt_silver: int = 0
	var cnt_bronze: int = 0

	for item_var: Variant in catalog:
		var t: Dictionary = item_var as Dictionary
		var tid: String = str(t.get("id", ""))
		var tier: String = str(t.get("tier", "bronze"))
		var title_s: String = str(t.get("title", ""))
		var desc_s: String = str(t.get("desc", ""))
		var unlocked: bool = SaveManager.has_trophy(tid)

		if unlocked:
			unlocked_total += 1
			if tier == "platinum":
				cnt_plat += 1
			elif tier == "gold":
				cnt_gold += 1
			elif tier == "silver":
				cnt_silver += 1
			else:
				cnt_bronze += 1

		var tier_label: String = "[BRONCE] ●"
		var tier_col: Color = Color(0.84, 0.52, 0.28)
		if tier == "platinum":
			tier_label = "[PLATINO] ★"
			tier_col = ThemeFactory.PLATINUM
		elif tier == "gold":
			tier_label = "[ORO] ★"
			tier_col = ThemeFactory.AMBER
		elif tier == "silver":
			tier_label = "[PLATA] ◆"
			tier_col = Color(0.76, 0.84, 0.94)

		var card: PanelContainer = PanelContainer.new()
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		card.custom_minimum_size = Vector2(415.0, 78.0)
		var bg_col: Color = Color(0.10, 0.14, 0.21, 0.96) if unlocked else Color(0.055, 0.07, 0.105, 0.92)
		var border_col: Color = tier_col if unlocked else Color(0.20, 0.26, 0.36, 0.48)
		ThemeFactory.style_panel(card, bg_col, border_col, 9, 12, 9)

		var cv: VBoxContainer = VBoxContainer.new()
		cv.add_theme_constant_override("separation", 5)
		card.add_child(cv)

		var top_r: HBoxContainer = HBoxContainer.new()
		top_r.add_theme_constant_override("separation", 8)
		cv.add_child(top_r)

		top_r.add_child(ThemeFactory.make_badge(tier_label, tier_col, 10))
		var t_lbl: Label = ThemeFactory.make_label(
			title_s,
			13,
			Color.WHITE if unlocked else ThemeFactory.TEXT_MUTED
		)
		t_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		t_lbl.clip_text = true
		top_r.add_child(t_lbl)

		var st_txt: String = "✓ DESBLOQUEADO" if unlocked else "☆ BLOQUEADO"
		var st_col: Color = ThemeFactory.EMERALD if unlocked else ThemeFactory.TEXT_MUTED
		top_r.add_child(ThemeFactory.make_badge(st_txt, st_col, 10))

		var d_lbl: Label = ThemeFactory.make_label(
			desc_s,
			11,
			Color(0.84, 0.89, 0.96) if unlocked else Color(0.50, 0.57, 0.67),
			true
		)
		cv.add_child(d_lbl)

		_trophy_list_grid.add_child(card)

	_trophy_summary_lbl.text = "DESBLOQUEADOS: %d / %d   ·   PLATINO %d   ·   ORO %d   ·   PLATA %d   ·   BRONCE %d" % [
		unlocked_total, catalog.size(), cnt_plat, cnt_gold, cnt_silver, cnt_bronze
	]
	_trophy_progress_bar.max_value = float(maxi(1, catalog.size()))
	_trophy_progress_bar.value = float(unlocked_total)

func _build_settings_modal() -> void:
	_settings_backdrop = ColorRect.new()
	_settings_backdrop.visible = false
	_settings_backdrop.set_anchors_preset(Control.PRESET_FULL_RECT)
	_settings_backdrop.color = Color(0.01, 0.015, 0.03, 0.80)
	add_child(_settings_backdrop)

	var modal: PanelContainer = PanelContainer.new()
	modal.anchor_left = 0.5
	modal.anchor_top = 0.5
	modal.anchor_right = 0.5
	modal.anchor_bottom = 0.5
	modal.offset_left = -260.0
	modal.offset_right = 260.0
	modal.offset_top = -225.0
	modal.offset_bottom = 225.0
	ThemeFactory.style_panel(modal, ThemeFactory.BG_DARK, ThemeFactory.AMBER, 14, 22, 18)
	_settings_backdrop.add_child(modal)

	var v: VBoxContainer = VBoxContainer.new()
	v.add_theme_constant_override("separation", 11)
	modal.add_child(v)

	var hdr: HBoxContainer = HBoxContainer.new()
	hdr.add_theme_constant_override("separation", 8)
	v.add_child(hdr)
	hdr.add_child(ThemeFactory.make_label("AJUSTES DE AUDIO & CONTROLES", 18, ThemeFactory.AMBER))
	var h_sp: Control = Control.new()
	h_sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hdr.add_child(h_sp)
	var x_btn: Button = Button.new()
	x_btn.text = "[✕]"
	ThemeFactory.style_button(x_btn, ThemeFactory.TEXT_MUTED, false, 12, 9, 4)
	x_btn.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		_settings_backdrop.visible = false
	)
	hdr.add_child(x_btn)

	var settings_dict: Dictionary = SaveManager.data.get("settings", {})

	# Music Volume
	var m_vol_init: float = float(settings_dict.get("music_vol", 0.45))
	var m_hdr: HBoxContainer = HBoxContainer.new()
	m_hdr.add_child(ThemeFactory.make_label("Volumen de Música (Radio Touge)", 13, ThemeFactory.TEXT_MAIN))
	var m_sp: Control = Control.new()
	m_sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	m_hdr.add_child(m_sp)
	var m_val_lbl: Label = ThemeFactory.make_label("%d%%" % int(round(m_vol_init * 100.0)), 12, ThemeFactory.CYAN)
	m_hdr.add_child(m_val_lbl)
	v.add_child(m_hdr)

	var m_slider: HSlider = HSlider.new()
	m_slider.min_value = 0.0
	m_slider.max_value = 1.0
	m_slider.step = 0.05
	m_slider.value = m_vol_init
	m_slider.value_changed.connect(func(val: float) -> void:
		m_val_lbl.text = "%d%%" % int(round(val * 100.0))
		AudioManager.set_music_volume(val)
	)
	v.add_child(m_slider)

	# SFX Volume
	var s_vol_init: float = float(settings_dict.get("sfx_vol", 0.78))
	var s_hdr: HBoxContainer = HBoxContainer.new()
	s_hdr.add_child(ThemeFactory.make_label("Volumen de Motor y Efectos SFX", 13, ThemeFactory.TEXT_MAIN))
	var s_sp: Control = Control.new()
	s_sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	s_hdr.add_child(s_sp)
	var s_val_lbl: Label = ThemeFactory.make_label("%d%%" % int(round(s_vol_init * 100.0)), 12, ThemeFactory.CYAN)
	s_hdr.add_child(s_val_lbl)
	v.add_child(s_hdr)

	var s_slider: HSlider = HSlider.new()
	s_slider.min_value = 0.0
	s_slider.max_value = 1.0
	s_slider.step = 0.05
	s_slider.value = s_vol_init
	s_slider.value_changed.connect(func(val: float) -> void:
		s_val_lbl.text = "%d%%" % int(round(val * 100.0))
		AudioManager.set_sfx_volume(val)
	)
	v.add_child(s_slider)

	# Automatic / Manual Gearbox Default
	var gear_row: HBoxContainer = HBoxContainer.new()
	gear_row.add_theme_constant_override("separation", 10)
	gear_row.add_child(ThemeFactory.make_label("Caja de cambios por defecto:", 13, ThemeFactory.TEXT_MAIN))
	var gear_opt: OptionButton = OptionButton.new()
	gear_opt.add_item("Automática Inteligente (AT)", 0)
	gear_opt.add_item("Secuencial Manual (MT · Q/E)", 1)
	var auto_gb: bool = bool(settings_dict.get("auto_gearbox", true))
	gear_opt.selected = 0 if auto_gb else 1
	gear_opt.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	gear_opt.item_selected.connect(func(idx: int) -> void:
		AudioManager.play_ui_click()
		var st: Dictionary = SaveManager.data.get("settings", {})
		st["auto_gearbox"] = (idx == 0)
		SaveManager.data["settings"] = st
		SaveManager.save_game()
	)
	gear_row.add_child(gear_opt)
	v.add_child(gear_row)

	# Touch Controls Mode
	var touch_row: HBoxContainer = HBoxContainer.new()
	touch_row.add_theme_constant_override("separation", 10)
	touch_row.add_child(ThemeFactory.make_label("Controles táctiles en pantalla:", 13, ThemeFactory.TEXT_MAIN))
	var touch_opt: OptionButton = OptionButton.new()
	touch_opt.add_item("Automático (Android / Táctil)", 0)
	touch_opt.add_item("Siempre Activos", 1)
	touch_opt.add_item("Ocultos", 2)
	var cur_tm: String = str(settings_dict.get("touch_mode", "auto"))
	touch_opt.selected = 0 if cur_tm == "auto" else (1 if cur_tm == "on" else 2)
	touch_opt.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	touch_opt.item_selected.connect(func(idx: int) -> void:
		AudioManager.play_ui_click()
		var vals: Array[String] = ["auto", "on", "off"]
		var st: Dictionary = SaveManager.data.get("settings", {})
		st["touch_mode"] = vals[clampi(idx, 0, 2)]
		SaveManager.data["settings"] = st
		SaveManager.save_game()
	)
	touch_row.add_child(touch_opt)
	v.add_child(touch_row)

	# Reset Campaign section with explicit confirmation
	var sep: ColorRect = ColorRect.new()
	sep.custom_minimum_size = Vector2(0.0, 1.0)
	sep.color = Color(0.24, 0.32, 0.45, 0.45)
	v.add_child(sep)

	_reset_trigger_btn = Button.new()
	_reset_trigger_btn.text = "[Reiniciar Campaña desde Día 1]"
	ThemeFactory.style_button(_reset_trigger_btn, ThemeFactory.CRIMSON, false, 12, 12, 7)
	_reset_trigger_btn.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		_reset_trigger_btn.visible = false
		_reset_confirm_row.visible = true
	)
	v.add_child(_reset_trigger_btn)

	_reset_confirm_row = HBoxContainer.new()
	_reset_confirm_row.visible = false
	_reset_confirm_row.add_theme_constant_override("separation", 8)
	v.add_child(_reset_confirm_row)

	var warn_lbl: Label = ThemeFactory.make_label("¿Reiniciar Día 1 y dinero? (Trofeos se mantienen)", 11, ThemeFactory.CRIMSON, true)
	warn_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_reset_confirm_row.add_child(warn_lbl)

	var yes_reset_b: Button = Button.new()
	yes_reset_b.text = "✓ SÍ, REINICIAR"
	ThemeFactory.style_button(yes_reset_b, ThemeFactory.CRIMSON, true, 12, 10, 6)
	yes_reset_b.pressed.connect(func() -> void:
		AudioManager.play_stamp_slam(false)
		SaveManager.reset_campaign()
		_reset_confirm_row.visible = false
		_reset_trigger_btn.visible = true
		_refresh_live_state()
	)
	_reset_confirm_row.add_child(yes_reset_b)

	var cancel_reset_b: Button = Button.new()
	cancel_reset_b.text = "Cancelar"
	ThemeFactory.style_button(cancel_reset_b, ThemeFactory.TEXT_MUTED, false, 12, 10, 6)
	cancel_reset_b.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		_reset_confirm_row.visible = false
		_reset_trigger_btn.visible = true
	)
	_reset_confirm_row.add_child(cancel_reset_b)

	var v_sp: Control = Control.new()
	v_sp.size_flags_vertical = Control.SIZE_EXPAND_FILL
	v.add_child(v_sp)

	var close_b: Button = Button.new()
	close_b.text = "✓  GUARDAR Y VOLVER AL MENÚ"
	ThemeFactory.style_button(close_b, ThemeFactory.AMBER, true, 14, 16, 9)
	close_b.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		_settings_backdrop.visible = false
	)
	v.add_child(close_b)

func _open_settings_modal() -> void:
	if _trophy_backdrop != null:
		_trophy_backdrop.visible = false
	if _reset_confirm_row != null:
		_reset_confirm_row.visible = false
	if _reset_trigger_btn != null:
		_reset_trigger_btn.visible = true
	_settings_backdrop.visible = true

func _process(delta: float) -> void:
	_t += delta
	if _bg != null:
		var vp: Vector2 = get_viewport_rect().size
		var mp: Vector2 = get_viewport().get_mouse_position()
		var nx: float = (mp.x / maxf(1.0, vp.x) - 0.5) * -14.0
		var ny: float = (mp.y / maxf(1.0, vp.y) - 0.5) * -10.0
		var breath: float = sin(_t * 0.45) * 4.0
		_bg.offset_left = -28.0 + nx + breath
		_bg.offset_right = 28.0 + nx + breath
		_bg.offset_top = -20.0 + ny
		_bg.offset_bottom = 20.0 + ny
