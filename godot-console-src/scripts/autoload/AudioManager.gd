extends Node

signal track_changed(title: String, playing: bool)

const MUSIC_PLAYLIST := [
	{"path": "res://assets/audio/music/asphalt_and_steel.mp3", "title": "Asphalt & Steel"},
	{"path": "res://assets/audio/music/harbor_streetlights.mp3", "title": "Harbor Streetlights"},
	{"path": "res://assets/audio/music/ghost_in_the_machine.mp3", "title": "Ghost in the Machine"},
	{"path": "res://assets/audio/music/asphalt_kingdom.mp3", "title": "Asphalt Kingdom"},
	{"path": "res://assets/audio/music/asphalt_standoff.mp3", "title": "Asphalt Standoff"},
	{"path": "res://assets/audio/music/before_the_clash.mp3", "title": "Before the Clash"},
	{"path": "res://assets/audio/music/breath_before_the_bell.mp3", "title": "Breath Before the Bell"},
	{"path": "res://assets/audio/music/cold_canvas.mp3", "title": "Cold Canvas"},
	{"path": "res://assets/audio/music/master_of_this_lane.mp3", "title": "Master of This Lane"},
]

var music_player: AudioStreamPlayer
var sfx_pool: Array[AudioStreamPlayer] = []
var engine_player: AudioStreamPlayer
var synth_sfx_player: AudioStreamPlayer

var _track_idx: int = 0
var _music_enabled: bool = true
var _music_vol: float = 0.42
var _sfx_vol: float = 0.78
var _sfx_cursor: int = 0
var _sfx_cache: Dictionary = {}

var _engine_active: bool = false
var _eng_phase: float = 0.0
var _eng_turbo_phase: float = 0.0
var _eng_rpm: float = 850.0
var _eng_throttle: float = 0.0
var _eng_slip: float = 0.0
var _eng_boost: float = 0.0
var _eng_jitter: float = 0.0
var _eng_sample_rate: float = 22050.0
var _eng_playback: AudioStreamGeneratorPlayback = null

var _tone_queue: Array[Dictionary] = []
var _tone_phase: float = 0.0
var _tone_playback: AudioStreamGeneratorPlayback = null

func _ready() -> void:
	_music_vol = float(SaveManager.data.get("settings", {}).get("music_vol", 0.42))
	_sfx_vol = float(SaveManager.data.get("settings", {}).get("sfx_vol", 0.78))

	music_player = AudioStreamPlayer.new()
	music_player.volume_db = linear_to_db(maxf(0.001, _music_vol))
	music_player.finished.connect(next_track)
	add_child(music_player)

	for i in range(6):
		var p := AudioStreamPlayer.new()
		p.volume_db = linear_to_db(maxf(0.001, _sfx_vol))
		add_child(p)
		sfx_pool.append(p)

	engine_player = AudioStreamPlayer.new()
	var eng_gen := AudioStreamGenerator.new()
	eng_gen.mix_rate = _eng_sample_rate
	eng_gen.buffer_length = 0.12
	engine_player.stream = eng_gen
	engine_player.volume_db = linear_to_db(maxf(0.001, _sfx_vol * 0.42))
	add_child(engine_player)

	synth_sfx_player = AudioStreamPlayer.new()
	var tone_gen := AudioStreamGenerator.new()
	tone_gen.mix_rate = 22050.0
	tone_gen.buffer_length = 0.22
	synth_sfx_player.stream = tone_gen
	synth_sfx_player.volume_db = linear_to_db(maxf(0.001, _sfx_vol * 0.58))
	add_child(synth_sfx_player)
	synth_sfx_player.play()
	var pb := synth_sfx_player.get_stream_playback()
	if pb is AudioStreamGeneratorPlayback:
		_tone_playback = pb

	_play_current_track()

func _process(_delta: float) -> void:
	_fill_engine_buffer()
	_fill_tone_buffer()

func _play_current_track() -> void:
	if not _music_enabled:
		music_player.stop()
		track_changed.emit(get_current_track_title(), false)
		return
	var entry: Dictionary = MUSIC_PLAYLIST[_track_idx % MUSIC_PLAYLIST.size()]
	var path := str(entry["path"])
	if ResourceLoader.exists(path):
		var stream := ResourceLoader.load(path)
		if stream is AudioStream:
			music_player.stream = stream
			music_player.volume_db = linear_to_db(maxf(0.001, _music_vol))
			music_player.play()
	track_changed.emit(get_current_track_title(), true)

func get_current_track_title() -> String:
	return str(MUSIC_PLAYLIST[_track_idx % MUSIC_PLAYLIST.size()]["title"])

func is_music_playing() -> bool:
	return _music_enabled

func next_track() -> void:
	_track_idx = (_track_idx + 1) % MUSIC_PLAYLIST.size()
	_music_enabled = true
	_play_current_track()

func prev_track() -> void:
	_track_idx = (_track_idx - 1 + MUSIC_PLAYLIST.size()) % MUSIC_PLAYLIST.size()
	_music_enabled = true
	_play_current_track()

func toggle_music() -> void:
	_music_enabled = not _music_enabled
	_play_current_track()

func set_music_volume(val: float) -> void:
	_music_vol = clampf(val, 0.0, 1.0)
	music_player.volume_db = -80.0 if _music_vol <= 0.005 else linear_to_db(_music_vol)
	SaveManager.data["settings"]["music_vol"] = _music_vol
	SaveManager.save_game()

func set_sfx_volume(val: float) -> void:
	_sfx_vol = clampf(val, 0.0, 1.0)
	var db := -80.0 if _sfx_vol <= 0.005 else linear_to_db(_sfx_vol)
	for p in sfx_pool:
		p.volume_db = db
	engine_player.volume_db = -80.0 if _sfx_vol <= 0.005 else linear_to_db(_sfx_vol * 0.42)
	synth_sfx_player.volume_db = -80.0 if _sfx_vol <= 0.005 else linear_to_db(_sfx_vol * 0.58)
	SaveManager.data["settings"]["sfx_vol"] = _sfx_vol
	SaveManager.save_game()

func play_sfx(path: String, pitch: float = 1.0, vol_mul: float = 1.0) -> void:
	if _sfx_vol <= 0.01:
		return
	var stream: AudioStream = null
	if _sfx_cache.has(path):
		stream = _sfx_cache[path]
	elif ResourceLoader.exists(path):
		var res := ResourceLoader.load(path)
		if res is AudioStream:
			stream = res
			_sfx_cache[path] = res
	if stream == null:
		return
	var p := sfx_pool[_sfx_cursor % sfx_pool.size()]
	_sfx_cursor += 1
	p.stream = stream
	p.pitch_scale = clampf(pitch, 0.5, 2.0)
	p.volume_db = linear_to_db(maxf(0.001, _sfx_vol * vol_mul))
	p.play()

func play_metal_hit(strength: float = 0.8) -> void:
	play_sfx("res://assets/audio/sfx/impactMetal_heavy_000.ogg", randf_range(0.88, 1.12), clampf(strength, 0.25, 1.0))

func play_steam_hiss() -> void:
	play_sfx("res://assets/audio/sfx/spray_hiss.ogg", randf_range(0.95, 1.08), 0.9)

func play_bov_pssh() -> void:
	play_sfx("res://assets/audio/sfx/spray_hiss.ogg", randf_range(1.42, 1.65), 0.65)
	_queue_tone(2650.0, 0.055, 0.11, "sine")

func play_paper_flip() -> void:
	play_sfx("res://assets/audio/sfx/swing_whoosh.ogg", randf_range(1.35, 1.55), 0.38)

func play_stamp_slam(success: bool) -> void:
	if success:
		play_sfx("res://assets/audio/sfx/shield_slam.ogg", 1.12, 0.85)
		_queue_tone(523.25, 0.10, 0.22, "tri")
		_queue_tone(659.25, 0.10, 0.22, "tri")
		_queue_tone(783.99, 0.24, 0.24, "tri")
	else:
		play_sfx("res://assets/audio/sfx/knuckles_hit.ogg", 0.78, 0.95)
		_queue_tone(185.0, 0.16, 0.25, "saw")
		_queue_tone(135.0, 0.24, 0.25, "saw")

func play_backfire() -> void:
	play_sfx("res://assets/audio/sfx/skate_pop.ogg", randf_range(0.70, 0.92), 0.8)

func play_ui_hover() -> void:
	if _tone_queue.size() < 2:
		_queue_tone(1180.0, 0.014, 0.045, "sine")

func play_ui_click() -> void:
	_queue_tone(760.0, 0.032, 0.14, "sine")

func play_countdown_beep(is_go: bool = false) -> void:
	if is_go:
		_queue_tone(880.0, 0.28, 0.26, "square")
	else:
		_queue_tone(440.0, 0.13, 0.22, "square")

func play_trophy_chime() -> void:
	_queue_tone(659.25, 0.09, 0.22, "sine")
	_queue_tone(830.61, 0.09, 0.22, "sine")
	_queue_tone(987.77, 0.11, 0.24, "sine")
	_queue_tone(1318.51, 0.34, 0.26, "sine")

func play_voice_blip(pitch: float = 340.0) -> void:
	_queue_tone(pitch * randf_range(0.93, 1.08), 0.026, 0.055, "tri")

func play_multimeter_beep() -> void:
	_queue_tone(1980.0, 0.085, 0.14, "square")

func play_radar_beep(urgency: float) -> void:
	var freq := lerpf(620.0, 1480.0, clampf(urgency, 0.0, 1.0))
	_queue_tone(freq, 0.055, 0.12, "sine")

func play_error_buzz() -> void:
	_queue_tone(155.0, 0.16, 0.20, "saw")

func play_success_chime() -> void:
	_queue_tone(587.33, 0.10, 0.20, "sine")
	_queue_tone(880.0, 0.24, 0.22, "sine")

func _queue_tone(freq: float, dur: float, amp: float, wave: String) -> void:
	if _sfx_vol <= 0.01 or _tone_playback == null:
		return
	if _tone_queue.size() > 12:
		_tone_queue.pop_front()
	_tone_queue.append({"freq": freq, "rem": dur, "dur": dur, "amp": amp, "wave": wave})

func _fill_tone_buffer() -> void:
	if _tone_playback == null:
		return
	var avail := _tone_playback.get_frames_available()
	if avail <= 0:
		return
	var sr := 22050.0
	for _i in range(avail):
		var s := 0.0
		if _tone_queue.size() > 0:
			var t: Dictionary = _tone_queue[0]
			var freq := float(t["freq"])
			var rem := float(t["rem"])
			var dur := float(t["dur"])
			var env := clampf(rem / maxf(0.01, dur), 0.0, 1.0)
			_tone_phase = fmod(_tone_phase + freq / sr, 1.0)
			var w := str(t["wave"])
			var osc := 0.0
			if w == "sine":
				osc = sin(_tone_phase * TAU)
			elif w == "tri":
				osc = 1.0 - 4.0 * absf(_tone_phase - 0.5)
			elif w == "square":
				osc = 0.7 if _tone_phase < 0.5 else -0.7
			else:
				osc = _tone_phase * 2.0 - 1.0
			s = osc * float(t["amp"]) * env
			rem -= 1.0 / sr
			if rem <= 0.0:
				_tone_queue.pop_front()
			else:
				t["rem"] = rem
		_tone_playback.push_frame(Vector2(s, s))

func start_engine() -> void:
	if _engine_active:
		return
	_engine_active = true
	engine_player.play()
	var pb := engine_player.get_stream_playback()
	if pb is AudioStreamGeneratorPlayback:
		_eng_playback = pb

func stop_engine() -> void:
	_engine_active = false
	_eng_playback = null
	engine_player.stop()

func update_engine(rpm: float, throttle: float, slip: float = 0.0, boost: float = 0.0, jitter: float = 0.0) -> void:
	_eng_rpm = clampf(rpm, 600.0, 9500.0)
	_eng_throttle = clampf(throttle, 0.0, 1.0)
	_eng_slip = clampf(slip, 0.0, 1.0)
	_eng_boost = clampf(boost, 0.0, 1.0)
	_eng_jitter = clampf(jitter, 0.0, 1.0)

func _fill_engine_buffer() -> void:
	if not _engine_active or _eng_playback == null:
		return
	var avail := _eng_playback.get_frames_available()
	if avail <= 0:
		return
	var base_freq := (_eng_rpm / 60.0) * 2.0
	var sr := _eng_sample_rate
	for _i in range(avail):
		var j := 1.0 + sin(Time.get_ticks_msec() * 0.045) * 0.14 * _eng_jitter
		_eng_phase = fmod(_eng_phase + (base_freq * j) / sr, 1.0)
		var fund := sin(_eng_phase * TAU)
		var h2 := sin(_eng_phase * TAU * 2.0) * (0.36 + 0.36 * _eng_throttle)
		var h3 := sin(_eng_phase * TAU * 3.0) * (0.15 + 0.28 * _eng_throttle)
		var sample := (fund * 0.45 + h2 + h3) * (0.16 + 0.23 * _eng_throttle)

		if _eng_boost > 0.08:
			_eng_turbo_phase = fmod(_eng_turbo_phase + (2200.0 + _eng_boost * 2600.0) / sr, 1.0)
			sample += sin(_eng_turbo_phase * TAU) * _eng_boost * 0.07

		if _eng_slip > 0.08:
			var noise := randf_range(-1.0, 1.0)
			sample += noise * _eng_slip * 0.16

		sample = clampf(sample, -0.85, 0.85)
		_eng_playback.push_frame(Vector2(sample, sample))
