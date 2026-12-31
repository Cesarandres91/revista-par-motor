extends SceneTree

func _init() -> void:
	call_deferred("_capture")

func _capture() -> void:
	var out_dir := "C:/Users/cesar/.gemini/antigravity/brain/e5621e30-e1da-435a-81a0-861e5b15fd55/scratch/v3_shots"
	DirAccess.make_dir_recursive_absolute(out_dir)

	var sm = root.get_node("SaveManager")
	var scn = root.get_node("SceneManager")

	# Temporarily turn on touch controls so we visually inspect the Rotary Mobile Steering Wheel & Shifter too!
	sm.data["settings"]["touch_mode"] = "on"
	sm.data["settings"]["steer_ui_mode"] = "wheel"

	var shots := [
		["01_title_free_parking.png", "res://scenes/TitleScreen.tscn", {}],
		["02_parking_school_wheel.png", "res://scenes/ParkingStage.tscn", {"phase": "practice", "challenge_id": "paralelo"}],
		["03_parking_free_roam_4boxes.png", "res://scenes/ParkingStage.tscn", {"phase": "practice", "challenge_id": "free-roam", "free_roam": true}],
		["04_touge_manual_wheel.png", "res://scenes/TougeStage.tscn", {"track_id": "b1-curva-escuela", "free_roam": true}],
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
		if fname == "02_parking_school_wheel.png":
			inst._select_direct_gear("R")
		for _i in range(8):
			await process_frame
		var img := root.get_texture().get_image()
		if img != null:
			img.save_png(out_dir + "/" + fname)
			print("Saved: " + fname)
		root.remove_child(inst)
		inst.queue_free()
		await process_frame

	sm.data["settings"]["touch_mode"] = "auto"
	sm.save_game()
	quit(0)
