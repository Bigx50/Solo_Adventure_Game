shader_type spatial;
render_mode blend_add, depth_draw_never, cull_disabled, unshaded;

// Playful Contrast "Super Mom Wave" shimmering golden-emerald energy ring
uniform vec3 inner_color : source_color = vec3(1.0, 0.88, 0.38);
uniform vec3 outer_color : source_color = vec3(0.24, 0.92, 0.54);
uniform float progress : hint_range(0.0, 1.0) = 0.25;

void fragment() {
	vec2 centered = UV * 2.0 - 1.0;
	float r = length(centered);
	float angle = atan(centered.y, centered.x);

	float ring_outer = smoothstep(0.98, 0.86, r) * smoothstep(0.58, 0.78, r);
	float ring_inner = smoothstep(0.62, 0.52, r) * smoothstep(0.32, 0.46, r);
	float sparkle = 0.7 + 0.3 * sin(angle * 12.0 + TIME * 14.0) * cos(r * 18.0 - TIME * 10.0);

	float fade = 1.0 - smoothstep(0.65, 1.0, progress);
	vec3 col = mix(outer_color, inner_color, clamp(ring_inner * 1.4, 0.0, 1.0));
	float alpha = (ring_outer * 0.85 + ring_inner * 0.95) * sparkle * fade;

	ALBEDO = col * 2.4;
	ALPHA = clamp(alpha, 0.0, 1.0);
}
