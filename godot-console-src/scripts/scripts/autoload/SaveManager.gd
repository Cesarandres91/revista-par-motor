extends Node

signal state_changed
signal trophy_unlocked(trophy: Dictionary)

const SAVE_PATH := "user://par_motor_save.json"

const TROPHY_CATALOG := [
	{"id": "first_honest", "tier": "bronze", "title": "Mecánico Honesto", "desc": "Resuelve tu primer caso sin vender humo ni piezas innecesarias."},
	{"id": "scam_buster", "tier": "silver", "title": "Caza-Estafas Implacabale", "desc": "Ahorra más de $1.000 de golpe a un cliente con evidencia clave."},
	{"id": "five_cases", "tier": "bronze", "title": "Taller del Barrio", "desc": "Completa 5 órdenes de trabajo en el taller."},
	{"id": "fifteen_cases", "tier": "silver", "title": "Referente Mecánico", "desc": "Completa 15 casos reales de diagnóstico."},
	{"id": "all_33_cases", "tier": "gold", "title": "Leyenda Anti-Estafas", "desc": "Resuelve los 33 casos clínicos del catálogo."},
	{"id": "ackermann_3star", "tier": "bronze", "title": "Compás Ackermann", "desc": "Obtén 3 estrellas (0 roces) en cualquier maniobra de estacionamiento 1:1."},
	{"id": "first_class", "tier": "bronze", "title": "Aprendiz de Kenji", "desc": "Aprueba tu primera clase teórica con examen certificado."},
	{"id": "master_scholar", "tier": "silver", "title": "Ingeniero de Pista", "desc": "Aprueba 5 clases certificadas en la Academia de Kenji."},
	{"id": "first_tune", "tier": "bronze", "title": "Manos con Grasa", "desc": "Instala tu primera mejora mecánica o mapa de motor en el Banco Dyno."},
	{"id": "car_collector", "tier": "silver", "title": "Garaje Soñado", "desc": "Ten al menos 3 autos proyecto distintos en tu garaje."},
	{"id": "high_pp", "tier": "silver", "title": "Arma de Montaña", "desc": "Arma un auto proyecto que supere los PP 530 en el Banco Dyno."},
	{"id": "touge_gold", "tier": "bronze", "title": "Trazada de Oro", "desc": "Consigue medalla de ORO en cualquier tramo de Licencia Touge."},
	{"id": "drift_king", "tier": "silver", "title": "Espíritu de Akina", "desc": "Supera los 2.500 puntos en una sola sesión de Drift."},
	{"id": "blacklist_first", "tier": "silver", "title": "Retador Nocturno", "desc": "Derrota a tu primer rival de la Blacklist en el paso de montaña."},
	{"id": "blacklist_king", "tier": "gold", "title": "Rey Nº1 del Touge", "desc": "Derrota a los 5 jefes nocturnos de la Blacklist."},
	{"id": "platinum_par_motor", "tier": "platinum", "title": "PLATINO · PAR MOTOR", "desc": "Desbloquea todos los trofeos del taller, academia y montaña."},
]

var data: Dictionary = {}

func _ready() -> void:
	load_game()

func _default_vis() -> Dictionary:
	return {
		"paint": "factory",
		"rims": "oem",
		"calipers": "silver",
		"headlights": "warm_oem",
		"exhaustAero": "oem",
	}

func _default_state() -> Dictionary:
	var starter_tools: Array = []
	for t in GameData.get_all_tools():
		if bool(t.get("starter", false)):
			starter_tools.append(str(t.get("id", "")))
	if starter_tools.is_empty():
		starter_tools = ["flashlight", "dipstick_fluids", "multimeter", "obd_basic", "lift_stands"]

	var starter_car := "mazda3-bp"
	if GameData.get_all_project_cars().size() > 0:
		starter_car = str(GameData.get_all_project_cars()[0].get("id", "mazda3-bp"))

	return {
		"day": 1,
		"cash": int(GameData.campaign.get("config", {}).get("startingCash", 300)),
		"reputation": int(GameData.campaign.get("config", {}).get("startingReputation", 75)),
		"total_saved": 0,
		"completed_cases": [],
		"case_results": {},
		"safety_fails": 0,
		"owned_tools": starter_tools,
		"owned_upgrades": [],
		"completed_classes": [],
		"unlocked_trophies": [],
		"personal_ghosts": {},
		"parking_ghosts": {},
		"shift_tracker": {
			"cases_in_shift": 0,
			"income": 0,
			"bonuses": 0,
			"penalties": 0,
			"pending_summary": {},
		},
		"mentor_level": "guided",
		"parking_stars": {},
		"touge_records": {},
		"defeated_rivals": [],
		"unlocked_visuals": [],
		"garage": {
			"selected_car": starter_car,
			"owned_cars": [starter_car],
			"car_configs": {
				starter_car: _make_default_car_cfg(),
			},
		},
		"settings": {
			"music_vol": 0.45,
			"sfx_vol": 0.78,
			"touch_mode": "auto",
			"steer_ui_mode": "wheel",
			"auto_gearbox": true,
			"parking_manual": false,
		},
	}

func _make_default_car_cfg() -> Dictionary:
	return {
		"upgrades": {"tires": 0, "brakes": 0, "suspension": 0, "power": 0, "drivetrain": 0},
		"engine_char": "balanced_oem",
		"balance": "neutral",
		"final_drive": "balanced",
		"fine_tune": GameData.garage_data.get("fineTuneDefaults", {
			"boostMapPct": 0,
			"brakeBiasPct": 60,
			"tirePsi": 31,
			"suspStiffness": 3,
		}).duplicate(true),
		"visual": _default_vis(),
	}

func ensure_car_cfg(car_id: String) -> Dictionary:
	var g: Dictionary = data.get("garage", {})
	var configs: Dictionary = g.get("car_configs", {})
	if not configs.has(car_id):
		configs[car_id] = _make_default_car_cfg()
		g["car_configs"] = configs
		data["garage"] = g
	else:
		var c: Dictionary = configs[car_id]
		if not c.has("upgrades"):
			c["upgrades"] = {"tires": 0, "brakes": 0, "suspension": 0, "power": 0, "drivetrain": 0}
		if not c.has("fine_tune"):
			c["fine_tune"] = {"boostMapPct": 0, "brakeBiasPct": 60, "tirePsi": 31, "suspStiffness": 3}
		if not c.has("visual"):
			c["visual"] = _default_vis()
		if str(c.get("engine_char", "")) == "stock_na" or str(c.get("engine_char", "")).is_empty():
			c["engine_char"] = "balanced_oem"
	return configs[car_id]

func load_game() -> void:
	data = _default_state()
	if not FileAccess.file_exists(SAVE_PATH):
		return
	var text := FileAccess.get_file_as_string(SAVE_PATH)
	var parsed: Variant = JSON.parse_string(text)
	if typeof(parsed) == TYPE_DICTIONARY:
		_merge_dict(data, parsed)
	state_changed.emit()

func _merge_dict(target: Dictionary, incoming: Dictionary) -> void:
	for k in incoming.keys():
		if target.has(k) and typeof(target[k]) == TYPE_DICTIONARY and typeof(incoming[k]) == TYPE_DICTIONARY:
			_merge_dict(target[k], incoming[k])
		else:
			target[k] = incoming[k]

func save_game() -> void:
	var f := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if f != null:
		f.store_string(JSON.stringify(data, "\t"))
		f.close()

func reset_campaign() -> void:
	var prev_settings: Dictionary = data.get("settings", {}).duplicate(true)
	var prev_trophies: Array = (data.get("unlocked_trophies", []) as Array).duplicate()
	data = _default_state()
	data["settings"] = prev_settings
	data["unlocked_trophies"] = prev_trophies
	save_game()
	state_changed.emit()

func get_trophy_catalog() -> Array:
	return TROPHY_CATALOG

func has_trophy(trophy_id: String) -> bool:
	var arr: Array = data.get("unlocked_trophies", [])
	return trophy_id in arr

func unlock_trophy(trophy_id: String) -> void:
	if has_trophy(trophy_id):
		return
	var found: Dictionary = {}
	for t in TROPHY_CATALOG:
		if str(t["id"]) == trophy_id:
			found = t
			break
	if found.is_empty():
		return
	var arr: Array = data.get("unlocked_trophies", [])
	arr.append(trophy_id)
	data["unlocked_trophies"] = arr
	save_game()
	trophy_unlocked.emit(found)
	# Check Platinum
	if trophy_id != "platinum_par_motor" and arr.size() >= TROPHY_CATALOG.size() - 1:
		unlock_trophy("platinum_par_motor")

func has_progress() -> bool:
	return (data.get("completed_cases", []) as Array).size() > 0 or (data.get("touge_records", {}) as Dictionary).size() > 0 or (data.get("completed_classes", []) as Array).size() > 0

func has_tool(tool_id: String) -> bool:
	return tool_id in (data.get("owned_tools", []) as Array)

func has_upgrade(upgrade_id: String) -> bool:
	return upgrade_id in (data.get("owned_upgrades", []) as Array)

func has_completed_class(class_id: String) -> bool:
	return class_id in (data.get("completed_classes", []) as Array)

func complete_mentor_class(class_id: String) -> int:
	var cls_list: Array = data.get("completed_classes", [])
	var reward := 0
	if not (class_id in cls_list):
		cls_list.append(class_id)
		data["completed_classes"] = cls_list
		reward = 120
		data["cash"] = int(data["cash"]) + reward
		data["reputation"] = clampi(int(data["reputation"]) + 3, 0, 100)
		unlock_trophy("first_class")
		if cls_list.size() >= 5:
			unlock_trophy("master_scholar")
		save_game()
		state_changed.emit()
	return reward

func buy_tool(tool_id: String) -> bool:
	if has_tool(tool_id):
		return false
	var t := GameData.get_tool(tool_id)
	if t.is_empty():
		return false
	var price := int(t.get("price", 0))
	if int(data["cash"]) < price:
		return false
	data["cash"] = int(data["cash"]) - price
	(data["owned_tools"] as Array).append(tool_id)
	save_game()
	state_changed.emit()
	return true

func buy_upgrade(upgrade_id: String) -> bool:
	if has_upgrade(upgrade_id):
		return false
	var u := GameData.get_upgrade(upgrade_id)
	if u.is_empty():
		return false
	var price := int(u.get("price", 0))
	if int(data["cash"]) < price:
		return false
	data["cash"] = int(data["cash"]) - price
	(data["owned_upgrades"] as Array).append(upgrade_id)
	save_game()
	state_changed.emit()
	return true

func get_daily_expenses(day_num: int) -> int:
	if day_num <= 1:
		return 110
	if day_num == 2:
		return 140
	if day_num == 3:
		return 170
	return 195

func apply_verdict(case_id: String, verdict: Dictionary, anti_scam_bonus: int = 0) -> Dictionary:
	var outcome := str(verdict.get("outcome", "wrong"))
	var profit := int(verdict.get("workshopProfit", 0))
	var rep_delta := int(verdict.get("repDelta", 0))
	var saved := int(verdict.get("scamSaved", 0))
	var bonus := 0

	if outcome == "correct":
		if has_upgrade("upgrade_fast_lift"):
			profit = int(round(profit * 1.10))
		if has_upgrade("upgrade_touge_neon"):
			bonus += 20
		# Scholar passive perk: +$15 per 3 completed classes
		var cls_count := (data.get("completed_classes", []) as Array).size()
		bonus += int(cls_count / 3) * 15
		bonus += max(0, anti_scam_bonus)

	var total_delta := profit + bonus
	data["cash"] = max(0, int(data["cash"]) + total_delta)
	data["reputation"] = clampi(int(data["reputation"]) + rep_delta, 0, 100)
	data["total_saved"] = int(data["total_saved"]) + max(0, saved)

	var completed: Array = data["completed_cases"]
	if not (case_id in completed):
		completed.append(case_id)
	var results: Dictionary = data["case_results"]
	results[case_id] = {
		"outcome": outcome,
		"profit": total_delta,
		"rep_delta": rep_delta,
		"saved": saved,
	}

	# Papers, Please Shift Tracker (every 3 cases closes the workday!)
	var st: Dictionary = data.get("shift_tracker", {"cases_in_shift": 0, "income": 0, "bonuses": 0, "penalties": 0, "pending_summary": {}})
	st["cases_in_shift"] = int(st.get("cases_in_shift", 0)) + 1
	if total_delta >= 0:
		st["income"] = int(st.get("income", 0)) + profit
		st["bonuses"] = int(st.get("bonuses", 0)) + bonus
	else:
		st["penalties"] = int(st.get("penalties", 0)) + abs(total_delta)

	var day_closed := false
	if int(st["cases_in_shift"]) >= 3:
		day_closed = true
		var cur_day := int(data.get("day", 1))
		var rent := get_daily_expenses(cur_day)
		var prestige_gift := 65 if int(data["reputation"]) >= 85 and int(st.get("penalties", 0)) == 0 else 0
		var net := int(st.get("income", 0)) + int(st.get("bonuses", 0)) + prestige_gift - int(st.get("penalties", 0)) - rent
		data["cash"] = max(25, int(data["cash"]) - rent + prestige_gift)
		st["pending_summary"] = {
			"day": cur_day,
			"income": int(st.get("income", 0)),
			"bonuses": int(st.get("bonuses", 0)),
			"prestige_gift": prestige_gift,
			"penalties": int(st.get("penalties", 0)),
			"rent": rent,
			"net": net,
			"cash_after": int(data["cash"]),
		}
		st["cases_in_shift"] = 0
		st["income"] = 0
		st["bonuses"] = 0
		st["penalties"] = 0
		data["day"] = cur_day + 1
	data["shift_tracker"] = st

	# Trophies check
	if outcome == "correct":
		unlock_trophy("first_honest")
		if saved >= 1000:
			unlock_trophy("scam_buster")
	if completed.size() >= 5:
		unlock_trophy("five_cases")
	if completed.size() >= 15:
		unlock_trophy("fifteen_cases")
	if completed.size() >= 33:
		unlock_trophy("all_33_cases")

	save_game()
	state_changed.emit()
	return {"profit": total_delta, "base_profit": profit, "bonus": bonus, "rep_delta": rep_delta, "saved": saved, "outcome": outcome, "day_closed": day_closed}

func pop_pending_day_summary() -> Dictionary:
	var st: Dictionary = data.get("shift_tracker", {})
	var summary: Dictionary = st.get("pending_summary", {})
	if not summary.is_empty():
		st["pending_summary"] = {}
		data["shift_tracker"] = st
		save_game()
	return summary

func record_safety_penalty(rep_pen: int, cash_pen: int) -> void:
	data["reputation"] = clampi(int(data["reputation"]) - abs(rep_pen), 0, 100)
	data["cash"] = max(0, int(data["cash"]) - abs(cash_pen))
	data["safety_fails"] = int(data["safety_fails"]) + 1
	var st: Dictionary = data.get("shift_tracker", {})
	st["penalties"] = int(st.get("penalties", 0)) + abs(cash_pen)
	data["shift_tracker"] = st
	save_game()
	state_changed.emit()

func add_parking_bonus(cash_amount: int, rep_amount: int = 2) -> void:
	var total_cash := cash_amount
	if has_upgrade("upgrade_touge_neon") and cash_amount > 0:
		total_cash += 10
	data["cash"] = max(0, int(data["cash"]) + total_cash)
	data["reputation"] = clampi(int(data["reputation"]) + rep_amount, 0, 100)
	var st: Dictionary = data.get("shift_tracker", {})
	if total_cash > 0:
		st["bonuses"] = int(st.get("bonuses", 0)) + total_cash
		data["shift_tracker"] = st
	save_game()
	state_changed.emit()

func set_parking_star(challenge_id: String, stars: int) -> void:
	var ps: Dictionary = data["parking_stars"]
	if stars >= 3:
		unlock_trophy("ackermann_3star")
	if stars > int(ps.get(challenge_id, 0)):
		ps[challenge_id] = stars
		save_game()
		state_changed.emit()

func set_touge_record(track_id: String, time_sec: float, medal: String, drift_pts: int = 0) -> void:
	var recs: Dictionary = data["touge_records"]
	var prev: Dictionary = recs.get(track_id, {})
	var best_t := float(prev.get("best_time", 99999.0))
	var best_d := int(prev.get("best_drift", 0))
	var rank := {"none": 0, "bronze": 1, "silver": 2, "gold": 3}
	var best_m := str(prev.get("medal", "none"))
	if int(rank.get(medal, 0)) > int(rank.get(best_m, 0)):
		best_m = medal
	if time_sec > 0.0 and time_sec < best_t:
		best_t = time_sec
	if drift_pts > best_d:
		best_d = drift_pts
	recs[track_id] = {
		"best_time": best_t if best_t < 90000.0 else 0.0,
		"medal": best_m,
		"best_drift": best_d,
	}
	if medal == "gold":
		unlock_trophy("touge_gold")
	if drift_pts >= 2500:
		unlock_trophy("drift_king")
	save_game()
	state_changed.emit()

func save_personal_ghost(track_id: String, frames: Array) -> void:
	if frames.size() < 4:
		return
	var pg: Dictionary = data.get("personal_ghosts", {})
	pg[track_id] = frames
	data["personal_ghosts"] = pg
	save_game()

func get_personal_ghost(track_id: String) -> Array:
	var pg: Dictionary = data.get("personal_ghosts", {})
	return pg.get(track_id, [])

func save_parking_ghost(challenge_id: String, frames: Array, vehicle_id: String) -> void:
	if frames.size() < 4:
		return
	var pg: Dictionary = data.get("parking_ghosts", {})
	pg[challenge_id] = {"vehicle_id": vehicle_id, "frames": frames}
	data["parking_ghosts"] = pg
	save_game()

func get_parking_ghost(challenge_id: String) -> Dictionary:
	var pg: Dictionary = data.get("parking_ghosts", {})
	return pg.get(challenge_id, {})

func mark_rival_defeated(rival_id: String, cash_prize: int, visual_unlock: Dictionary) -> void:
	var defeated: Array = data["defeated_rivals"]
	if not (rival_id in defeated):
		defeated.append(rival_id)
		data["cash"] = int(data["cash"]) + cash_prize
	var cat_raw := str(visual_unlock.get("category", ""))
	var item_id := str(visual_unlock.get("id", ""))
	var key := "%s:%s" % [cat_raw, item_id]
	var unlocked: Array = data["unlocked_visuals"]
	if not cat_raw.is_empty() and not (key in unlocked):
		unlocked.append(key)
	unlock_trophy("blacklist_first")
	if defeated.size() >= GameData.get_all_rivals().size():
		unlock_trophy("blacklist_king")
	save_game()
	state_changed.emit()

func buy_car(car_id: String) -> bool:
	var g: Dictionary = data["garage"]
	var owned: Array = g["owned_cars"]
	if car_id in owned:
		g["selected_car"] = car_id
		save_game()
		state_changed.emit()
		return true
	var c := GameData.get_project_car(car_id)
	if c.is_empty():
		return false
	var price := int(c.get("unlockPrice", 0))
	if int(data["cash"]) < price:
		return false
	data["cash"] = int(data["cash"]) - price
	owned.append(car_id)
	g["selected_car"] = car_id
	ensure_car_cfg(car_id)
	if owned.size() >= 3:
		unlock_trophy("car_collector")
	save_game()
	state_changed.emit()
	return true

func buy_car_upgrade(car_id: String, cat_id: String, level: int, price: int) -> bool:
	var cfg := ensure_car_cfg(car_id)
	var cur := int(cfg["upgrades"].get(cat_id, 0))
	if level <= cur:
		return false
	if int(data["cash"]) < price:
		return false
	data["cash"] = int(data["cash"]) - price
	cfg["upgrades"][cat_id] = level
	unlock_trophy("first_tune")
	var spec := GameData.compute_effective_car_spec(car_id, data["garage"])
	if int(spec.get("pp", 0)) >= 530:
		unlock_trophy("high_pp")
	save_game()
	state_changed.emit()
	return true

func set_car_engine_char(car_id: String, eng_id: String, price: int) -> bool:
	var cfg := ensure_car_cfg(car_id)
	if str(cfg.get("engine_char", "balanced_oem")) == eng_id:
		return true
	var unlocked_key := "eng:%s:%s" % [car_id, eng_id]
	var unlocked_list: Array = data.get("unlocked_visuals", [])
	var already: bool = price == 0 or (unlocked_key in unlocked_list)
	if not already:
		if int(data["cash"]) < price:
			return false
		data["cash"] = int(data["cash"]) - price
		unlocked_list.append(unlocked_key)
	cfg["engine_char"] = eng_id
	unlock_trophy("first_tune")
	var spec := GameData.compute_effective_car_spec(car_id, data["garage"])
	if int(spec.get("pp", 0)) >= 530:
		unlock_trophy("high_pp")
	save_game()
	state_changed.emit()
	return true

func set_car_preset(car_id: String, preset_key: String, preset_val: String) -> void:
	var cfg := ensure_car_cfg(car_id)
	cfg[preset_key] = preset_val
	save_game()
	state_changed.emit()

func set_car_fine_tune(car_id: String, ft_key: String, ft_val: float) -> void:
	var cfg := ensure_car_cfg(car_id)
	var ft: Dictionary = cfg.get("fine_tune", {})
	ft[ft_key] = ft_val
	cfg["fine_tune"] = ft
	save_game()
	state_changed.emit()

func set_car_visual(car_id: String, category: String, item_id: String, price: int) -> bool:
	var cfg := ensure_car_cfg(car_id)
	var unlocked_key := "%s:%s" % [category, item_id]
	var unlocked_list: Array = data.get("unlocked_visuals", [])
	var already_unlocked: bool = price == 0 or (unlocked_key in unlocked_list)
	if not already_unlocked:
		if int(data["cash"]) < price:
			return false
		data["cash"] = int(data["cash"]) - price
		unlocked_list.append(unlocked_key)
	cfg["visual"][category] = item_id
	save_game()
	state_changed.emit()
	return true

func get_next_case_id() -> String:
	var completed: Array = data.get("completed_cases", [])
	for cid in GameData.ordered_case_ids:
		if not (cid in completed):
			return cid
	return GameData.ordered_case_ids[0] if GameData.ordered_case_ids.size() > 0 else ""

func get_reputation_grade() -> Dictionary:
	var rep := int(data.get("reputation", 75))
	if rep >= 92:
		return {"grade": "S", "label": "Maestro Anti-Estafas", "color": Color(0.267, 0.867, 0.553)}
	if rep >= 75:
		return {"grade": "A", "label": "Mecánico de Confianza", "color": Color(0.275, 0.835, 1.0)}
	if rep >= 55:
		return {"grade": "B", "label": "Taller en Marcha", "color": Color(0.965, 0.737, 0.145)}
	return {"grade": "C", "label": "Alerta de Reclamos", "color": Color(0.945, 0.282, 0.235)}
