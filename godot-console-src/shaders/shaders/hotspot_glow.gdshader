shader_type canvas_item;

uniform vec4 glow_color : source_color = vec4(0.31, 0.82, 1.0, 1.0);
uniform float speed = 3.0;
uniform float ring_thickness = 0.12;

void fragment() {
	vec2 p = (UV - 0.5) * 2.0;
	float d = length(p);
	float pulse = 0.5 + 0.5 * sin(TIME * speed);
	float core = smoothstep(0.42, 0.34, d);
	float ring_r = mix(0.45, 0.92, fract(TIME * speed * 0.32));
	float ring = smoothstep(ring_thickness, 0.0, abs(d - ring_r)) * (1.0 - ring_r);
	float halo = smoothstep(0.98, 0.25, d) * (0.28 + 0.18 * pulse);
	float a = clamp(core * 0.9 + ring * 0.85 + halo, 0.0, 1.0);
	COLOR = vec4(mix(glow_color.rgb, vec3(1.0), core * 0.5), a * glow_color.a);
}
