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
	var am = root.get_node("AudioManager")

	_assert(gd.get_all_cases().size() == 33, "GameData loaded 33 cases")
	_assert(gd.get_all_project_cars().size() == 8, "GameData loaded 8 project cars")
	_assert(gd.get_all_mentor_classes().size() == 10, "GameData loaded 10 mentor classes")
	_assert(gd.get_all_parts().size() == 36, "GameData loaded 36 atlas parts")

	# Test SAT Minimum Translation Vector push-out!
	var box_a: PackedVector2Array = Geometry2DHelper.get_rect_corners(5.0, 5.0, 4.0, 2.0, 0.0)
	var box_b: PackedVector2Array = Geometry2DHelper.get_rect_corners(8.5, 5.0, 4.0, 2.0, 0.0) # 0.5m overlap on X
	var mtv: Vector2 = Geometry2DHelper.compute_mtv(box_a, box_b)
	_assert(mtv.x < -0.50, "Geometry2DHelper.compute_mtv pushes overlapping car out cleanly (%v)" % mtv)

	# Test scene instantiation + crash-and-reverse recovery in ParkingStage AND TougeStage!
	var scene_tests := [
		["res://scenes/TitleScreen.tscn", {}],
		["res://scenes/WorkshopHub.tscn", {"case_id": "case-01-condensacion-volvo"}],
		["res://scenes/DiagnosticWorkbench.tscn", {"case_id": "case-01-condensacion-volvo"}],
		["res://scenes/ParkingStage.tscn", {"phase": "practice", "challenge_id": "paralelo"}],
		["res://scenes/ParkingStage.tscn", {"phase": "practice", "challenge_id": "free-roam", "free_roam": true}],
		["res://scenes/TougeStage.tscn", {"track_id": "b1-curva-escuela", "is_drift": false, "free_roam": true}],
		["res://scenes/ProjectGarage.tscn", {}],
		["res://scenes/AcademyAtlas.tscn", {}],
		["res://scenes/ArcadeBlacklist.tscn", {"tab": 3}],
	]

	for st in scene_tests:
		var path: String = st[0]
		scn.scene_params = st[1]
		var packed := ResourceLoader.load(path) as PackedScene
		_assert(packed != null, "Loaded scene: " + path)
		if packed == null:
			continue
		var inst := packed.instantiate()
		root.add_child(inst)
		await process_frame
		await physics_frame

		if path.ends_with("ParkingStage.tscn") and not bool(st[1].get("free_roam", false)):
			# Simulate crashing forward bumper-to-bumper into car-front (rear bumper at x=13.825), then shifting to Manual Reverse ('R') and backing out!
			inst.rx = 9.6
			inst.ry = 10.15
			inst.theta = 0.0
			inst.speed = 3.2
			for _k in range(18):
				inst._physics_process(0.03)
			var crash_x: float = inst.rx
			inst.manual_mode = true
			inst._select_direct_gear("R")
			inst._touch._gas_btn.is_held = true
			inst._touch._process(0.016)
			for _k2 in range(22):
				inst._physics_process(0.03)
			inst._touch._gas_btn.is_held = false
			inst._touch._process(0.016)
			_assert(inst.rx < crash_x - 0.50, "ParkingStage reverses cleanly away after frontal collision (%.2f -> %.2f)" % [crash_x, inst.rx])

		elif path.ends_with("TougeStage.tscn"):
			# Simulate manual reverse gear ('R') in TougeStage!
			inst.auto_gearbox = false
			inst.drive_state = -1
			inst._touch._gas_btn.is_held = true
			inst._touch._process(0.016)
			var p0: Vector2 = inst.pos_m
			for _t in range(20):
				inst._physics_process(0.03)
			inst._touch._gas_btn.is_held = false
			inst._touch._process(0.016)
			_assert(inst.pos_m.distance_to(p0) > 0.5, "TougeStage reverses cleanly in Reverse gear (moved %.2f m)" % inst.pos_m.distance_to(p0))

		root.remove_child(inst)
		inst.queue_free()
		await process_frame

	# Verify AudioManager watchdog & silence_all_sfx cleanly zeroes gain
	am.silence_all_sfx()
	_assert(not am._engine_active, "AudioManager silence_all_sfx stops engine cleanly without stuck state")

	sm.reset_campaign()
	print("========================================")
	if failures.is_empty():
		print("ALL V3 CRASH-REVERSE, WHEEL & FREE-PARKING TESTS PASSED! Zero failures.")
		quit(0)
	else:
		printerr("TESTS FAILED: %d failure(s)" % failures.size())
		quit(1)
