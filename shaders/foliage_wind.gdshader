shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;

uniform vec3 foliage_color_a : source_color = vec3(0.14, 0.34, 0.14);
uniform vec3 foliage_color_b : source_color = vec3(0.24, 0.48, 0.19);
uniform vec3 backlight_tint : source_color = vec3(0.45, 0.62, 0.22);
uniform float wind_strength : hint_range(0.0, 0.5) = 0.09;
uniform float wind_speed : hint_range(0.0, 4.0) = 1.6;
uniform float roughness_val : hint_range(0.2, 1.0) = 0.68;

varying vec3 world_p;
varying float color_var;

void vertex() {
	vec4 wp = MODEL_MATRIX * vec4(VERTEX, 1.0);
	float sway_mask = clamp((VERTEX.y + 0.6) * 0.65, 0.0, 1.4);
	float gust = sin(TIME * wind_speed + wp.x * 0.65 + wp.z * 0.55)
		+ 0.45 * cos(TIME * wind_speed * 2.1 + wp.x * 1.4 - wp.z * 1.1);
	VERTEX.x += gust * wind_strength * sway_mask;
	VERTEX.z += gust * wind_strength * 0.65 * sway_mask;
	world_p = wp.xyz;
	color_var = fract(sin(dot(wp.xz, vec2(12.9898, 78.233))) * 43758.5453);
}

void fragment() {
	float leaf_grain = fract(sin(dot(floor(world_p * 14.0), vec3(12.989, 78.233, 37.719))) * 43758.545);
	vec3 col = mix(foliage_color_a, foliage_color_b, clamp(color_var * 0.55 + leaf_grain * 0.45, 0.0, 1.0));
	ALBEDO = col;
	ROUGHNESS = roughness_val;
	METALLIC = 0.0;
	SPECULAR = 0.25;
	BACKLIGHT = backlight_tint;
}
