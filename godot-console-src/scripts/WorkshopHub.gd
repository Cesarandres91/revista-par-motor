extends Node2D

const BAY_LABELS: Dictionary = {
	"volvo": "VOLVO B230 LONGITUDINAL",
	"mazda": "SKYACTIV TRANSVERSAL",
	"chassis": "CHASIS, TREN & FRENOS",
	"turbo": "TURBO INTERCOOLER",
	"compact": "COMPACTO MULTIVÁLVULA",
}

var _current_case_id: String = ""
var _current_case: Dictionary = {}

# World lighting nodes
var _canvas_mod: CanvasModulate
var _neon_light: PointLight2D
var _bg_sprite: Sprite2D

# UI nodes
var _ui_layer: CanvasLayer
var _day_lbl: Label
var _cash_lbl: Label
var _rep_lbl: Label
var _rep_bar: ProgressBar
var _saved_lbl: Label
var _pp_slot: HBoxContainer
var _mentor_mode_btn: Button

var _mentor_portrait: TextureRect
var _mentor_advice_lbl: Label
var _client_holder: Control
var _client_portrait: TextureRect

# Tactile Paper 1: Orden de Ingreso / Ficha Vehículo
var _paper_order: PanelContainer
var _order_exp_lbl: Label
var _order_tier_lbl: Label
var _case_title_lbl: Label
var _car_preview: TextureRect
var _order_veh_lbl: Label
var _order_era_lbl: Label
var _order_bay_lbl: Label
var _order_slot_lbl: Label
var _order_symptom_lbl: Label

# Tactile Paper 2: Presupuesto Sospechoso (Otro Taller)
var _paper_quote: PanelContainer
var _quote_stamp_panel: PanelContainer
var _case_quote_badge: Label
var _quote_claim_lbl: Label
var _quote_client_lbl: Label
var _quote_profile_lbl: Label
var _quote_status_lbl: Label

# Typewriter Dialogue
var _dialog_lbl: Label
var _dialog_speaker: Label
var _full_dialog: String = ""
var _dialog_chars: float = 0.0
var _last_blip_char: int = 0

var _valet_btn: Button
var _shop_modal: Control
var _cases_modal: Control
var _accounting_modal: Control
var _client_tween: Tween = null
var _time_t: float = 0.0

func _ready() -> void:
	var next_id: String = str(SceneManager.scene_params.get("case_id", ""))
	if next_id.is_empty():
		next_id = SaveManager.get_next_case_id()
	_current_case_id = next_id
	_current_case = GameData.get_case(_current_case_id)

	_build_world()
	_build_ui()
	_refresh_all()

	var summary: Dictionary = SaveManager.pop_pending_day_summary()
	if not summary.is_empty():
		_open_accounting_modal(summary)

func _build_world() -> void:
	_bg_sprite = Sprite2D.new()
	_bg_sprite.texture = GameData.get_scene_texture("workshopDesk")
	_bg_sprite.position = Vector2(640, 360)
	if _bg_sprite.texture != null:
		var sx: float = 1280.0 / maxf(1.0, float(_bg_sprite.texture.get_width()))
		var sy: float = 720.0 / maxf(1.0, float(_bg_sprite.texture.get_height()))
		var s: float = maxf(sx, sy) * 1.04
		_bg_sprite.scale = Vector2(s, s)
	add_child(_bg_sprite)

	_canvas_mod = CanvasModulate.new()
	_canvas_mod.color = Color(0.86, 0.88, 0.96)
	add_child(_canvas_mod)

	_neon_light = PointLight2D.new()
	_neon_light.texture = LightTextureFactory.get_radial_light(256)
	_neon_light.position = Vector2(640, 140)
	_neon_light.texture_scale = 3.6
	_neon_light.color = Color(1.0, 0.72, 0.30)
	_neon_light.energy = 0.55
	_neon_light.blend_mode = Light2D.BLEND_MODE_ADD
	add_child(_neon_light)

	var dust: CPUParticles2D = CPUParticles2D.new()
	dust.position = Vector2(640, 360)
	dust.amount = 26
	dust.lifetime = 6.0
	dust.texture = LightTextureFactory.get_soft_particle(24)
	dust.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	dust.emission_rect_extents = Vector2(640, 360)
	dust.direction = Vector2(0.4, -0.3)
	dust.spread = 45.0
	dust.initial_velocity_min = 8.0
	dust.initial_velocity_max = 22.0
	dust.gravity = Vector2.ZERO
	dust.scale_amount_min = 0.12
	dust.scale_amount_max = 0.28
	var gr: Gradient = Gradient.new()
	gr.colors = PackedColorArray([Color(1.0, 0.9, 0.7, 0.0), Color(1.0, 0.88, 0.65, 0.32), Color(1.0, 0.88, 0.65, 0.0)])
	gr.offsets = PackedFloat32Array([0.0, 0.5, 1.0])
	dust.color_ramp = gr
	add_child(dust)

func _build_ui() -> void:
	_ui_layer = CanvasLayer.new()
	_ui_layer.layer = 10
	add_child(_ui_layer)

	var root: Control = Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.theme = ThemeFactory.build_base_theme()
	_ui_layer.add_child(root)

	var scrim: ColorRect = ColorRect.new()
	scrim.set_anchors_preset(Control.PRESET_FULL_RECT)
	scrim.color = Color(0.025, 0.035, 0.06, 0.42)
	scrim.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(scrim)

	var margin: MarginContainer = MarginContainer.new()
	margin.set_anchors_preset(Control.PRESET_FULL_RECT)
	margin.add_theme_constant_override("margin_left", 18)
	margin.add_theme_constant_override("margin_right", 18)
	margin.add_theme_constant_override("margin_top", 10)
	margin.add_theme_constant_override("margin_bottom", 10)
	root.add_child(margin)

	var vbox: VBoxContainer = VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 8)
	margin.add_child(vbox)

	# --- TOP CONSOLE STATUS BAR (1244px inner width, compact) ---
	var hud_panel: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(hud_panel, Color(0.045, 0.065, 0.105, 0.95), Color(0.95, 0.72, 0.14, 0.50), 9, 10, 6)
	vbox.add_child(hud_panel)

	var hud_row: HBoxContainer = HBoxContainer.new()
	hud_row.add_theme_constant_override("separation", 10)
	hud_row.alignment = BoxContainer.ALIGNMENT_CENTER
	hud_panel.add_child(hud_row)

	var title_b: Button = Button.new()
	title_b.text = "[◀ MENÚ]"
	ThemeFactory.style_button(title_b, ThemeFactory.TEXT_MUTED, false, 11, 8, 4)
	title_b.pressed.connect(func():
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/TitleScreen.tscn")
	)
	hud_row.add_child(title_b)

	_day_lbl = ThemeFactory.make_label("DÍA 1 · TURNO 1/3 · 08:30", 12, ThemeFactory.AMBER)
	hud_row.add_child(_day_lbl)

	_cash_lbl = ThemeFactory.make_label("$300", 16, ThemeFactory.EMERALD)
	hud_row.add_child(_cash_lbl)

	var rep_box: HBoxContainer = HBoxContainer.new()
	rep_box.add_theme_constant_override("separation", 5)
	_rep_lbl = ThemeFactory.make_label("[A] Rep 75", 11, ThemeFactory.CYAN)
	rep_box.add_child(_rep_lbl)
	_rep_bar = ProgressBar.new()
	_rep_bar.min_value = 0
	_rep_bar.max_value = 100
	_rep_bar.value = 75
	_rep_bar.show_percentage = false
	_rep_bar.custom_minimum_size = Vector2(64, 10)
	_rep_bar.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ThemeFactory.style_progress_bar(_rep_bar, ThemeFactory.CYAN)
	rep_box.add_child(_rep_bar)
	hud_row.add_child(rep_box)

	_saved_lbl = ThemeFactory.make_label("Ahorrado a Clientes: $0", 11, ThemeFactory.AMBER)
	hud_row.add_child(_saved_lbl)

	_pp_slot = HBoxContainer.new()
	_pp_slot.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	hud_row.add_child(_pp_slot)

	var sp: Control = Control.new()
	sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hud_row.add_child(sp)

	_mentor_mode_btn = Button.new()
	_mentor_mode_btn.text = "Mentor: Guiado"
	ThemeFactory.style_button(_mentor_mode_btn, ThemeFactory.CYAN, false, 11, 8, 4)
	_mentor_mode_btn.pressed.connect(_cycle_mentor_mode)
	hud_row.add_child(_mentor_mode_btn)

	hud_row.add_child(RadioWidget.new())

	# --- CENTER STAGE ("PAPERS, PLEASE" COUNTERTOP DOSSIER) ---
	var stage_h: HBoxContainer = HBoxContainer.new()
	stage_h.size_flags_vertical = Control.SIZE_EXPAND_FILL
	stage_h.add_theme_constant_override("separation", 12)
	vbox.add_child(stage_h)

	# Left: Mentor Kenji portrait + live advice bubble
	var mentor_col: VBoxContainer = VBoxContainer.new()
	mentor_col.custom_minimum_size = Vector2(204, 0)
	mentor_col.size_flags_vertical = Control.SIZE_EXPAND_FILL
	mentor_col.add_theme_constant_override("separation", 6)
	stage_h.add_child(mentor_col)

	_mentor_portrait = TextureRect.new()
	_mentor_portrait.texture = GameData.get_mentor_texture("idle")
	_mentor_portrait.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_mentor_portrait.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	_mentor_portrait.size_flags_vertical = Control.SIZE_EXPAND_FILL
	mentor_col.add_child(_mentor_portrait)

	var advice_card: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(advice_card, Color(0.05, 0.075, 0.12, 0.95), ThemeFactory.CYAN, 8, 10, 7)
	var adv_v: VBoxContainer = VBoxContainer.new()
	adv_v.add_theme_constant_override("separation", 2)
	adv_v.add_child(ThemeFactory.make_label("◆ KENJI · JEFE DE TALLER", 10, ThemeFactory.CYAN))
	_mentor_advice_lbl = ThemeFactory.make_label("Revisa ambas hojas antes de pasar el auto al banco.", 11, ThemeFactory.TEXT_MAIN, true)
	adv_v.add_child(_mentor_advice_lbl)
	advice_card.add_child(adv_v)
	mentor_col.add_child(advice_card)

	# Center: 2 Side-by-Side Tactile Paper Documents on Inspection Desk
	var desk_papers: HBoxContainer = HBoxContainer.new()
	desk_papers.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	desk_papers.size_flags_vertical = Control.SIZE_EXPAND_FILL
	desk_papers.add_theme_constant_override("separation", 12)
	stage_h.add_child(desk_papers)

	_build_paper_order(desk_papers)
	_build_paper_quote(desk_papers)

	# Right: Arriving Client anime portrait with smooth fade + slide arrival
	_client_holder = Control.new()
	_client_holder.custom_minimum_size = Vector2(204, 0)
	_client_holder.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_client_holder.clip_contents = false
	stage_h.add_child(_client_holder)

	_client_portrait = TextureRect.new()
	_client_portrait.set_anchors_preset(Control.PRESET_FULL_RECT)
	_client_portrait.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_client_portrait.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	_client_holder.add_child(_client_portrait)

	# --- TYPEWRITER DIALOGUE BOX ---
	var dlg_panel: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(dlg_panel, Color(0.048, 0.066, 0.105, 0.96), Color(0.95, 0.72, 0.14, 0.68), 10, 14, 8)
	dlg_panel.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	dlg_panel.gui_input.connect(func(ev: InputEvent):
		if ev is InputEventMouseButton and ev.pressed:
			if _dialog_chars < float(_full_dialog.length()):
				AudioManager.play_paper_flip()
				_dialog_chars = float(_full_dialog.length())
				_dialog_lbl.text = _full_dialog
	)
	vbox.add_child(dlg_panel)

	var dlg_v: VBoxContainer = VBoxContainer.new()
	dlg_v.add_theme_constant_override("separation", 3)
	dlg_v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	dlg_panel.add_child(dlg_v)

	var dlg_hdr: HBoxContainer = HBoxContainer.new()
	dlg_hdr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_dialog_speaker = ThemeFactory.make_label("▶ Cliente", 13, ThemeFactory.AMBER)
	_dialog_speaker.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	dlg_hdr.add_child(_dialog_speaker)
	dlg_hdr.add_child(ThemeFactory.make_label("[CLICK PARA COMPLETAR TEXTO]", 10, ThemeFactory.TEXT_MUTED))
	dlg_v.add_child(dlg_hdr)

	_dialog_lbl = ThemeFactory.make_label("", 14, Color(0.94, 0.96, 0.99), true)
	_dialog_lbl.custom_minimum_size = Vector2(0, 42)
	dlg_v.add_child(_dialog_lbl)

	# --- CLEAN BOTTOM CONSOLE ACTION DOCK (fits cleanly inside 1240px) ---
	var dock: HBoxContainer = HBoxContainer.new()
	dock.add_theme_constant_override("separation", 7)
	vbox.add_child(dock)

	var park_cta: Button = Button.new()
	park_cta.text = "[▶ RECIBIR EN PATIO 1:1]"
	park_cta.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_button(park_cta, ThemeFactory.EMERALD, true, 13, 12, 9)
	park_cta.pressed.connect(func():
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/ParkingStage.tscn", {
			"phase": "reception",
			"case_id": _current_case_id,
			"challenge_id": str(_current_case.get("parkingChallengeId", "paralelo")),
		})
	)
	dock.add_child(park_cta)

	_valet_btn = Button.new()
	_valet_btn.text = "[◆ BANCO DE DIAGNÓSTICO]"
	_valet_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_button(_valet_btn, ThemeFactory.AMBER, true, 13, 12, 9)
	_valet_btn.pressed.connect(func():
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/DiagnosticWorkbench.tscn", {"case_id": _current_case_id})
	)
	dock.add_child(_valet_btn)

	var arcade_b: Button = Button.new()
	arcade_b.text = "[ARCADE / BLACKLIST]"
	ThemeFactory.style_button(arcade_b, ThemeFactory.CRIMSON, false, 12, 10, 9)
	arcade_b.pressed.connect(func():
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/ArcadeBlacklist.tscn")
	)
	dock.add_child(arcade_b)

	var gar_b: Button = Button.new()
	gar_b.text = "[GARAJE & DYNO]"
	ThemeFactory.style_button(gar_b, ThemeFactory.AMBER, false, 12, 10, 9)
	gar_b.pressed.connect(func():
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/ProjectGarage.tscn")
	)
	dock.add_child(gar_b)

	var acad_b: Button = Button.new()
	acad_b.text = "[ACADEMIA & ATLAS]"
	ThemeFactory.style_button(acad_b, ThemeFactory.CYAN, false, 12, 10, 9)
	acad_b.pressed.connect(func():
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/AcademyAtlas.tscn")
	)
	dock.add_child(acad_b)

	var shop_b: Button = Button.new()
	shop_b.text = "[TIENDA]"
	ThemeFactory.style_button(shop_b, ThemeFactory.PURPLE, false, 12, 10, 9)
	shop_b.pressed.connect(func():
		AudioManager.play_ui_click()
		_open_shop_modal()
	)
	dock.add_child(shop_b)

	var cases_b: Button = Button.new()
	cases_b.text = "[33 CASOS]"
	ThemeFactory.style_button(cases_b, ThemeFactory.PLATINUM, false, 12, 10, 9)
	cases_b.pressed.connect(func():
		AudioManager.play_ui_click()
		_open_cases_modal()
	)
	dock.add_child(cases_b)

	_shop_modal = _make_overlay_modal()
	_cases_modal = _make_overlay_modal()
	_accounting_modal = _make_overlay_modal()

func _build_paper_order(parent: HBoxContainer) -> void:
	var ink_sub: Color = Color(0.24, 0.27, 0.33, 1.0)
	_paper_order = PanelContainer.new()
	_paper_order.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_paper_order.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_paper_order.mouse_filter = Control.MOUSE_FILTER_STOP
	_paper_order.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	_paper_order.add_theme_stylebox_override("panel", ThemeFactory.make_paper_box(Color(0.46, 0.41, 0.31, 0.94), 13, 11))
	_paper_order.gui_input.connect(func(ev: InputEvent):
		if ev is InputEventMouseButton and ev.pressed:
			AudioManager.play_paper_flip()
			_pulse_paper(_paper_order)
	)
	parent.add_child(_paper_order)

	var pv: VBoxContainer = VBoxContainer.new()
	pv.add_theme_constant_override("separation", 6)
	pv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_paper_order.add_child(pv)

	# Dark header stamp strip
	var hdr_box: PanelContainer = PanelContainer.new()
	hdr_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ThemeFactory.style_panel(hdr_box, Color(0.11, 0.14, 0.20, 0.97), Color(0.26, 0.34, 0.46, 0.9), 4, 9, 5)
	var hdr_h: HBoxContainer = HBoxContainer.new()
	hdr_h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var h_title: Label = ThemeFactory.make_label("◆ ORDEN DE INGRESO / FICHA", 11, ThemeFactory.AMBER)
	h_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hdr_h.add_child(h_title)
	_order_exp_lbl = ThemeFactory.make_label("[CASO #01]", 11, Color.WHITE)
	hdr_h.add_child(_order_exp_lbl)
	hdr_box.add_child(hdr_h)
	pv.add_child(hdr_box)

	_order_tier_lbl = ThemeFactory.make_label("NIVEL 1 · FUNDAMENTOS", 11, Color(0.10, 0.38, 0.26, 1.0))
	pv.add_child(_order_tier_lbl)

	_case_title_lbl = ThemeFactory.make_label("Título del Caso", 16, ThemeFactory.INK_DARK, true)
	pv.add_child(_case_title_lbl)

	# Blueprint car preview + technical specs box
	var spec_row: HBoxContainer = HBoxContainer.new()
	spec_row.add_theme_constant_override("separation", 10)
	spec_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pv.add_child(spec_row)

	var car_frame: PanelContainer = PanelContainer.new()
	car_frame.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ThemeFactory.style_panel(car_frame, Color(0.12, 0.15, 0.21, 0.96), Color(0.32, 0.40, 0.52, 0.9), 6, 6, 5)
	_car_preview = TextureRect.new()
	_car_preview.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_car_preview.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	_car_preview.custom_minimum_size = Vector2(126, 58)
	_car_preview.mouse_filter = Control.MOUSE_FILTER_IGNORE
	car_frame.add_child(_car_preview)
	spec_row.add_child(car_frame)

	var spec_col: VBoxContainer = VBoxContainer.new()
	spec_col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	spec_col.add_theme_constant_override("separation", 2)
	spec_col.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_order_veh_lbl = ThemeFactory.make_label("VEHÍCULO: —", 11, ThemeFactory.INK_DARK, true)
	_order_era_lbl = ThemeFactory.make_label("ERA: MODERNO", 11, ink_sub)
	_order_bay_lbl = ThemeFactory.make_label("BAHÍA: —", 11, ink_sub, true)
	spec_col.add_child(_order_veh_lbl)
	spec_col.add_child(_order_era_lbl)
	spec_col.add_child(_order_bay_lbl)
	spec_row.add_child(spec_col)

	var rule1: ColorRect = ColorRect.new()
	rule1.custom_minimum_size = Vector2(0, 1)
	rule1.color = Color(0.45, 0.40, 0.31, 0.55)
	rule1.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pv.add_child(rule1)

	_order_slot_lbl = ThemeFactory.make_label("▶ BOX RECEPCIÓN PATIO: —", 11, Color(0.11, 0.28, 0.44, 1.0), true)
	pv.add_child(_order_slot_lbl)

	pv.add_child(ThemeFactory.make_label("SÍNTOMA REPORTADO EN RECEPCIÓN:", 10, ink_sub))
	_order_symptom_lbl = ThemeFactory.make_label("—", 12, ThemeFactory.INK_DARK, true)
	_order_symptom_lbl.size_flags_vertical = Control.SIZE_EXPAND_FILL
	pv.add_child(_order_symptom_lbl)

	pv.add_child(ThemeFactory.make_label("[CLICK EN DOCUMENTO · SELLO DE INGRESO]", 9, Color(0.40, 0.36, 0.29, 0.9), false, HORIZONTAL_ALIGNMENT_RIGHT))

func _build_paper_quote(parent: HBoxContainer) -> void:
	var ink_sub: Color = Color(0.24, 0.27, 0.33, 1.0)
	_paper_quote = PanelContainer.new()
	_paper_quote.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_paper_quote.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_paper_quote.mouse_filter = Control.MOUSE_FILTER_STOP
	_paper_quote.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	_paper_quote.add_theme_stylebox_override("panel", ThemeFactory.make_paper_box(Color(0.56, 0.33, 0.30, 0.92), 13, 11))
	_paper_quote.gui_input.connect(func(ev: InputEvent):
		if ev is InputEventMouseButton and ev.pressed:
			AudioManager.play_paper_flip()
			_pulse_paper(_paper_quote)
	)
	parent.add_child(_paper_quote)

	var qv: VBoxContainer = VBoxContainer.new()
	qv.add_theme_constant_override("separation", 6)
	qv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_paper_quote.add_child(qv)

	var hdr_box: PanelContainer = PanelContainer.new()
	hdr_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ThemeFactory.style_panel(hdr_box, Color(0.24, 0.08, 0.09, 0.96), Color(0.75, 0.22, 0.20, 0.9), 4, 9, 5)
	hdr_box.add_child(ThemeFactory.make_label("▲ PRESUPUESTO SOSPECHOSO (OTRO TALLER)", 11, Color(1.0, 0.86, 0.82)))
	qv.add_child(hdr_box)

	# Red Stamped Header Box
	_quote_stamp_panel = PanelContainer.new()
	_quote_stamp_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_quote_stamp_panel.add_theme_stylebox_override("panel", ThemeFactory.make_box(Color(0.76, 0.12, 0.10, 0.13), Color(0.72, 0.11, 0.10, 0.92), 4, 2, 10, 7))
	var st_v: VBoxContainer = VBoxContainer.new()
	st_v.add_theme_constant_override("separation", 2)
	st_v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_case_quote_badge = ThemeFactory.make_label("COTIZACIÓN EXTERNA: $0", 16, Color(0.66, 0.08, 0.08, 1.0), false, HORIZONTAL_ALIGNMENT_CENTER)
	st_v.add_child(_case_quote_badge)
	_quote_claim_lbl = ThemeFactory.make_label("Cobro externo sujeto a auditoría mecánica", 10, Color(0.50, 0.14, 0.14, 1.0), true, HORIZONTAL_ALIGNMENT_CENTER)
	st_v.add_child(_quote_claim_lbl)
	_quote_stamp_panel.add_child(st_v)
	qv.add_child(_quote_stamp_panel)

	# Client Profile section
	_quote_client_lbl = ThemeFactory.make_label("CLIENTE: —", 12, ThemeFactory.INK_DARK, true)
	qv.add_child(_quote_client_lbl)
	_quote_profile_lbl = ThemeFactory.make_label("PERFIL: —", 11, ink_sub, true)
	qv.add_child(_quote_profile_lbl)

	var rule2: ColorRect = ColorRect.new()
	rule2.custom_minimum_size = Vector2(0, 1)
	rule2.color = Color(0.52, 0.36, 0.33, 0.50)
	rule2.mouse_filter = Control.MOUSE_FILTER_IGNORE
	qv.add_child(rule2)

	# Official Anti-Scam Verification Note
	var warn_box: PanelContainer = PanelContainer.new()
	warn_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	warn_box.add_theme_stylebox_override("panel", ThemeFactory.make_box(Color(0.55, 0.38, 0.08, 0.12), Color(0.55, 0.36, 0.08, 0.78), 4, 1, 9, 6))
	var wv: VBoxContainer = VBoxContainer.new()
	wv.add_theme_constant_override("separation", 3)
	wv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	wv.add_child(ThemeFactory.make_label("◆ PROTOCOLO ANTI-ESTAFAS:", 10, Color(0.46, 0.27, 0.04, 1.0)))
	wv.add_child(ThemeFactory.make_label("Verifica en el banco con evidencia real antes de aprobar o desmentir", 12, ThemeFactory.INK_DARK, true))
	wv.add_child(ThemeFactory.make_label("★ Cada evidencia clave suma +$25 de bono al dictamen.", 10, ink_sub, true))
	warn_box.add_child(wv)
	qv.add_child(warn_box)

	var sp_q: Control = Control.new()
	sp_q.size_flags_vertical = Control.SIZE_EXPAND_FILL
	sp_q.mouse_filter = Control.MOUSE_FILTER_IGNORE
	qv.add_child(sp_q)

	_quote_status_lbl = ThemeFactory.make_label("[● EXPEDIENTE PENDIENTE DE SELLO]", 10, Color(0.48, 0.24, 0.10, 1.0), false, HORIZONTAL_ALIGNMENT_RIGHT)
	qv.add_child(_quote_status_lbl)

func _pulse_paper(paper: PanelContainer) -> void:
	paper.modulate = Color(1.05, 1.04, 0.98, 1.0)
	var tw: Tween = create_tween()
	tw.tween_property(paper, "modulate", Color.WHITE, 0.18)

func _make_overlay_modal() -> Control:
	var back: ColorRect = ColorRect.new()
	back.set_anchors_preset(Control.PRESET_FULL_RECT)
	back.color = Color(0.015, 0.022, 0.04, 0.82)
	back.visible = false
	_ui_layer.add_child(back)
	return back

func _resolve_parking_slot_name() -> String:
	var slot_id: String = str(_current_case.get("parkingSlotId", _current_case.get("parkingSlot", _current_case.get("slotId", ""))))
	var slot_d: Dictionary = GameData.get_parking_slot(slot_id)
	var pch_id: String = str(_current_case.get("parkingChallengeId", "paralelo"))
	if slot_d.is_empty():
		slot_d = GameData.get_parking_slot(pch_id)
	if slot_d.is_empty():
		for sk in GameData.parking_slots_by_id.keys():
			var cand: Dictionary = GameData.parking_slots_by_id[sk]
			if str(cand.get("challengeId", "")) == pch_id or str(sk) == pch_id:
				slot_d = cand
				break
	var sname: String = str(slot_d.get("slotName", slot_d.get("name", slot_d.get("title", ""))))
	if sname.is_empty():
		var ch_d: Dictionary = GameData.get_parking_challenge(pch_id)
		sname = str(ch_d.get("slotName", ch_d.get("title", ch_d.get("name", "Box Recepción 1:1"))))
	return sname

func _refresh_all() -> void:
	var cash: int = int(SaveManager.data.get("cash", 300))
	var rep: int = int(SaveManager.data.get("reputation", 75))
	var grade: Dictionary = SaveManager.get_reputation_grade()
	var grade_col: Color = grade.get("color", ThemeFactory.CYAN)
	var is_night: bool = bool(_current_case.get("isNightTouge", false))
	var tod: String = str(_current_case.get("timeOfDay", "09:00"))
	var st: Dictionary = SaveManager.data.get("shift_tracker", {})
	var turn_num: int = clampi(int(st.get("cases_in_shift", 0)) + 1, 1, 3)
	var day_num: int = int(SaveManager.data.get("day", 1))

	_day_lbl.text = "DÍA %d · TURNO %d/3 · %s" % [day_num, turn_num, tod]
	_cash_lbl.text = "$%d" % cash
	_rep_lbl.text = "[%s] Rep %d" % [str(grade.get("grade", "A")), rep]
	_rep_lbl.add_theme_color_override("font_color", grade_col)
	_rep_bar.value = rep
	ThemeFactory.style_progress_bar(_rep_bar, grade_col)
	_saved_lbl.text = "Ahorrado a Clientes: $%d" % int(SaveManager.data.get("total_saved", 0))

	# Active Project Car PP pill
	for ch in _pp_slot.get_children():
		ch.queue_free()
	var garage_state: Dictionary = SaveManager.data.get("garage", {})
	var sel_car: String = str(garage_state.get("selected_car", "mazda3-bp"))
	var car_spec: Dictionary = GameData.compute_effective_car_spec(sel_car, garage_state)
	var pp_val: int = int(car_spec.get("pp", 400))
	var dt_val: String = str(car_spec.get("drivetrain", "fwd")).to_upper()
	var pp_badge: PanelContainer = ThemeFactory.make_pp_badge(pp_val, dt_val)
	pp_badge.tooltip_text = "Auto Proyecto Activo: %s" % str(car_spec.get("name", sel_car))
	_pp_slot.add_child(pp_badge)

	var ml: String = str(SaveManager.data.get("mentor_level", "guided"))
	var ml_txt: String = "Guiado" if ml == "guided" else ("Normal" if ml == "normal" else "Experto")
	_mentor_mode_btn.text = "Mentor: " + ml_txt

	# Atmospheric lighting based on time of day & neon sign upgrade
	if is_night:
		_canvas_mod.color = Color(0.36, 0.44, 0.68)
		_neon_light.color = Color(0.28, 0.85, 1.0) if SaveManager.has_upgrade("upgrade_touge_neon") else Color(1.0, 0.62, 0.25)
		_neon_light.energy = 1.45 if SaveManager.has_upgrade("upgrade_touge_neon") else 0.95
	else:
		_canvas_mod.color = Color(0.92, 0.93, 0.98)
		_neon_light.color = Color(1.0, 0.80, 0.42)
		_neon_light.energy = 0.50

	if _current_case.is_empty():
		return

	var tier: Dictionary = GameData.get_case_tier_info(_current_case_id)
	var tier_num: int = int(tier.get("tier", 1))
	var num: String = str(_current_case.get("number", "01"))
	var vname: String = str(_current_case.get("vehicleName", "Vehículo"))
	var vid: String = str(_current_case.get("vehicleId", "mazda3-sedan"))
	var vdata: Dictionary = GameData.get_vehicle(vid)

	# Paper 1 updates (dark ink on tactile paper)
	_order_exp_lbl.text = "[CASO #%s]" % num
	_order_tier_lbl.text = "◆ %s" % str(tier.get("label", "NIVEL 1"))
	var tier_ink: Color = Color(0.08, 0.40, 0.24, 1.0) if tier_num == 1 else (Color(0.08, 0.30, 0.48, 1.0) if tier_num == 2 else Color(0.52, 0.30, 0.04, 1.0))
	_order_tier_lbl.add_theme_color_override("font_color", tier_ink)
	_case_title_lbl.text = str(_current_case.get("title", ""))

	_car_preview.texture = GameData.get_car_texture(str(vdata.get("spriteKey", "mazda3_sedan")))
	_order_veh_lbl.text = "VEHÍCULO: %s" % vname

	var raw_era: String = str(_current_case.get("era", vdata.get("era", ""))).to_lower()
	var bay_key: String = str(_current_case.get("bayType", "mazda")).to_lower()
	var no_obd: bool = (_current_case.get("obdConfig", null) == null and not str(_current_case.get("obdUnsupportedReason", "")).is_empty())
	var is_classic: bool = (raw_era.find("clas") >= 0 or raw_era.find("old") >= 0 or bay_key == "volvo" or no_obd)
	_order_era_lbl.text = "ERA: %s" % ("CLÁSICO" if is_classic else "MODERNO")

	var bay_desc: String = str(BAY_LABELS.get(bay_key, bay_key.to_upper()))
	_order_bay_lbl.text = "VANO: %s" % bay_desc
	_order_slot_lbl.text = "▶ BOX RECEPCIÓN: %s" % _resolve_parking_slot_name()

	var symptom: String = str(_current_case.get("reportedSymptom", _current_case.get("symptom", _current_case.get("symptomSummary", ""))))
	if symptom.is_empty():
		symptom = str(_current_case.get("clientQuote", ""))
	if symptom.length() > 175:
		symptom = symptom.substr(0, 172) + "..."
	_order_symptom_lbl.text = symptom

	# Paper 2 updates (external suspicious quote + client profile)
	var other_q: int = int(_current_case.get("otherShopQuote", 0))
	if other_q > 0:
		_case_quote_badge.text = "COTIZACIÓN EXTERNA: $%d" % other_q
		var ext_claim: String = str(_current_case.get("otherShopClaim", _current_case.get("scamClaim", "")))
		_quote_claim_lbl.text = ext_claim if not ext_claim.is_empty() else "Presupuesto externo sospechoso sin pruebas de respaldo"
	else:
		_case_quote_badge.text = "COTIZACIÓN EXTERNA: $0"
		_quote_claim_lbl.text = "Consulta preventiva / Diagnóstico directo en nuestro taller"

	var cname: String = str(_current_case.get("clientName", "Cliente"))
	var cprof: String = str(_current_case.get("clientProfile", "Conductor particular"))
	_quote_client_lbl.text = "CLIENTE: %s" % cname
	_quote_profile_lbl.text = "PERFIL: %s" % cprof

	var case_res_all: Dictionary = SaveManager.data.get("case_results", {})
	var cur_res: Dictionary = case_res_all.get(_current_case_id, {})
	if cur_res.is_empty():
		_quote_status_lbl.text = "[● EXPEDIENTE PENDIENTE DE SELLO]"
		_quote_status_lbl.add_theme_color_override("font_color", Color(0.48, 0.24, 0.10, 1.0))
	elif str(cur_res.get("outcome", "")) == "correct":
		_quote_status_lbl.text = "[✓ SELLADO: DIAGNÓSTICO HONESTO]"
		_quote_status_lbl.add_theme_color_override("font_color", Color(0.08, 0.42, 0.22, 1.0))
	else:
		_quote_status_lbl.text = "[↻ RECLAMO REGISTRADO · REPASAR]"
		_quote_status_lbl.add_theme_color_override("font_color", Color(0.65, 0.10, 0.10, 1.0))

	# Mentor Kenji live advice bubble & mood
	var hints: Dictionary = _current_case.get("mentorHints", {})
	var nudge: String = str(hints.get("nudge", "Inspecciona con orden: llave, herramienta adecuada y evidencia clave."))
	if nudge.length() > 115:
		nudge = nudge.substr(0, 112) + "..."
	if ml == "guided":
		_mentor_advice_lbl.text = nudge
	elif ml == "normal":
		_mentor_advice_lbl.text = "Contrasta la cotización de $%d con mediciones reales antes de sellar." % other_q
	else:
		_mentor_advice_lbl.text = "Modo Experto: sin alertas de riesgo previas en el vano motor."

	var mentor_mood: String = "proud" if str(cur_res.get("outcome", "")) == "correct" else ("point" if is_night else "idle")
	_mentor_portrait.texture = GameData.get_mentor_texture(mentor_mood)

	var cid: String = str(_current_case.get("clientId", "client_martin"))
	_client_portrait.texture = GameData.get_client_texture(cid)

	_dialog_speaker.text = "▶ %s — %s" % [cname, cprof]
	_full_dialog = str(_current_case.get("clientQuote", ""))
	_dialog_chars = 0.0
	_last_blip_char = 0
	_dialog_lbl.text = ""

	# Smooth fade + horizontal slide arrival for client portrait
	if _client_tween != null and _client_tween.is_valid():
		_client_tween.kill()
	_client_portrait.modulate.a = 0.0
	_client_portrait.offset_left = 26.0
	_client_portrait.offset_right = 26.0
	_client_tween = create_tween()
	_client_tween.set_parallel(true)
	_client_tween.tween_property(_client_portrait, "modulate:a", 1.0, 0.34).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	_client_tween.tween_property(_client_portrait, "offset_left", 0.0, 0.34).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	_client_tween.tween_property(_client_portrait, "offset_right", 0.0, 0.34).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)

func _cycle_mentor_mode() -> void:
	AudioManager.play_ui_click()
	var order: Array[String] = ["guided", "normal", "expert"]
	var cur: int = order.find(str(SaveManager.data.get("mentor_level", "guided")))
	SaveManager.data["mentor_level"] = order[(cur + 1) % order.size()]
	SaveManager.save_game()
	_refresh_all()

func _process(delta: float) -> void:
	_time_t += delta
	if _neon_light != null and SaveManager.has_upgrade("upgrade_touge_neon"):
		_neon_light.energy = 1.2 + sin(_time_t * 6.0) * 0.14 + sin(_time_t * 17.3) * 0.05

	if _dialog_chars < float(_full_dialog.length()):
		_dialog_chars = minf(float(_full_dialog.length()), _dialog_chars + delta * 62.0)
		var n: int = int(_dialog_chars)
		_dialog_lbl.text = _full_dialog.substr(0, n)
		if n - _last_blip_char >= 4:
			_last_blip_char = n
			AudioManager.play_voice_blip(390.0)

func _open_accounting_modal(summary: Dictionary) -> void:
	for ch in _accounting_modal.get_children():
		ch.queue_free()
	_accounting_modal.visible = true
	AudioManager.play_paper_flip()

	var closed_day: int = int(summary.get("day", 1))
	var income: int = int(summary.get("income", 0))
	var bonuses: int = int(summary.get("bonuses", 0))
	var prestige_gift: int = int(summary.get("prestige_gift", 0))
	var penalties: int = int(summary.get("penalties", 0))
	var rent: int = int(summary.get("rent", 110))
	var net: int = int(summary.get("net", 0))
	var cash_after: int = int(summary.get("cash_after", int(SaveManager.data.get("cash", 0))))

	var card: PanelContainer = _centered_card(_accounting_modal, 660, 486, ThemeFactory.AMBER)
	var outer_v: VBoxContainer = VBoxContainer.new()
	outer_v.add_theme_constant_override("separation", 12)
	card.add_child(outer_v)

	var title_lbl: Label = ThemeFactory.make_label(
		"◆ CIERRE CONTABLE · FIN DEL DÍA %d ◆" % closed_day,
		20, ThemeFactory.AMBER, false, HORIZONTAL_ALIGNMENT_CENTER
	)
	outer_v.add_child(title_lbl)

	var sub_lbl: Label = ThemeFactory.make_label(
		"LIQUIDACIÓN OFICIAL DE TURNO (3 ÓRDENES COMPLETADAS)",
		11, ThemeFactory.TEXT_MUTED, false, HORIZONTAL_ALIGNMENT_CENTER
	)
	outer_v.add_child(sub_lbl)

	# Authentic Papers, Please tactile ledger sheet
	var ledger_paper: PanelContainer = PanelContainer.new()
	ledger_paper.size_flags_vertical = Control.SIZE_EXPAND_FILL
	ledger_paper.add_theme_stylebox_override("panel", ThemeFactory.make_paper_box(Color(0.48, 0.43, 0.33, 0.95), 20, 14))
	outer_v.add_child(ledger_paper)

	var lv: VBoxContainer = VBoxContainer.new()
	lv.add_theme_constant_override("separation", 8)
	ledger_paper.add_child(lv)

	var green_ink: Color = Color(0.07, 0.42, 0.22, 1.0)
	var red_ink: Color = Color(0.68, 0.10, 0.10, 1.0)

	lv.add_child(_make_ledger_row("+ Ingresos Diagnósticos", "+$%d" % income, ThemeFactory.INK_DARK, green_ink, 14))
	lv.add_child(_make_ledger_row("+ Bonos Caza-Estafas y Propinas", "+$%d" % bonuses, ThemeFactory.INK_DARK, green_ink, 14))
	if prestige_gift > 0:
		lv.add_child(_make_ledger_row("+ Bono Taller Impecable", "+$%d" % prestige_gift, Color(0.08, 0.32, 0.48, 1.0), green_ink, 14))
	lv.add_child(_make_ledger_row("- Multas / Reclamos", "-$%d" % penalties, ThemeFactory.INK_DARK, red_ink if penalties > 0 else Color(0.32, 0.35, 0.40, 1.0), 14))
	lv.add_child(_make_ledger_row("- Alquiler Box, Luz Trifásica e Insumos", "-$%d" % rent, ThemeFactory.INK_DARK, red_ink, 14))

	var sep: ColorRect = ColorRect.new()
	sep.custom_minimum_size = Vector2(0, 2)
	sep.color = Color(0.22, 0.20, 0.17, 0.80)
	lv.add_child(sep)

	var net_str: String = ("+$%d" % net) if net >= 0 else ("-$%d" % absi(net))
	var net_col: Color = green_ink if net >= 0 else red_ink
	lv.add_child(_make_ledger_row("= BALANCE NETO DEL DÍA", net_str, ThemeFactory.INK_DARK, net_col, 16))

	var sp_l: Control = Control.new()
	sp_l.size_flags_vertical = Control.SIZE_EXPAND_FILL
	lv.add_child(sp_l)

	var cash_box: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(cash_box, Color(0.10, 0.13, 0.19, 0.96), ThemeFactory.EMERALD, 6, 14, 8)
	var cash_row: HBoxContainer = HBoxContainer.new()
	var c_left: Label = ThemeFactory.make_label("★ CAJA DISPONIBLE PARA EL DÍA %d:" % (closed_day + 1), 13, ThemeFactory.TEXT_MAIN)
	c_left.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	cash_row.add_child(c_left)
	cash_row.add_child(ThemeFactory.make_label("$%d" % cash_after, 18, ThemeFactory.EMERALD))
	cash_box.add_child(cash_row)
	lv.add_child(cash_box)

	var cont_btn: Button = Button.new()
	cont_btn.text = "[▶ CONTINUAR AL DÍA SIGUIENTE]"
	ThemeFactory.style_button(cont_btn, ThemeFactory.EMERALD, true, 14, 18, 11)
	cont_btn.pressed.connect(func():
		AudioManager.play_ui_click()
		AudioManager.play_paper_flip()
		_accounting_modal.visible = false
		_refresh_all()
	)
	outer_v.add_child(cont_btn)

func _make_ledger_row(left_txt: String, right_txt: String, left_col: Color, right_col: Color, fsize: int) -> HBoxContainer:
	var row: HBoxContainer = HBoxContainer.new()
	var l: Label = ThemeFactory.make_label(left_txt, fsize, left_col)
	l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var r: Label = ThemeFactory.make_label(right_txt, fsize, right_col, false, HORIZONTAL_ALIGNMENT_RIGHT)
	row.add_child(l)
	row.add_child(r)
	return row

func _open_shop_modal() -> void:
	for ch in _shop_modal.get_children():
		ch.queue_free()
	_shop_modal.visible = true

	var card: PanelContainer = _centered_card(_shop_modal, 960, 560, ThemeFactory.PURPLE)
	var v: VBoxContainer = VBoxContainer.new()
	v.add_theme_constant_override("separation", 10)
	card.add_child(v)

	var hdr: HBoxContainer = HBoxContainer.new()
	hdr.add_child(ThemeFactory.make_label("◆ TIENDA DE HERRAMIENTAS & MEJORAS DE TALLER  ·  SALDO: $%d" % int(SaveManager.data.get("cash", 0)), 17, ThemeFactory.AMBER))
	var sp: Control = Control.new()
	sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hdr.add_child(sp)
	var close_b: Button = Button.new()
	close_b.text = "[✕ CERRAR]"
	ThemeFactory.style_button(close_b, ThemeFactory.CRIMSON, false, 12, 12, 6)
	close_b.pressed.connect(func(): _shop_modal.visible = false)
	hdr.add_child(close_b)
	v.add_child(hdr)

	var scroll: ScrollContainer = ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	v.add_child(scroll)

	var list: VBoxContainer = VBoxContainer.new()
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	list.add_theme_constant_override("separation", 8)
	scroll.add_child(list)

	list.add_child(ThemeFactory.make_label("HERRAMIENTAS PROFESIONALES DE DIAGNÓSTICO", 13, ThemeFactory.CYAN))
	for raw_t in GameData.get_all_tools():
		var t: Dictionary = raw_t
		var tid: String = str(t.get("id", ""))
		var owned: bool = SaveManager.has_tool(tid)
		var price: int = int(t.get("price", 0))
		if price == 0 and owned:
			continue
		var row: PanelContainer = _make_shop_row(
			GameData.get_tool_texture(tid),
			str(t.get("name", "")),
			str(t.get("shortDesc", "")),
			price, owned,
			func():
				if SaveManager.buy_tool(tid):
					AudioManager.play_success_chime()
					_refresh_all()
					_open_shop_modal()
		)
		list.add_child(row)

	list.add_child(ThemeFactory.make_label("MEJORAS DE INFRAESTRUCTURA DEL TALLER", 13, ThemeFactory.EMERALD))
	for raw_u in GameData.get_all_upgrades():
		var u: Dictionary = raw_u
		var uid: String = str(u.get("id", ""))
		var owned_u: bool = SaveManager.has_upgrade(uid)
		var row_u: PanelContainer = _make_shop_row(
			null,
			str(u.get("name", "")),
			str(u.get("unlockBenefit", "")),
			int(u.get("price", 0)), owned_u,
			func():
				if SaveManager.buy_upgrade(uid):
					AudioManager.play_success_chime()
					_refresh_all()
					_open_shop_modal()
		)
		list.add_child(row_u)

func _make_shop_row(tex: Texture2D, title: String, desc: String, price: int, owned: bool, on_buy: Callable) -> PanelContainer:
	var pc: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(pc, ThemeFactory.BG_CARD, ThemeFactory.EMERALD if owned else ThemeFactory.BORDER_SUBTLE, 9, 12, 8)
	var h: HBoxContainer = HBoxContainer.new()
	h.add_theme_constant_override("separation", 12)
	pc.add_child(h)
	if tex != null:
		var tr: TextureRect = TextureRect.new()
		tr.texture = tex
		tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		tr.custom_minimum_size = Vector2(52, 52)
		h.add_child(tr)
	var tv: VBoxContainer = VBoxContainer.new()
	tv.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	tv.add_child(ThemeFactory.make_label(title, 15, Color.WHITE))
	tv.add_child(ThemeFactory.make_label(desc, 12, ThemeFactory.TEXT_MUTED, true))
	h.add_child(tv)
	var b: Button = Button.new()
	if owned:
		b.text = "✓ EQUIPADO"
		b.disabled = true
		ThemeFactory.style_button(b, ThemeFactory.EMERALD, false, 12, 14, 8)
	else:
		b.text = "COMPRAR $%d" % price
		b.disabled = int(SaveManager.data.get("cash", 0)) < price
		ThemeFactory.style_button(b, ThemeFactory.AMBER, true, 12, 14, 8)
		b.pressed.connect(on_buy)
	h.add_child(b)
	return pc

func _open_cases_modal() -> void:
	for ch in _cases_modal.get_children():
		ch.queue_free()
	_cases_modal.visible = true

	var card: PanelContainer = _centered_card(_cases_modal, 980, 580, ThemeFactory.CYAN)
	var v: VBoxContainer = VBoxContainer.new()
	v.add_theme_constant_override("separation", 10)
	card.add_child(v)

	var hdr: HBoxContainer = HBoxContainer.new()
	var completed_arr: Array = SaveManager.data.get("completed_cases", [])
	var done_n: int = completed_arr.size()
	hdr.add_child(ThemeFactory.make_label("◆ ARCHIVO CLÍNICO · 33 CASOS ANTI-ESTAFAS  (%d / %d RESUELTOS)" % [done_n, GameData.ordered_case_ids.size()], 17, ThemeFactory.CYAN))
	var sp: Control = Control.new()
	sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hdr.add_child(sp)
	var close_b: Button = Button.new()
	close_b.text = "[✕ CERRAR]"
	ThemeFactory.style_button(close_b, ThemeFactory.CRIMSON, false, 12, 12, 6)
	close_b.pressed.connect(func(): _cases_modal.visible = false)
	hdr.add_child(close_b)
	v.add_child(hdr)

	var scroll: ScrollContainer = ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	v.add_child(scroll)

	var grid: GridContainer = GridContainer.new()
	grid.columns = 2
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grid.add_theme_constant_override("h_separation", 10)
	grid.add_theme_constant_override("v_separation", 8)
	scroll.add_child(grid)

	var results: Dictionary = SaveManager.data.get("case_results", {})
	for raw_cid in GameData.ordered_case_ids:
		var cid: String = str(raw_cid)
		var c: Dictionary = GameData.get_case(cid)
		var tier: Dictionary = GameData.get_case_tier_info(cid)
		var tier_col: Color = tier.get("color", ThemeFactory.CYAN)
		var res: Dictionary = results.get(cid, {})
		var status_txt: String = "PENDIENTE"
		if not res.is_empty():
			status_txt = "✓ OK" if str(res.get("outcome", "")) == "correct" else "↻ REPASAR"
		var b: Button = Button.new()
		b.text = "[#%s] %s\n%s  ·  [%s]" % [str(c.get("number", "")), str(c.get("title", "")), str(c.get("vehicleName", "")), status_txt]
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.alignment = HORIZONTAL_ALIGNMENT_LEFT
		b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		ThemeFactory.style_button(b, ThemeFactory.EMERALD if status_txt == "✓ OK" else tier_col, false, 12, 12, 8)
		var target_id: String = cid
		b.pressed.connect(func():
			AudioManager.play_paper_flip()
			_current_case_id = target_id
			_current_case = GameData.get_case(target_id)
			_cases_modal.visible = false
			_refresh_all()
		)
		grid.add_child(b)

func _centered_card(parent: Control, w: float, h: float, border: Color) -> PanelContainer:
	var pc: PanelContainer = PanelContainer.new()
	pc.anchor_left = 0.5
	pc.anchor_top = 0.5
	pc.anchor_right = 0.5
	pc.anchor_bottom = 0.5
	pc.offset_left = -w * 0.5
	pc.offset_right = w * 0.5
	pc.offset_top = -h * 0.5
	pc.offset_bottom = h * 0.5
	ThemeFactory.style_panel(pc, ThemeFactory.BG_DARK, border, 14, 20, 16)
	parent.add_child(pc)
	return pc
