shader_type canvas_item;

uniform float progress : hint_range(0.0, 1.0) = 0.0;
uniform vec4 base_color : source_color = vec4(0.04, 0.055, 0.085, 1.0);
uniform vec4 accent_color : source_color = vec4(0.95, 0.72, 0.14, 1.0);

void fragment() {
	if (progress <= 0.001) {
		COLOR = vec4(0.0);
	} else if (progress >= 0.999) {
		COLOR = base_color;
	} else {
		float diag = UV.x * 0.78 + UV.y * 0.22;
		float edge = progress * 1.18 - 0.09;
		float fill = step(diag, edge);
		float stripe = step(edge - 0.035, diag) * step(diag, edge + 0.008);
		float stripe2 = step(edge - 0.06, diag) * step(diag, edge - 0.045);
		vec3 col = base_color.rgb;
		col = mix(col, accent_color.rgb, stripe);
		col = mix(col, vec3(0.31, 0.82, 1.0), stripe2);
		COLOR = vec4(col, max(fill, max(stripe, stripe2)));
	}
}
