shader_type canvas_item;

uniform bool recolor_enabled = false;
uniform float target_hue = 0.0;      // 0..360
uniform float base_hue = 0.0;        // 0..360
uniform float sat_mul = 1.0;
uniform float lum_shift = 0.0;
uniform bool tint_flash = false;
uniform vec4 flash_color : source_color = vec4(1.0, 0.25, 0.2, 1.0);

vec3 rgb2hsv(vec3 c) {
	vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
	vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
	vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
	float d = q.x - min(q.w, q.y);
	float e = 1.0e-10;
	return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
}

vec3 hsv2rgb(vec3 c) {
	vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
	vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
	return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

void fragment() {
	vec4 tex = texture(TEXTURE, UV);
	vec3 col = tex.rgb;
	if (recolor_enabled && tex.a > 0.05) {
		vec3 hsv = rgb2hsv(col);
		float hue_deg = hsv.x * 360.0;
		float d_hue = abs(hue_deg - base_hue);
		d_hue = min(d_hue, 360.0 - d_hue);
		// Mask out windows, black trim, tires, and pure white lights.
		float sat_mask = smoothstep(0.16, 0.34, hsv.y);
		float val_mask = smoothstep(0.16, 0.30, hsv.z) * (1.0 - smoothstep(0.95, 1.0, hsv.z) * (1.0 - smoothstep(0.20, 0.40, hsv.y)));
		float hue_mask = 1.0 - smoothstep(28.0, 58.0, d_hue);
		// For low-saturation white/silver cars, allow broader hue mask when brighter.
		float mask = clamp(sat_mask * val_mask * max(hue_mask, 0.0), 0.0, 1.0);
		if (mask > 0.01) {
			vec3 target_hsv = vec3(fract(target_hue / 360.0), clamp(hsv.y * sat_mul, 0.0, 1.0), clamp(hsv.z + lum_shift, 0.05, 1.0));
			col = mix(col, hsv2rgb(target_hsv), mask * 0.92);
		}
	}
	if (tint_flash) {
		col = mix(col, flash_color.rgb, 0.55);
	}
	COLOR = vec4(col, tex.a) * COLOR;
}
