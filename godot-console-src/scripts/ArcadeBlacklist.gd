extends Control

var _tabs: TabContainer
var _selected_rival_id: String = ""
var _blacklist_ladder_vbox: VBoxContainer
var _blacklist_dossier_scroll: ScrollContainer
var _blacklist_dossier_vbox: VBoxContainer
var _active_car_spec: Dictionary = {}

func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	theme = ThemeFactory.build_base_theme()
	_compute_active_car()
	_pick_initial_rival()
	_build_ui()

	var init_tab: int = clampi(int(SceneManager.scene_params.get("tab", 0)), 0, 3)
	if _tabs != null:
		_tabs.current_tab = init_tab

func _compute_active_car() -> void:
	var garage_dict: Dictionary = SaveManager.data.get("garage", {})
	var car_id: String = str(garage_dict.get("selected_car", "mazda3-bp"))
	SaveManager.ensure_car_cfg(car_id)
	_active_car_spec = GameData.compute_effective_car_spec(car_id, SaveManager.data.get("garage", {}))

func _get_current_blacklist_target_id() -> String:
	var defeated: Array = SaveManager.data.get("defeated_rivals", [])
	var rivals: Array = _get_sorted_rivals_5_to_1()
	for rv_var: Variant in rivals:
		var rv: Dictionary = rv_var as Dictionary
		var rid: String = str(rv.get("id", ""))
		if not (rid in defeated):
			return rid
	if rivals.size() > 0:
		var last_rv: Dictionary = rivals[rivals.size() - 1] as Dictionary
		return str(last_rv.get("id", ""))
	return ""

func _get_sorted_rivals_5_to_1() -> Array:
	var raw: Array = GameData.get_all_rivals().duplicate()
	raw.sort_custom(func(a: Variant, b: Variant) -> bool:
		var da: Dictionary = a as Dictionary
		var db: Dictionary = b as Dictionary
		return int(da.get("blacklistRank", 5)) > int(db.get("blacklistRank", 5))
	)
	return raw

func _pick_initial_rival() -> void:
	var req_rival: String = str(SceneManager.scene_params.get("rival_id", ""))
	if not req_rival.is_empty() and not GameData.get_rival(req_rival).is_empty():
		_selected_rival_id = req_rival
		return
	_selected_rival_id = _get_current_blacklist_target_id()

func _build_ui() -> void:
	var bg: ColorRect = ColorRect.new()
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	bg.color = Color(0.031, 0.041, 0.068, 1.0)
	add_child(bg)

	var top_stripe: ColorRect = ColorRect.new()
	top_stripe.anchor_right = 1.0
	top_stripe.offset_bottom = 3.0
	top_stripe.color = ThemeFactory.CRIMSON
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
	hdr_row.add_theme_constant_override("separation", 9)
	hdr_row.alignment = BoxContainer.ALIGNMENT_CENTER
	header_panel.add_child(hdr_row)

	var btn_workshop: Button = Button.new()
	btn_workshop.text = "[◀ TALLER]"
	ThemeFactory.style_button(btn_workshop, ThemeFactory.AMBER, false, 12, 10, 5)
	btn_workshop.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/WorkshopHub.tscn")
	)
	hdr_row.add_child(btn_workshop)

	var btn_menu: Button = Button.new()
	btn_menu.text = "[◀ MENÚ]"
	ThemeFactory.style_button(btn_menu, ThemeFactory.CYAN, false, 12, 10, 5)
	btn_menu.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/TitleScreen.tscn")
	)
	hdr_row.add_child(btn_menu)

	var title_lbl: Label = ThemeFactory.make_label(
		"CENTRO DE LICENCIAS GRAN TURISMO & BLACKLIST NOCTURNA",
		15,
		Color.WHITE
	)
	hdr_row.add_child(title_lbl)

	var hdr_sp: Control = Control.new()
	hdr_sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hdr_row.add_child(hdr_sp)

	var car_short: String = str(_active_car_spec.get("shortName", _active_car_spec.get("name", "Mazda 3")))
	var car_hp: int = int(round(float(_active_car_spec.get("powerHp", 155.0))))
	var car_mass: int = int(round(float(_active_car_spec.get("massKg", 1320.0))))
	var car_pp: int = int(_active_car_spec.get("pp", 400))
	var car_dt: String = str(_active_car_spec.get("drivetrain", "fwd")).to_upper()

	var car_lbl: Label = ThemeFactory.make_label(
		"%s (%d CV · %d kg)" % [car_short, car_hp, car_mass],
		12,
		ThemeFactory.CYAN
	)
	hdr_row.add_child(car_lbl)

	var pp_badge: PanelContainer = ThemeFactory.make_pp_badge(car_pp, car_dt)
	pp_badge.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	hdr_row.add_child(pp_badge)

	var btn_garage: Button = Button.new()
	btn_garage.text = "[CAMBIAR / TUNEAR EN GARAJE]"
	ThemeFactory.style_button(btn_garage, ThemeFactory.AMBER, false, 11, 10, 5)
	btn_garage.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/ProjectGarage.tscn")
	)
	hdr_row.add_child(btn_garage)

	# --- MAIN 4-MODE TAB CONTAINER ---
	_tabs = TabContainer.new()
	_tabs.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_tabs.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_tabs.tab_changed.connect(func(_idx: int) -> void:
		AudioManager.play_ui_click()
	)
	root_v.add_child(_tabs)

	_build_touge_licenses_tab()
	_build_blacklist_tab()
	_build_drift_tab()
	_build_ackermann_tab()

# ==============================================================================
# TAB 1: LICENCIAS TOUGE (B · A · S)
# ==============================================================================
func _build_touge_licenses_tab() -> void:
	var tab_v: VBoxContainer = VBoxContainer.new()
	tab_v.name = "Licencias Touge (B · A · S)"
	tab_v.add_theme_constant_override("separation", 10)
	_tabs.add_child(tab_v)

	var recs: Dictionary = SaveManager.data.get("touge_records", {})
	var all_tracks: Array = GameData.get_all_touge_tracks()

	# 3 License Tier Banners Row
	var tiers_row: HBoxContainer = HBoxContainer.new()
	tiers_row.add_theme_constant_override("separation", 10)
	tab_v.add_child(tiers_row)

	var license_tiers: Array = GameData.touge.get("licenseTiers", [])
	for lt_var: Variant in license_tiers:
		var lt: Dictionary = lt_var as Dictionary
		var lid: String = str(lt.get("id", "B"))
		var lcode: String = str(lt.get("code", "LICENCIA " + lid))
		var ltitle: String = str(lt.get("title", ""))
		var ldesc: String = str(lt.get("desc", ""))
		var lcol: Color = Color.from_string(str(lt.get("color", "#4FD1FF")), ThemeFactory.CYAN)

		var tier_total: int = 0
		var tier_gold: int = 0
		var tier_medals: int = 0
		for tr_var: Variant in all_tracks:
			var tr_check: Dictionary = tr_var as Dictionary
			if str(tr_check.get("license", "")) == lid:
				tier_total += 1
				var tr_rec: Dictionary = recs.get(str(tr_check.get("id", "")), {}) as Dictionary
				var m_str: String = str(tr_rec.get("medal", "none"))
				if m_str != "none":
					tier_medals += 1
				if m_str == "gold":
					tier_gold += 1

		var banner: PanelContainer = PanelContainer.new()
		banner.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		ThemeFactory.style_panel(banner, Color(0.065, 0.088, 0.135, 0.96), lcol, 9, 12, 8)

		var bv: VBoxContainer = VBoxContainer.new()
		bv.add_theme_constant_override("separation", 4)
		banner.add_child(bv)

		var b_top: HBoxContainer = HBoxContainer.new()
		b_top.add_theme_constant_override("separation", 8)
		b_top.add_child(ThemeFactory.make_badge("[%s] %s" % [lid, lcode], lcol, 10))
		var bt_lbl: Label = ThemeFactory.make_label(ltitle, 13, Color.WHITE)
		bt_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		bt_lbl.clip_text = true
		b_top.add_child(bt_lbl)
		b_top.add_child(ThemeFactory.make_badge("★ ORO %d/%d · MEDALLAS %d/%d" % [tier_gold, tier_total, tier_medals, tier_total], ThemeFactory.AMBER if tier_gold == tier_total and tier_total > 0 else lcol, 10))
		bv.add_child(b_top)

		bv.add_child(ThemeFactory.make_label(ldesc, 11, ThemeFactory.TEXT_MUTED, true))
		tiers_row.add_child(banner)

	# 8 Touge Tracks Scrollable Grid (2 columns)
	var sc: ScrollContainer = ScrollContainer.new()
	sc.size_flags_vertical = Control.SIZE_EXPAND_FILL
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	tab_v.add_child(sc)

	var grid: GridContainer = GridContainer.new()
	grid.columns = 2
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grid.add_theme_constant_override("h_separation", 12)
	grid.add_theme_constant_override("v_separation", 10)
	sc.add_child(grid)

	for tr_var: Variant in all_tracks:
		var tr: Dictionary = tr_var as Dictionary
		var tid: String = str(tr.get("id", ""))
		var lic: String = str(tr.get("license", "B"))
		var num: String = str(tr.get("number", "B-1"))
		var tr_title: String = str(tr.get("title", ""))
		var dist_m: int = int(round(float(tr.get("totalDist", 0.0))))
		var slope_s: String = str(tr.get("slopeSummary", "0%"))
		var reward_cash: int = int(tr.get("cashReward", 90))
		var targets: Dictionary = tr.get("targetTimesSec", {}) as Dictionary
		var t_gold: float = float(targets.get("gold", 0.0))
		var t_silver: float = float(targets.get("silver", 0.0))
		var t_bronze: float = float(targets.get("bronze", 0.0))

		var rec: Dictionary = recs.get(tid, {}) as Dictionary
		var best_time: float = float(rec.get("best_time", 0.0))
		var medal: String = str(rec.get("medal", "none"))
		var has_ghost: bool = SaveManager.get_personal_ghost(tid).size() > 0

		var lic_col: Color = ThemeFactory.EMERALD if lic == "B" else (ThemeFactory.CYAN if lic == "A" else ThemeFactory.AMBER)

		var card: PanelContainer = PanelContainer.new()
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		ThemeFactory.style_panel(card, ThemeFactory.BG_CARD, lic_col, 10, 13, 10)

		var cv: VBoxContainer = VBoxContainer.new()
		cv.add_theme_constant_override("separation", 6)
		card.add_child(cv)

		# Header row
		var h_row: HBoxContainer = HBoxContainer.new()
		h_row.add_theme_constant_override("separation", 8)
		h_row.add_child(ThemeFactory.make_badge("[%s]" % num, lic_col, 11))
		var t_lbl: Label = ThemeFactory.make_label(tr_title, 14, Color.WHITE, true)
		t_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		h_row.add_child(t_lbl)
		h_row.add_child(_make_medal_badge(medal))
		cv.add_child(h_row)

		# Distance & Elevation Slope row
		var spec_row: HBoxContainer = HBoxContainer.new()
		spec_row.add_theme_constant_override("separation", 10)
		spec_row.add_child(ThemeFactory.make_label(
			"DISTANCIA: %d m   ·   PENDIENTE: %s   ·   PREMIO: $%d" % [dist_m, slope_s, reward_cash],
			12,
			lic_col.lightened(0.2)
		))
		var sp_s: Control = Control.new()
		sp_s.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		spec_row.add_child(sp_s)
		if has_ghost:
			spec_row.add_child(ThemeFactory.make_badge("[FANTASMA PERSONAL ACTIVO]", ThemeFactory.CYAN, 10))
		else:
			spec_row.add_child(ThemeFactory.make_badge("[SIN FANTASMA]", ThemeFactory.TEXT_MUTED, 10))
		cv.add_child(spec_row)

		# Target times & Player best
		var times_box: PanelContainer = PanelContainer.new()
		ThemeFactory.style_panel(times_box, Color(0.045, 0.06, 0.095, 0.94), ThemeFactory.BORDER_SUBTLE, 7, 10, 6)
		var times_row: HBoxContainer = HBoxContainer.new()
		times_row.add_theme_constant_override("separation", 10)
		times_row.add_child(ThemeFactory.make_label(
			"ORO %.1fs  ·  PLATA %.1fs  ·  BRONCE %.1fs" % [t_gold, t_silver, t_bronze],
			12,
			ThemeFactory.AMBER
		))
		var tm_sp: Control = Control.new()
		tm_sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		times_row.add_child(tm_sp)
		var best_str: String = ("TU MEJOR: %.2fs" % best_time) if best_time > 0.0 else "TU MEJOR: --.--s"
		times_row.add_child(ThemeFactory.make_label(
			best_str,
			12,
			ThemeFactory.EMERALD if best_time > 0.0 else ThemeFactory.TEXT_MUTED
		))
		times_box.add_child(times_row)
		cv.add_child(times_box)

		# Hint & Run button row
		var hint_lbl: Label = ThemeFactory.make_label(str(tr.get("hint", "")), 11, ThemeFactory.TEXT_MUTED, true)
		cv.add_child(hint_lbl)

		var run_btn: Button = Button.new()
		run_btn.text = "[▶ CORRER CONTRARRELOJ]"
		ThemeFactory.style_button(run_btn, lic_col, true, 13, 14, 8)
		var cap_tid: String = tid
		run_btn.pressed.connect(func() -> void:
			AudioManager.play_ui_click()
			SceneManager.go_to("res://scenes/TougeStage.tscn", {"track_id": cap_tid, "is_drift": false})
		)
		cv.add_child(run_btn)

		grid.add_child(card)

func _make_medal_badge(medal: String) -> PanelContainer:
	if medal == "gold":
		return ThemeFactory.make_badge("★ ORO", ThemeFactory.AMBER, 11)
	if medal == "silver":
		return ThemeFactory.make_badge("◆ PLATA", ThemeFactory.PLATINUM, 11)
	if medal == "bronze":
		return ThemeFactory.make_badge("● BRONCE", Color(0.85, 0.53, 0.28), 11)
	return ThemeFactory.make_badge("☆ SIN MEDALLA", ThemeFactory.TEXT_MUTED, 10)

# ==============================================================================
# TAB 2: BLACKLIST NOCTURNA (#5 -> #1) (NFS MOST WANTED STYLE)
# ==============================================================================
func _build_blacklist_tab() -> void:
	var split: HBoxContainer = HBoxContainer.new()
	split.name = "Blacklist Nocturna (#5 → #1)"
	split.add_theme_constant_override("separation", 14)
	_tabs.add_child(split)

	# Left Ladder (320px)
	var left_panel: PanelContainer = PanelContainer.new()
	left_panel.custom_minimum_size = Vector2(320.0, 0.0)
	left_panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_panel(left_panel, Color(0.06, 0.04, 0.055, 0.96), ThemeFactory.CRIMSON, 10, 10, 10)
	split.add_child(left_panel)

	var left_v: VBoxContainer = VBoxContainer.new()
	left_v.add_theme_constant_override("separation", 8)
	left_panel.add_child(left_v)

	var defeated_arr: Array = SaveManager.data.get("defeated_rivals", [])
	left_v.add_child(ThemeFactory.make_label(
		"▲ ESCALERA BLACKLIST (%d / 5 DERROTADOS)" % defeated_arr.size(),
		12,
		ThemeFactory.CRIMSON.lightened(0.22)
	))

	var ladder_scroll: ScrollContainer = ScrollContainer.new()
	ladder_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	ladder_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	left_v.add_child(ladder_scroll)

	_blacklist_ladder_vbox = VBoxContainer.new()
	_blacklist_ladder_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_blacklist_ladder_vbox.add_theme_constant_override("separation", 8)
	ladder_scroll.add_child(_blacklist_ladder_vbox)

	# Right Most-Wanted Dossier (~890px)
	var right_panel: PanelContainer = PanelContainer.new()
	right_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	right_panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_panel(right_panel, Color(0.075, 0.035, 0.048, 0.97), ThemeFactory.AMBER, 10, 16, 14)
	split.add_child(right_panel)

	_blacklist_dossier_scroll = ScrollContainer.new()
	_blacklist_dossier_scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_blacklist_dossier_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_blacklist_dossier_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	right_panel.add_child(_blacklist_dossier_scroll)

	_blacklist_dossier_vbox = VBoxContainer.new()
	_blacklist_dossier_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_blacklist_dossier_vbox.add_theme_constant_override("separation", 12)
	_blacklist_dossier_scroll.add_child(_blacklist_dossier_vbox)

	_rebuild_blacklist_ladder()
	_rebuild_blacklist_dossier()

func _rebuild_blacklist_ladder() -> void:
	if _blacklist_ladder_vbox == null:
		return
	for ch: Node in _blacklist_ladder_vbox.get_children():
		ch.queue_free()

	var defeated: Array = SaveManager.data.get("defeated_rivals", [])
	var cur_target_id: String = _get_current_blacklist_target_id()
	var rivals: Array = _get_sorted_rivals_5_to_1()

	for rv_var: Variant in rivals:
		var rv: Dictionary = rv_var as Dictionary
		var rid: String = str(rv.get("id", ""))
		var rank_num: int = int(rv.get("blacklistRank", 5))
		var rname: String = str(rv.get("name", ""))
		var rv_car: Dictionary = rv.get("carSpec", {}) as Dictionary
		var req_pp: int = int(rv.get("reqPP", 380))
		var is_defeated: bool = rid in defeated
		var is_target: bool = (rid == cur_target_id) and not is_defeated
		var is_sel: bool = (rid == _selected_rival_id)

		var card: PanelContainer = PanelContainer.new()
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var bg_col: Color = Color(0.18, 0.07, 0.09, 0.98) if is_sel else Color(0.08, 0.055, 0.075, 0.94)
		var brd_col: Color = ThemeFactory.AMBER if is_sel else (ThemeFactory.EMERALD if is_defeated else (ThemeFactory.CRIMSON if is_target else ThemeFactory.BORDER_SUBTLE))
		ThemeFactory.style_panel(card, bg_col, brd_col, 8, 10, 8)

		var vb: VBoxContainer = VBoxContainer.new()
		vb.add_theme_constant_override("separation", 5)
		card.add_child(vb)

		var top_r: HBoxContainer = HBoxContainer.new()
		top_r.add_theme_constant_override("separation", 6)
		top_r.add_child(ThemeFactory.make_badge("BLACKLIST #%d" % rank_num, ThemeFactory.CRIMSON if rank_num == 1 else ThemeFactory.AMBER, 10))
		var r_sp: Control = Control.new()
		r_sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		top_r.add_child(r_sp)
		if is_defeated:
			top_r.add_child(ThemeFactory.make_badge("[DERROTADO]", ThemeFactory.EMERALD, 10))
		elif is_target:
			top_r.add_child(ThemeFactory.make_badge("[OBJETIVO ACTUAL]", ThemeFactory.CRIMSON, 10))
		else:
			top_r.add_child(ThemeFactory.make_badge("[EN LISTA]", ThemeFactory.TEXT_MUTED, 10))
		vb.add_child(top_r)

		var sel_btn: Button = Button.new()
		sel_btn.text = "[#%d] %s\n%s · PP %d" % [
			rank_num,
			rname,
			str(rv_car.get("shortName", "Touge Spec")),
			req_pp
		]
		sel_btn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		sel_btn.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		ThemeFactory.style_button(sel_btn, ThemeFactory.AMBER if is_sel else ThemeFactory.CRIMSON, false, 12, 10, 7)
		var cap_rid: String = rid
		sel_btn.pressed.connect(func() -> void:
			AudioManager.play_ui_click()
			_selected_rival_id = cap_rid
			_rebuild_blacklist_ladder()
			_rebuild_blacklist_dossier()
			if _blacklist_dossier_scroll != null:
				_blacklist_dossier_scroll.scroll_vertical = 0
		)
		vb.add_child(sel_btn)

		_blacklist_ladder_vbox.add_child(card)

func _rebuild_blacklist_dossier() -> void:
	if _blacklist_dossier_vbox == null:
		return
	for ch: Node in _blacklist_dossier_vbox.get_children():
		ch.queue_free()

	var rv: Dictionary = GameData.get_rival(_selected_rival_id)
	if rv.is_empty():
		return

	var rid: String = str(rv.get("id", ""))
	var rank_num: int = int(rv.get("blacklistRank", 5))
	var defeated: Array = SaveManager.data.get("defeated_rivals", [])
	var is_defeated: bool = rid in defeated
	var cur_target_id: String = _get_current_blacklist_target_id()
	var is_target: bool = (rid == cur_target_id) and not is_defeated
	var rv_car: Dictionary = rv.get("carSpec", {}) as Dictionary
	var track_id: String = str(rv.get("trackId", ""))
	var track_dict: Dictionary = GameData.get_track(track_id)
	var unlock_vis: Dictionary = rv.get("unlockVisual", {}) as Dictionary
	var req_pp: int = int(rv.get("reqPP", 380))
	var req_rep: int = int(rv.get("reqRep", 60))
	var player_pp: int = int(_active_car_spec.get("pp", 400))
	var player_rep: int = int(SaveManager.data.get("reputation", 75))

	# 1. Dossier Header Banner
	var hdr_card: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(hdr_card, Color(0.13, 0.045, 0.06, 0.98), ThemeFactory.CRIMSON, 10, 14, 12)
	_blacklist_dossier_vbox.add_child(hdr_card)

	var hdr_v: VBoxContainer = VBoxContainer.new()
	hdr_v.add_theme_constant_override("separation", 6)
	hdr_card.add_child(hdr_v)

	var badge_r: HBoxContainer = HBoxContainer.new()
	badge_r.add_theme_constant_override("separation", 8)
	badge_r.add_child(ThemeFactory.make_badge("MOST WANTED · BLACKLIST #%d" % rank_num, ThemeFactory.CRIMSON, 11))
	badge_r.add_child(ThemeFactory.make_badge("EQUIPO: " + str(rv.get("team", "")).to_upper(), ThemeFactory.AMBER, 11))
	var b_sp: Control = Control.new()
	b_sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	badge_r.add_child(b_sp)
	if is_defeated:
		badge_r.add_child(ThemeFactory.make_badge("[✓ JEFE DERROTADO]", ThemeFactory.EMERALD, 11))
	elif is_target:
		badge_r.add_child(ThemeFactory.make_badge("[▲ OBJETIVO ACTUAL]", ThemeFactory.CRIMSON, 11))
	hdr_v.add_child(badge_r)

	hdr_v.add_child(ThemeFactory.make_label(str(rv.get("name", "")), 26, Color.WHITE, true))

	# 2. Visual Showcase: Portrait + Rival Car Top-Down Preview + Specs Column
	var showcase_row: HBoxContainer = HBoxContainer.new()
	showcase_row.add_theme_constant_override("separation", 14)
	_blacklist_dossier_vbox.add_child(showcase_row)

	# Rival Anime Portrait
	var port_card: PanelContainer = PanelContainer.new()
	port_card.custom_minimum_size = Vector2(160.0, 184.0)
	ThemeFactory.style_panel(port_card, Color(0.05, 0.03, 0.04, 0.98), ThemeFactory.AMBER, 9, 6, 6)
	var port_rect: TextureRect = TextureRect.new()
	port_rect.texture = GameData.get_client_texture(str(rv.get("portraitKey", "")))
	port_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	port_rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	port_rect.custom_minimum_size = Vector2(148.0, 172.0)
	port_card.add_child(port_rect)
	showcase_row.add_child(port_card)

	# Rival Car Top-Down Sprite Preview Card
	var car_card: PanelContainer = PanelContainer.new()
	car_card.custom_minimum_size = Vector2(236.0, 184.0)
	ThemeFactory.style_panel(car_card, Color(0.045, 0.055, 0.085, 0.98), ThemeFactory.CYAN, 9, 10, 8)
	var car_v: VBoxContainer = VBoxContainer.new()
	car_v.add_theme_constant_override("separation", 6)
	car_v.alignment = BoxContainer.ALIGNMENT_CENTER
	car_card.add_child(car_v)

	var car_top_r: HBoxContainer = HBoxContainer.new()
	car_top_r.add_theme_constant_override("separation", 6)
	car_top_r.add_child(ThemeFactory.make_badge("MÁQUINA RIVAL", ThemeFactory.CYAN, 10))
	var dt_sp: Control = Control.new()
	dt_sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	car_top_r.add_child(dt_sp)
	car_top_r.add_child(ThemeFactory.make_badge(str(rv_car.get("drivetrain", "rwd")).to_upper(), ThemeFactory.AMBER, 10))
	car_v.add_child(car_top_r)

	var car_tex_rect: TextureRect = TextureRect.new()
	car_tex_rect.texture = GameData.get_car_texture(str(rv_car.get("spriteKey", "mazda3_sedan")))
	car_tex_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	car_tex_rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	car_tex_rect.custom_minimum_size = Vector2(210.0, 104.0)
	car_v.add_child(car_tex_rect)

	var car_full_lbl: Label = ThemeFactory.make_label(
		str(rv_car.get("name", rv_car.get("shortName", ""))),
		12,
		Color.WHITE,
		true,
		HORIZONTAL_ALIGNMENT_CENTER
	)
	car_v.add_child(car_full_lbl)
	showcase_row.add_child(car_card)

	# Tactical Dossier Data & Bounty Column
	var specs_card: PanelContainer = PanelContainer.new()
	specs_card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_panel(specs_card, Color(0.06, 0.075, 0.115, 0.96), ThemeFactory.BORDER_SUBTLE, 9, 12, 10)
	var sv: VBoxContainer = VBoxContainer.new()
	sv.add_theme_constant_override("separation", 7)
	specs_card.add_child(sv)

	var tr_title: String = str(track_dict.get("title", track_id))
	var tr_dist: int = int(round(float(track_dict.get("totalDist", 0.0))))
	var tr_slope: String = str(track_dict.get("slopeSummary", "0%"))

	sv.add_child(ThemeFactory.make_label("◆ PASO DE MONTAÑA: " + tr_title, 13, ThemeFactory.CYAN, true))
	sv.add_child(ThemeFactory.make_label(
		"   Distancia: %d m  ·  Pendientes: %s" % [tr_dist, tr_slope],
		11,
		ThemeFactory.TEXT_MUTED
	))
	sv.add_child(ThemeFactory.make_label(
		"▲ ESTILO DE CONDUCCIÓN IA: " + str(rv.get("aiStyleTag", "")),
		12,
		ThemeFactory.AMBER,
		true
	))

	var pp_ok: bool = player_pp >= req_pp
	sv.add_child(ThemeFactory.make_label(
		"● PP sugerido: %d  (Tu auto actual: PP %d)  ·  Rep. sugerida: %d (Actual: %d)" % [
			req_pp, player_pp, req_rep, player_rep
		],
		12,
		ThemeFactory.EMERALD if pp_ok else ThemeFactory.AMBER,
		true
	))

	var bounty_box: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(bounty_box, Color(0.14, 0.10, 0.035, 0.96), ThemeFactory.AMBER, 7, 10, 7)
	var bv: VBoxContainer = VBoxContainer.new()
	bv.add_theme_constant_override("separation", 3)
	bv.add_child(ThemeFactory.make_label(
		"★ BOTÍN EN EFECTIVO: Premio: $%d" % int(rv.get("cashPrize", 0)),
		13,
		ThemeFactory.EMERALD.lightened(0.18)
	))
	bv.add_child(ThemeFactory.make_label(
		"★ TROFEO COSMÉTICO EXCLUSIVO: " + str(unlock_vis.get("label", "Pieza Especial")),
		12,
		ThemeFactory.AMBER.lightened(0.22),
		true
	))
	bounty_box.add_child(bv)
	sv.add_child(bounty_box)

	showcase_row.add_child(specs_card)

	# 3. Rival Taunt Quote Card
	var quote_card: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(quote_card, Color(0.12, 0.045, 0.055, 0.96), Color(0.95, 0.28, 0.24, 0.68), 9, 14, 10)
	var qv: VBoxContainer = VBoxContainer.new()
	qv.add_theme_constant_override("separation", 5)
	qv.add_child(ThemeFactory.make_label("DESAFÍO DEL JEFE NOCTURNO:", 11, ThemeFactory.CRIMSON.lightened(0.25)))
	qv.add_child(ThemeFactory.make_label(str(rv.get("introQuote", "")), 14, Color(0.98, 0.94, 0.88), true))
	if is_defeated:
		qv.add_child(ThemeFactory.make_label(
			"✓ VICTORIA REGISTRADA: " + str(rv.get("winQuote", "")),
			12,
			ThemeFactory.EMERALD.lightened(0.2),
			true
		))
	quote_card.add_child(qv)
	_blacklist_dossier_vbox.add_child(quote_card)

	# 4. Big Challenge CTA
	var cta_btn: Button = Button.new()
	cta_btn.text = "[▶ DESAFIAR EN EL PASO NOCTURNO (1 VS 1)]"
	cta_btn.custom_minimum_size = Vector2(0.0, 48.0)
	ThemeFactory.style_button(
		cta_btn,
		ThemeFactory.CRIMSON if not is_defeated else ThemeFactory.AMBER,
		true,
		16,
		20,
		12
	)
	var cap_track_id: String = track_id
	var cap_rival_id: String = rid
	cta_btn.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/TougeStage.tscn", {
			"track_id": cap_track_id,
			"rival_id": cap_rival_id,
			"is_drift": false
		})
	)
	_blacklist_dossier_vbox.add_child(cta_btn)

# ==============================================================================
# TAB 3: BATALLA DE DRIFT
# ==============================================================================
func _build_drift_tab() -> void:
	var tab_v: VBoxContainer = VBoxContainer.new()
	tab_v.name = "Batalla de Drift"
	tab_v.add_theme_constant_override("separation", 10)
	_tabs.add_child(tab_v)

	var intro_bar: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(intro_bar, Color(0.11, 0.085, 0.035, 0.95), ThemeFactory.AMBER, 8, 12, 7)
	intro_bar.add_child(ThemeFactory.make_label(
		"★ ESCUELA & ATAQUE DE DRIFT DE KENJI  ·  Inicia con transferencia de peso o toque de freno de mano (Espacio / O) y dosifica acelerador cerca de los Clipping Points.",
		12,
		ThemeFactory.AMBER.lightened(0.22),
		true
	))
	tab_v.add_child(intro_bar)

	var sc: ScrollContainer = ScrollContainer.new()
	sc.size_flags_vertical = Control.SIZE_EXPAND_FILL
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	tab_v.add_child(sc)

	var grid: GridContainer = GridContainer.new()
	grid.columns = 3
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grid.add_theme_constant_override("h_separation", 12)
	grid.add_theme_constant_override("v_separation", 12)
	sc.add_child(grid)

	var recs: Dictionary = SaveManager.data.get("touge_records", {})
	var drift_tracks: Array = GameData.get_all_drift_tracks()

	for dt_var: Variant in drift_tracks:
		var dt: Dictionary = dt_var as Dictionary
		var did: String = str(dt.get("id", ""))
		var dnum: String = str(dt.get("number", "D-1"))
		var dtitle: String = str(dt.get("title", ""))
		var dist_m: int = int(round(float(dt.get("totalDist", 0.0))))
		var slope_s: String = str(dt.get("slopeSummary", "0%"))
		var cash_rew: int = int(dt.get("cashReward", 150))
		var pts_dict: Dictionary = dt.get("targetDriftPts", {}) as Dictionary
		var p_gold: int = int(pts_dict.get("gold", 2500))
		var p_silver: int = int(pts_dict.get("silver", 1500))
		var p_bronze: int = int(pts_dict.get("bronze", 800))

		var rec: Dictionary = recs.get(did, {}) as Dictionary
		var best_drift: int = int(rec.get("best_drift", 0))
		var drift_medal: String = "none"
		if best_drift >= p_gold:
			drift_medal = "gold"
		elif best_drift >= p_silver:
			drift_medal = "silver"
		elif best_drift >= p_bronze:
			drift_medal = "bronze"

		var card: PanelContainer = PanelContainer.new()
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		ThemeFactory.style_panel(card, ThemeFactory.BG_CARD, ThemeFactory.AMBER, 10, 14, 12)

		var cv: VBoxContainer = VBoxContainer.new()
		cv.add_theme_constant_override("separation", 8)
		card.add_child(cv)

		var top_r: HBoxContainer = HBoxContainer.new()
		top_r.add_theme_constant_override("separation", 8)
		top_r.add_child(ThemeFactory.make_badge("[%s] DRIFT" % dnum, ThemeFactory.AMBER, 11))
		var d_sp: Control = Control.new()
		d_sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		top_r.add_child(d_sp)
		top_r.add_child(_make_medal_badge(drift_medal))
		cv.add_child(top_r)

		cv.add_child(ThemeFactory.make_label(dtitle, 15, Color.WHITE, true))
		cv.add_child(ThemeFactory.make_label(
			"DISTANCIA: %d m  ·  PENDIENTE: %s  ·  PREMIO: $%d" % [dist_m, slope_s, cash_rew],
			11,
			ThemeFactory.CYAN
		))

		# Targets Card
		var targ_box: PanelContainer = PanelContainer.new()
		ThemeFactory.style_panel(targ_box, Color(0.045, 0.06, 0.095, 0.96), ThemeFactory.BORDER_SUBTLE, 8, 10, 8)
		var tv: VBoxContainer = VBoxContainer.new()
		tv.add_theme_constant_override("separation", 4)
		tv.add_child(ThemeFactory.make_label("★ ORO: %d pts" % p_gold, 12, ThemeFactory.AMBER))
		tv.add_child(ThemeFactory.make_label("◆ PLATA: %d pts" % p_silver, 12, ThemeFactory.PLATINUM))
		tv.add_child(ThemeFactory.make_label("● BRONCE: %d pts" % p_bronze, 12, Color(0.85, 0.53, 0.28)))
		tv.add_child(ThemeFactory.make_label(
			"TU MEJOR PUNTAJE: %d pts" % best_drift,
			13,
			ThemeFactory.EMERALD if best_drift > 0 else ThemeFactory.TEXT_MUTED
		))
		targ_box.add_child(tv)
		cv.add_child(targ_box)

		# Kenji Drift Tip
		var tip_box: PanelContainer = PanelContainer.new()
		ThemeFactory.style_panel(tip_box, Color(0.12, 0.095, 0.04, 0.92), Color(0.96, 0.74, 0.15, 0.45), 7, 10, 8)
		var tip_v: VBoxContainer = VBoxContainer.new()
		tip_v.add_theme_constant_override("separation", 4)
		tip_v.add_child(ThemeFactory.make_label("CONSEJO DRIFT DE KENJI:", 11, ThemeFactory.AMBER))
		tip_v.add_child(ThemeFactory.make_label(str(dt.get("hint", "")), 11, Color(0.96, 0.92, 0.82), true))
		var phys_lesson: String = str(dt.get("physicsLesson", ""))
		if not phys_lesson.is_empty():
			tip_v.add_child(ThemeFactory.make_label("Física: " + phys_lesson, 11, ThemeFactory.TEXT_MUTED, true))
		tip_box.add_child(tip_v)
		cv.add_child(tip_box)

		var b_sp: Control = Control.new()
		b_sp.size_flags_vertical = Control.SIZE_EXPAND_FILL
		cv.add_child(b_sp)

		var start_btn: Button = Button.new()
		start_btn.text = "[▶ INICIAR SESIÓN DRIFT]"
		ThemeFactory.style_button(start_btn, ThemeFactory.AMBER, true, 13, 14, 9)
		var cap_did: String = did
		start_btn.pressed.connect(func() -> void:
			AudioManager.play_ui_click()
			SceneManager.go_to("res://scenes/TougeStage.tscn", {"track_id": cap_did, "is_drift": true})
		)
		cv.add_child(start_btn)

		grid.add_child(card)

# ==============================================================================
# TAB 4: PRECISION ACKERMANN 1:1 (12 CAJONES)
# ==============================================================================
func _build_ackermann_tab() -> void:
	var tab_v: VBoxContainer = VBoxContainer.new()
	tab_v.name = "PrecisionAckermann"
	tab_v.add_theme_constant_override("separation", 10)
	_tabs.add_child(tab_v)
	_tabs.set_tab_title(_tabs.get_tab_count() - 1, "Precisión Ackermann 1:1 (12 Cajones)")

	var p_stars: Dictionary = SaveManager.data.get("parking_stars", {})
	var challenges: Array = GameData.parking.get("challenges", [])
	var earned_total: int = 0
	for ch_var: Variant in challenges:
		var ch_d: Dictionary = ch_var as Dictionary
		earned_total += clampi(int(p_stars.get(str(ch_d.get("id", "")), 0)), 0, 3)

	var summary_bar: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(summary_bar, Color(0.08, 0.065, 0.14, 0.95), ThemeFactory.PURPLE, 8, 12, 7)
	var sum_row: HBoxContainer = HBoxContainer.new()
	sum_row.add_theme_constant_override("separation", 12)
	sum_row.add_child(ThemeFactory.make_label(
		"● SIMULADOR DE GEOMETRÍA REAL ACKERMANN 1:1  ·  12 Maniobras con medidas reales en metros y pivote de eje trasero",
		12,
		ThemeFactory.PURPLE.lightened(0.25)
	))
	var s_sp: Control = Control.new()
	s_sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sum_row.add_child(s_sp)

	var free_patio_btn: Button = Button.new()
	free_patio_btn.text = "[▶ PATIO ABIERTO DE MANEJO LIBRE (4 BOXES)]"
	ThemeFactory.style_button(free_patio_btn, ThemeFactory.EMERALD, true, 11, 10, 4)
	free_patio_btn.pressed.connect(func() -> void:
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/ParkingStage.tscn", {"phase": "practice", "challenge_id": "free-roam", "free_roam": true})
	)
	sum_row.add_child(free_patio_btn)

	sum_row.add_child(ThemeFactory.make_badge(
		"★ ESTRELLAS: %d / %d" % [earned_total, challenges.size() * 3],
		ThemeFactory.AMBER,
		11
	))
	summary_bar.add_child(sum_row)
	tab_v.add_child(summary_bar)

	var sc: ScrollContainer = ScrollContainer.new()
	sc.size_flags_vertical = Control.SIZE_EXPAND_FILL
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	tab_v.add_child(sc)

	var grid: GridContainer = GridContainer.new()
	grid.columns = 3
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grid.add_theme_constant_override("h_separation", 10)
	grid.add_theme_constant_override("v_separation", 10)
	sc.add_child(grid)

	for idx: int in range(challenges.size()):
		var ch: Dictionary = challenges[idx] as Dictionary
		var ch_id: String = str(ch.get("id", ""))
		var num_s: String = str(ch.get("number", "%02d" % (idx + 1)))
		var title_s: String = str(ch.get("title", ch.get("shortTitle", "")))
		var diff_s: String = str(ch.get("difficulty", "Urbano"))
		var stars: int = clampi(int(p_stars.get(ch_id, 0)), 0, 3)

		var stars_txt: String = ""
		for s_i: int in range(3):
			stars_txt += "★" if s_i < stars else "☆"

		var card_accent: Color = ThemeFactory.EMERALD if stars == 3 else (ThemeFactory.AMBER if stars > 0 else ThemeFactory.PURPLE)
		var card: PanelContainer = PanelContainer.new()
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		ThemeFactory.style_panel(card, ThemeFactory.BG_CARD, card_accent, 9, 12, 10)

		var cv: VBoxContainer = VBoxContainer.new()
		cv.add_theme_constant_override("separation", 6)
		card.add_child(cv)

		var top_r: HBoxContainer = HBoxContainer.new()
		top_r.add_theme_constant_override("separation", 6)
		top_r.add_child(ThemeFactory.make_badge("[#%s]" % num_s, ThemeFactory.PURPLE, 10))
		top_r.add_child(ThemeFactory.make_badge(diff_s.to_upper(), ThemeFactory.CYAN, 10))
		var t_sp: Control = Control.new()
		t_sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		top_r.add_child(t_sp)
		top_r.add_child(ThemeFactory.make_label(
			stars_txt,
			15,
			ThemeFactory.AMBER if stars > 0 else ThemeFactory.TEXT_MUTED
		))
		cv.add_child(top_r)

		cv.add_child(ThemeFactory.make_label(title_s, 13, Color.WHITE, true))

		var note_s: String = str(ch.get("physicsNote", ch.get("hint", "")))
		var note_lbl: Label = ThemeFactory.make_label(note_s, 11, ThemeFactory.TEXT_MUTED, true)
		cv.add_child(note_lbl)

		var v_sp: Control = Control.new()
		v_sp.size_flags_vertical = Control.SIZE_EXPAND_FILL
		cv.add_child(v_sp)

		var prac_btn: Button = Button.new()
		prac_btn.text = "[▶ PRACTICAR MANIOBRA]"
		ThemeFactory.style_button(prac_btn, card_accent, true, 12, 12, 7)
		var cap_chid: String = ch_id
		prac_btn.pressed.connect(func() -> void:
			AudioManager.play_ui_click()
			SceneManager.go_to("res://scenes/ParkingStage.tscn", {
				"phase": "practice",
				"challenge_id": cap_chid
			})
		)
		cv.add_child(prac_btn)

		grid.add_child(card)
