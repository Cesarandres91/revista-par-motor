extends SceneTree

func _init() -> void:
	call_deferred("_capture")

func _capture() -> void:
	var out_dir := "C:/Users/cesar/.gemini/antigravity/brain/e5621e30-e1da-435a-81a0-861e5b15fd55/scratch/v2_shots"
	DirAccess.make_dir_recursive_absolute(out_dir)

	var scn = root.get_node("SceneManager")
	var shots := [
		["01_title_ps4.png", "res://scenes/TitleScreen.tscn", {}],
		["02_hub_papers_please.png", "res://scenes/WorkshopHub.tscn", {"case_id": "case-01-condensacion-volvo"}],
		["03_workbench_tactile.png", "res://scenes/DiagnosticWorkbench.tscn", {"case_id": "case-11-iac-map-corsa"}],
		["04_parking_courtyard.png", "res://scenes/ParkingStage.tscn", {"phase": "reception", "case_id": "case-01-condensacion-volvo", "challenge_id": "paralelo"}],
		["05_touge_initial_d.png", "res://scenes/TougeStage.tscn", {"track_id": "b3-radio-decreciente", "rival_id": "lucas-vtec", "is_drift": false}],
		["06_garage_nfs_gt.png", "res://scenes/ProjectGarage.tscn", {}],
		["07_academy_atlas.png", "res://scenes/AcademyAtlas.tscn", {}],
		["08_arcade_blacklist.png", "res://scenes/ArcadeBlacklist.tscn", {"tab": 1}],
	]

	for item in shots:
		var fname: String = item[0]
		var path: String = item[1]
		scn.scene_params = item[2]
		var packed := ResourceLoader.load(path) as PackedScene
		if packed == null:
			continue
		var inst := packed.instantiate()
		root.add_child(inst)
		for _i in range(8):
			await process_frame
		var img := root.get_texture().get_image()
		if img != null:
			img.save_png(out_dir + "/" + fname)
			print("Saved: " + fname)
		root.remove_child(inst)
		inst.queue_free()
		await process_frame

	quit(0)
