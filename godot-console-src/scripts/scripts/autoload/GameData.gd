extends Node

var campaign: Dictionary = {}
var parking: Dictionary = {}
var touge: Dictionary = {}
var garage_data: Dictionary = {}
var academy: Dictionary = {}

var cases_by_id: Dictionary = {}
var tools_by_id: Dictionary = {}
var upgrades_by_id: Dictionary = {}
var parking_slots_by_id: Dictionary = {}
var study_modules_by_id: Dictionary = {}
var vehicles_by_id: Dictionary = {}
var challenges_by_id: Dictionary = {}
var touge_tracks_by_id: Dictionary = {}
var drift_tracks_by_id: Dictionary = {}
var rivals_by_id: Dictionary = {}
var project_cars_by_id: Dictionary = {}
var mentor_classes_by_id: Dictionary = {}
var parts_by_id: Dictionary = {}
var ordered_case_ids: Array[String] = []

var _texture_cache: Dictionary = {}

const BAY_PATHS := {
	"volvo": "res://assets/anime/bays/volvo_245_bay.webp",
	"mazda": "res://assets/anime/bays/mazda_3_bay.webp",
	"chassis": "res://assets/anime/bays/chassis_bay.webp",
	"turbo": "res://assets/anime/bays/turbo_bay.webp",
	"compact": "res://assets/anime/bays/compact_bay.webp",
}

const SCENE_PATHS := {
	"titleHero": "res://assets/anime/scenes/title_hero.webp",
	"workshopDesk": "res://assets/anime/scenes/workshop_desk.webp",
}

const MENTOR_PATHS := {
	"idle": "res://assets/anime/chars/mentor_idle.webp",
	"point": "res://assets/anime/chars/mentor_point.webp",
	"warn": "res://assets/anime/chars/mentor_warn.webp",
	"proud": "res://assets/anime/chars/mentor_proud.webp",
}

func _ready() -> void:
	campaign = _load_json("res://data/campaign.json")
	parking = _load_json("res://data/parking.json")
	touge = _load_json("res://data/touge.json")
	garage_data = _load_json("res://data/garage.json")
	academy = _load_json("res://data/academy.json")
	_index_all()

func _load_json(path: String) -> Dictionary:
	if not FileAccess.file_exists(path):
		push_error("GameData missing JSON: " + path)
		return {}
	var text := FileAccess.get_file_as_string(path)
	var parsed: Variant = JSON.parse_string(text)
	if typeof(parsed) != TYPE_DICTIONARY:
		push_error("GameData invalid JSON object: " + path)
		return {}
	return parsed

func _index_all() -> void:
	for c in campaign.get("cases", []):
		cases_by_id[str(c.get("id", ""))] = c
	for t in campaign.get("tools", []):
		tools_by_id[str(t.get("id", ""))] = t
	for u in campaign.get("upgrades", []):
		upgrades_by_id[str(u.get("id", ""))] = u
	for s in campaign.get("parkingSlots", []):
		parking_slots_by_id[str(s.get("id", ""))] = s
	for m in campaign.get("studyModules", []):
		study_modules_by_id[str(m.get("id", ""))] = m
	for v in parking.get("vehicles", []):
		vehicles_by_id[str(v.get("id", ""))] = v
	for ch in parking.get("challenges", []):
		challenges_by_id[str(ch.get("id", ""))] = ch
	for tr in touge.get("tougeTracks", []):
		touge_tracks_by_id[str(tr.get("id", ""))] = tr
	for dr in touge.get("driftTracks", []):
		drift_tracks_by_id[str(dr.get("id", ""))] = dr
	for rv in touge.get("rivals", []):
		rivals_by_id[str(rv.get("id", ""))] = rv
	for pc in garage_data.get("projectCars", []):
		project_cars_by_id[str(pc.get("id", ""))] = pc
	for mc in academy.get("mentorClasses", []):
		mentor_classes_by_id[str(mc.get("id", ""))] = mc
	for pa in academy.get("partsAtlas", []):
		parts_by_id[str(pa.get("id", ""))] = pa

	ordered_case_ids.clear()
	var tier_order: Dictionary = campaign.get("tierOrder", {})
	for key in ["tier1", "tier2", "tier3"]:
		for cid in tier_order.get(key, []):
			var s := str(cid)
			if cases_by_id.has(s) and not ordered_case_ids.has(s):
				ordered_case_ids.append(s)
	for cid in cases_by_id.keys():
		var ks := str(cid)
		if not ordered_case_ids.has(ks):
			ordered_case_ids.append(ks)

func get_texture(path: String) -> Texture2D:
	if path.is_empty():
		return null
	if _texture_cache.has(path):
		return _texture_cache[path]
	var tex: Texture2D = null
	if ResourceLoader.exists(path):
		var res := ResourceLoader.load(path)
		if res is Texture2D:
			tex = res
	if tex == null and FileAccess.file_exists(path):
		var img := Image.load_from_file(ProjectSettings.globalize_path(path))
		if img != null and not img.is_empty():
			tex = ImageTexture.create_from_image(img)
	_texture_cache[path] = tex
	return tex

func get_bay_texture(bay_key: String) -> Texture2D:
	return get_texture(BAY_PATHS.get(bay_key, BAY_PATHS["mazda"]))

func get_scene_texture(scene_key: String) -> Texture2D:
	return get_texture(SCENE_PATHS.get(scene_key, SCENE_PATHS["workshopDesk"]))

func get_mentor_texture(mood: String = "idle") -> Texture2D:
	return get_texture(MENTOR_PATHS.get(mood, MENTOR_PATHS["idle"]))

func get_client_texture(client_id: String) -> Texture2D:
	var mapped := client_id
	if client_id == "client_valeria":
		mapped = "client_camila"
	var p := "res://assets/anime/chars/%s.webp" % mapped
	var tex := get_texture(p)
	if tex == null:
		tex = get_texture("res://assets/anime/chars/client_martin.webp")
	return tex

func get_tool_texture(tool_id: String) -> Texture2D:
	return get_texture("res://assets/anime/tools/%s.webp" % tool_id)

func get_car_texture(sprite_key: String) -> Texture2D:
	var p := "res://assets/anime/cars/%s.webp" % sprite_key
	var tex := get_texture(p)
	if tex == null:
		tex = get_texture("res://assets/anime/cars/mazda3_sedan.webp")
	return tex

func get_case(case_id: String) -> Dictionary:
	return cases_by_id.get(case_id, {})

func get_tool(tool_id: String) -> Dictionary:
	return tools_by_id.get(tool_id, {})

func get_upgrade(upgrade_id: String) -> Dictionary:
	return upgrades_by_id.get(upgrade_id, {})

func get_parking_slot(slot_id: String) -> Dictionary:
	return parking_slots_by_id.get(slot_id, {})

func get_parking_challenge(challenge_id: String) -> Dictionary:
	if challenges_by_id.has(challenge_id):
		return challenges_by_id[challenge_id]
	var arr: Array = parking.get("challenges", [])
	return arr[0] if arr.size() > 0 else {}

func get_vehicle(vehicle_id: String) -> Dictionary:
	if vehicles_by_id.has(vehicle_id):
		return vehicles_by_id[vehicle_id]
	var arr: Array = parking.get("vehicles", [])
	return arr[0] if arr.size() > 0 else {}

func get_track(track_id: String) -> Dictionary:
	if touge_tracks_by_id.has(track_id):
		return touge_tracks_by_id[track_id]
	if drift_tracks_by_id.has(track_id):
		return drift_tracks_by_id[track_id]
	var arr: Array = touge.get("tougeTracks", [])
	return arr[0] if arr.size() > 0 else {}

func get_rival(rival_id: String) -> Dictionary:
	return rivals_by_id.get(rival_id, {})

func get_project_car(car_id: String) -> Dictionary:
	if project_cars_by_id.has(car_id):
		return project_cars_by_id[car_id]
	var arr: Array = garage_data.get("projectCars", [])
	return arr[0] if arr.size() > 0 else {}

func get_mentor_class(class_id: String) -> Dictionary:
	return mentor_classes_by_id.get(class_id, {})

func get_part(part_id: String) -> Dictionary:
	return parts_by_id.get(part_id, {})

func get_all_mentor_classes() -> Array:
	return academy.get("mentorClasses", [])

func get_all_parts() -> Array:
	return academy.get("partsAtlas", [])

func get_atlas_categories() -> Array:
	return academy.get("atlasCategories", [])

func get_safety_rules() -> Array:
	return academy.get("safetyRules", [])

func get_incompatible_fluids() -> Array:
	return academy.get("incompatibleFluids", [])

func get_case_tier_info(case_id: String) -> Dictionary:
	var to: Dictionary = campaign.get("tierOrder", {})
	if case_id in to.get("tier1", []):
		return {"tier": 1, "label": "NIVEL 1 · FUNDAMENTOS", "color": Color(0.267, 0.867, 0.553)}
	if case_id in to.get("tier2", []):
		return {"tier": 2, "label": "NIVEL 2 · ELECTRÓNICA & TURBO", "color": Color(0.275, 0.835, 1.0)}
	return {"tier": 3, "label": "NIVEL 3 · MAESTRO ANTI-ESTAFAS", "color": Color(0.965, 0.737, 0.145)}

func get_paint_cfg(paint_id: String) -> Dictionary:
	for p in garage_data.get("visualCatalog", {}).get("paints", []):
		if str(p.get("id", "")) == paint_id:
			return p
	return {"id": "factory", "targetHue": null}

func get_rim_cfg(rim_id: String) -> Dictionary:
	for r in garage_data.get("visualCatalog", {}).get("rims", []):
		if str(r.get("id", "")) == rim_id:
			return r
	return {"id": "oem", "rimCol": "#9CA3AF", "spokeStyle": "oem"}

func get_caliper_cfg(cal_id: String) -> Dictionary:
	for c in garage_data.get("visualCatalog", {}).get("calipers", []):
		if str(c.get("id", "")) == cal_id:
			return c
	return {"id": "silver", "color": "#9CA3AF"}

func get_all_cases() -> Array:
	return campaign.get("cases", [])

func get_all_tools() -> Array:
	return campaign.get("tools", [])

func get_all_upgrades() -> Array:
	return campaign.get("upgrades", [])

func get_all_project_cars() -> Array:
	return garage_data.get("projectCars", [])

func get_all_touge_tracks() -> Array:
	return touge.get("tougeTracks", [])

func get_all_drift_tracks() -> Array:
	return touge.get("driftTracks", [])

func get_all_rivals() -> Array:
	return touge.get("rivals", [])

func compute_car_pp(power_hp: float, torque_nm: float, mass_kg: float, mu: float, brake_decel: float, turn_resp: float) -> int:
	var pw_score := (power_hp / maxf(650.0, mass_kg)) * 1450.0
	var tq_score := (torque_nm / maxf(650.0, mass_kg)) * 420.0
	var grip_score := (mu - 0.85) * 340.0
	var chassis_score := (brake_decel - 7.8) * 22.0 + (turn_resp - 6.0) * 14.0
	return clampi(int(round(145.0 + pw_score + tq_score + grip_score + chassis_score)), 280, 799)

func compute_effective_car_spec(car_id: String, garage_state: Dictionary) -> Dictionary:
	var base := get_project_car(car_id)
	if base.is_empty():
		return {}
	var configs: Dictionary = garage_state.get("car_configs", {})
	var cfg: Dictionary = configs.get(car_id, {})
	var upg: Dictionary = cfg.get("upgrades", {})
	var fine: Dictionary = cfg.get("fine_tune", garage_data.get("fineTuneDefaults", {}))

	var power_hp: float = float(base.get("basePowerHp", 150.0))
	var torque_nm: float = float(base.get("baseTorqueNm", 190.0))
	var mass_kg: float = float(base.get("baseMassKg", 1300.0))
	var mu: float = float(base.get("baseMu", 0.93))
	var brake_decel: float = float(base.get("baseBrakeDecel", 8.5))
	var fade_temp: float = float(base.get("baseFadeTempC", 240.0))
	var cool_mul: float = 1.0
	var turn_resp: float = float(base.get("baseTurnResponse", 7.0))
	var redline: float = float(base.get("baseRedlineRpm", 6500.0))
	var lsd_level: float = 0.0
	var crest_stab: float = 0.0
	var low_tq_boost: float = 0.0
	var dt := str(base.get("drivetrain", "fwd"))
	var oversteer_bias: float = 0.26 if dt == "rwd" else (0.06 if dt == "awd" else -0.10)

	# Apply real UPGRADE_CATEGORIES tiers (tiers OR levels supported!)
	for cat in garage_data.get("upgradeCategories", []):
		var cid := str(cat.get("id", ""))
		var lvl := int(upg.get(cid, 0))
		var tiers: Array = cat.get("tiers", cat.get("levels", []))
		if lvl >= 0 and lvl < tiers.size():
			var td: Dictionary = tiers[lvl]
			var hp_mul := float(td.get("hpMul", 1.0))
			power_hp *= hp_mul
			torque_nm *= lerpf(1.0, hp_mul, 0.85)
			power_hp *= 1.0 + float(td.get("powerPct", 0.0)) / 100.0
			torque_nm *= 1.0 + float(td.get("torquePct", 0.0)) / 100.0
			power_hp += float(td.get("powerAdd", 0.0))
			torque_nm += float(td.get("torqueAdd", 0.0))
			redline += float(td.get("redlineAdd", 0.0))
			low_tq_boost += float(td.get("lowTorqueBoost", 0.0))
			mass_kg -= float(td.get("massCutKg", 0.0))
			mass_kg += float(td.get("massDelta", 0.0))
			mu += float(td.get("muAdd", 0.0))
			brake_decel += float(td.get("brakeAdd", 0.0))
			fade_temp += float(td.get("fadeAddC", td.get("fadeTempAdd", 0.0)))
			cool_mul *= float(td.get("coolMul", 1.0))
			turn_resp += float(td.get("turnAdd", 0.0))
			crest_stab += float(td.get("crestStab", 0.0))
			lsd_level = maxf(lsd_level, float(td.get("lsdLevel", 0.0)))
			oversteer_bias += float(td.get("oversteerDelta", 0.0))

	# Engine character (balanced_oem / itb_highrev / big_turbo / supercharger_mid)
	var eng_id := str(cfg.get("engine_char", "balanced_oem"))
	if eng_id == "stock_na":
		eng_id = "balanced_oem"
	var low_mul := 1.0 + low_tq_boost
	var mid_mul := 1.0 + low_tq_boost * 0.5
	var high_mul := 1.0
	var turbo_lag := 0.0
	var has_whistle := false
	for ec in garage_data.get("engineCharacters", []):
		if str(ec.get("id", "")) == eng_id:
			low_mul *= float(ec.get("lowTorqueMul", 1.0))
			mid_mul *= float(ec.get("midTorqueMul", 1.0))
			high_mul *= float(ec.get("highPowerMul", 1.0))
			redline += float(ec.get("redlineDelta", 0.0))
			turbo_lag = float(ec.get("turboLagSec", 0.0))
			has_whistle = bool(ec.get("hasTurboWhistle", false))
			break

	# Fine tune sliders
	var boost_pct := float(fine.get("boostMapPct", 0.0))
	var brake_bias := float(fine.get("brakeBiasPct", 60.0))
	var tire_psi := float(fine.get("tirePsi", 31.0))
	var stiffness := float(fine.get("suspStiffness", 3.0))

	power_hp *= high_mul * (1.0 + boost_pct * 0.008)
	torque_nm *= mid_mul * (1.0 + boost_pct * 0.01)
	fade_temp -= maxf(0.0, boost_pct) * 1.4
	var psi_diff := absf(tire_psi - 30.5)
	mu += clampf(0.03 - psi_diff * 0.008, -0.05, 0.03)
	turn_resp += (tire_psi - 30.0) * 0.10 + (stiffness - 3.0) * 0.45
	oversteer_bias += (60.0 - brake_bias) * 0.025 + lsd_level * (0.12 if dt == "rwd" else 0.04)

	var bal_id := str(cfg.get("balance", "neutral"))
	for b in garage_data.get("setupPresets", {}).get("balance", []):
		if str(b.get("id", "")) == bal_id:
			oversteer_bias += float(b.get("oversteerDelta", 0.0))
			turn_resp += float(b.get("turnAdd", 0.0))
			break

	var ratio_scale := 1.0
	var accel_mul := 1.0 + lsd_level * 0.07
	var fd_id := str(cfg.get("final_drive", "balanced"))
	for f in garage_data.get("setupPresets", {}).get("finalDrive", []):
		if str(f.get("id", "")) == fd_id:
			ratio_scale = float(f.get("ratioScale", 1.0))
			accel_mul *= float(f.get("accelMul", 1.0))
			break

	var base_gears: Array = base.get("baseGearMaxKmh", [44, 76, 110, 142, 174, 205])
	var gear_max_kmh: Array[float] = []
	for g in base_gears:
		gear_max_kmh.append(float(g) * ratio_scale)

	var p_to_w := power_hp / maxf(700.0, mass_kg)
	var peak_accel := clampf(p_to_w * 42.0 * accel_mul, 3.2, 11.2)
	var zero_to_100 := clampf(10.6 / maxf(0.5, peak_accel / 4.8), 3.1, 14.0)
	var pp := compute_car_pp(power_hp, torque_nm, mass_kg, mu, brake_decel, turn_resp)

	# Normalize visual dict keys seamlessly
	var raw_vis: Dictionary = cfg.get("visual", {}).duplicate(true)
	var vis := {
		"paint": str(raw_vis.get("paint", raw_vis.get("paintId", "factory"))),
		"rims": str(raw_vis.get("rims", raw_vis.get("rimsId", "oem"))),
		"calipers": str(raw_vis.get("calipers", raw_vis.get("caliperId", "silver"))),
		"headlights": str(raw_vis.get("headlights", raw_vis.get("headlightId", "warm_oem"))),
		"exhaustAero": str(raw_vis.get("exhaustAero", raw_vis.get("exhaustAeroId", "oem"))),
	}

	var spec := base.duplicate(true)
	spec["pp"] = pp
	spec["powerHp"] = roundf(power_hp)
	spec["torqueNm"] = roundf(torque_nm)
	spec["massKg"] = roundf(mass_kg)
	spec["mu"] = snappedf(mu, 0.01)
	spec["brakeDecel"] = snappedf(brake_decel, 0.1)
	spec["fadeTempC"] = roundf(fade_temp)
	spec["coolMul"] = cool_mul
	spec["turnResponse"] = snappedf(turn_resp, 0.1)
	spec["redlineRpm"] = roundf(redline)
	spec["lowTorqueMul"] = low_mul
	spec["midTorqueMul"] = mid_mul
	spec["highPowerMul"] = high_mul
	spec["turboLagSec"] = turbo_lag
	spec["hasTurboWhistle"] = has_whistle
	spec["lsdLevel"] = lsd_level
	spec["crestStab"] = crest_stab
	spec["gearMaxKmh"] = gear_max_kmh
	spec["peakAccelMs2"] = peak_accel
	spec["zeroTo100"] = snappedf(zero_to_100, 0.1)
	spec["oversteerBias"] = oversteer_bias
	spec["visual"] = vis
	spec["boostMapPct"] = boost_pct
	spec["brakeBiasPct"] = brake_bias
	spec["tirePsi"] = tire_psi
	spec["suspStiffness"] = stiffness
	spec["engineChar"] = eng_id
	spec["balance"] = bal_id
	spec["finalDrive"] = fd_id
	return spec

func evaluate_torque_at_rpm(rpm: float, spec: Dictionary) -> float:
	var idle := float(spec.get("idleRpm", 800.0))
	var redline := float(spec.get("redlineRpm", 6500.0))
	var peak_lo := float(spec.get("torquePeakLow", 3000.0))
	var peak_hi := float(spec.get("torquePeakHigh", 5400.0))
	var base_tq := float(spec.get("torqueNm", 200.0))
	var low_mul := float(spec.get("lowTorqueMul", 1.0))
	var mid_mul := float(spec.get("midTorqueMul", 1.0))
	var high_mul := float(spec.get("highPowerMul", 1.0))

	var u := clampf((rpm - idle) / maxf(1000.0, redline - idle), 0.0, 1.0)
	var shape := 0.62
	if rpm < peak_lo:
		var t := clampf((rpm - idle) / maxf(400.0, peak_lo - idle), 0.0, 1.0)
		shape = lerpf(0.58, 1.0, smoothstep(0.0, 1.0, t)) * low_mul
	elif rpm <= peak_hi:
		var t2 := (rpm - peak_lo) / maxf(400.0, peak_hi - peak_lo)
		shape = (1.0 + 0.06 * sin(t2 * PI)) * mid_mul
	else:
		var t3 := clampf((rpm - peak_hi) / maxf(400.0, redline - peak_hi), 0.0, 1.0)
		shape = lerpf(0.98, 0.78, t3) * high_mul
	return maxf(25.0, base_tq * clampf(shape, 0.45, 1.55) * (0.96 + 0.08 * u))

func compute_dyno_curve(spec: Dictionary, steps: int = 28) -> Array:
	var idle := float(spec.get("idleRpm", 800.0))
	var redline := float(spec.get("redlineRpm", 6500.0))
	var pts: Array = []
	for i in range(steps + 1):
		var rpm := lerpf(idle + 200.0, redline, float(i) / float(steps))
		var tq := evaluate_torque_at_rpm(rpm, spec)
		var hp := (tq * rpm) / 7023.5
		pts.append({"rpm": rpm, "torque": tq, "hp": hp})
	return pts
