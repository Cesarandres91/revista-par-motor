extends Node

var scene_params: Dictionary = {}
var _layer: CanvasLayer
var _rect: ColorRect
var _mat: ShaderMaterial
var _transitioning: bool = false

# PS4 Trophy Notification Toast Layer
var _toast_layer: CanvasLayer
var _toast_card: PanelContainer
var _toast_tier_lbl: Label
var _toast_title_lbl: Label
var _toast_desc_lbl: Label
var _toast_queue: Array[Dictionary] = []
var _toast_busy: bool = false

func _ready() -> void:
	_layer = CanvasLayer.new()
	_layer.layer = 100
	add_child(_layer)

	_rect = ColorRect.new()
	_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
	_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var shader := ResourceLoader.load("res://shaders/transition_wipe.gdshader") as Shader
	_mat = ShaderMaterial.new()
	_mat.shader = shader
	_mat.set_shader_parameter("progress", 0.0)
	_rect.material = _mat
	_layer.add_child(_rect)

	_build_ps4_trophy_toast()
	SaveManager.trophy_unlocked.connect(_on_trophy_unlocked)

func _build_ps4_trophy_toast() -> void:
	_toast_layer = CanvasLayer.new()
	_toast_layer.layer = 110
	add_child(_toast_layer)

	_toast_card = PanelContainer.new()
	_toast_card.position = Vector2(1300, 22)
	_toast_card.custom_minimum_size = Vector2(360, 74)
	_toast_card.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ThemeFactory.style_panel(_toast_card, Color(0.04, 0.055, 0.09, 0.97), ThemeFactory.AMBER, 12, 16, 10)
	_toast_layer.add_child(_toast_card)

	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 12)
	_toast_card.add_child(h)

	var medal := PanelContainer.new()
	ThemeFactory.style_panel(medal, Color(0.96, 0.74, 0.15, 0.22), ThemeFactory.AMBER, 20, 10, 8)
	medal.add_child(ThemeFactory.make_label("PS", 15, ThemeFactory.AMBER))
	h.add_child(medal)

	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 2)
	_toast_tier_lbl = ThemeFactory.make_label("TROFEO DESBLOQUEADO", 10, ThemeFactory.AMBER)
	_toast_title_lbl = ThemeFactory.make_label("", 14, Color.WHITE)
	_toast_desc_lbl = ThemeFactory.make_label("", 11, ThemeFactory.TEXT_MUTED, true)
	v.add_child(_toast_tier_lbl)
	v.add_child(_toast_title_lbl)
	v.add_child(_toast_desc_lbl)
	h.add_child(v)

func _on_trophy_unlocked(trophy: Dictionary) -> void:
	_toast_queue.append(trophy)
	if not _toast_busy:
		_show_next_toast()

func _show_next_toast() -> void:
	if _toast_queue.is_empty():
		_toast_busy = false
		return
	_toast_busy = true
	var t: Dictionary = _toast_queue.pop_front()
	var tier := str(t.get("tier", "bronze")).to_upper()
	var col := ThemeFactory.PLATINUM if tier == "PLATINUM" else (ThemeFactory.AMBER if tier == "GOLD" else (ThemeFactory.CYAN if tier == "SILVER" else Color(0.86, 0.56, 0.34)))
	ThemeFactory.style_panel(_toast_card, Color(0.04, 0.055, 0.09, 0.97), col, 12, 16, 10)
	_toast_tier_lbl.text = "TROFEO %s DESBLOQUEADO" % tier
	_toast_tier_lbl.add_theme_color_override("font_color", col)
	_toast_title_lbl.text = str(t.get("title", ""))
	_toast_desc_lbl.text = str(t.get("desc", ""))
	AudioManager.play_trophy_chime()

	_toast_card.position = Vector2(1300, 22)
	var tw := create_tween()
	tw.tween_property(_toast_card, "position:x", 900.0, 0.32).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_interval(3.0)
	tw.tween_property(_toast_card, "position:x", 1320.0, 0.28).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	tw.tween_callback(_show_next_toast)

func go_to(scene_path: String, params: Dictionary = {}) -> void:
	if _transitioning:
		return
	_transitioning = true
	scene_params = params.duplicate(true)
	AudioManager.silence_all_sfx()

	var tw_in := create_tween()
	tw_in.tween_method(func(v: float): _mat.set_shader_parameter("progress", v), 0.0, 1.0, 0.22).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	await tw_in.finished

	var err := get_tree().change_scene_to_file(scene_path)
	if err != OK:
		push_error("SceneManager failed to load: " + scene_path)

	await get_tree().process_frame
	var tw_out := create_tween()
	tw_out.tween_method(func(v: float): _mat.set_shader_parameter("progress", v), 1.0, 0.0, 0.26).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	await tw_out.finished
	_transitioning = false
