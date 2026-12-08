shader_type spatial;
render_mode blend_mix, depth_draw_always, cull_back, diffuse_burley, specular_schlick_ggx;

uniform vec3 shallow_color : source_color = vec3(0.11, 0.38, 0.48);
uniform vec3 deep_color : source_color = vec3(0.03, 0.13, 0.22);
uniform vec3 foam_color : source_color = vec3(0.88, 0.94, 0.97);
uniform float wave_height : hint_range(0.0, 0.3) = 0.055;
uniform float wave_speed : hint_range(0.0, 3.0) = 0.9;
uniform float metallic_val : hint_range(0.0, 1.0) = 0.08;
uniform float roughness_val : hint_range(0.01, 0.5) = 0.045;
uniform float beer_factor : hint_range(0.1, 4.0) = 1.15;
uniform float foam_distance : hint_range(0.05, 2.0) = 0.55;

uniform sampler2D depth_texture : hint_depth_texture, filter_linear_mipmap;
uniform sampler2D screen_texture : hint_screen_texture, filter_linear_mipmap;

varying vec3 world_pos;

float hash21(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}

float noise2d(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	float a = hash21(i);
	float b = hash21(i + vec2(1.0, 0.0));
	float c = hash21(i + vec2(0.0, 1.0));
	float d = hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
	float v = 0.0;
	float a = 0.5;
	for (int i = 0; i < 4; i++) {
		v += a * noise2d(p);
		p = p * 2.04 + vec2(17.1, 31.7);
		a *= 0.5;
	}
	return v;
}

float wave_surface(vec2 xz, float t) {
	float w1 = sin(xz.x * 0.85 + t * 1.35 + xz.y * 0.45) * 0.45;
	float w2 = cos(xz.y * 1.15 - t * 1.1 + xz.x * 0.35) * 0.35;
	float w3 = (fbm(xz * 0.42 + vec2(t * 0.25, -t * 0.18)) - 0.5) * 0.8;
	return (w1 + w2 + w3) * wave_height;
}

void vertex() {
	vec4 wp = MODEL_MATRIX * vec4(VERTEX, 1.0);
	float t = TIME * wave_speed;
	float h = wave_surface(wp.xz, t);
	VERTEX.y += h;

	// Analytical finite-difference normal for crisp specular reflections
	float eps = 0.15;
	float hx = wave_surface(wp.xz + vec2(eps, 0.0), t);
	float hz = wave_surface(wp.xz + vec2(0.0, eps), t);
	vec3 tangent_x = normalize(vec3(eps, hx - h, 0.0));
	vec3 tangent_z = normalize(vec3(0.0, hz - h, eps));
	NORMAL = normalize(cross(tangent_z, tangent_x));
	world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	float t = TIME * wave_speed;
	// High-frequency micro ripples
	float n1 = fbm(world_pos.xz * 2.1 + vec2(t * 0.45, t * 0.28));
	float n2 = fbm(world_pos.xz * 3.8 - vec2(t * 0.32, -t * 0.4));
	float ripple = (n1 + n2) * 0.5;

	// Depth-based Beer-Lambert water absorption + shoreline foam
	float depth_raw = texture(depth_texture, SCREEN_UV).r;
	vec3 ndc = vec3(SCREEN_UV * 2.0 - 1.0, depth_raw);
	vec4 view_depth_pos = INV_PROJECTION_MATRIX * vec4(ndc, 1.0);
	view_depth_pos.xyz /= view_depth_pos.w;
	float water_depth = max(0.0, -view_depth_pos.z + VERTEX.z);

	float absorb = clamp(1.0 - exp(-water_depth * beer_factor), 0.0, 1.0);
	vec2 refr_uv = SCREEN_UV + vec2(n1 - 0.5, n2 - 0.5) * 0.012 * clamp(water_depth, 0.0, 1.0);
	vec3 under_col = texture(screen_texture, refr_uv).rgb;

	vec3 water_tint = mix(shallow_color, deep_color, absorb);
	vec3 base_col = mix(under_col * 0.85 + shallow_color * 0.25, water_tint, clamp(absorb + 0.32, 0.0, 0.94));

	// Fresnel reflection boost at grazing angles
	float fresnel = pow(1.0 - clamp(dot(normalize(NORMAL), normalize(VIEW)), 0.0, 1.0), 4.0);
	vec3 sky_reflect = vec3(0.76, 0.86, 0.96);
	base_col = mix(base_col, sky_reflect, fresnel * 0.58);

	// Shoreline & dock contact foam
	float foam_mask = smoothstep(foam_distance, 0.04, water_depth) * smoothstep(0.32, 0.72, ripple + 0.2);
	base_col = mix(base_col, foam_color, clamp(foam_mask, 0.0, 0.88));

	ALBEDO = base_col;
	METALLIC = metallic_val;
	ROUGHNESS = mix(roughness_val, 0.22, foam_mask);
	SPECULAR = 0.85;
	NORMAL_MAP = vec3(0.5 + (n1 - 0.5) * 0.25, 0.5 + (n2 - 0.5) * 0.25, 1.0);
	NORMAL_MAP_DEPTH = 0.6;
}
