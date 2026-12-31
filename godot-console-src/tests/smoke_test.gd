extends SceneTree

var failures: Array[String] = []

func _assert(cond: bool, msg: String) -> void:
	if not cond:
		failures.append(msg)
		printerr("[FAIL] " + msg)
	else:
		print("[PASS] " + msg)

func _init() -> void:
	call_deferred("_run_tests")

func _run_tests() -> void:
	var gd = root.get_node("GameData")
	var sm = root.get_node("SaveManager")
	var scn = root.get_node("SceneManager")

	_assert(gd.get_all_cases().size() == 33, "GameData loaded 33 cases (got %d)" % gd.get_all_cases().size())
	_assert(gd.get_all_tools().size() == 9, "GameData loaded 9 tools (got %d)" % gd.get_all_tools().size())
	_assert(gd.get_all_upgrades().size() >= 5, "GameData loaded 5 upgrades (got %d)" % gd.get_all_upgrades().size())
	_assert(gd.parking.get("challenges", []).size() == 12, "GameData loaded 12 parking challenges")
	_assert(gd.parking.get("vehicles", []).size() == 12, "GameData loaded 12 vehicles")
	_assert(gd.get_all_touge_tracks().size() == 8, "GameData loaded 8 touge tracks")
	_assert(gd.get_all_drift_tracks().size() == 3, "GameData loaded 3 drift tracks")
	_assert(gd.get_all_rivals().size() == 5, "GameData loaded 5 blacklist rivals")
	_assert(gd.get_all_project_cars().size() == 8, "GameData loaded 8 dealership project cars (got %d)" % gd.get_all_project_cars().size())
	_assert(gd.get_all_mentor_classes().size() == 10, "GameData loaded 10 mentor classes (got %d)" % gd.get_all_mentor_classes().size())
	_assert(gd.get_all_parts().size() == 36, "GameData loaded 36 atlas parts (got %d)" % gd.get_all_parts().size())
	_assert(sm.get_trophy_catalog().size() == 16, "SaveManager loaded 16 PS4 trophies")

	# Verify tiers & PP calculation work when upgrading a car!
	sm.reset_campaign()
	sm.data["cash"] = 5000
	var base_spec: Dictionary = gd.compute_effective_car_spec("mazda3-bp", sm.data["garage"])
	var base_pp: int = int(base_spec.get("pp", 0))
	var bought_upg: bool = sm.buy_car_upgrade("mazda3-bp", "tires", 1, 180)
	var bought_pwr: bool = sm.buy_car_upgrade("mazda3-bp", "power", 2, 490)
	var tuned_spec: Dictionary = gd.compute_effective_car_spec("mazda3-bp", sm.data["garage"])
	var tuned_pp: int = int(tuned_spec.get("pp", 0))
	_assert(bought_upg and bought_pwr, "SaveManager bought mechanical tier upgrades cleanly")
	_assert(tuned_pp > base_pp, "Upgrades increased Gran Turismo PP (%d -> %d)" % [base_pp, tuned_pp])
	_assert(sm.has_trophy("first_tune"), "Trophy 'first_tune' unlocked automatically")

	# Verify Mentor Class completion reward & trophy
	var cls_reward: int = sm.complete_mentor_class("class-01-piston-biela")
	_assert(cls_reward == 120 and sm.has_trophy("first_class"), "Mentor class certification awarded $120 & trophy")

	# Reset campaign cleanly before scene tests
	sm.reset_campaign()
	_assert(int(sm.data["cash"]) == 300, "SaveManager reset_campaign restored starting cash ($300)")

	var scene_tests := [
		["res://scenes/TitleScreen.tscn", {}],
		["res://scenes/WorkshopHub.tscn", {"case_id": "case-01-condensacion-volvo"}],
		["res://scenes/DiagnosticWorkbench.tscn", {"case_id": "case-01-condensacion-volvo"}],
		["res://scenes/ParkingStage.tscn", {"phase": "practice", "challenge_id": "paralelo"}],
		["res://scenes/TougeStage.tscn", {"track_id": "b1-curva-escuela", "is_drift": false}],
		["res://scenes/TougeStage.tscn", {"track_id": "b3-radio-decreciente", "rival_id": "lucas-vtec", "is_drift": false}],
		["res://scenes/ProjectGarage.tscn", {}],
		["res://scenes/AcademyAtlas.tscn", {}],
		["res://scenes/ArcadeBlacklist.tscn", {"tab": 1}],
	]

	for st in scene_tests:
		var path: String = st[0]
		scn.scene_params = st[1]
		var packed := ResourceLoader.load(path) as PackedScene
		_assert(packed != null, "Loaded scene resource: " + path)
		if packed == null:
			continue
		var inst := packed.instantiate()
		root.add_child(inst)
		await process_frame
		await physics_frame
		if path.ends_with("ParkingStage.tscn"):
			var x0: float = inst.rx
			inst._physics_process(0.016)
			_assert(inst.min_clearance_m >= 0.0, "ParkingStage SAT clearance computed (%f m)" % inst.min_clearance_m)
			_assert(not is_nan(x0), "ParkingStage rx is finite")
		elif path.ends_with("TougeStage.tscn"):
			inst._physics_process(0.016)
			_assert(not is_nan(inst.pos_m.x) and not is_nan(inst.rpm), "TougeStage physics tick finite")
		elif path.ends_with("DiagnosticWorkbench.tscn"):
			var pts: Array = inst._case.get("inspectionPoints", [])
			if pts.size() > 0:
				inst._selected_tool = str(pts[0].get("requiredTool", "flashlight"))
				inst._ignition = str(pts[0].get("requiredIgnition", "OFF"))
				inst._on_hotspot_pressed(pts[0])
				_assert(inst._evidences.size() == 1, "DiagnosticWorkbench recorded valid inspection evidence")
		root.remove_child(inst)
		inst.queue_free()
		await process_frame

	sm.reset_campaign()
	print("========================================")
	if failures.is_empty():
		print("ALL V2 CONSOLE SMOKE TESTS PASSED! Zero failures.")
		quit(0)
	else:
		printerr("SMOKE TESTS FAILED: %d failure(s)" % failures.size())
		quit(1)
