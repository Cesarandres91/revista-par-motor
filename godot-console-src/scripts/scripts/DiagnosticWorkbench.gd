extends Node2D

class OscilloscopeView extends Control:
	var rpm: float = 820.0
	var stft: float = 2.0
	var maf: float = 3.2
	var _t: float = 0.0
	func _process(delta: float) -> void:
		_t += delta
		queue_redraw()
	func _draw() -> void:
		var w: float = size.x
		var h: float = size.y
		draw_rect(Rect2(0, 0, w, h), Color(0.03, 0.06, 0.08, 0.96))
		for gx in range(0, int(w), 28):
			draw_line(Vector2(gx, 0), Vector2(gx, h), Color(0.12, 0.35, 0.38, 0.35), 1.0)
		for gy in range(0, int(h), 18):
			draw_line(Vector2(0, gy), Vector2(w, gy), Color(0.12, 0.35, 0.38, 0.35), 1.0)
		var pts: PackedVector2Array = PackedVector2Array()
		var freq: float = clampf(rpm / 180.0, 4.0, 26.0)
		var amp: float = clampf(absf(stft) * 0.8 + 7.0, 7.0, h * 0.38)
		for x in range(0, int(w), 3):
			var u: float = float(x) / maxf(1.0, w)
			var y: float = h * 0.5 + sin(u * freq + _t * 9.0) * amp * 0.72 + sin(u * freq * 2.1 - _t * 14.0) * amp * 0.28
			pts.append(Vector2(x, clampf(y, 3.0, h - 3.0)))
		if pts.size() >= 2:
			draw_polyline(pts, Color(0.24, 0.95, 0.65, 0.95), 2.0)

const TOOL_SHORT_LABELS: Dictionary = {
	"flashlight": "Linterna",
	"dipstick_fluids": "Fluidos",
	"multimeter": "Multímetro",
	"obd_basic": "OBD Básico",
	"lift_stands": "Elevador",
	"obd_pro": "OBD Pro",
	"smoke_machine": "Humo Adm.",
	"co2_tester": "Test CO2",
	"torque_micrometer": "Torquímetro",
	"torque_wrench": "Torquímetro",
}

# Required test-preserved fields
var _case_id: String = ""
var _case: Dictionary = {}
var _ignition: String = "OFF" # "OFF" | "ON" | "RUN"
var _selected_tool: String = "flashlight"
var _time_left: int = 50
var _inspected_ids: Array[String] = []
var _evidences: Array[Dictionary] = []
var _key_evidence_count: int = 0
var _hint_level: int = 0
var _verdict_locked: bool = false
var _road_action: String = "straight"
var _obd_cruise: bool = false

# Live instrument state
var _last_electric_value: String = ""
var _last_electric_point: String = ""
var _last_co2_value: String = ""
var _last_co2_alert: bool = false
var _last_tool_reading: String = ""
var _hovered_pid: String = ""

# World nodes
var _bay_root: Node2D
var _bay_sprite: Sprite2D
var _bay_rect: Rect2 = Rect2(16, 82, 816, 466)
var _canvas_mod: CanvasModulate
var _flashlight_light: PointLight2D
var _vfx_layer: Node2D
var _shake: float = 0.0
var _run_t: float = 0.0

# UI nodes
var _ui_layer: CanvasLayer
var _clock_lbl: Label
var _key_btns: Dictionary = {}
var _lamp_panels: Dictionary = {}
var _tool_btns: Dictionary = {}
var _tool_btn_labels: Dictionary = {}
var _hotspot_btns: Dictionary = {}
var _scanner_banner: PanelContainer
var _scanner_title_lbl: Label
var _scanner_hint_lbl: Label
var _mentor_img: TextureRect
var _mentor_lbl: Label
var _key_evidence_badge: PanelContainer
var _key_evidence_lbl: Label
var _evidence_list: VBoxContainer
var _verdict_list: VBoxContainer
var _right_tabs: TabContainer
var _drawer_box: VBoxContainer
var _stamp_modal: Control

func _ready() -> void:
	_case_id = str(SceneManager.scene_params.get("case_id", ""))
	if _case_id.is_empty():
		_case_id = SaveManager.get_next_case_id()
	_case = GameData.get_case(_case_id)
	_time_left = int(_case.get("timeBudget", 50))

	_build_world()
	_build_ui()
	_refresh_ignition_ui()
	_refresh_tool_cart()
	_refresh_hotspots()
	_refresh_drawer()
	_refresh_evidence_tab()
	_refresh_key_evidence_badge()
	_set_mentor("idle", "Equipa la herramienta correcta [1-9], ajusta la llave (OFF/ON/RUN) y recolecta pruebas anti-estafa en el vano motor.")

func _build_world() -> void:
	_bay_root = Node2D.new()
	add_child(_bay_root)

	_bay_sprite = Sprite2D.new()
	var tex: Texture2D = GameData.get_bay_texture(str(_case.get("bayType", "mazda")))
	_bay_sprite.texture = tex
	_bay_sprite.centered = false
	_bay_sprite.position = _bay_rect.position
	if tex != null:
		_bay_sprite.scale = Vector2(
			_bay_rect.size.x / maxf(1.0, float(tex.get_width())),
			_bay_rect.size.y / maxf(1.0, float(tex.get_height()))
		)
	_bay_root.add_child(_bay_sprite)

	_canvas_mod = CanvasModulate.new()
	_canvas_mod.color = Color.WHITE
	_bay_root.add_child(_canvas_mod)

	_flashlight_light = PointLight2D.new()
	_flashlight_light.texture = LightTextureFactory.get_radial_light(256)
	_flashlight_light.texture_scale = 1.65
	_flashlight_light.color = Color(1.0, 0.96, 0.85)
	_flashlight_light.energy = 1.25
	_flashlight_light.blend_mode = Light2D.BLEND_MODE_ADD
	_flashlight_light.enabled = false
	_bay_root.add_child(_flashlight_light)

	_vfx_layer = Node2D.new()
	_vfx_layer.z_index = 20
	add_child(_vfx_layer)

func _build_ui() -> void:
	_ui_layer = CanvasLayer.new()
	_ui_layer.layer = 10
	add_child(_ui_layer)

	var root: Control = Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.theme = ThemeFactory.build_base_theme()
	_ui_layer.add_child(root)

	# --- TOP BAR (1248x66 at x=16, y=8) ---
	var top: PanelContainer = PanelContainer.new()
	top.position = Vector2(16, 8)
	top.size = Vector2(1248, 66)
	ThemeFactory.style_panel(top, Color(0.05, 0.07, 0.11, 0.96), Color(0.31, 0.82, 1.0, 0.50), 10, 12, 6)
	root.add_child(top)

	var th: HBoxContainer = HBoxContainer.new()
	th.add_theme_constant_override("separation", 12)
	th.alignment = BoxContainer.ALIGNMENT_CENTER
	top.add_child(th)

	var back_b: Button = Button.new()
	back_b.text = "[◀ TALLER]"
	ThemeFactory.style_button(back_b, ThemeFactory.TEXT_MUTED, false, 12, 10, 6)
	back_b.pressed.connect(func():
		AudioManager.play_ui_click()
		AudioManager.stop_engine()
		SceneManager.go_to("res://scenes/WorkshopHub.tscn", {"case_id": _case_id})
	)
	th.add_child(back_b)

	var title_v: VBoxContainer = VBoxContainer.new()
	title_v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_v.add_theme_constant_override("separation", 1)
	var main_t: Label = ThemeFactory.make_label("CASO #%s · %s" % [str(_case.get("number", "01")), str(_case.get("title", ""))], 14, Color.WHITE)
	main_t.clip_text = true
	title_v.add_child(main_t)
	var sub_t: Label = ThemeFactory.make_label("%s  ·  Cotización externa: $%d" % [str(_case.get("vehicleName", "")), int(_case.get("otherShopQuote", 0))], 11, ThemeFactory.CYAN)
	sub_t.clip_text = true
	title_v.add_child(sub_t)
	th.add_child(title_v)

	_clock_lbl = ThemeFactory.make_label("[T] %d min" % _time_left, 15, ThemeFactory.AMBER)
	th.add_child(_clock_lbl)

	# Physical Ignition Switch
	var ign_panel: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(ign_panel, Color(0.09, 0.11, 0.16, 0.96), ThemeFactory.AMBER, 8, 8, 4)
	var ign_h: HBoxContainer = HBoxContainer.new()
	ign_h.add_theme_constant_override("separation", 4)
	ign_panel.add_child(ign_h)
	ign_h.add_child(ThemeFactory.make_label("LLAVE:", 11, ThemeFactory.AMBER))
	for state in ["OFF", "ON", "RUN"]:
		var st: String = str(state)
		var kb: Button = Button.new()
		kb.text = st
		kb.custom_minimum_size = Vector2(46, 26)
		kb.pressed.connect(func(): _set_ignition(st))
		ign_h.add_child(kb)
		_key_btns[st] = kb
	th.add_child(ign_panel)

	# Dashboard Warning Lamps
	var lamps_h: HBoxContainer = HBoxContainer.new()
	lamps_h.add_theme_constant_override("separation", 4)
	var lamp_defs: Array = [
		["checkEngine", "CHK"],
		["battery", "BAT"],
		["oil", "OIL"],
		["temp", "TMP"],
		["abs", "ABS"],
	]
	for raw_lk in lamp_defs:
		var lk: Array = raw_lk
		var l_key: String = str(lk[0])
		var l_txt: String = str(lk[1])
		var lp: PanelContainer = PanelContainer.new()
		var ll: Label = ThemeFactory.make_label(l_txt, 10, Color(0.3, 0.35, 0.42))
		lp.add_child(ll)
		lamps_h.add_child(lp)
		_lamp_panels[l_key] = [lp, ll]
	th.add_child(lamps_h)

	# --- BAY FRAME & HOTSPOTS OVERLAY ---
	var bay_frame: Panel = Panel.new()
	bay_frame.position = _bay_rect.position - Vector2(2, 2)
	bay_frame.size = _bay_rect.size + Vector2(4, 4)
	bay_frame.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bay_frame.add_theme_stylebox_override("panel", ThemeFactory.make_box(Color(0, 0, 0, 0), ThemeFactory.BORDER_SUBTLE, 8, 2, 0, 0))
	root.add_child(bay_frame)

	for raw_pt in _case.get("inspectionPoints", []):
		var pt: Dictionary = raw_pt
		var pid: String = str(pt.get("id", ""))
		var px: float = _bay_rect.position.x + _bay_rect.size.x * (float(pt.get("x", 50.0)) / 100.0)
		var py: float = _bay_rect.position.y + _bay_rect.size.y * (float(pt.get("y", 50.0)) / 100.0)
		var btn: Button = Button.new()
		btn.position = Vector2(px - 20.0, py - 20.0)
		btn.size = Vector2(40, 40)
		btn.pivot_offset = Vector2(20, 20)
		btn.tooltip_text = str(pt.get("label", ""))
		var target_pt: Dictionary = pt
		var target_pid: String = pid
		btn.pressed.connect(func(): _on_hotspot_pressed(target_pt))
		btn.mouse_entered.connect(func(): _on_hotspot_hover(target_pid, target_pt, true))
		btn.mouse_exited.connect(func(): _on_hotspot_hover(target_pid, target_pt, false))
		root.add_child(btn)
		_hotspot_btns[pid] = btn

	# Floating Tactical Engine Bay Scanner Banner (top-left of engine bay)
	_scanner_banner = PanelContainer.new()
	_scanner_banner.position = Vector2(_bay_rect.position.x + 10.0, _bay_rect.position.y + 10.0)
	_scanner_banner.custom_minimum_size = Vector2(360, 0)
	_scanner_banner.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ThemeFactory.style_panel(_scanner_banner, Color(0.03, 0.055, 0.095, 0.93), ThemeFactory.CYAN, 7, 11, 6)
	var sc_v: VBoxContainer = VBoxContainer.new()
	sc_v.add_theme_constant_override("separation", 2)
	sc_v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_scanner_title_lbl = ThemeFactory.make_label("[PUNTO DE INSPECCIÓN]: —", 12, ThemeFactory.CYAN)
	_scanner_hint_lbl = ThemeFactory.make_label("", 11, ThemeFactory.AMBER)
	sc_v.add_child(_scanner_title_lbl)
	sc_v.add_child(_scanner_hint_lbl)
	_scanner_banner.add_child(sc_v)
	_scanner_banner.visible = false
	root.add_child(_scanner_banner)

	# --- BOTTOM PANEL (816x156): 5x2 TOOL CART ON LEFT (~490px) + LIVE INSTRUMENT ON RIGHT (~305px) ---
	var drawer_panel: PanelContainer = PanelContainer.new()
	drawer_panel.position = Vector2(16, 556)
	drawer_panel.size = Vector2(816, 156)
	ThemeFactory.style_panel(drawer_panel, Color(0.05, 0.07, 0.11, 0.97), Color(0.24, 0.34, 0.48, 0.76), 10, 8, 7)
	root.add_child(drawer_panel)

	var bottom_split: HBoxContainer = HBoxContainer.new()
	bottom_split.add_theme_constant_override("separation", 10)
	drawer_panel.add_child(bottom_split)

	# Left (~486px): 9 tools in a 5-column x 2-row GridContainer (ZERO CLIPPING!)
	var cart_col: VBoxContainer = VBoxContainer.new()
	cart_col.custom_minimum_size = Vector2(485, 0)
	cart_col.add_theme_constant_override("separation", 4)
	bottom_split.add_child(cart_col)

	var cart_hdr: HBoxContainer = HBoxContainer.new()
	var ch_lbl: Label = ThemeFactory.make_label("◆ CARRO DE HERRAMIENTAS [TECLAS 1-9]", 10, ThemeFactory.TEXT_MUTED)
	ch_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	cart_hdr.add_child(ch_lbl)
	cart_hdr.add_child(ThemeFactory.make_label("9 INSTRUMENTOS", 10, ThemeFactory.CYAN))
	cart_col.add_child(cart_hdr)

	var tool_grid: GridContainer = GridContainer.new()
	tool_grid.columns = 5
	tool_grid.add_theme_constant_override("h_separation", 5)
	tool_grid.add_theme_constant_override("v_separation", 5)
	cart_col.add_child(tool_grid)

	var tools: Array = GameData.get_all_tools()
	for i in range(tools.size()):
		var t: Dictionary = tools[i]
		var tid: String = str(t.get("id", ""))
		var short_lbl: String = str(TOOL_SHORT_LABELS.get(tid, t.get("shortName", tid)))
		var tb: Button = Button.new()
		tb.text = ""
		tb.custom_minimum_size = Vector2(93, 55)
		tb.tooltip_text = "[%d] %s — %s" % [i + 1, str(t.get("name", short_lbl)), str(t.get("shortDesc", ""))]

		var inner: VBoxContainer = VBoxContainer.new()
		inner.set_anchors_preset(Control.PRESET_FULL_RECT)
		inner.alignment = BoxContainer.ALIGNMENT_CENTER
		inner.add_theme_constant_override("separation", 2)
		inner.mouse_filter = Control.MOUSE_FILTER_IGNORE
		tb.add_child(inner)

		var icon_row: HBoxContainer = HBoxContainer.new()
		icon_row.alignment = BoxContainer.ALIGNMENT_CENTER
		icon_row.add_theme_constant_override("separation", 4)
		icon_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var tr: TextureRect = TextureRect.new()
		tr.texture = GameData.get_tool_texture(tid)
		tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		tr.custom_minimum_size = Vector2(24, 24)
		tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
		icon_row.add_child(tr)
		inner.add_child(icon_row)

		var t_lbl: Label = ThemeFactory.make_label("[%d] %s" % [i + 1, short_lbl], 10, Color.WHITE, false, HORIZONTAL_ALIGNMENT_CENTER)
		t_lbl.clip_text = true
		t_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		inner.add_child(t_lbl)

		var target_tid: String = tid
		tb.pressed.connect(func(): _select_tool(target_tid))
		tool_grid.add_child(tb)
		_tool_btns[tid] = tb
		_tool_btn_labels[tid] = t_lbl

	# Right (~305px): Live Handheld Instrument Readout / OBD-II Scope / Road Test
	var inst_frame: PanelContainer = PanelContainer.new()
	inst_frame.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	inst_frame.size_flags_vertical = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_panel(inst_frame, Color(0.035, 0.052, 0.082, 0.98), Color(0.27, 0.72, 0.88, 0.62), 8, 8, 6)
	bottom_split.add_child(inst_frame)

	_drawer_box = VBoxContainer.new()
	_drawer_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_drawer_box.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_drawer_box.add_theme_constant_override("separation", 4)
	inst_frame.add_child(_drawer_box)

	# --- RIGHT INSPECTOR PANEL (420x630 at x=844, y=82) ---
	var right_p: PanelContainer = PanelContainer.new()
	right_p.position = Vector2(844, 82)
	right_p.size = Vector2(420, 630)
	ThemeFactory.style_panel(right_p, Color(0.052, 0.072, 0.112, 0.97), ThemeFactory.BORDER_SUBTLE, 12, 11, 9)
	root.add_child(right_p)

	var rv: VBoxContainer = VBoxContainer.new()
	rv.add_theme_constant_override("separation", 7)
	right_p.add_child(rv)

	# Mentor live mini-bar
	var m_bar: HBoxContainer = HBoxContainer.new()
	m_bar.add_theme_constant_override("separation", 8)
	_mentor_img = TextureRect.new()
	_mentor_img.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_mentor_img.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	_mentor_img.custom_minimum_size = Vector2(62, 62)
	m_bar.add_child(_mentor_img)
	_mentor_lbl = ThemeFactory.make_label("", 12, Color(0.92, 0.95, 0.99), true)
	_mentor_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	m_bar.add_child(_mentor_lbl)
	rv.add_child(m_bar)

	# Prominent Anti-Scam Key Evidence Counter Badge
	_key_evidence_badge = PanelContainer.new()
	ThemeFactory.style_panel(_key_evidence_badge, Color(0.08, 0.13, 0.18, 0.96), ThemeFactory.AMBER, 7, 10, 5)
	_key_evidence_lbl = ThemeFactory.make_label("PRUEBAS ANTI-ESTAFA: 0 recolectadas (+ $25 bono c/u)", 11, ThemeFactory.AMBER, false, HORIZONTAL_ALIGNMENT_CENTER)
	_key_evidence_badge.add_child(_key_evidence_lbl)
	rv.add_child(_key_evidence_badge)

	_right_tabs = TabContainer.new()
	_right_tabs.size_flags_vertical = Control.SIZE_EXPAND_FILL
	rv.add_child(_right_tabs)

	# Tab 1: Evidencias
	var ev_sc: ScrollContainer = ScrollContainer.new()
	ev_sc.name = "Evidencias"
	_right_tabs.add_child(ev_sc)
	_evidence_list = VBoxContainer.new()
	_evidence_list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_evidence_list.add_theme_constant_override("separation", 7)
	ev_sc.add_child(_evidence_list)

	# Tab 2: Manual Técnico (Zero emojis!)
	var man_sc: ScrollContainer = ScrollContainer.new()
	man_sc.name = "Manual"
	_right_tabs.add_child(man_sc)
	var man_v: VBoxContainer = VBoxContainer.new()
	man_v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	man_v.add_theme_constant_override("separation", 6)
	man_sc.add_child(man_v)
	var manual_entries: Array = [
		["[ELEC] Batería en reposo (OFF)", "12.4 - 12.7 V (< 12.0 V = descargada)"],
		["[ELEC] Arranque (Crank)", ">= 9.6 V | Caída de masa <= 0.2 V"],
		["[ELEC] Alternador (RUN)", "13.8 - 14.4 V regulados"],
		["[ELEC] Consumo parásito", "<= 40 mA (0.04 A) con módulos dormidos"],
		["[ADM] Fuel Trims sanos", "STFT / LTFT: -8% a +8%"],
		["[ADM] Fuga de vacío", "STFT > +15% en ralentí, mejora en crucero 60"],
		["[OBD] Monitores NOT READY", "Alerta estafa: borraron DTC recién con escáner"],
		["[CO2] Test químico culata", "AZUL = sin gases · AMARILLO = fuga combustión"],
		["[FRENO] Fluido DOT 4", "> 3% humedad = Vapor Lock / pedal esponjoso"],
	]
	for raw_entry in manual_entries:
		var entry: Array = raw_entry
		var mc: PanelContainer = PanelContainer.new()
		ThemeFactory.style_panel(mc, ThemeFactory.BG_CARD, ThemeFactory.BORDER_SUBTLE, 6, 8, 5)
		var mv: VBoxContainer = VBoxContainer.new()
		mv.add_child(ThemeFactory.make_label(str(entry[0]), 12, ThemeFactory.CYAN))
		mv.add_child(ThemeFactory.make_label(str(entry[1]), 11, ThemeFactory.TEXT_MAIN, true))
		mc.add_child(mv)
		man_v.add_child(mc)

	# Tab 3: Pistas de Kenji
	var h_sc: ScrollContainer = ScrollContainer.new()
	h_sc.name = "Kenji"
	_right_tabs.add_child(h_sc)
	var h_v: VBoxContainer = VBoxContainer.new()
	h_v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	h_v.add_theme_constant_override("separation", 8)
	h_sc.add_child(h_v)
	var hints: Dictionary = _case.get("mentorHints", {})
	var hint_pairs: Array = [
		["[01] Pista Suave de Orientación", "nudge"],
		["[02] Método de Medición Técnica", "method"],
		["[03] Física Profunda de la Falla", "deep"],
	]
	for raw_pair in hint_pairs:
		var pair: Array = raw_pair
		var hb: Button = Button.new()
		hb.text = str(pair[0])
		hb.alignment = HORIZONTAL_ALIGNMENT_LEFT
		ThemeFactory.style_button(hb, ThemeFactory.AMBER, false, 12, 10, 7)
		var h_key: String = str(pair[1])
		hb.pressed.connect(func():
			AudioManager.play_voice_blip(320.0)
			_set_mentor("point", str(hints.get(h_key, "Revisa con cuidado los puntos clave.")))
		)
		h_v.add_child(hb)

	# Tab 4: Veredicto (Papers, Please Stamp Bar)
	var ver_sc: ScrollContainer = ScrollContainer.new()
	ver_sc.name = "Veredicto"
	ver_sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_right_tabs.add_child(ver_sc)
	_verdict_list = VBoxContainer.new()
	_verdict_list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_verdict_list.add_theme_constant_override("separation", 8)
	ver_sc.add_child(_verdict_list)
	_build_verdict_buttons()

	# Stamp modal overlay
	_stamp_modal = ColorRect.new()
	_stamp_modal.set_anchors_preset(Control.PRESET_FULL_RECT)
	_stamp_modal.color = Color(0.015, 0.025, 0.045, 0.86)
	_stamp_modal.visible = false
	_ui_layer.add_child(_stamp_modal)

func _on_hotspot_hover(pid: String, pt: Dictionary, entered: bool) -> void:
	if entered:
		_hovered_pid = pid
		var lbl_txt: String = str(pt.get("label", "Componente"))
		var done: bool = pid in _inspected_ids
		var status_tag: String = "  [✓ MEDIDO]" if done else ""
		_scanner_title_lbl.text = "[PUNTO DE INSPECCIÓN]: %s%s" % [lbl_txt, status_tag]

		var guided: bool = (str(SaveManager.data.get("mentor_level", "guided")) == "guided")
		var req_ign: String = str(pt.get("requiredIgnition", "OFF"))
		if guided:
			var ign_txt: String = "CUALQUIERA" if req_ign == "ANY" else req_ign
			_scanner_hint_lbl.text = "▶ Sugerido: %s  ·  Llave actual: %s" % [ign_txt, _ignition]
			_scanner_hint_lbl.visible = true
		else:
			_scanner_hint_lbl.text = "Llave actual: %s" % _ignition
			_scanner_hint_lbl.visible = true
		_scanner_banner.visible = true
	else:
		if _hovered_pid == pid:
			_hovered_pid = ""
			_scanner_banner.visible = false
		var b: Button = _hotspot_btns.get(pid)
		if b != null:
			b.scale = Vector2.ONE

func _refresh_key_evidence_badge() -> void:
	_key_evidence_lbl.text = "★ PRUEBAS ANTI-ESTAFA: %d recolectadas (+ $25 bono c/u)" % _key_evidence_count
	if _key_evidence_count > 0:
		ThemeFactory.style_panel(_key_evidence_badge, Color(0.07, 0.22, 0.15, 0.96), ThemeFactory.EMERALD, 7, 10, 5)
		_key_evidence_lbl.add_theme_color_override("font_color", ThemeFactory.EMERALD)
	else:
		ThemeFactory.style_panel(_key_evidence_badge, Color(0.08, 0.12, 0.17, 0.96), ThemeFactory.AMBER, 7, 10, 5)
		_key_evidence_lbl.add_theme_color_override("font_color", ThemeFactory.AMBER)

func _build_verdict_buttons() -> void:
	for ch in _verdict_list.get_children():
		ch.queue_free()

	# Top external suspicious quote reference card
	var other_q: int = int(_case.get("otherShopQuote", 0))
	var quote_card: PanelContainer = PanelContainer.new()
	quote_card.add_theme_stylebox_override("panel", ThemeFactory.make_paper_box(Color(0.62, 0.28, 0.25, 0.92), 10, 8))
	var qv: VBoxContainer = VBoxContainer.new()
	qv.add_theme_constant_override("separation", 2)
	var q_txt: String = ("Presupuesto sospechoso: $%d" % other_q) if other_q > 0 else "Presupuesto sospechoso: $0 (Preventivo)"
	qv.add_child(ThemeFactory.make_label("▲ " + q_txt, 13, Color(0.66, 0.08, 0.08, 1.0), true))
	qv.add_child(ThemeFactory.make_label("Sella la orden de trabajo oficial respaldada por tus pruebas:", 11, ThemeFactory.INK_DARK, true))
	quote_card.add_child(qv)
	_verdict_list.add_child(quote_card)

	var raw_verdicts: Array = _case.get("verdicts", [])
	var verdicts: Array = raw_verdicts.duplicate()
	verdicts.shuffle()
	for idx in range(verdicts.size()):
		var vdict: Dictionary = verdicts[idx]
		var price: int = int(vdict.get("price", 0))
		var b: Button = Button.new()
		b.text = "[SELLO #%d] %s\nPresupuesto oficial al cliente: $%d" % [idx + 1, str(vdict.get("title", "")), price]
		b.alignment = HORIZONTAL_ALIGNMENT_LEFT
		b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		b.custom_minimum_size = Vector2(0, 64)
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		ThemeFactory.style_button(b, ThemeFactory.AMBER, false, 12, 10, 8)
		var target_vd: Dictionary = vdict
		b.pressed.connect(func(): _submit_verdict(target_vd))
		_verdict_list.add_child(b)

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		var tools: Array = GameData.get_all_tools()
		var idx: int = int(event.keycode) - KEY_1
		if idx >= 0 and idx < tools.size():
			var td: Dictionary = tools[idx]
			_select_tool(str(td.get("id", "")))

func _set_ignition(state: String) -> void:
	AudioManager.play_ui_click()
	_ignition = state
	if state == "RUN":
		AudioManager.start_engine()
		var mod: String = str(_case.get("parkingMod", "none"))
		AudioManager.update_engine(860.0, 0.08, 0.0, 0.0, 0.65 if mod == "idleJitter" else 0.0)
	else:
		AudioManager.stop_engine()
	_refresh_ignition_ui()
	_refresh_drawer()

func _refresh_ignition_ui() -> void:
	for raw_st in _key_btns.keys():
		var st: String = str(raw_st)
		var b: Button = _key_btns[st]
		var active: bool = (st == _ignition)
		var col: Color = ThemeFactory.EMERALD if st == "RUN" else (ThemeFactory.AMBER if st == "ON" else ThemeFactory.TEXT_MUTED)
		ThemeFactory.style_button(b, col, active, 11, 6, 3)

	var all_lights: Dictionary = _case.get("dashboardLights", {})
	var lights: Dictionary = all_lights.get(_ignition, {})
	var lamp_colors: Dictionary = {
		"checkEngine": ThemeFactory.AMBER,
		"battery": ThemeFactory.CRIMSON,
		"oil": ThemeFactory.CRIMSON,
		"temp": ThemeFactory.CRIMSON,
		"abs": ThemeFactory.AMBER,
	}
	for raw_k in _lamp_panels.keys():
		var k: String = str(raw_k)
		var on: bool = bool(lights.get(k, false))
		var pair: Array = _lamp_panels[k]
		var lp: PanelContainer = pair[0]
		var ll: Label = pair[1]
		var col: Color = lamp_colors.get(k, ThemeFactory.AMBER)
		ThemeFactory.style_panel(lp, Color(col.r, col.g, col.b, 0.25 if on else 0.05), col if on else ThemeFactory.BORDER_SUBTLE, 5, 6, 2)
		ll.add_theme_color_override("font_color", col if on else Color(0.32, 0.37, 0.44))

func _select_tool(tid: String) -> void:
	if not SaveManager.has_tool(tid):
		AudioManager.play_error_buzz()
		var t: Dictionary = GameData.get_tool(tid)
		_set_mentor("warn", "Aún no tienes %s ($%d). Cómprala en la Tienda del Taller." % [str(t.get("name", tid)), int(t.get("price", 0))])
		return
	AudioManager.play_ui_click()
	_selected_tool = tid
	_refresh_tool_cart()
	_refresh_drawer()

func _refresh_tool_cart() -> void:
	for raw_tid in _tool_btns.keys():
		var tid: String = str(raw_tid)
		var b: Button = _tool_btns[tid]
		var owned: bool = SaveManager.has_tool(tid)
		var active: bool = (tid == _selected_tool)
		var accent: Color = ThemeFactory.AMBER if active else (ThemeFactory.CYAN if owned else ThemeFactory.TEXT_MUTED)
		ThemeFactory.style_button(b, accent, active, 10, 3, 3)
		b.modulate.a = 1.0 if owned else 0.46
		var t_lbl: Label = _tool_btn_labels.get(tid)
		if t_lbl != null:
			var lcol: Color = ThemeFactory.INK_DARK if active else (Color.WHITE if owned else ThemeFactory.TEXT_MUTED)
			t_lbl.add_theme_color_override("font_color", lcol)

	var use_flash: bool = (_selected_tool == "flashlight")
	_flashlight_light.enabled = use_flash
	if use_flash:
		_canvas_mod.color = Color(0.68, 0.72, 0.80) if SaveManager.has_upgrade("upgrade_led_bay") else Color(0.46, 0.50, 0.58)
	else:
		_canvas_mod.color = Color(1.0, 1.0, 1.0) if SaveManager.has_upgrade("upgrade_led_bay") else Color(0.92, 0.94, 0.98)

func _refresh_hotspots() -> void:
	var guided: bool = (str(SaveManager.data.get("mentor_level", "guided")) == "guided")
	var led_bay: bool = SaveManager.has_upgrade("upgrade_led_bay")
	for raw_pt in _case.get("inspectionPoints", []):
		var pt: Dictionary = raw_pt
		var pid: String = str(pt.get("id", ""))
		var b: Button = _hotspot_btns.get(pid)
		if b == null:
			continue
		var done: bool = pid in _inspected_ids
		var danger: bool = bool(pt.get("danger", false))
		if done:
			b.text = "✓"
			ThemeFactory.style_button(b, ThemeFactory.CRIMSON if danger else ThemeFactory.EMERALD, true, 15, 4, 4)
		elif danger and (guided or led_bay):
			b.text = "▲"
			ThemeFactory.style_button(b, ThemeFactory.CRIMSON, false, 14, 4, 4)
		else:
			b.text = "●"
			ThemeFactory.style_button(b, ThemeFactory.CYAN if guided else ThemeFactory.AMBER, false, 15, 4, 4)

func _on_hotspot_pressed(pt: Dictionary) -> void:
	if _verdict_locked:
		return
	var pid: String = str(pt.get("id", ""))
	if pid in _inspected_ids:
		_set_mentor("idle", "Ya revisaste este punto: %s." % str(pt.get("measurementValue", "")))
		return

	var req_ign: String = str(pt.get("requiredIgnition", "OFF"))
	if req_ign != "ANY" and _ignition != req_ign:
		AudioManager.play_error_buzz()
		_shake = 8.0
		_set_mentor("warn", str(pt.get("wrongIgnitionHint", "Cambia la llave a %s antes de medir aquí." % req_ign)))
		return

	var accepted: Array = pt.get("acceptedTools", [pt.get("requiredTool", "flashlight")])
	if not (_selected_tool in accepted):
		AudioManager.play_error_buzz()
		_set_mentor("warn", "Herramienta equivocada para '%s'. Prueba otra del carro [1-9]." % str(pt.get("label", "")))
		return

	_inspected_ids.append(pid)
	var cost: int = int(pt.get("timeCost", 5))
	if SaveManager.has_upgrade("upgrade_led_bay"):
		cost = maxi(2, cost - 1)
	if SaveManager.has_upgrade("upgrade_fast_lift") and _selected_tool == "lift_stands":
		cost = maxi(2, cost - 3)
	_time_left = maxi(0, _time_left - cost)
	_clock_lbl.text = "[T] %d min" % _time_left

	var pos: Vector2 = Vector2(
		_bay_rect.position.x + _bay_rect.size.x * (float(pt.get("x", 50.0)) / 100.0),
		_bay_rect.position.y + _bay_rect.size.y * (float(pt.get("y", 50.0)) / 100.0)
	)

	var meas_val: String = str(pt.get("measurementValue", "OK"))
	var pt_label: String = str(pt.get("label", "Componente"))
	_last_tool_reading = "%s: %s" % [pt_label, meas_val]

	if bool(pt.get("danger", false)):
		AudioManager.play_steam_hiss()
		AudioManager.play_stamp_slam(false)
		_shake = 18.0
		_spawn_burst(pos, Color(0.95, 0.96, 1.0, 0.92), 36, 140.0)
		SaveManager.record_safety_penalty(int(pt.get("safetyPenaltyRep", 18)), int(pt.get("safetyPenaltyCash", 60)))
		_set_mentor("warn", "¡ACCIDENTE DE SEGURIDAD! %s" % str(pt.get("findingText", "")))
	else:
		if bool(pt.get("isKeyEvidence", false)):
			_key_evidence_count += 1
			_refresh_key_evidence_badge()

		if _selected_tool == "multimeter":
			_last_electric_value = meas_val
			_last_electric_point = pt_label
			AudioManager.play_multimeter_beep()
			_spawn_burst(pos, ThemeFactory.AMBER, 16, 110.0)
		elif _selected_tool == "co2_tester":
			_last_co2_value = meas_val
			var sev_c: String = str(pt.get("severity", "ok"))
			_last_co2_alert = (sev_c == "danger" or sev_c == "warn" or meas_val.to_lower().find("amarill") >= 0)
			AudioManager.play_success_chime()
			_spawn_burst(pos, ThemeFactory.AMBER if _last_co2_alert else ThemeFactory.CYAN, 20, 85.0)
		elif _selected_tool == "smoke_machine":
			AudioManager.play_steam_hiss()
			_spawn_burst(pos, Color(0.92, 0.95, 1.0, 0.85), 32, 95.0)
		else:
			AudioManager.play_ui_click()
			_spawn_burst(pos, ThemeFactory.EMERALD, 14, 70.0)

		var float_txt: String = ("[★ +$25] " + meas_val) if bool(pt.get("isKeyEvidence", false)) else meas_val
		_spawn_floating_text(pos + Vector2(0, -18), float_txt, ThemeFactory.AMBER if bool(pt.get("isKeyEvidence", false)) else ThemeFactory.EMERALD)
		_set_mentor("proud" if bool(pt.get("isKeyEvidence", false)) else "point", str(pt.get("findingTitle", "")))

	_evidences.append(pt)
	_refresh_hotspots()
	_refresh_drawer()
	_refresh_evidence_tab()

func _spawn_burst(pos: Vector2, col: Color, count: int, speed: float) -> void:
	var p: CPUParticles2D = CPUParticles2D.new()
	p.position = pos
	p.one_shot = true
	p.explosiveness = 0.88
	p.amount = count
	p.lifetime = 0.65
	p.texture = LightTextureFactory.get_soft_particle(24)
	p.spread = 180.0
	p.initial_velocity_min = speed * 0.25
	p.initial_velocity_max = speed
	p.gravity = Vector2(0, -45)
	p.scale_amount_min = 0.4
	p.scale_amount_max = 1.15
	p.color = col
	_vfx_layer.add_child(p)
	p.emitting = true
	get_tree().create_timer(1.2).timeout.connect(func():
		if is_instance_valid(p):
			p.queue_free()
	)

func _spawn_floating_text(pos: Vector2, txt: String, col: Color) -> void:
	var l: Label = ThemeFactory.make_label(txt.substr(0, 42), 13, col)
	l.position = pos - Vector2(72, 0)
	_ui_layer.add_child(l)
	var tw: Tween = create_tween()
	tw.tween_property(l, "position:y", l.position.y - 38.0, 1.35)
	tw.parallel().tween_property(l, "modulate:a", 0.0, 1.35)
	tw.tween_callback(func():
		if is_instance_valid(l):
			l.queue_free()
	)

func _refresh_drawer() -> void:
	for ch in _drawer_box.get_children():
		ch.queue_free()

	var obd_raw: Variant = _case.get("obdConfig", null)
	var rt_raw: Variant = _case.get("roadTestConfig", null)

	# 1. MULTIMETER DIGITAL LCD READOUT
	if _selected_tool == "multimeter":
		_drawer_box.add_child(ThemeFactory.make_label("[DMM] MULTÍMETRO DIGITAL · DC V / mA", 10, ThemeFactory.AMBER))
		var lcd: PanelContainer = PanelContainer.new()
		lcd.size_flags_vertical = Control.SIZE_EXPAND_FILL
		ThemeFactory.style_panel(lcd, Color(0.03, 0.11, 0.08, 0.98), ThemeFactory.EMERALD, 6, 9, 6)
		var lv: VBoxContainer = VBoxContainer.new()
		lv.add_theme_constant_override("separation", 3)
		var bus_v: String = "0.00 V" if _ignition == "OFF" else ("12.55 V" if _ignition == "ON" else "14.10 V")
		var main_lcd: String = _last_electric_value if not _last_electric_value.is_empty() else ("%s DC  [%s]" % [bus_v, _ignition])
		var lcd_lbl: Label = ThemeFactory.make_label(main_lcd, 16, ThemeFactory.EMERALD)
		lcd_lbl.clip_text = true
		lv.add_child(lcd_lbl)
		var sub_lcd: String = ("Sonda (%s) · Bus %s: %s" % [_last_electric_point, _ignition, bus_v]) if not _last_electric_point.is_empty() else "Toca un punto eléctrico del vano para medir V / mA"
		lv.add_child(ThemeFactory.make_label(sub_lcd, 10, ThemeFactory.CYAN, true))
		lcd.add_child(lv)
		_drawer_box.add_child(lcd)
		return

	# 2. CO2 CHEMICAL REAGENT TESTER
	if _selected_tool == "co2_tester":
		_drawer_box.add_child(ThemeFactory.make_label("[CO2] TESTER QUÍMICO GASES DE COMBUSTIÓN", 10, ThemeFactory.CYAN))
		var tube_bg: Color = Color(0.28, 0.22, 0.04, 0.96) if _last_co2_alert else Color(0.04, 0.16, 0.30, 0.96)
		var tube_col: Color = ThemeFactory.AMBER if _last_co2_alert else ThemeFactory.CYAN
		var tube: PanelContainer = PanelContainer.new()
		tube.size_flags_vertical = Control.SIZE_EXPAND_FILL
		ThemeFactory.style_panel(tube, tube_bg, tube_col, 6, 9, 6)
		var tv: VBoxContainer = VBoxContainer.new()
		tv.add_theme_constant_override("separation", 4)
		var status_str: String = "REACTIVO AMARILLO — FUGA CO2 DETECTADA" if _last_co2_alert else "REACTIVO AZUL BROMOTIMOL — LISTO EN RUN"
		tv.add_child(ThemeFactory.make_label(status_str, 11, tube_col, true))
		var sub_co2: String = _last_co2_value if not _last_co2_value.is_empty() else ("Motor en RUN: listo para muestrear vaso/radiador." if _ignition == "RUN" else "Pon LLAVE en RUN antes de muestrear gases.")
		tv.add_child(ThemeFactory.make_label(sub_co2, 10, ThemeFactory.TEXT_MAIN, true))
		tube.add_child(tv)
		_drawer_box.add_child(tube)
		return

	# 3. OBD-II SCANNER + SCAM ALERT + LIVE OSCILLOSCOPE
	if (_selected_tool == "obd_basic" or _selected_tool == "obd_pro") and typeof(obd_raw) == TYPE_DICTIONARY:
		var obd_d: Dictionary = obd_raw
		var mon_ok: bool = bool(obd_d.get("monitorsReady", true))

		var top_obd: HBoxContainer = HBoxContainer.new()
		top_obd.add_theme_constant_override("separation", 6)
		var dtc_lbl: Label = ThemeFactory.make_label("[OBD] %s" % str(obd_d.get("dtc", "Sin DTC")), 11, ThemeFactory.AMBER)
		dtc_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		dtc_lbl.clip_text = true
		top_obd.add_child(dtc_lbl)
		var mon_txt: String = "[READY]" if mon_ok else "[▲ NOT READY]"
		top_obd.add_child(ThemeFactory.make_label(mon_txt, 10, ThemeFactory.EMERALD if mon_ok else ThemeFactory.CRIMSON))
		_drawer_box.add_child(top_obd)

		var ls: Dictionary = obd_d.get("proLiveStream", {})
		var mode_d: Dictionary = ls.get("cruise60" if _obd_cruise else "idle", {})
		var rpm_v: float = float(mode_d.get("rpm", 820.0))
		var stft_v: float = float(mode_d.get("stftPct", 2.0))
		var ltft_v: float = float(mode_d.get("ltftPct", 1.0))
		var afr_v: String = str(mode_d.get("afr", 14.7))

		if _selected_tool == "obd_pro":
			var tele_lbl: Label = ThemeFactory.make_label("RPM %d · STFT %+.0f%% · LTFT %+.0f%% · AFR %s" % [int(rpm_v), stft_v, ltft_v, afr_v], 10, ThemeFactory.CYAN)
			tele_lbl.clip_text = true
			_drawer_box.add_child(tele_lbl)
		else:
			var mon_det: Label = ThemeFactory.make_label(str(obd_d.get("monitorsDetail", "Monitores de emisiones leídos.")), 10, ThemeFactory.EMERALD if mon_ok else ThemeFactory.CRIMSON)
			mon_det.clip_text = true
			_drawer_box.add_child(mon_det)

		var scope_row: HBoxContainer = HBoxContainer.new()
		scope_row.size_flags_vertical = Control.SIZE_EXPAND_FILL
		scope_row.add_theme_constant_override("separation", 6)
		_drawer_box.add_child(scope_row)

		var toggle_b: Button = Button.new()
		toggle_b.text = "↻ Crucero 60" if _obd_cruise else "↻ Ralentí"
		toggle_b.custom_minimum_size = Vector2(92, 0)
		ThemeFactory.style_button(toggle_b, ThemeFactory.CYAN, _obd_cruise, 10, 6, 4)
		toggle_b.pressed.connect(func():
			AudioManager.play_ui_click()
			_obd_cruise = not _obd_cruise
			_refresh_drawer()
		)
		scope_row.add_child(toggle_b)

		var scope: OscilloscopeView = OscilloscopeView.new()
		scope.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		scope.size_flags_vertical = Control.SIZE_EXPAND_FILL
		scope.custom_minimum_size = Vector2(160, 52)
		scope.rpm = rpm_v
		scope.stft = stft_v
		scope_row.add_child(scope)
		return

	if (_selected_tool == "obd_basic" or _selected_tool == "obd_pro") and typeof(obd_raw) != TYPE_DICTIONARY:
		_drawer_box.add_child(ThemeFactory.make_label("[OBD] PUERTO NO DISPONIBLE EN ESTE VEHÍCULO", 10, ThemeFactory.CRIMSON))
		var reason: String = str(_case.get("obdUnsupportedReason", "Vehículo clásico pre-OBD-II: diagnostica con multímetro, fluidos, humo o test CO2."))
		_drawer_box.add_child(ThemeFactory.make_label(reason, 11, ThemeFactory.TEXT_MAIN, true))
		return

	# 4. ROAD TEST PANEL (4 actions in compact 2x2 grid + live audio & vibration feedback)
	if typeof(rt_raw) == TYPE_DICTIONARY:
		var rt: Dictionary = rt_raw
		var fault: String = str(rt.get("fault", ""))
		_drawer_box.add_child(ThemeFactory.make_label("[DINÁMICA] PRUEBA DE RUTA EN VIVO:", 10, ThemeFactory.CYAN))

		var rt_grid: GridContainer = GridContainer.new()
		rt_grid.columns = 2
		rt_grid.add_theme_constant_override("h_separation", 5)
		rt_grid.add_theme_constant_override("v_separation", 4)
		_drawer_box.add_child(rt_grid)

		var acts: Array = [
			["left", "◀ Curva IZQ"],
			["straight", "▲ Recta"],
			["right", "▶ Curva DER"],
			["brake", "◆ Frenada"],
		]
		for raw_act in acts:
			var act: Array = raw_act
			var key_a: String = str(act[0])
			var lbl_a: String = str(act[1])
			var ab: Button = Button.new()
			ab.text = lbl_a
			ab.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			var is_act: bool = (_road_action == key_a)
			ThemeFactory.style_button(ab, ThemeFactory.AMBER if is_act else ThemeFactory.CYAN, is_act, 10, 6, 4)
			ab.pressed.connect(func():
				_road_action = key_a
				AudioManager.start_engine()
				var anomaly: bool = (
					(fault == "right-bearing" and key_a == "left")
					or (fault == "left-bearing" and key_a == "right")
					or (fault == "warped-rotors" and key_a == "brake")
					or (fault.find("brake") >= 0 and key_a == "brake")
				)
				var scrub: float = 0.85 if anomaly else 0.10
				if anomaly:
					_shake = 5.5
				AudioManager.update_engine(2650.0, 0.36, scrub, 0.0, 0.35 if anomaly else 0.0)
				_refresh_drawer()
			)
			rt_grid.add_child(ab)

		var fb_txt: String = _describe_road_feedback(rt, _road_action)
		var fb_lbl: Label = ThemeFactory.make_label(fb_txt, 10, ThemeFactory.AMBER)
		fb_lbl.clip_text = true
		_drawer_box.add_child(fb_lbl)
		return

	# 5. ACTIVE HANDHELD TOOL MONITOR
	var t_info: Dictionary = GameData.get_tool(_selected_tool)
	var t_name: String = str(t_info.get("shortName", TOOL_SHORT_LABELS.get(_selected_tool, _selected_tool))).to_upper()
	_drawer_box.add_child(ThemeFactory.make_label("◆ ACTIVO: %s" % t_name, 10, ThemeFactory.CYAN, true))
	_drawer_box.add_child(ThemeFactory.make_label("Llave en [%s] · %s" % [_ignition, str(t_info.get("shortDesc", "Inspecciona los puntos marcados en el vano."))], 11, ThemeFactory.TEXT_MAIN, true))
	if not _last_tool_reading.is_empty():
		var last_l: Label = ThemeFactory.make_label("Último registro: " + _last_tool_reading, 10, ThemeFactory.EMERALD)
		last_l.clip_text = true
		_drawer_box.add_child(last_l)

func _describe_road_feedback(rt: Dictionary, action: String) -> String:
	var notes: Dictionary = rt.get("feedback", rt.get("notes", {}))
	if notes.has(action):
		return "▶ " + str(notes.get(action, ""))
	var fault: String = str(rt.get("fault", ""))
	if fault == "right-bearing":
		if action == "left":
			return "▲ ZUMBIDO FUERTE: Apoyo carga rueda DER (rodamiento)"
		if action == "right":
			return "✓ Descarga rueda DER: zumbido disminuye notablemente"
	elif fault == "left-bearing":
		if action == "right":
			return "▲ ZUMBIDO FUERTE: Apoyo carga rueda IZQ (rodamiento)"
		if action == "left":
			return "✓ Descarga rueda IZQ: zumbido disminuye"
	elif fault == "warped-rotors" or fault.find("brake") >= 0:
		if action == "brake":
			return "▲ VIBRACIÓN EN VOLANTE/PEDAL al frenar (alabeo)"
	return "▶ Maniobra [%s]: tren estable sin ruido crítico" % action.to_upper()

func _refresh_evidence_tab() -> void:
	for ch in _evidence_list.get_children():
		ch.queue_free()
	if _evidences.is_empty():
		_evidence_list.add_child(ThemeFactory.make_label("Aún no recolectas evidencias.\nInspecciona el vano motor para respaldar tu orden de trabajo.", 12, ThemeFactory.TEXT_MUTED, true))
		return
	for raw_ev in _evidences:
		var ev: Dictionary = raw_ev
		var sev: String = str(ev.get("severity", "ok"))
		var is_key: bool = bool(ev.get("isKeyEvidence", false))
		var col: Color = ThemeFactory.CRIMSON if sev == "danger" else (ThemeFactory.AMBER if sev == "warn" else ThemeFactory.EMERALD)
		var card: PanelContainer = PanelContainer.new()
		ThemeFactory.style_panel(card, ThemeFactory.BG_CARD, ThemeFactory.AMBER if is_key else col, 8, 9, 7)
		var h: HBoxContainer = HBoxContainer.new()
		h.add_theme_constant_override("separation", 8)
		card.add_child(h)
		var photo_path: String = str(ev.get("partPhoto", ""))
		if not photo_path.is_empty():
			var tr: TextureRect = TextureRect.new()
			tr.texture = GameData.get_texture(photo_path)
			tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
			tr.custom_minimum_size = Vector2(54, 54)
			h.add_child(tr)
		var tv: VBoxContainer = VBoxContainer.new()
		tv.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		tv.add_theme_constant_override("separation", 2)
		if is_key:
			tv.add_child(ThemeFactory.make_label("★ PRUEBA CLAVE ANTI-ESTAFA (+$25)", 10, ThemeFactory.AMBER))
		tv.add_child(ThemeFactory.make_label(str(ev.get("findingTitle", "")), 12, col, true))
		tv.add_child(ThemeFactory.make_label(str(ev.get("measurementValue", "")), 11, ThemeFactory.CYAN, true))
		tv.add_child(ThemeFactory.make_label(str(ev.get("findingText", "")), 11, ThemeFactory.TEXT_MAIN, true))
		h.add_child(tv)
		_evidence_list.add_child(card)

func _set_mentor(mood: String, txt: String) -> void:
	_mentor_img.texture = GameData.get_mentor_texture(mood)
	_mentor_lbl.text = txt

func _submit_verdict(vd: Dictionary) -> void:
	if _verdict_locked:
		return
	_verdict_locked = true
	AudioManager.stop_engine()

	var anti_scam_bonus: int = _key_evidence_count * 25
	var result: Dictionary = SaveManager.apply_verdict(_case_id, vd, anti_scam_bonus)
	var outcome: String = str(result.get("outcome", "wrong"))
	var ok: bool = (outcome == "correct")
	AudioManager.play_stamp_slam(ok)
	_shake = 16.0 if not ok else 9.0

	if ok:
		_spawn_burst(Vector2(640, 280), ThemeFactory.EMERALD, 36, 220.0)
		_spawn_burst(Vector2(640, 280), ThemeFactory.AMBER, 32, 240.0)

	_show_verdict_stamp(vd, result)

func _show_verdict_stamp(vd: Dictionary, res: Dictionary) -> void:
	for ch in _stamp_modal.get_children():
		ch.queue_free()
	_stamp_modal.visible = true

	var ok: bool = (str(res.get("outcome", "")) == "correct")
	var saved_amt: int = int(res.get("saved", 0))
	var base_profit: int = int(res.get("base_profit", res.get("profit", 0)))
	var bonus_amt: int = int(res.get("bonus", 0))
	var total_profit: int = int(res.get("profit", 0))
	var rep_delta: int = int(res.get("rep_delta", 0))
	var day_closed: bool = bool(res.get("day_closed", false))

	var stamp_col: Color = ThemeFactory.EMERALD if ok else ThemeFactory.CRIMSON
	var stamp_txt: String = "[SELLO ANTI-ESTAFA: FRAUDE DESMENTIDO]" if (ok and saved_amt > 0) else ("[SELLO VERDE: DIAGNÓSTICO HONESTO]" if ok else "[RECLAMO / ERROR TÉCNICO]")

	var card: PanelContainer = PanelContainer.new()
	card.anchor_left = 0.5
	card.anchor_top = 0.5
	card.anchor_right = 0.5
	card.anchor_bottom = 0.5
	card.offset_left = -410
	card.offset_right = 410
	card.offset_top = -295
	card.offset_bottom = 295
	ThemeFactory.style_panel(card, ThemeFactory.BG_DARK, stamp_col, 14, 22, 16)
	_stamp_modal.add_child(card)

	var v: VBoxContainer = VBoxContainer.new()
	v.add_theme_constant_override("separation", 9)
	card.add_child(v)

	# Framed official stamp slam
	var stamp_frame: PanelContainer = PanelContainer.new()
	stamp_frame.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	stamp_frame.add_theme_stylebox_override("panel", ThemeFactory.make_box(Color(stamp_col.r, stamp_col.g, stamp_col.b, 0.16), stamp_col, 6, 3, 18, 8))
	var stamp_lbl: Label = ThemeFactory.make_label(stamp_txt, 21, stamp_col, false, HORIZONTAL_ALIGNMENT_CENTER)
	stamp_frame.add_child(stamp_lbl)
	v.add_child(stamp_frame)

	stamp_frame.pivot_offset = Vector2(240, 22)
	stamp_frame.scale = Vector2(1.36, 1.36)
	var tw: Tween = create_tween()
	tw.tween_property(stamp_frame, "scale", Vector2.ONE, 0.24).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)

	# Accounting & anti-scam bonus breakdown
	var fin_str: String = "Base Taller: %s$%d  ·  Bono Evidencias/Taller: +$%d  ·  Total: %s$%d  ·  Rep: %s%d  ·  Ahorrado Cliente: $%d" % [
		"+" if base_profit >= 0 else "", base_profit,
		bonus_amt,
		"+" if total_profit >= 0 else "", total_profit,
		"+" if rep_delta >= 0 else "", rep_delta,
		saved_amt,
	]
	v.add_child(ThemeFactory.make_label(fin_str, 12, ThemeFactory.AMBER, true, HORIZONTAL_ALIGNMENT_CENTER))

	var body_scroll: ScrollContainer = ScrollContainer.new()
	body_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	body_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	v.add_child(body_scroll)

	var body_v: VBoxContainer = VBoxContainer.new()
	body_v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body_v.add_theme_constant_override("separation", 8)
	body_scroll.add_child(body_v)

	body_v.add_child(ThemeFactory.make_label("▶ Reacción del cliente: " + str(vd.get("clientReaction", "")), 13, Color.WHITE, true))

	var pm: Dictionary = _case.get("realDiagnosisReport", {})
	var pm_box: PanelContainer = PanelContainer.new()
	ThemeFactory.style_panel(pm_box, ThemeFactory.BG_CARD, ThemeFactory.CYAN, 9, 12, 9)
	var pm_v: VBoxContainer = VBoxContainer.new()
	pm_v.add_theme_constant_override("separation", 4)
	pm_v.add_child(ThemeFactory.make_label("◆ INFORME TÉCNICO REAL & LECCIÓN MECÁNICA", 12, ThemeFactory.CYAN))
	pm_v.add_child(ThemeFactory.make_label("Causa raíz: " + str(pm.get("trueCause", "")), 12, ThemeFactory.TEXT_MAIN, true))
	pm_v.add_child(ThemeFactory.make_label("Prueba irrefutable: " + str(pm.get("keyProof", "")), 12, ThemeFactory.EMERALD, true))
	pm_v.add_child(ThemeFactory.make_label("Lección para la vida real: " + str(pm.get("realLifeLesson", "")), 12, ThemeFactory.AMBER, true))
	pm_box.add_child(pm_v)
	body_v.add_child(pm_box)

	if day_closed:
		var shift_banner: PanelContainer = PanelContainer.new()
		ThemeFactory.style_panel(shift_banner, Color(0.20, 0.14, 0.04, 0.95), ThemeFactory.AMBER, 8, 12, 7)
		shift_banner.add_child(ThemeFactory.make_label("◆ ¡Fin de turno! Al volver al taller verás el Cierre Contable del Día.", 12, ThemeFactory.AMBER, true, HORIZONTAL_ALIGNMENT_CENTER))
		v.add_child(shift_banner)

	var btns: HBoxContainer = HBoxContainer.new()
	btns.add_theme_constant_override("separation", 12)
	v.add_child(btns)

	var deliv_b: Button = Button.new()
	deliv_b.text = "[▶ ENTREGAR AUTO EN PATIO (+$30 PROPINA)]"
	deliv_b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_button(deliv_b, ThemeFactory.EMERALD, true, 13, 14, 10)
	deliv_b.pressed.connect(func():
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/ParkingStage.tscn", {
			"phase": "delivery",
			"case_id": _case_id,
			"challenge_id": str(_case.get("parkingChallengeId", "paralelo")),
		})
	)
	btns.add_child(deliv_b)

	var next_b: Button = Button.new()
	next_b.text = "[▶ VOLVER AL TALLER / SIGUIENTE]"
	next_b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ThemeFactory.style_button(next_b, ThemeFactory.AMBER, true, 13, 14, 10)
	next_b.pressed.connect(func():
		AudioManager.play_ui_click()
		SceneManager.go_to("res://scenes/WorkshopHub.tscn")
	)
	btns.add_child(next_b)

func _process(delta: float) -> void:
	_run_t += delta
	if _flashlight_light.enabled:
		_flashlight_light.position = get_global_mouse_position()

	if not _hovered_pid.is_empty():
		var hb: Button = _hotspot_btns.get(_hovered_pid)
		if hb != null:
			var pulse: float = 1.14 + sin(_run_t * 10.0) * 0.06
			hb.scale = Vector2(pulse, pulse)

	var eng_shake: Vector2 = Vector2.ZERO
	if _ignition == "RUN":
		var mag: float = 2.4 if str(_case.get("parkingMod", "")) == "idleJitter" else 0.9
		eng_shake = Vector2(sin(_run_t * 48.0) * mag, cos(_run_t * 39.0) * mag)

	var hit_shake: Vector2 = Vector2.ZERO
	if _shake > 0.1:
		hit_shake = Vector2(randf_range(-_shake, _shake), randf_range(-_shake, _shake))
		_shake = lerpf(_shake, 0.0, delta * 10.0)

	_bay_root.position = eng_shake + hit_shake
