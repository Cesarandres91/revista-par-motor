class_name Geometry2DHelper
extends RefCounted

static func normalize_angle(a: float) -> float:
	var r: float = fmod(a + PI, TAU)
	if r < 0.0:
		r += TAU
	return r - PI

static func get_rect_corners(cx: float, cy: float, length: float, width: float, angle: float) -> PackedVector2Array:
	var cos_a: float = cos(angle)
	var sin_a: float = sin(angle)
	var hl: float = length * 0.5
	var hw: float = width * 0.5
	var pts := PackedVector2Array()
	# Order: [0]=Front-Right, [1]=Front-Left, [2]=Rear-Left, [3]=Rear-Right (in +X forward, +Y right coords)
	pts.append(Vector2(cx + hl * cos_a - hw * sin_a, cy + hl * sin_a + hw * cos_a))
	pts.append(Vector2(cx + hl * cos_a + hw * sin_a, cy + hl * sin_a - hw * cos_a))
	pts.append(Vector2(cx - hl * cos_a + hw * sin_a, cy - hl * sin_a - hw * cos_a))
	pts.append(Vector2(cx - hl * cos_a - hw * sin_a, cy - hl * sin_a + hw * cos_a))
	return pts

static func rear_axle_to_center(rx: float, ry: float, theta: float, vehicle: Dictionary) -> Vector2:
	var wb: float = float(vehicle.get("wheelbase", 2.7))
	var f_ov: float = float(vehicle.get("frontOverhang", 0.9))
	var r_ov: float = float(vehicle.get("rearOverhang", 0.9))
	var offset: float = (wb + f_ov - r_ov) * 0.5
	return Vector2(rx + cos(theta) * offset, ry + sin(theta) * offset)

static func center_to_rear_axle(cx: float, cy: float, theta: float, vehicle: Dictionary) -> Vector2:
	var wb: float = float(vehicle.get("wheelbase", 2.7))
	var f_ov: float = float(vehicle.get("frontOverhang", 0.9))
	var r_ov: float = float(vehicle.get("rearOverhang", 0.9))
	var offset: float = (wb + f_ov - r_ov) * 0.5
	return Vector2(cx - cos(theta) * offset, cy - sin(theta) * offset)

static func get_car_corners(rx: float, ry: float, theta: float, vehicle: Dictionary) -> PackedVector2Array:
	var c: Vector2 = rear_axle_to_center(rx, ry, theta, vehicle)
	return get_rect_corners(c.x, c.y, float(vehicle.get("length", 4.5)), float(vehicle.get("width", 1.78)), theta)

static func _project(poly: PackedVector2Array, axis: Vector2) -> Vector2:
	var min_v: float = INF
	var max_v: float = -INF
	for p in poly:
		var proj: float = p.dot(axis)
		if proj < min_v:
			min_v = proj
		if proj > max_v:
			max_v = proj
	return Vector2(min_v, max_v)

static func _poly_centroid(poly: PackedVector2Array) -> Vector2:
	if poly.is_empty():
		return Vector2.ZERO
	var acc := Vector2.ZERO
	for p in poly:
		acc += p
	return acc / float(poly.size())

static func polys_intersect(a: PackedVector2Array, b: PackedVector2Array) -> bool:
	var polys: Array[PackedVector2Array] = [a, b]
	for poly in polys:
		var n: int = poly.size()
		for i in range(n):
			var p1: Vector2 = poly[i]
			var p2: Vector2 = poly[(i + 1) % n]
			var edge: Vector2 = p2 - p1
			var axis := Vector2(-edge.y, edge.x)
			if axis.length_squared() < 1e-8:
				continue
			axis = axis.normalized()
			var pa: Vector2 = _project(a, axis)
			var pb: Vector2 = _project(b, axis)
			if pa.y < pb.x or pb.y < pa.x:
				return false
	return true

## Computes exact Minimum Translation Vector (MTV) pushing `a` out of `b`.
## Returns Vector2.ZERO if `a` and `b` do not intersect.
static func compute_mtv(a: PackedVector2Array, b: PackedVector2Array) -> Vector2:
	var min_overlap: float = INF
	var best_axis := Vector2.ZERO
	var polys: Array[PackedVector2Array] = [a, b]
	for poly in polys:
		var n: int = poly.size()
		for i in range(n):
			var p1: Vector2 = poly[i]
			var p2: Vector2 = poly[(i + 1) % n]
			var edge: Vector2 = p2 - p1
			var axis := Vector2(-edge.y, edge.x)
			if axis.length_squared() < 1e-8:
				continue
			axis = axis.normalized()
			var pa: Vector2 = _project(a, axis)
			var pb: Vector2 = _project(b, axis)
			if pa.y < pb.x or pb.y < pa.x:
				return Vector2.ZERO
			var overlap: float = minf(pa.y, pb.y) - maxf(pa.x, pb.x)
			if overlap < min_overlap:
				min_overlap = overlap
				best_axis = axis
	if min_overlap == INF:
		return Vector2.ZERO
	var ca: Vector2 = _poly_centroid(a)
	var cb: Vector2 = _poly_centroid(b)
	if (ca - cb).dot(best_axis) < 0.0:
		best_axis = -best_axis
	return best_axis * (min_overlap + 0.018)

static func _point_to_segment_dist(p: Vector2, a: Vector2, b: Vector2) -> float:
	var ab: Vector2 = b - a
	var l2: float = ab.length_squared()
	if l2 < 1e-8:
		return p.distance_to(a)
	var t: float = clampf((p - a).dot(ab) / l2, 0.0, 1.0)
	return p.distance_to(a + ab * t)

static func point_to_poly_dist(pt: Vector2, poly: PackedVector2Array) -> float:
	var best: float = INF
	var n: int = poly.size()
	for i in range(n):
		var d: float = _point_to_segment_dist(pt, poly[i], poly[(i + 1) % n])
		if d < best:
			best = d
	return best

static func min_distance_polys(a: PackedVector2Array, b: PackedVector2Array) -> float:
	if polys_intersect(a, b):
		return 0.0
	var best: float = INF
	var na: int = a.size()
	var nb: int = b.size()
	for i in range(na):
		for j in range(nb):
			var d1: float = _point_to_segment_dist(a[i], b[j], b[(j + 1) % nb])
			if d1 < best:
				best = d1
			var d2: float = _point_to_segment_dist(b[j], a[i], a[(i + 1) % na])
			if d2 < best:
				best = d2
	return best

static func compute_ackermann_angles(steer_rad: float, vehicle: Dictionary) -> Vector2:
	if absf(steer_rad) < 0.002:
		return Vector2(0.0, 0.0)
	var wb: float = float(vehicle.get("wheelbase", 2.7))
	var tr: float = float(vehicle.get("track", 1.55))
	var radius: float = wb / tan(absf(steer_rad))
	var inner: float = atan(wb / maxf(0.4, radius - tr * 0.5))
	var outer: float = atan(wb / maxf(0.4, radius + tr * 0.5))
	if steer_rad > 0.0:
		return Vector2(outer, inner)
	return Vector2(-inner, -outer)
