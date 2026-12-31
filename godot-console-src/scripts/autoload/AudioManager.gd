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

# Continuous organic combustion engine + tire synthesizer
# IMPORTANT FOR WEBAUDIO: engine_player stays playing and pushes pure silence (0,0) when inactive
# so WebAudio's AudioWorklet ring buffer NEVER repeats a stuck non-zero buzz!
var _engine_active: bool = false
var _engine_watchdog: float = 0.0
var _eng_gain: float = 0.0
var _eng_phase: float = 0.0
var _eng_sub_phase: float = 0.0
var _eng_turbo_phase: float = 0.0
var _eng_tire_p1: float = 0.0
var _eng_tire_p2: float = 0.0
var _eng_whine_phase: float = 0.0
var _eng_lp1: float = 0.0
var _eng_lp2: float = 0.0
var _eng_burble_env: float = 0.0
var _eng_limiter_t: float = 0.0

var _eng_rpm: float = 820.0
var _eng_target_rpm: float = 820.0
var _eng_redline: float = 6500.0
var _eng_throttle: float = 0.0
var _eng_prev_throttle: float = 0.0
var _eng_slip: float = 0.0
var _eng_boost: float = 0.0
var _eng_jitter: float = 0.0
var _eng_reversing: bool = false
var _eng_sample_rate: float = 22050.0
var _eng_playback: AudioStreamGeneratorPlayback = null

var _tone_queue: Array[Dictionary] = []
var _tone_phase: float = 0.0
var _tone_lp: float = 0.0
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
	eng_gen.buffer_length = 0.10
	engine_player.stream = eng_gen
	engine_player.volume_db = -80.0 if _sfx_vol <= 0.005 else linear_to_db(_sfx_vol * 0.52)
	add_child(engine_player)
	engine_player.play()
	var epb := engine_player.get_stream_playback()
	if epb is AudioStreamGeneratorPlayback:
		_eng_playback = epb

	synth_sfx_player = AudioStreamPlayer.new()
	var tone_gen := AudioStreamGenerator.new()
	tone_gen.mix_rate = 22050.0
	tone_gen.buffer_length = 0.14
	synth_sfx_player.stream = tone_gen
	synth_sfx_player.volume_db = -80.0 if _sfx_vol <= 0.005 else linear_to_db(_sfx_vol * 0.55)
	add_child(synth_sfx_player)
	synth_sfx_player.play()
	var pb := synth_sfx_player.get_stream_playback()
	if pb is AudioStreamGeneratorPlayback:
		_tone_playback = pb

	_play_current_track()

func _process(delta: float) -> void:
	# Watchdog: if no active driving/workbench scene updated the engine recently, auto-decay slip/throttle & mute cleanly!
	if _engine_active:
		_engine_watchdog -= delta
		if _engine_watchdog <= 0.0:
			_eng_slip = move_toward(_eng_slip, 0.0, delta * 6.0)
			_eng_throttle = move_toward(_eng_throttle, 0.0, delta * 4.0)
			_eng_boost = move_toward(_eng_boost, 0.0, delta * 5.0)
			if _engine_watchdog < -0.65:
				_engine_active = false

	_fill_engine_buffer(delta)
	_fill_tone_buffer()

func _play_current_track() -> void:
	if not _music_enabled:
		music_player.stop()
		track_changed.emit(get_current_track_title(), false)
		return
	var entry: Dictionary = MUSIC_PLAYLIST[_track_idx % MUSIC_PLAYLIST.size()]
	var path: String = str(entry["path"])
	if ResourceLoader.exists(path):
		var stream := ResourceLoader.load(path)
		if stream is AudioStream:
			music_player.stream = stream
			music_player.volume_db = -80.0 if _music_vol <= 0.005 else linear_to_db(_music_vol)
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
	var db: float = -80.0 if _sfx_vol <= 0.005 else linear_to_db(_sfx_vol)
	for p in sfx_pool:
		p.volume_db = db
	engine_player.volume_db = -80.0 if _sfx_vol <= 0.005 else linear_to_db(_sfx_vol * 0.52)
	synth_sfx_player.volume_db = -80.0 if _sfx_vol <= 0.005 else linear_to_db(_sfx_vol * 0.55)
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
	var p: AudioStreamPlayer = sfx_pool[_sfx_cursor % sfx_pool.size()]
	_sfx_cursor += 1
	p.stop()
	p.stream = stream
	p.pitch_scale = clampf(pitch, 0.5, 2.0)
	p.volume_db = linear_to_db(maxf(0.001, _sfx_vol * vol_mul))
	p.play()

func play_metal_hit(strength: float = 0.8) -> void:
	# Immediately silence tire screech on impact so crash audio is clean and punchy!
	_eng_slip = 0.0
	play_sfx("res://assets/audio/sfx/impactMetal_heavy_000.ogg", randf_range(0.88, 1.10), clampf(strength, 0.25, 0.92))

func play_gear_shift(is_reverse: bool = false) -> void:
	_queue_tone(190.0 if is_reverse else 245.0, 0.028, 0.16, "tri")
	_queue_tone(135.0 if is_reverse else 320.0, 0.032, 0.12, "sine")

func play_steam_hiss() -> void:
	play_sfx("res://assets/audio/sfx/spray_hiss.ogg", randf_range(0.95, 1.08), 0.85)

func play_bov_pssh() -> void:
	play_sfx("res://assets/audio/sfx/spray_hiss.ogg", randf_range(1.42, 1.65), 0.58)
	_queue_tone(2450.0, 0.045, 0.09, "sine")

func play_paper_flip() -> void:
	play_sfx("res://assets/audio/sfx/swing_whoosh.ogg", randf_range(1.35, 1.55), 0.35)

func play_stamp_slam(success: bool) -> void:
	if success:
		play_sfx("res://assets/audio/sfx/shield_slam.ogg", 1.12, 0.80)
		_queue_tone(523.25, 0.09, 0.20, "tri")
		_queue_tone(659.25, 0.09, 0.20, "tri")
		_queue_tone(783.99, 0.22, 0.22, "tri")
	else:
		play_sfx("res://assets/audio/sfx/knuckles_hit.ogg", 0.78, 0.88)
		_queue_tone(180.0, 0.14, 0.22, "tri")
		_queue_tone(132.0, 0.20, 0.22, "tri")

func play_backfire() -> void:
	play_sfx("res://assets/audio/sfx/skate_pop.ogg", randf_range(0.70, 0.92), 0.76)

func play_ui_hover() -> void:
	if _tone_queue.size() < 2:
		_queue_tone(1040.0, 0.012, 0.038, "sine")

func play_ui_click() -> void:
	_queue_tone(680.0, 0.026, 0.12, "sine")

func play_countdown_beep(is_go: bool = false) -> void:
	if is_go:
		_queue_tone(880.0, 0.24, 0.22, "tri")
	else:
		_queue_tone(440.0, 0.11, 0.19, "tri")

func play_trophy_chime() -> void:
	_queue_tone(659.25, 0.08, 0.20, "sine")
	_queue_tone(830.61, 0.08, 0.20, "sine")
	_queue_tone(987.77, 0.10, 0.22, "sine")
	_queue_tone(1318.51, 0.30, 0.24, "sine")

func play_voice_blip(pitch: float = 330.0) -> void:
	_queue_tone(pitch * randf_range(0.94, 1.06), 0.024, 0.048, "tri")

func play_multimeter_beep() -> void:
	_queue_tone(1860.0, 0.075, 0.12, "sine")

func play_radar_beep(urgency: float) -> void:
	var freq: float = lerpf(580.0, 1380.0, clampf(urgency, 0.0, 1.0))
	_queue_tone(freq, 0.048, 0.11, "sine")

func play_error_buzz() -> void:
	_queue_tone(165.0, 0.12, 0.17, "tri")
	_queue_tone(130.0, 0.14, 0.16, "tri")

func play_success_chime() -> void:
	_queue_tone(587.33, 0.09, 0.19, "sine")
	_queue_tone(880.0, 0.22, 0.21, "sine")

func _queue_tone(freq: float, dur: float, amp: float, wave: String) -> void:
	if _sfx_vol <= 0.01 or _tone_playback == null:
		return
	if _tone_queue.size() > 8:
		_tone_queue.pop_front()
	var safe_dur: float = clampf(dur, 0.008, 0.40)
	_tone_queue.append({"freq": freq, "rem": safe_dur, "dur": safe_dur, "amp": amp, "wave": wave})

func _fill_tone_buffer() -> void:
	if _tone_playback == null:
		if synth_sfx_player != null and synth_sfx_player.playing:
			var pb := synth_sfx_player.get_stream_playback()
			if pb is AudioStreamGeneratorPlayback:
				_tone_playback = pb
		if _tone_playback == null:
			return
	var avail: int = _tone_playback.get_frames_available()
	if avail <= 0:
		return
	var sr: float = 22050.0
	for _i in range(avail):
		var s: float = 0.0
		if _tone_queue.size() > 0:
			var t: Dictionary = _tone_queue[0]
			var freq: float = float(t["freq"])
			var rem: float = float(t["rem"])
			var dur: float = float(t["dur"])
			# Smooth attack & exponential release envelope prevents clicks!
			var prog: float = 1.0 - clampf(rem / maxf(0.008, dur), 0.0, 1.0)
			var attack: float = clampf(prog / 0.12, 0.0, 1.0)
			var release: float = clampf(rem / maxf(0.008, dur), 0.0, 1.0)
			var env: float = attack * release
			_tone_phase = fmod(_tone_phase + freq / sr, 1.0)
			var w: String = str(t["wave"])
			var osc: float = 0.0
			if w == "sine":
				osc = sin(_tone_phase * TAU)
			elif w == "tri":
				osc = 1.0 - 4.0 * absf(_tone_phase - 0.5)
			elif w == "square":
				osc = 0.65 if _tone_phase < 0.5 else -0.65
			else:
				osc = _tone_phase * 2.0 - 1.0
			s = osc * float(t["amp"]) * env
			rem -= 1.0 / sr
			if rem <= 0.0:
				_tone_queue.pop_front()
			else:
				t["rem"] = rem
		# Gentle smoothing filter removes harsh digital aliasing
		_tone_lp += (s - _tone_lp) * 0.45
		_tone_playback.push_frame(Vector2(_tone_lp, _tone_lp))

func start_engine() -> void:
	_engine_active = true
	_engine_watchdog = 1.2
	if engine_player != null and not engine_player.playing:
		engine_player.play()
	if _eng_playback == null and engine_player != null:
		var pb := engine_player.get_stream_playback()
		if pb is AudioStreamGeneratorPlayback:
			_eng_playback = pb

func stop_engine() -> void:
	_engine_active = false
	_eng_throttle = 0.0
	_eng_slip = 0.0
	_eng_boost = 0.0
	_eng_jitter = 0.0
	_eng_burble_env = 0.0
	_eng_reversing = false

func silence_all_sfx() -> void:
	stop_engine()
	_tone_queue.clear()
	for p in sfx_pool:
		p.stop()

func update_engine(rpm: float, throttle: float, slip: float = 0.0, boost: float = 0.0, jitter: float = 0.0, redline: float = 6500.0, is_reversing: bool = false) -> void:
	if not _engine_active:
		_engine_active = true
	_engine_watchdog = 0.45
	_eng_target_rpm = clampf(rpm, 620.0, 9600.0)
	_eng_redline = maxf(4500.0, redline)
	if _eng_prev_throttle > 0.45 and throttle < 0.12 and rpm > 2400.0:
		_eng_burble_env = 0.65
	_eng_prev_throttle = throttle
	_eng_throttle = clampf(throttle, 0.0, 1.0)
	_eng_slip = clampf(slip, 0.0, 1.0)
	_eng_boost = clampf(boost, 0.0, 1.0)
	_eng_jitter = clampf(jitter, 0.0, 1.0)
	_eng_reversing = is_reversing

func _fill_engine_buffer(delta: float) -> void:
	if _eng_playback == null:
		if engine_player != null and engine_player.playing:
			var pb := engine_player.get_stream_playback()
			if pb is AudioStreamGeneratorPlayback:
				_eng_playback = pb
		if _eng_playback == null:
			return

	var avail: int = _eng_playback.get_frames_available()
	if avail <= 0:
		return

	_eng_burble_env = move_toward(_eng_burble_env, 0.0, delta * 1.4)
	var target_gain: float = 1.0 if (_engine_active and _sfx_vol > 0.01) else 0.0
	var sr: float = _eng_sample_rate

	for _i in range(avail):
		_eng_gain = move_toward(_eng_gain, target_gain, 1.0 / (sr * 0.05))
		if _eng_gain <= 0.0005:
			_eng_lp1 = 0.0
			_eng_lp2 = 0.0
			_eng_playback.push_frame(Vector2.ZERO)
			continue

		_eng_rpm = lerpf(_eng_rpm, _eng_target_rpm, 0.004)
		# Rev limiter fuel-cut stutter near redline!
		var limiter_mul: float = 1.0
		if _eng_rpm >= _eng_redline * 0.985 and _eng_throttle > 0.4:
			_eng_limiter_t += 1.0 / sr
			if fmod(_eng_limiter_t, 0.068) < 0.030:
				limiter_mul = 0.18

		var jit: float = 1.0 + sin(_eng_phase * 0.25 + Time.get_ticks_msec() * 0.028) * 0.13 * _eng_jitter
		var fire_freq: float = (_eng_rpm / 60.0) * 2.0 * jit # 4-stroke 4-cyl firing rate
		_eng_phase = fmod(_eng_phase + fire_freq / sr, 1.0)
		_eng_sub_phase = fmod(_eng_sub_phase + (fire_freq * 0.5) / sr, 1.0)

		# Warm asymmetric combustion pulse + sub-harmonic exhaust thump + intake rasp
		var p_rad: float = _eng_phase * TAU
		var sub_thump: float = sin(_eng_sub_phase * TAU) * 0.34
		var cyl_pulse: float = sin(p_rad) * 0.52 + sin(p_rad * 2.0 + 0.45) * (0.34 + 0.32 * _eng_throttle) + sin(p_rad * 3.0 + 0.9) * (0.15 + 0.26 * _eng_throttle) + sin(p_rad * 4.0) * (0.06 + 0.14 * _eng_throttle)
		var intake_air: float = randf_range(-1.0, 1.0) * (0.03 + 0.10 * _eng_throttle * (_eng_rpm / 6500.0))

		# Deceleration exhaust burble crackles
		var burble: float = 0.0
		if _eng_burble_env > 0.05:
			var pop_gate: float = 1.0 if sin(_eng_sub_phase * TAU * 3.7) > 0.86 else 0.0
			burble = randf_range(-0.5, 0.5) * pop_gate * _eng_burble_env * 0.42

		var raw_eng: float = (sub_thump + cyl_pulse + intake_air) * (0.17 + 0.22 * _eng_throttle) * limiter_mul + burble

		# 2-pole Dynamic Low-Pass Filter: deep warm idle -> bright open-throttle roar!
		var rpm_u: float = clampf((_eng_rpm - 750.0) / 6200.0, 0.0, 1.0)
		var alpha: float = clampf(0.055 + rpm_u * 0.24 + _eng_throttle * 0.22, 0.04, 0.62)
		_eng_lp1 += (raw_eng - _eng_lp1) * alpha
		_eng_lp2 += (_eng_lp1 - _eng_lp2) * alpha
		var sample: float = _eng_lp2 * 1.45

		# Straight-cut reverse gear whine when backing up!
		if _eng_reversing and _eng_rpm > 900.0:
			var rev_freq: float = 340.0 + (_eng_rpm - 800.0) * 0.42
			_eng_whine_phase = fmod(_eng_whine_phase + rev_freq / sr, 1.0)
			sample += sin(_eng_whine_phase * TAU) * 0.045

		# Turbo compressor spool whistle
		if _eng_boost > 0.08:
			_eng_turbo_phase = fmod(_eng_turbo_phase + (1950.0 + _eng_boost * 2350.0) / sr, 1.0)
			sample += sin(_eng_turbo_phase * TAU) * _eng_boost * 0.048

		# Band-limited realistic rubber tire squeal (dual resonant pitch + friction texture, NOT raw static!)
		if _eng_slip > 0.08:
			var sq1_f: float = 790.0 + _eng_slip * 190.0
			var sq2_f: float = 1230.0 - _eng_slip * 110.0
			_eng_tire_p1 = fmod(_eng_tire_p1 + sq1_f / sr, 1.0)
			_eng_tire_p2 = fmod(_eng_tire_p2 + sq2_f / sr, 1.0)
			var rubber_tone: float = sin(_eng_tire_p1 * TAU) * 0.55 + sin(_eng_tire_p2 * TAU) * 0.35
			var scuff: float = randf_range(-0.35, 0.35)
			sample += (rubber_tone * (0.65 + scuff) + scuff * 0.35) * _eng_slip * 0.13

		sample = clampf(sample * _eng_gain, -0.82, 0.82)
		_eng_playback.push_frame(Vector2(sample, sample))
