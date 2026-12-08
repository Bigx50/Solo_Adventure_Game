shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;

// "Detective Pikachu" tactile fluffy volumetric storm-cloud shader
uniform vec3 cloud_core_color : source_color = vec3(0.24, 0.28, 0.36);
uniform vec3 cloud_rim_color : source_color = vec3(0.84, 0.90, 0.98);
uniform vec3 lightning_color : source_color = vec3(0.65, 0.88, 1.0);
uniform float puff_strength : hint_range(0.0, 0.25) = 0.085;
uniform float puff_speed : hint_range(0.0, 3.0) = 0.85;
uniform float lightning_pulse : hint_range(0.0, 4.0) = 0.0;
uniform float hit_flash : hint_range(0.0, 1.0) = 0.0;
uniform float cotton_candy_mix : hint_range(0.0, 1.0) = 0.0;

varying vec3 local_pos;

float hash31(vec3 p) {
	p = fract(p * 0.1031);
	p += dot(p, p.yzx + 33.33);
	return fract((p.x + p.y) * p.z);
}

float noise3d(vec3 p) {
	vec3 i = floor(p);
	vec3 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	float n000 = hash31(i + vec3(0, 0, 0));
	float n100 = hash31(i + vec3(1, 0, 0));
	float n010 = hash31(i + vec3(0, 1, 0));
	float n110 = hash31(i + vec3(1, 1, 0));
	float n001 = hash31(i + vec3(0, 0, 1));
	float n101 = hash31(i + vec3(1, 0, 1));
	float n011 = hash31(i + vec3(0, 1, 1));
	float n111 = hash31(i + vec3(1, 1, 1));
	float nx00 = mix(n000, n100, f.x);
	float nx10 = mix(n010, n110, f.x);
	float nx01 = mix(n001, n101, f.x);
	float nx11 = mix(n011, n111, f.x);
	float nxy0 = mix(nx00, nx10, f.y);
	float nxy1 = mix(nx01, nx11, f.y);
	return mix(nxy0, nxy1, f.z);
}

float fbm3(vec3 p) {
	float v = 0.0;
	float a = 0.5;
	for (int i = 0; i < 4; i++) {
		v += a * noise3d(p);
		p = p * 2.05 + vec3(5.2, 1.3, 2.8);
		a *= 0.5;
	}
	return v;
}

void vertex() {
	local_pos = VERTEX;
	float n = fbm3(VERTEX * 2.4 + vec3(TIME * puff_speed * 0.45, TIME * puff_speed * 0.25, -TIME * puff_speed * 0.3));
	VERTEX += NORMAL * (n - 0.45) * puff_strength;
}

void fragment() {
	float detail = fbm3(local_pos * 4.5 + vec3(TIME * 0.35, -TIME * 0.2, TIME * 0.25));
	float fresnel = pow(1.0 - clamp(dot(normalize(NORMAL), normalize(VIEW)), 0.0, 1.0), 2.4);

	vec3 storm_col = mix(cloud_core_color, cloud_rim_color, fresnel * 0.65 + detail * 0.22);
	vec3 candy_col = mix(vec3(0.98, 0.80, 0.90), vec3(1.0, 0.97, 0.99), fresnel * 0.7 + detail * 0.2);
	vec3 final_col = mix(storm_col, candy_col, cotton_candy_mix);
	final_col = mix(final_col, vec3(1.0, 0.95, 0.72), hit_flash);

	// Soft velvety cloud roughness + backlit subsurface glow
	ALBEDO = final_col;
	ROUGHNESS = 0.92;
	METALLIC = 0.0;
	SPECULAR = 0.12;
	BACKLIGHT = mix(vec3(0.42, 0.48, 0.58), vec3(0.95, 0.78, 0.88), cotton_candy_mix);

	// Internal crackling lightning core + hit flash emission
	float core_crack = smoothstep(0.62, 0.85, detail) * lightning_pulse;
	EMISSION = lightning_color * core_crack + vec3(0.95, 0.88, 0.55) * hit_flash * 0.85;
}
