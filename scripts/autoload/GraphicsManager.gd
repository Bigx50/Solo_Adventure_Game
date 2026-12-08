extends Node

signal preset_changed(preset_name: String)

enum QualityPreset { MEDIUM, HIGH, ULTRA }

var current_preset: QualityPreset = QualityPreset.ULTRA
var _active_world_env: WorldEnvironment = null


func get_preset_label() -> String:
	match current_preset:
		QualityPreset.MEDIUM:
			return "Medium"
		QualityPreset.HIGH:
			return "High"
		_:
			return "Ultra"


func cycle_preset() -> void:
	match current_preset:
		QualityPreset.ULTRA:
			set_preset(QualityPreset.HIGH)
		QualityPreset.HIGH:
			set_preset(QualityPreset.MEDIUM)
		QualityPreset.MEDIUM:
			set_preset(QualityPreset.ULTRA)


func set_preset(preset: QualityPreset) -> void:
	current_preset = preset
	if is_instance_valid(_active_world_env):
		apply_preset_to_environment(_active_world_env.environment)
	_apply_viewport_quality()
	emit_signal("preset_changed", get_preset_label())


func register_world_environment(world_env: WorldEnvironment) -> void:
	_active_world_env = world_env
	if is_instance_valid(_active_world_env) and _active_world_env.environment != null:
		apply_preset_to_environment(_active_world_env.environment)
	_apply_viewport_quality()


func _apply_viewport_quality() -> void:
	var vp := get_viewport()
	if vp == null:
		return
	match current_preset:
		QualityPreset.MEDIUM:
			vp.msaa_3d = Viewport.MSAA_DISABLED
			vp.screen_space_aa = Viewport.SCREEN_SPACE_AA_FXAA
			vp.use_taa = false
		QualityPreset.HIGH:
			vp.msaa_3d = Viewport.MSAA_2X
			vp.screen_space_aa = Viewport.SCREEN_SPACE_AA_FXAA
			vp.use_taa = true
		QualityPreset.ULTRA:
			vp.msaa_3d = Viewport.MSAA_4X
			vp.screen_space_aa = Viewport.SCREEN_SPACE_AA_FXAA
			vp.use_taa = true


func apply_preset_to_environment(env: Environment) -> void:
	if env == null:
		return
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_exposure = 1.05
	env.tonemap_white = 6.0

	match current_preset:
		QualityPreset.MEDIUM:
			env.sdfgi_enabled = false
			env.ssr_enabled = false
			env.ssao_enabled = true
			env.ssao_intensity = 1.1
			env.ssil_enabled = false
			env.volumetric_fog_enabled = false
			env.glow_enabled = true
			env.glow_intensity = 0.45
		QualityPreset.HIGH:
			env.sdfgi_enabled = true
			env.sdfgi_use_occlusion = true
			env.ssr_enabled = false
			env.ssao_enabled = true
			env.ssao_intensity = 1.4
			env.ssil_enabled = true
			env.ssil_intensity = 0.65
			env.volumetric_fog_enabled = true
			env.volumetric_fog_density = 0.008
			env.glow_enabled = true
			env.glow_intensity = 0.6
		QualityPreset.ULTRA:
			env.sdfgi_enabled = true
			env.sdfgi_use_occlusion = true
			env.sdfgi_bounce_feedback = 0.55
			env.ssr_enabled = true
			env.ssr_max_steps = 48
			env.ssao_enabled = true
			env.ssao_radius = 0.85
			env.ssao_intensity = 1.65
			env.ssil_enabled = true
			env.ssil_intensity = 0.85
			env.volumetric_fog_enabled = true
			env.volumetric_fog_density = 0.011
			env.volumetric_fog_anisotropy = 0.65
			env.glow_enabled = true
			env.glow_normalized = true
			env.glow_intensity = 0.72
			env.glow_bloom = 0.16


func create_aaa_environment(mood: String) -> Environment:
	var env := Environment.new()
	var sky := Sky.new()
	var sky_mat := ProceduralSkyMaterial.new()

	match mood:
		"golden_park":
			sky_mat.sky_top_color = Color(0.18, 0.42, 0.76)
			sky_mat.sky_horizon_color = Color(0.86, 0.74, 0.62)
			sky_mat.ground_bottom_color = Color(0.16, 0.22, 0.15)
			sky_mat.ground_horizon_color = Color(0.55, 0.52, 0.44)
			sky_mat.sun_angle_max = 28.0
			sky_mat.sun_curve = 0.12
			env.fog_enabled = true
			env.fog_light_color = Color(0.85, 0.78, 0.68)
			env.fog_density = 0.0045
			env.volumetric_fog_albedo = Color(0.95, 0.86, 0.72)
		"studio_lineup":
			sky_mat.sky_top_color = Color(0.88, 0.85, 0.79)
			sky_mat.sky_horizon_color = Color(0.96, 0.94, 0.88)
			sky_mat.ground_bottom_color = Color(0.75, 0.72, 0.66)
			sky_mat.ground_horizon_color = Color(0.90, 0.87, 0.80)
			env.fog_enabled = false
			env.volumetric_fog_albedo = Color(0.98, 0.96, 0.92)
		"twilight_road":
			sky_mat.sky_top_color = Color(0.06, 0.08, 0.20)
			sky_mat.sky_horizon_color = Color(0.42, 0.26, 0.34)
			sky_mat.ground_bottom_color = Color(0.05, 0.06, 0.09)
			sky_mat.ground_horizon_color = Color(0.18, 0.15, 0.22)
			env.fog_enabled = true
			env.fog_light_color = Color(0.28, 0.22, 0.34)
			env.fog_density = 0.0085
			env.volumetric_fog_albedo = Color(0.45, 0.36, 0.52)
		"dark_interior":
			sky_mat.sky_top_color = Color(0.03, 0.04, 0.08)
			sky_mat.sky_horizon_color = Color(0.06, 0.07, 0.12)
			sky_mat.ground_bottom_color = Color(0.02, 0.02, 0.04)
			sky_mat.ground_horizon_color = Color(0.04, 0.05, 0.08)
			env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
			env.ambient_light_color = Color(0.10, 0.12, 0.20)
			env.ambient_light_energy = 0.25
		"warm_party":
			sky_mat.sky_top_color = Color(0.96, 0.86, 0.70)
			sky_mat.sky_horizon_color = Color(0.99, 0.92, 0.80)
			sky_mat.ground_bottom_color = Color(0.42, 0.30, 0.20)
			sky_mat.ground_horizon_color = Color(0.75, 0.62, 0.46)
			env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
			env.ambient_light_energy = 0.85

	sky.sky_material = sky_mat
	env.background_mode = Environment.BG_SKY
	env.sky = sky
	env.adjustment_enabled = true
	env.adjustment_contrast = 1.06
	env.adjustment_saturation = 1.08

	apply_preset_to_environment(env)
	if mood == "studio_lineup" or mood == "warm_party" or mood == "dark_interior":
		env.volumetric_fog_enabled = false
	return env
