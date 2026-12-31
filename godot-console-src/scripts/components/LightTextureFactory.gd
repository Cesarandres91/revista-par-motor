class_name LightTextureFactory
extends RefCounted

static var _radial_tex: Texture2D = null
static var _cone_tex: Texture2D = null
static var _particle_tex: Texture2D = null
static var _shadow_tex: Texture2D = null

static func get_radial_light(size: int = 256) -> Texture2D:
	if _radial_tex != null:
		return _radial_tex
	var img := Image.create(size, size, false, Image.FORMAT_RGBA8)
	var center := Vector2(size * 0.5, size * 0.5)
	var radius := size * 0.5
	for y in range(size):
		for x in range(size):
			var d := Vector2(x, y).distance_to(center) / radius
			var a := clampf(1.0 - d, 0.0, 1.0)
			a = a * a * (3.0 - 2.0 * a)
			img.set_pixel(x, y, Color(1, 1, 1, a))
	_radial_tex = ImageTexture.create_from_image(img)
	return _radial_tex

static func get_headlight_cone(w: int = 256, h: int = 128) -> Texture2D:
	if _cone_tex != null:
		return _cone_tex
	var img := Image.create(w, h, false, Image.FORMAT_RGBA8)
	for y in range(h):
		var ny := (float(y) / float(h) - 0.5) * 2.0
		for x in range(w):
			var nx := float(x) / float(w)
			var half_spread := lerpf(0.08, 0.92, nx)
			var edge := clampf(1.0 - absf(ny) / maxf(0.01, half_spread), 0.0, 1.0)
			edge = smoothstep(0.0, 0.65, edge)
			var along := smoothstep(0.0, 0.06, nx) * pow(clampf(1.0 - nx, 0.0, 1.0), 1.35)
			img.set_pixel(x, y, Color(1, 1, 1, edge * along))
	_cone_tex = ImageTexture.create_from_image(img)
	return _cone_tex

static func get_soft_particle(size: int = 32) -> Texture2D:
	if _particle_tex != null:
		return _particle_tex
	var img := Image.create(size, size, false, Image.FORMAT_RGBA8)
	var c := Vector2(size * 0.5, size * 0.5)
	var r := size * 0.5
	for y in range(size):
		for x in range(size):
			var d := Vector2(x, y).distance_to(c) / r
			var a := pow(clampf(1.0 - d, 0.0, 1.0), 1.7)
			img.set_pixel(x, y, Color(1, 1, 1, a))
	_particle_tex = ImageTexture.create_from_image(img)
	return _particle_tex

static func get_car_shadow(w: int = 128, h: int = 64) -> Texture2D:
	if _shadow_tex != null:
		return _shadow_tex
	var img := Image.create(w, h, false, Image.FORMAT_RGBA8)
	for y in range(h):
		var ny := (float(y) / float(h - 1) - 0.5) * 2.0
		for x in range(w):
			var nx := (float(x) / float(w - 1) - 0.5) * 2.0
			# Rounded rectangle distance field (capsule-like car footprint)
			var qx := maxf(absf(nx) - 0.56, 0.0) / 0.44
			var qy := maxf(absf(ny) - 0.42, 0.0) / 0.58
			var d := sqrt(qx * qx + qy * qy)
			var a := smoothstep(1.0, 0.12, d) * 0.48
			img.set_pixel(x, y, Color(0, 0, 0, a))
	_shadow_tex = ImageTexture.create_from_image(img)
	return _shadow_tex
