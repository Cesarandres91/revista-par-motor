extends Control

var _progress_lbl: Label
var _cash_lbl: Label
var _tabs: TabContainer

var _selected_class_id: String = ""
var _class_list_vbox: VBoxContainer
var _class_detail_scroll: ScrollContainer
var _class_detail_vbox: VBoxContainer
var _quiz_selections: Dictionary = {}
var _session_certified: Dictionary = {}

var _selected_category_id: String = "all"
var _selected_part_id: String = ""
var _show_safety_focus: bool = false
var _cat_filter_row: HFlowContainer
var _part_list_vbox: VBoxContainer
var _part_detail_scroll: ScrollContainer
var _part_detail_vbox: VBoxContainer

func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	theme = ThemeFactory.build_base_theme()

	var classes: Array = GameData.get_all_mentor_classes()
	if classes.size() > 0:
		var first_cls: Dictionary = classes[0] as Dictionary
		_selected_class_id = str(first_cls.get("id", ""))

	var parts: Array = GameData.get_all_parts()
	if parts.size() > 0:
		var first_part: Dictionary = parts[0] as Dictionary
		_selected_part_id = str(first_part.get("id", ""))

	var params: Dictionary = SceneManager.scene_params
	if params.has("class_id"):
		var req_cid: String = str(params.get("class_id", ""))
		if not GameData.get_mentor_class(req_cid).is_empty():
			_selected_class_id = req_cid
	if params.has("part_id"):
		var req_pid: String = str(params.get("part_id", ""))
		if not GameData.get_part(req_pid).is_empty():
			_selected_part_id = req_pid

	_build_ui()

	if params.has("tab"):
		_tabs.current_tab = clampi(int(params.get("tab", 0)), 0, 1)

	if not SaveManager.state_changed.is_connected(_refresh_header):
		SaveManager.state_changed.connect(_refresh_header)

func _exit_tree() -> void:
	if SaveManager.state_changed.is_connected(_refresh_header):
		SaveManager.state_changed.disconnect(_refresh_header)

func _as_dict(val: Variant) -> Dictionary:
	if typeof(val) == TYPE_DICTIONARY:
		return val
	return {}

func _as_array(val: Variant) -> Array:
	if typeof(val) == TYPE_ARRAY:
		return val
	return []

func _build_ui() -> void:
	var bg: ColorRect = ColorRect.new()
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	bg.color = Color(0.035, 0.047, 0.075, 1.0)
	add_child(bg)

	var top_stripe: ColorRect = ColorRect.new()
	top_stripe.anchor_right = 1.0
	top_stripe.offset_bottom = 3.0
	top_stripe.color = ThemeFactory.EMERALD
	add_child(top_stripe)

	var margin: MarginContainer = MarginContainer.new()
	margin.set_anchors_preset(Control.PRESET_FULL_RECT)
	margin.add_theme_constant_override("margin_left", 18)
	margin.add_theme_constant_override("margin_right", 18)
	margin.add_theme_constant_override("margin_top", 12)
	margin.add_theme_constant_override("margin_bottom", 12)
	add_child(margin)

	var root_v: VBoxContainer = VBoxContainer.new()
	root_v.add_theme_constant_override("separation", 8)
	margin.add_child(root_v)

	# --- TOP HEADER ---
	var header_panel: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(header_panel, ThemeFactory.BG_PANEL, ThemeFactory.BORDER_SUBTLE, 10, 12, 8)
	root_v.add_child(header_panel)

	var hdr_row: HBoxContainer = HBoxContainer.new()
	hdr_row.add_theme_constant_override("separation", 10)
	hdr_row.alignment = BoxContainer.ALIGNMENT_CENTER
	header_panel.add_child(hdr_row)

	var btn_workshop: Button = Button.new()
	btn_workshop.text = "[◀ TALLER]"
	ThemeFactory.style_button(btn_workshop, ThemeFactory.AMBER, false, 12, 11, 5)
	btn_workshop.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/WorkshopHub.tscn")
	)
	hdr_row.add_child(btn_workshop)

	var btn_menu: Button = Button.new()
	btn_menu.text = "[◀ MENÚ]"
	ThemeFactory.style_button(btn_menu, ThemeFactory.CYAN, false, 12, 11, 5)
	btn_menu.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/TitleScreen.tscn")
	)
	hdr_row.add_child(btn_menu)

	var title_lbl: Label = ThemeFactory.make_label(
		"ACADEMIA MECÁNICA DE KENJI & ATLAS ILUSTRADO",
		16,
		Color.WHITE
	)
	hdr_row.add_child(title_lbl)

	var hdr_sp: Control = Control.new()
	hdr_sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hdr_row.add_child(hdr_sp)

	var prog_pill: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(prog_pill, Color(0.06, 0.14, 0.12, 0.94), ThemeFactory.EMERALD, 7, 10, 4)
	_progress_lbl = ThemeFactory.make_label("", 12, ThemeFactory.EMERALD.lightened(0.18))
	prog_pill.add_child(_progress_lbl)
	hdr_row.add_child(prog_pill)

	var cash_pill: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(cash_pill, Color(0.14, 0.11, 0.04, 0.94), ThemeFactory.AMBER, 7, 10, 4)
	_cash_lbl = ThemeFactory.make_label("", 12, ThemeFactory.AMBER.lightened(0.18))
	cash_pill.add_child(_cash_lbl)
	hdr_row.add_child(cash_pill)

	# --- MAIN TAB CONTAINER ---
	_tabs = TabContainer.new()
	_tabs.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_tabs.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_tabs.tab_changed.connect(func(_idx: int) -> void:
		AudioManager.play_ui_click()
	)
	root_v.add_child(_tabs)

	_build_classes_tab()
	_build_atlas_tab()
	_refresh_header()
	_rebuild_class_list()
	_rebuild_class_detail()
	_rebuild_category_filters()
	_rebuild_part_list()
	_rebuild_part_detail()

func _refresh_header() -> void:
	var completed_arr: Array = SaveManager.data.get("completed_classes", [])
	var total_cls: int = maxi(10, GameData.get_all_mentor_classes().size())
	var bonus_per_case: int = int(completed_arr.size() / 3) * 15
	var cash_val: int = int(SaveManager.data.get("cash", 0))

	if _progress_lbl != null:
		_progress_lbl.text = "CLASES CERTIFICADAS: %d / %d  ·  BONO TALLER ACTIVO: +$%d/caso" % [
			completed_arr.size(), total_cls, bonus_per_case
		]
	if _cash_lbl != null:
		_cash_lbl.text = "$%d" % cash_val

# ==============================================================================
# TAB 1: CLASES & CERTIFICACION (10)
# ==============================================================================
func _build_classes_tab() -> void:
	var tab_root: HBoxContainer = HBoxContainer.new()
	tab_root.name = "Clases & Certificación (10)"
	tab_root.add_theme_constant_override("separation", 12)
	_tabs.add_child(tab_root)

	# Left List (310px)
	var left_panel: PanelContainer = PanelContainer.new()
	left_panel.custom_minimum_size = Vector2(310.0, 0.0)
	left_panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_panel(left_panel, ThemeFactory.BG_PANEL, ThemeFactory.BORDER_SUBTLE, 10, 10, 10)
	tab_root.add_child(left_panel)

	var left_v: VBoxContainer = VBoxContainer.new()
	left_v.add_theme_constant_override("separation", 8)
	left_panel.add_child(left_v)

	var perk_lbl: Label = ThemeFactory.make_label(
		"★ CADA 3 CLASES APROBADAS: +$15 EXTRA POR CASO EN TALLER",
		11,
		ThemeFactory.CYAN,
		true
	)
	left_v.add_child(perk_lbl)

	var left_scroll: ScrollContainer = ScrollContainer.new()
	left_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	left_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	left_v.add_child(left_scroll)

	_class_list_vbox = VBoxContainer.new()
	_class_list_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_class_list_vbox.add_theme_constant_override("separation", 6)
	left_scroll.add_child(_class_list_vbox)

	# Right Detail Scroll (~910px)
	var right_panel: PanelContainer = PanelContainer.new()
	right_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	right_panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_panel(right_panel, Color(0.05, 0.068, 0.105, 0.96), ThemeFactory.BORDER_SUBTLE, 10, 14, 12)
	tab_root.add_child(right_panel)

	_class_detail_scroll = ScrollContainer.new()
	_class_detail_scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_class_detail_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_class_detail_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	right_panel.add_child(_class_detail_scroll)

	_class_detail_vbox = VBoxContainer.new()
	_class_detail_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_class_detail_vbox.add_theme_constant_override("separation", 12)
	_class_detail_scroll.add_child(_class_detail_vbox)

func _rebuild_class_list() -> void:
	if _class_list_vbox == null:
		return
	for ch: Node in _class_list_vbox.get_children():
		ch.queue_free()

	var classes: Array = GameData.get_all_mentor_classes()
	for cls_var: Variant in classes:
		var cls: Dictionary = cls_var as Dictionary
		var cid: String = str(cls.get("id", ""))
		var num: String = str(cls.get("number", "01"))
		var title_s: String = str(cls.get("title", ""))
		var is_sel: bool = (cid == _selected_class_id)
		var is_cert: bool = SaveManager.has_completed_class(cid)

		var item_card: PanelContainer = PanelContainer.new()
		item_card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var bg_col: Color = Color(0.13, 0.19, 0.29, 0.98) if is_sel else Color(0.075, 0.098, 0.148, 0.94)
		var brd_col: Color = ThemeFactory.AMBER if is_sel else (ThemeFactory.EMERALD if is_cert else ThemeFactory.BORDER_SUBTLE)
		ThemeFactory.style_panel(item_card, bg_col, brd_col, 8, 10, 8)

		var vb: VBoxContainer = VBoxContainer.new()
		vb.add_theme_constant_override("separation", 4)
		item_card.add_child(vb)

		var top_r: HBoxContainer = HBoxContainer.new()
		top_r.add_theme_constant_override("separation", 6)
		vb.add_child(top_r)

		top_r.add_child(ThemeFactory.make_badge("[%s]" % num, ThemeFactory.CYAN if not is_sel else ThemeFactory.AMBER, 10))
		var cat_lbl: Label = ThemeFactory.make_label(str(cls.get("category", "")), 10, ThemeFactory.TEXT_MUTED)
		cat_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		cat_lbl.clip_text = true
		top_r.add_child(cat_lbl)

		if is_cert:
			top_r.add_child(ThemeFactory.make_badge("[✓ CERTIFICADO]", ThemeFactory.EMERALD, 10))

		var name_btn: Button = Button.new()
		name_btn.text = "[%s] %s" % [num, title_s]
		name_btn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		name_btn.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		ThemeFactory.style_button(name_btn, ThemeFactory.AMBER if is_sel else ThemeFactory.CYAN, false, 12, 8, 6)
		var target_cid: String = cid
		name_btn.pressed.connect(func() -> void:
			AudioManager.play_ui_click()
			_selected_class_id = target_cid
			_rebuild_class_list()
			_rebuild_class_detail()
			if _class_detail_scroll != null:
				_class_detail_scroll.scroll_vertical = 0
		)
		vb.add_child(name_btn)

		_class_list_vbox.add_child(item_card)

func _rebuild_class_detail() -> void:
	if _class_detail_vbox == null:
		return
	for ch: Node in _class_detail_vbox.get_children():
		ch.queue_free()

	var cls: Dictionary = GameData.get_mentor_class(_selected_class_id)
	if cls.is_empty():
		return

	var cid: String = str(cls.get("id", ""))
	var is_cert: bool = SaveManager.has_completed_class(cid)

	# 1. Header Card with real part photo, Kenji portrait, and kenjiIntro
	var hero_card: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(
		hero_card,
		Color(0.085, 0.115, 0.175, 0.98),
		ThemeFactory.EMERALD if is_cert else ThemeFactory.AMBER,
		10, 14, 12
	)
	_class_detail_vbox.add_child(hero_card)

	var hero_row: HBoxContainer = HBoxContainer.new()
	hero_row.add_theme_constant_override("separation", 14)
	hero_card.add_child(hero_row)

	# Part photograph frame
	var photo_frame: PanelContainer = PanelContainer.new()
	photo_frame.custom_minimum_size = Vector2(196.0, 146.0)
	photo_frame.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ThemeFactory.style_panel(photo_frame, Color(0.03, 0.04, 0.06, 0.98), ThemeFactory.BORDER_SUBTLE, 8, 5, 5)
	var photo_rect: TextureRect = TextureRect.new()
	photo_rect.texture = GameData.get_texture(str(cls.get("partPhoto", "")))
	photo_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	photo_rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	photo_rect.custom_minimum_size = Vector2(184.0, 134.0)
	photo_frame.add_child(photo_rect)
	hero_row.add_child(photo_frame)

	# Center title + Kenji intro
	var center_v: VBoxContainer = VBoxContainer.new()
	center_v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	center_v.add_theme_constant_override("separation", 6)
	hero_row.add_child(center_v)

	var badge_row: HFlowContainer = HFlowContainer.new()
	badge_row.add_theme_constant_override("h_separation", 8)
	badge_row.add_theme_constant_override("v_separation", 6)
	center_v.add_child(badge_row)

	badge_row.add_child(ThemeFactory.make_badge(
		"CLASE %s · %s" % [str(cls.get("number", "01")), str(cls.get("category", "")).to_upper()],
		ThemeFactory.CYAN,
		11
	))
	if is_cert:
		badge_row.add_child(ThemeFactory.make_badge("[✓ CERTIFICADO OFICIAL]", ThemeFactory.EMERALD, 11))
	else:
		badge_row.add_child(ThemeFactory.make_badge("[☆ RECOMPENSA: +$120 Y +3 REP]", ThemeFactory.AMBER, 11))

	center_v.add_child(ThemeFactory.make_label(str(cls.get("title", "")), 20, Color.WHITE, true))
	center_v.add_child(ThemeFactory.make_label(str(cls.get("subtitle", "")), 13, ThemeFactory.TEXT_MUTED, true))

	var quote_box: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(quote_box, Color(0.13, 0.10, 0.04, 0.92), Color(0.96, 0.74, 0.15, 0.55), 7, 10, 7)
	quote_box.add_child(ThemeFactory.make_label(
		"KENJI: " + str(cls.get("kenjiIntro", "")),
		12,
		Color(0.98, 0.92, 0.76),
		true
	))
	center_v.add_child(quote_box)

	# Mentor Kenji portrait frame
	var mentor_frame: PanelContainer = PanelContainer.new()
	mentor_frame.custom_minimum_size = Vector2(118.0, 146.0)
	mentor_frame.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ThemeFactory.style_panel(mentor_frame, Color(0.04, 0.055, 0.09, 0.98), ThemeFactory.AMBER, 8, 4, 4)
	var mentor_rect: TextureRect = TextureRect.new()
	mentor_rect.texture = GameData.get_mentor_texture(str(cls.get("mentorMood", "point")))
	mentor_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	mentor_rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	mentor_rect.custom_minimum_size = Vector2(108.0, 136.0)
	mentor_frame.add_child(mentor_rect)
	hero_row.add_child(mentor_frame)

	# 2. Card: ¿QUÉ HACE?
	var what_card: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(what_card, ThemeFactory.BG_CARD, ThemeFactory.CYAN, 9, 14, 10)
	var what_v: VBoxContainer = VBoxContainer.new()
	what_v.add_theme_constant_override("separation", 5)
	what_v.add_child(ThemeFactory.make_label("◆  ¿QUÉ HACE?", 14, ThemeFactory.CYAN))
	what_v.add_child(ThemeFactory.make_label(str(cls.get("whatItDoes", "")), 13, ThemeFactory.TEXT_MAIN, true))
	what_card.add_child(what_v)
	_class_detail_vbox.add_child(what_card)

	# 3. Side-by-side Cards: PARTES CLAVE & FALLAS TÍPICAS
	var mid_cols: HBoxContainer = HBoxContainer.new()
	mid_cols.add_theme_constant_override("separation", 12)
	_class_detail_vbox.add_child(mid_cols)

	var parts_card: PanelContainer = PanelContainer.new()
	parts_card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_panel(parts_card, ThemeFactory.BG_CARD, ThemeFactory.EMERALD, 9, 12, 10)
	var parts_v: VBoxContainer = VBoxContainer.new()
	parts_v.add_theme_constant_override("separation", 6)
	parts_v.add_child(ThemeFactory.make_label("●  PARTES CLAVE", 14, ThemeFactory.EMERALD))
	var key_parts: Array = cls.get("keyParts", [])
	for kp_var: Variant in key_parts:
		parts_v.add_child(ThemeFactory.make_label("▸ " + str(kp_var), 12, ThemeFactory.TEXT_MAIN, true))
	parts_card.add_child(parts_v)
	mid_cols.add_child(parts_card)

	var fails_card: PanelContainer = PanelContainer.new()
	fails_card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_panel(fails_card, ThemeFactory.BG_CARD, ThemeFactory.CRIMSON, 9, 12, 10)
	var fails_v: VBoxContainer = VBoxContainer.new()
	fails_v.add_theme_constant_override("separation", 6)
	fails_v.add_child(ThemeFactory.make_label("▲  FALLAS TÍPICAS", 14, ThemeFactory.CRIMSON))
	var typ_fails: Array = cls.get("typicalFailures", [])
	for tf_var: Variant in typ_fails:
		fails_v.add_child(ThemeFactory.make_label("▸ " + str(tf_var), 12, ThemeFactory.TEXT_MAIN, true))
	fails_card.add_child(fails_v)
	mid_cols.add_child(fails_card)

	# 4. Card: REGLA DE ORO ANTI-ESTAFA
	var rule_card: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(rule_card, Color(0.14, 0.105, 0.04, 0.96), ThemeFactory.AMBER, 9, 14, 10)
	var rule_v: VBoxContainer = VBoxContainer.new()
	rule_v.add_theme_constant_override("separation", 5)
	rule_v.add_child(ThemeFactory.make_label("★  REGLA DE ORO ANTI-ESTAFA", 14, ThemeFactory.AMBER))
	rule_v.add_child(ThemeFactory.make_label(str(cls.get("kenjiRule", "")), 13, Color.WHITE, true))
	var rel_cases: Array = cls.get("relatedCases", [])
	if rel_cases.size() > 0:
		var joined: PackedStringArray = PackedStringArray()
		for rc_var: Variant in rel_cases:
			joined.append(str(rc_var))
		rule_v.add_child(ThemeFactory.make_label(
			"Casos clínicos vinculados: " + "  ·  ".join(joined),
			11,
			ThemeFactory.AMBER.lightened(0.25),
			true
		))
	rule_card.add_child(rule_v)
	_class_detail_vbox.add_child(rule_card)

	# 5. Interactive 3-Question Certification Exam
	_build_certification_exam(cls)

func _build_certification_exam(cls: Dictionary) -> void:
	var cid: String = str(cls.get("id", ""))
	var quiz: Array = cls.get("quiz", [])
	if not _quiz_selections.has(cid):
		_quiz_selections[cid] = {}
	var cls_answers: Dictionary = _quiz_selections[cid] as Dictionary

	var exam_panel: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(exam_panel, Color(0.065, 0.088, 0.138, 0.98), ThemeFactory.AMBER, 10, 14, 12)
	_class_detail_vbox.add_child(exam_panel)

	var exam_v: VBoxContainer = VBoxContainer.new()
	exam_v.add_theme_constant_override("separation", 10)
	exam_panel.add_child(exam_v)

	var correct_count: int = 0
	for i: int in range(quiz.size()):
		var q_check: Dictionary = quiz[i] as Dictionary
		var c_idx: int = int(q_check.get("correctIndex", 0))
		if cls_answers.has(i) and int(cls_answers[i]) == c_idx:
			correct_count += 1

	var exam_hdr: HBoxContainer = HBoxContainer.new()
	exam_hdr.add_theme_constant_override("separation", 10)
	exam_v.add_child(exam_hdr)

	exam_hdr.add_child(ThemeFactory.make_label(
		"★  EXAMEN INTERACTIVO DE CERTIFICACIÓN (%d PREGUNTAS)" % quiz.size(),
		16,
		ThemeFactory.AMBER
	))
	var eh_sp: Control = Control.new()
	eh_sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	exam_hdr.add_child(eh_sp)
	exam_hdr.add_child(ThemeFactory.make_badge(
		"ACIERTOS: %d / %d" % [correct_count, quiz.size()],
		ThemeFactory.EMERALD if correct_count == quiz.size() else ThemeFactory.CYAN,
		11
	))

	if _session_certified.has(cid) or (correct_count == quiz.size() and quiz.size() > 0):
		var cert_banner: PanelContainer = PanelContainer.new()
		ThemeFactory.style_panel(cert_banner, Color(0.06, 0.22, 0.14, 0.98), ThemeFactory.EMERALD, 8, 14, 10)
		var banner_txt: String = "★ ¡CERTIFICADO OFICIAL APROBADO! (+$120 y +3 Reputación)"
		cert_banner.add_child(ThemeFactory.make_label(banner_txt, 15, ThemeFactory.EMERALD.lightened(0.25), true))
		exam_v.add_child(cert_banner)
	elif SaveManager.has_completed_class(cid):
		var prev_banner: PanelContainer = PanelContainer.new()
		ThemeFactory.style_panel(prev_banner, Color(0.05, 0.16, 0.12, 0.94), ThemeFactory.EMERALD, 8, 12, 8)
		prev_banner.add_child(ThemeFactory.make_label(
			"✓ CLASE YA CERTIFICADA EN TU EXPEDIENTE — Puedes volver a responder las 3 preguntas para repasar.",
			13,
			ThemeFactory.EMERALD.lightened(0.22),
			true
		))
		exam_v.add_child(prev_banner)

	var letters: Array[String] = ["A", "B", "C", "D"]
	for q_idx: int in range(quiz.size()):
		var q: Dictionary = quiz[q_idx] as Dictionary
		var q_text: String = str(q.get("question", ""))
		var opts: Array = q.get("options", [])
		var correct_idx: int = int(q.get("correctIndex", 0))
		var explanation: String = str(q.get("explanation", ""))
		var has_ans: bool = cls_answers.has(q_idx)
		var chosen_idx: int = int(cls_answers.get(q_idx, -1))
		var answered_right: bool = has_ans and (chosen_idx == correct_idx)

		var q_card: PanelContainer = PanelContainer.new()
		var q_brd: Color = ThemeFactory.EMERALD if answered_right else (ThemeFactory.CRIMSON if has_ans else ThemeFactory.BORDER_SUBTLE)
		ThemeFactory.style_panel(q_card, Color(0.045, 0.06, 0.095, 0.96), q_brd, 8, 12, 10)
		exam_v.add_child(q_card)

		var q_v: VBoxContainer = VBoxContainer.new()
		q_v.add_theme_constant_override("separation", 7)
		q_card.add_child(q_v)

		q_v.add_child(ThemeFactory.make_label(
			"PREGUNTA %d/%d · %s" % [q_idx + 1, quiz.size(), q_text],
			13,
			Color.WHITE,
			true
		))

		for opt_idx: int in range(opts.size()):
			var opt_str: String = str(opts[opt_idx])
			var letter: String = letters[clampi(opt_idx, 0, letters.size() - 1)]
			var opt_btn: Button = Button.new()
			opt_btn.alignment = HORIZONTAL_ALIGNMENT_LEFT
			opt_btn.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			opt_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL

			var btn_accent: Color = ThemeFactory.CYAN
			var btn_filled: bool = false
			var prefix: String = "[%s]  " % letter

			if has_ans and chosen_idx == opt_idx:
				if opt_idx == correct_idx:
					btn_accent = ThemeFactory.EMERALD
					btn_filled = true
					prefix = "[✓ %s]  " % letter
				else:
					btn_accent = ThemeFactory.CRIMSON
					btn_filled = true
					prefix = "[✕ %s]  " % letter
			elif answered_right and opt_idx == correct_idx:
				btn_accent = ThemeFactory.EMERALD

			opt_btn.text = prefix + opt_str
			ThemeFactory.style_button(opt_btn, btn_accent, btn_filled, 12, 12, 8)

			var cap_q_idx: int = q_idx
			var cap_opt_idx: int = opt_idx
			var cap_correct_idx: int = correct_idx
			var cap_cid: String = cid
			opt_btn.pressed.connect(func() -> void:
				_on_quiz_option_selected(cap_cid, cap_q_idx, cap_opt_idx, cap_correct_idx)
			)
			q_v.add_child(opt_btn)

		if has_ans:
			var exp_box: PanelContainer = PanelContainer.new()
			var exp_col: Color = ThemeFactory.EMERALD if answered_right else ThemeFactory.CRIMSON
			var exp_bg: Color = Color(0.05, 0.16, 0.11, 0.94) if answered_right else Color(0.18, 0.06, 0.07, 0.94)
			ThemeFactory.style_panel(exp_box, exp_bg, exp_col, 7, 10, 8)
			var status_head: String = "✓ RESPUESTA CORRECTA: " if answered_right else "✕ REVISA LA MECÁNICA (Intenta otra opción): "
			exp_box.add_child(ThemeFactory.make_label(
				status_head + explanation,
				12,
				Color.WHITE,
				true
			))
			q_v.add_child(exp_box)

func _on_quiz_option_selected(cid: String, q_idx: int, opt_idx: int, correct_idx: int) -> void:
	if not _quiz_selections.has(cid):
		_quiz_selections[cid] = {}
	var cls_answers: Dictionary = _quiz_selections[cid] as Dictionary
	cls_answers[q_idx] = opt_idx
	_quiz_selections[cid] = cls_answers

	var cls: Dictionary = GameData.get_mentor_class(cid)
	var quiz: Array = cls.get("quiz", [])
	var all_correct: bool = quiz.size() > 0
	for i: int in range(quiz.size()):
		var q_d: Dictionary = quiz[i] as Dictionary
		var req_idx: int = int(q_d.get("correctIndex", 0))
		if not cls_answers.has(i) or int(cls_answers[i]) != req_idx:
			all_correct = false
			break

	if all_correct:
		var was_already_session: bool = _session_certified.has(cid)
		var reward: int = SaveManager.complete_mentor_class(cid)
		_session_certified[cid] = maxi(120, reward)
		if not was_already_session:
			AudioManager.play_stamp_slam(true)
		else:
			AudioManager.play_success_chime()
		_refresh_header()
		_rebuild_class_list()
	else:
		if opt_idx == correct_idx:
			AudioManager.play_success_chime()
		else:
			AudioManager.play_error_buzz()

	var saved_scroll: int = _class_detail_scroll.scroll_vertical if _class_detail_scroll != null else 0
	_rebuild_class_detail()
	if _class_detail_scroll != null:
		_class_detail_scroll.set_deferred("scroll_vertical", saved_scroll)

# ==============================================================================
# TAB 2: ATLAS DE 36 PIEZAS REALES + SEGURIDAD & FLUIDOS
# ==============================================================================
func _build_atlas_tab() -> void:
	var tab_v: VBoxContainer = VBoxContainer.new()
	tab_v.name = "Atlas de 36 Piezas & Seguridad"
	tab_v.add_theme_constant_override("separation", 8)
	_tabs.add_child(tab_v)

	# Category filter bar at top
	var filter_panel: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(filter_panel, ThemeFactory.BG_PANEL, ThemeFactory.BORDER_SUBTLE, 8, 10, 6)
	tab_v.add_child(filter_panel)

	_cat_filter_row = HFlowContainer.new()
	_cat_filter_row.add_theme_constant_override("h_separation", 6)
	_cat_filter_row.add_theme_constant_override("v_separation", 6)
	filter_panel.add_child(_cat_filter_row)

	# Split body: Left 310px list + Right ~910px detail card
	var split_row: HBoxContainer = HBoxContainer.new()
	split_row.size_flags_vertical = Control.SIZE_EXPAND_FILL
	split_row.add_theme_constant_override("separation", 12)
	tab_v.add_child(split_row)

	var left_panel: PanelContainer = PanelContainer.new()
	left_panel.custom_minimum_size = Vector2(310.0, 0.0)
	left_panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_panel(left_panel, ThemeFactory.BG_PANEL, ThemeFactory.BORDER_SUBTLE, 10, 8, 8)
	split_row.add_child(left_panel)

	var left_scroll: ScrollContainer = ScrollContainer.new()
	left_scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	left_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	left_panel.add_child(left_scroll)

	_part_list_vbox = VBoxContainer.new()
	_part_list_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_part_list_vbox.add_theme_constant_override("separation", 5)
	left_scroll.add_child(_part_list_vbox)

	var right_panel: PanelContainer = PanelContainer.new()
	right_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	right_panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_panel(right_panel, Color(0.05, 0.068, 0.105, 0.96), ThemeFactory.BORDER_SUBTLE, 10, 14, 12)
	split_row.add_child(right_panel)

	_part_detail_scroll = ScrollContainer.new()
	_part_detail_scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_part_detail_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_part_detail_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	right_panel.add_child(_part_detail_scroll)

	_part_detail_vbox = VBoxContainer.new()
	_part_detail_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_part_detail_vbox.add_theme_constant_override("separation", 11)
	_part_detail_scroll.add_child(_part_detail_vbox)

func _get_category_color(cat_id: String) -> Color:
	var cats: Array = GameData.get_atlas_categories()
	for c_var: Variant in cats:
		var c: Dictionary = c_var as Dictionary
		if str(c.get("id", "")) == cat_id:
			return Color.from_string(str(c.get("color", "#4FD1FF")), ThemeFactory.CYAN).lightened(0.18)
	return ThemeFactory.CYAN

func _get_category_label(cat_id: String) -> String:
	var cats: Array = GameData.get_atlas_categories()
	for c_var: Variant in cats:
		var c: Dictionary = c_var as Dictionary
		if str(c.get("id", "")) == cat_id:
			return str(c.get("label", cat_id))
	return cat_id

func _rebuild_category_filters() -> void:
	if _cat_filter_row == null:
		return
	for ch: Node in _cat_filter_row.get_children():
		ch.queue_free()

	var cats: Array = GameData.get_atlas_categories()
	for c_var: Variant in cats:
		var c: Dictionary = c_var as Dictionary
		var cid: String = str(c.get("id", "all"))
		var lbl_s: String = str(c.get("label", cid))
		var col: Color = Color.from_string(str(c.get("color", "#4FD1FF")), ThemeFactory.CYAN).lightened(0.18)
		var is_active: bool = (not _show_safety_focus) and (_selected_category_id == cid)

		var btn: Button = Button.new()
		btn.text = ("◆ " if is_active else "") + lbl_s
		ThemeFactory.style_button(btn, col, is_active, 11, 10, 5)
		var target_cat: String = cid
		btn.pressed.connect(func() -> void:
			AudioManager.play_ui_click()
			_show_safety_focus = false
			_selected_category_id = target_cat
			_ensure_selected_part_in_filter()
			_rebuild_category_filters()
			_rebuild_part_list()
			_rebuild_part_detail()
			if _part_detail_scroll != null:
				_part_detail_scroll.scroll_vertical = 0
		)
		_cat_filter_row.add_child(btn)

	var safety_btn: Button = Button.new()
	safety_btn.text = "▲ Seguridad & Fluidos"
	ThemeFactory.style_button(safety_btn, ThemeFactory.AMBER, _show_safety_focus, 11, 10, 5)
	safety_btn.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		_show_safety_focus = not _show_safety_focus
		_rebuild_category_filters()
		_rebuild_part_detail()
		if _part_detail_scroll != null:
			_part_detail_scroll.scroll_vertical = 0
	)
	_cat_filter_row.add_child(safety_btn)

func _get_filtered_parts() -> Array:
	var all_p: Array = GameData.get_all_parts()
	if _selected_category_id == "all":
		return all_p
	var out: Array = []
	for p_var: Variant in all_p:
		var p: Dictionary = p_var as Dictionary
		if str(p.get("category", "")) == _selected_category_id:
			out.append(p)
	return out

func _ensure_selected_part_in_filter() -> void:
	var filtered: Array = _get_filtered_parts()
	for p_var: Variant in filtered:
		var p: Dictionary = p_var as Dictionary
		if str(p.get("id", "")) == _selected_part_id:
			return
	if filtered.size() > 0:
		var first_p: Dictionary = filtered[0] as Dictionary
		_selected_part_id = str(first_p.get("id", ""))

func _rebuild_part_list() -> void:
	if _part_list_vbox == null:
		return
	for ch: Node in _part_list_vbox.get_children():
		ch.queue_free()

	var filtered: Array = _get_filtered_parts()
	for p_var: Variant in filtered:
		var p: Dictionary = p_var as Dictionary
		var pid: String = str(p.get("id", ""))
		var fig: String = str(p.get("fig", "FIG."))
		var pname: String = str(p.get("name", ""))
		var cat_id: String = str(p.get("category", "motor"))
		var cat_col: Color = _get_category_color(cat_id)
		var is_sel: bool = (not _show_safety_focus) and (pid == _selected_part_id)

		var btn: Button = Button.new()
		btn.text = "%s · %s" % [fig, pname]
		btn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		btn.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		ThemeFactory.style_button(btn, ThemeFactory.AMBER if is_sel else cat_col, is_sel, 12, 10, 7)

		var target_pid: String = pid
		btn.pressed.connect(func() -> void:
			AudioManager.play_ui_click()
			_show_safety_focus = false
			_selected_part_id = target_pid
			_rebuild_category_filters()
			_rebuild_part_list()
			_rebuild_part_detail()
			if _part_detail_scroll != null:
				_part_detail_scroll.scroll_vertical = 0
		)
		_part_list_vbox.add_child(btn)

func _jump_to_part(target_pid: String) -> void:
	var target_part: Dictionary = GameData.get_part(target_pid)
	if target_part.is_empty():
		return
	AudioManager.play_ui_click()
	_show_safety_focus = false
	_selected_part_id = target_pid
	if _selected_category_id != "all" and str(target_part.get("category", "")) != _selected_category_id:
		_selected_category_id = "all"
	_rebuild_category_filters()
	_rebuild_part_list()
	_rebuild_part_detail()
	if _part_detail_scroll != null:
		_part_detail_scroll.scroll_vertical = 0

func _rebuild_part_detail() -> void:
	if _part_detail_vbox == null:
		return
	for ch: Node in _part_detail_vbox.get_children():
		ch.queue_free()

	if _show_safety_focus:
		_append_safety_and_fluids_section()
		return

	var part: Dictionary = GameData.get_part(_selected_part_id)
	if part.is_empty():
		_append_safety_and_fluids_section()
		return

	var cat_id: String = str(part.get("category", "motor"))
	var cat_col: Color = _get_category_color(cat_id)

	# 1. Top Hero Card with Large Real Component Photograph (240x180)
	var hero_card: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(hero_card, Color(0.085, 0.115, 0.175, 0.98), cat_col, 10, 14, 12)
	_part_detail_vbox.add_child(hero_card)

	var hero_row: HBoxContainer = HBoxContainer.new()
	hero_row.add_theme_constant_override("separation", 16)
	hero_card.add_child(hero_row)

	var photo_frame: PanelContainer = PanelContainer.new()
	photo_frame.custom_minimum_size = Vector2(252.0, 192.0)
	photo_frame.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ThemeFactory.style_panel(photo_frame, Color(0.03, 0.04, 0.06, 0.98), ThemeFactory.BORDER_SUBTLE, 8, 6, 6)
	var photo_rect: TextureRect = TextureRect.new()
	photo_rect.texture = GameData.get_texture(str(part.get("photo", "")))
	photo_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	photo_rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	photo_rect.custom_minimum_size = Vector2(240.0, 180.0)
	photo_frame.add_child(photo_rect)
	hero_row.add_child(photo_frame)

	var info_v: VBoxContainer = VBoxContainer.new()
	info_v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	info_v.add_theme_constant_override("separation", 7)
	hero_row.add_child(info_v)

	var badges_r: HFlowContainer = HFlowContainer.new()
	badges_r.add_theme_constant_override("h_separation", 8)
	badges_r.add_theme_constant_override("v_separation", 6)
	badges_r.add_child(ThemeFactory.make_badge(str(part.get("fig", "FIG. 01")), ThemeFactory.AMBER, 11))
	badges_r.add_child(ThemeFactory.make_badge(_get_category_label(cat_id).to_upper(), cat_col, 11))
	var role_badge: String = str(part.get("badge", ""))
	if not role_badge.is_empty():
		badges_r.add_child(ThemeFactory.make_badge(role_badge.to_upper(), ThemeFactory.EMERALD, 11))
	info_v.add_child(badges_r)

	info_v.add_child(ThemeFactory.make_label(str(part.get("name", "")), 24, Color.WHITE, true))
	info_v.add_child(ThemeFactory.make_label(
		"TECHNICAL TERM: " + str(part.get("englishName", "")),
		14,
		ThemeFactory.CYAN,
		true
	))

	var credit_s: String = str(part.get("credit", ""))
	if not credit_s.is_empty():
		info_v.add_child(ThemeFactory.make_label("Fotografía real: " + credit_s, 11, ThemeFactory.TEXT_MUTED, true))

	# Connected Parts Graph Chips inside Hero / right below
	var connects: Array = part.get("connectsTo", [])
	if connects.size() > 0:
		var conn_box: VBoxContainer = VBoxContainer.new()
		conn_box.add_theme_constant_override("separation", 5)
		conn_box.add_child(ThemeFactory.make_label("CONECTA MECÁNICAMENTE CON (CLIC PARA SALTAR):", 11, ThemeFactory.AMBER))
		var chips_flow: HFlowContainer = HFlowContainer.new()
		chips_flow.add_theme_constant_override("h_separation", 6)
		chips_flow.add_theme_constant_override("v_separation", 6)
		for conn_var: Variant in connects:
			var target_id: String = str(conn_var)
			var target_dict: Dictionary = GameData.get_part(target_id)
			var chip_txt: String = target_id
			if not target_dict.is_empty():
				chip_txt = "▶ %s · %s" % [str(target_dict.get("fig", "")), str(target_dict.get("name", target_id))]
			var chip_btn: Button = Button.new()
			chip_btn.text = chip_txt
			ThemeFactory.style_button(chip_btn, ThemeFactory.CYAN, false, 11, 10, 5)
			var cap_target: String = target_id
			chip_btn.pressed.connect(func() -> void:
				_jump_to_part(cap_target)
			)
			chips_flow.add_child(chip_btn)
		conn_box.add_child(chips_flow)
		info_v.add_child(conn_box)

	# 2. Four Technical Detail Sections (2x2 clean grid cards)
	var sec_grid: GridContainer = GridContainer.new()
	sec_grid.columns = 2
	sec_grid.add_theme_constant_override("h_separation", 12)
	sec_grid.add_theme_constant_override("v_separation", 12)
	_part_detail_vbox.add_child(sec_grid)

	sec_grid.add_child(_make_atlas_section_card(
		"◆  CÓMO RECONOCERLA BAJO EL CAPÓ",
		str(part.get("lookFor", "")),
		ThemeFactory.CYAN
	))
	sec_grid.add_child(_make_atlas_section_card(
		"●  CÓMO FUNCIONA FÍSICAMENTE",
		str(part.get("howItWorks", "")),
		ThemeFactory.EMERALD
	))
	sec_grid.add_child(_make_atlas_section_card(
		"▲  SÍNTOMAS DE DESGASTE / FALLA",
		str(part.get("wearSigns", "")),
		ThemeFactory.CRIMSON
	))
	sec_grid.add_child(_make_atlas_section_card(
		"★  CLÁSICO (VOLVO 240) VS MODERNO (MAZDA 3)",
		str(part.get("comparison", "")),
		ThemeFactory.AMBER
	))

	# 3. Safety & Incompatible Fluids Reference Guide below
	_append_safety_and_fluids_section()

func _make_atlas_section_card(heading: String, body: String, accent: Color) -> PanelContainer:
	var card: PanelContainer = PanelContainer.new()
	card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_panel(card, ThemeFactory.BG_CARD, accent, 9, 12, 10)
	var vb: VBoxContainer = VBoxContainer.new()
	vb.add_theme_constant_override("separation", 6)
	vb.add_child(ThemeFactory.make_label(heading, 13, accent))
	vb.add_child(ThemeFactory.make_label(body, 12, ThemeFactory.TEXT_MAIN, true))
	card.add_child(vb)
	return card

func _append_safety_and_fluids_section() -> void:
	var safety_panel: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(safety_panel, Color(0.11, 0.055, 0.06, 0.96), ThemeFactory.CRIMSON, 10, 14, 12)
	_part_detail_vbox.add_child(safety_panel)

	var sv: VBoxContainer = VBoxContainer.new()
	sv.add_theme_constant_override("separation", 8)
	safety_panel.add_child(sv)

	sv.add_child(ThemeFactory.make_label("▲  PROTOCOLOS CRÍTICOS DE SEGURIDAD EN EL BOX", 15, ThemeFactory.CRIMSON.lightened(0.2)))

	var rules: Array = GameData.get_safety_rules()
	for r_var: Variant in rules:
		var r: Dictionary = r_var as Dictionary
		var sev: String = str(r.get("severity", "critico")).to_upper()
		var r_card: PanelContainer = PanelContainer.new()
		ThemeFactory.style_panel(r_card, Color(0.06, 0.04, 0.05, 0.94), Color(0.95, 0.28, 0.24, 0.55), 7, 10, 8)
		var rv: VBoxContainer = VBoxContainer.new()
		rv.add_theme_constant_override("separation", 4)
		rv.add_child(ThemeFactory.make_label("[%s]  %s" % [sev, str(r.get("title", ""))], 13, ThemeFactory.AMBER, true))
		rv.add_child(ThemeFactory.make_label(str(r.get("detail", "")), 12, ThemeFactory.TEXT_MAIN, true))
		r_card.add_child(rv)
		sv.add_child(r_card)

	var fluids_panel: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(fluids_panel, Color(0.065, 0.09, 0.14, 0.96), ThemeFactory.AMBER, 10, 14, 12)
	_part_detail_vbox.add_child(fluids_panel)

	var fv: VBoxContainer = VBoxContainer.new()
	fv.add_theme_constant_override("separation", 8)
	fluids_panel.add_child(fv)

	fv.add_child(ThemeFactory.make_label("◆  TABLA DE FLUIDOS INCOMPATIBLES (VOLVO 240 VS MAZDA 3)", 15, ThemeFactory.AMBER))

	var fluids: Array = GameData.get_incompatible_fluids()
	for fl_var: Variant in fluids:
		var fl: Dictionary = fl_var as Dictionary
		var lvl: String = str(fl.get("level", "warn"))
		var fl_col: Color = ThemeFactory.CRIMSON if lvl == "bad" else (ThemeFactory.AMBER if lvl == "warn" else ThemeFactory.EMERALD)
		var fl_card: PanelContainer = PanelContainer.new()
		ThemeFactory.style_panel(fl_card, Color(0.045, 0.06, 0.095, 0.95), fl_col, 7, 10, 8)
		var fl_v: VBoxContainer = VBoxContainer.new()
		fl_v.add_theme_constant_override("separation", 3)
		fl_v.add_child(ThemeFactory.make_label(str(fl.get("fluid", "")), 13, fl_col.lightened(0.18), true))
		fl_v.add_child(ThemeFactory.make_label("▸ Clásico: " + str(fl.get("classic", "")), 12, ThemeFactory.TEXT_MAIN, true))
		fl_v.add_child(ThemeFactory.make_label("▸ Moderno: " + str(fl.get("modern", "")), 12, ThemeFactory.CYAN.lightened(0.2), true))
		fl_v.add_child(ThemeFactory.make_label("▲ Alerta: " + str(fl.get("warning", "")), 11, ThemeFactory.AMBER, true))
		fl_card.add_child(fl_v)
		fv.add_child(fl_card)
