class_name RadioWidget
extends PanelContainer

var _title_lbl: Label
var _toggle_btn: Button
var _bars: Array[ColorRect] = []
var _playing: bool = true

func _ready() -> void:
	ThemeFactory.style_panel(self, Color(0.06, 0.08, 0.12, 0.90), Color(0.95, 0.72, 0.14, 0.45), 8, 10, 5)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 7)
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	add_child(row)

	var eq := HBoxContainer.new()
	eq.add_theme_constant_override("separation", 2)
	eq.custom_minimum_size = Vector2(20, 16)
	eq.alignment = BoxContainer.ALIGNMENT_CENTER
	for i in range(4):
		var bar := ColorRect.new()
		bar.color = ThemeFactory.AMBER if i % 2 == 0 else ThemeFactory.CYAN
		bar.custom_minimum_size = Vector2(3, 8)
		bar.size_flags_vertical = Control.SIZE_SHRINK_END
		eq.add_child(bar)
		_bars.append(bar)
	row.add_child(eq)

	_title_lbl = ThemeFactory.make_label(AudioManager.get_current_track_title(), 12, ThemeFactory.TEXT_MAIN)
	_title_lbl.custom_minimum_size = Vector2(118, 0)
	_title_lbl.clip_text = true
	row.add_child(_title_lbl)

	var prev_b := Button.new()
	prev_b.text = "◀"
	ThemeFactory.style_button(prev_b, ThemeFactory.CYAN, false, 10, 6, 2)
	prev_b.pressed.connect(func(): AudioManager.prev_track())
	row.add_child(prev_b)

	_toggle_btn = Button.new()
	_toggle_btn.text = "⏸" if AudioManager.is_music_playing() else "▶"
	ThemeFactory.style_button(_toggle_btn, ThemeFactory.AMBER, false, 10, 7, 2)
	_toggle_btn.pressed.connect(func(): AudioManager.toggle_music())
	row.add_child(_toggle_btn)

	var next_b := Button.new()
	next_b.text = "▶|"
	ThemeFactory.style_button(next_b, ThemeFactory.CYAN, false, 10, 6, 2)
	next_b.pressed.connect(func(): AudioManager.next_track())
	row.add_child(next_b)

	AudioManager.track_changed.connect(_on_track_changed)
	_playing = AudioManager.is_music_playing()

func _on_track_changed(title: String, playing: bool) -> void:
	_title_lbl.text = title
	_playing = playing
	_toggle_btn.text = "⏸" if playing else "▶"

func _process(_delta: float) -> void:
	var t := Time.get_ticks_msec() * 0.008
	for i in range(_bars.size()):
		var h := 4.0
		if _playing:
			h = 5.0 + absf(sin(t + float(i) * 1.4)) * 12.0
		_bars[i].custom_minimum_size.y = h
