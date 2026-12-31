shader_type canvas_item;

uniform float intensity : hint_range(0.0, 1.0) = 0.0;
uniform vec4 line_color : source_color = vec4(0.95, 0.98, 1.0, 0.65);

float hash(float n) {
	return fract(sin(n) * 43758.5453123);
}

void fragment() {
	if (intensity <= 0.005) {
		COLOR = vec4(0.0);
	} else {
		vec2 p = (UV - 0.5) * 2.0;
		p.x *= 1.777;
		float dist = length(p);
		float angle = atan(p.y, p.x);
		float spoke = floor((angle + 3.14159265) / 6.2831853 * 120.0);
		float h = hash(spoke + floor(TIME * 22.0) * 13.7);
		float h2 = hash(spoke * 3.1 + floor(TIME * 14.0) * 7.3);
		float inner = mix(1.25, 0.58, intensity);
		float radial_mask = smoothstep(inner, inner + 0.55, dist);
		float streak = step(0.76 - intensity * 0.25, h) * smoothstep(0.0, 0.35, h2);
		float alpha = radial_mask * streak * intensity * line_color.a;
		COLOR = vec4(line_color.rgb, alpha);
	}
}
