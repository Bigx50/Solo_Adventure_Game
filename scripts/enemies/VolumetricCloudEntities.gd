class_name VolumetricCloudEntities
extends RefCounted

## "Detective Pikachu" Playful Contrast volumetric cloud enemies:
## Ultra-tactile, fluffy subsurface-scattered volumetric storm clouds in a photoreal park!

static var _cloud_shader: Shader = null


static func _get_cloud_shader() -> Shader:
	if _cloud_shader == null:
		_cloud_shader = load("res://shaders/volumetric_cloud.gdshader") as Shader
	return _cloud_shader


static func make_cloud_material(core_col: Color, rim_col: Color = Color(0.84, 0.90, 0.98)) -> ShaderMaterial:
	var mat := ShaderMaterial.new()
	mat.shader = _get_cloud_shader()
	mat.set_shader_parameter("cloud_core_color", core_col)
	mat.set_shader_parameter("cloud_rim_color", rim_col)
	mat.set_shader_parameter("puff_strength", 0.09)
	mat.set_shader_parameter("puff_speed", 0.9)
	return mat


static func build_storm_puff() -> Dictionary:
	var root := Node3D.new()
	var body := Node3D.new()
	body.position.y = 0.72
	root.add_child(body)

	var mat := make_cloud_material(Color(0.24, 0.28, 0.36))
	for lobe in [
		[Vector3.ZERO, Vector3(0.45, 0.36, 0.38)],
		[Vector3(-0.30, -0.05, 0.04), Vector3(0.27, 0.24, 0.26)],
		[Vector3(0.30, -0.05, 0.04), Vector3(0.27, 0.24, 0.26)],
		[Vector3(0.0, 0.24, -0.04), Vector3(0.28, 0.24, 0.26)],
	]:
		var mi := MeshInstance3D.new()
		var sp := SphereMesh.new()
		sp.radius = 1.0
		mi.mesh = sp
		mi.material_override = mat
		mi.position = lobe[0]
		mi.scale = lobe[1]
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		body.add_child(mi)

	# Glossy glowing mischievous eyes (Detective Pikachu tactile contrast)
	var eye_glow := PBRMaterialFactory.make_emissive(Color("#FFE875"), 2.2)
	var pupil_mat := PBRMaterialFactory.make_leather(Color("#121014"), 0.04)
	for side in [-1, 1]:
		var eye := MeshInstance3D.new()
		var esp := SphereMesh.new()
		esp.radius = 0.062
		eye.mesh = esp
		eye.material_override = eye_glow
		eye.position = Vector3(side * 0.14, 0.04, 0.36)
		body.add_child(eye)

		var pup := MeshInstance3D.new()
		var psp := SphereMesh.new()
		psp.radius = 0.032
		pup.mesh = psp
		pup.material_override = pupil_mat
		pup.position = Vector3(side * 0.14, 0.04, 0.41)
		body.add_child(pup)

	return {"root": root, "body": body, "material": mat}


static func build_cloud_boss() -> Dictionary:
	var root := Node3D.new()
	var body := Node3D.new()
	body.position.y = 2.4
	root.add_child(body)

	var mat := make_cloud_material(Color(0.22, 0.26, 0.35), Color(0.86, 0.92, 1.0))
	mat.set_shader_parameter("puff_strength", 0.14)

	for lobe in [
		[Vector3.ZERO, Vector3(1.22, 0.94, 1.0)],
		[Vector3(-0.92, -0.12, 0.10), Vector3(0.74, 0.62, 0.70)],
		[Vector3(0.92, -0.12, 0.10), Vector3(0.74, 0.62, 0.70)],
		[Vector3(0.0, 0.74, -0.05), Vector3(0.78, 0.64, 0.70)],
		[Vector3(-0.56, 0.56, -0.08), Vector3(0.56, 0.50, 0.52)],
		[Vector3(0.56, 0.56, -0.08), Vector3(0.56, 0.50, 0.52)],
	]:
		var mi := MeshInstance3D.new()
		var sp := SphereMesh.new()
		sp.radius = 1.0
		mi.mesh = sp
		mi.material_override = mat
		mi.position = lobe[0]
		mi.scale = lobe[1]
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		body.add_child(mi)

	# Glowing electric lightning core light inside boss
	var core_light := OmniLight3D.new()
	core_light.light_color = Color("#7CD4FF")
	core_light.light_energy = 2.2
	core_light.omni_range = 7.0
	body.add_child(core_light)

	# Expressive glowing eyes
	var eye_glow := PBRMaterialFactory.make_emissive(Color("#FFE869"), 2.8)
	var pupil_mat := PBRMaterialFactory.make_leather(Color("#121014"), 0.04)
	for side in [-1, 1]:
		var eye := MeshInstance3D.new()
		var esp := SphereMesh.new()
		esp.radius = 0.17
		eye.mesh = esp
		eye.material_override = eye_glow
		eye.position = Vector3(side * 0.38, 0.15, 0.92)
		body.add_child(eye)

		var pup := MeshInstance3D.new()
		var psp := SphereMesh.new()
		psp.radius = 0.085
		pup.mesh = psp
		pup.material_override = pupil_mat
		pup.position = Vector3(side * 0.38, 0.15, 1.06)
		body.add_child(pup)

	# Dangling stolen golden car keys!
	var keys := RealisticProps.build_golden_keys()
	keys.position = Vector3(0.78, -0.72, 0.58)
	keys.scale = Vector3(1.5, 1.5, 1.5)
	body.add_child(keys)

	# Orbiting Golden Dizzy Stars (Phase 3)
	var stars := Node3D.new()
	stars.position = Vector3(0.0, 1.45, 0.0)
	stars.visible = false
	body.add_child(stars)
	var star_mat := PBRMaterialFactory.make_emissive(Color("#FFE45C"), 3.2)
	for i in range(4):
		var ang := float(i) * TAU * 0.25
		var smi := MeshInstance3D.new()
		var ssp := SphereMesh.new()
		ssp.radius = 0.14
		smi.mesh = ssp
		smi.material_override = star_mat
		smi.position = Vector3(cos(ang) * 0.95, 0.0, sin(ang) * 0.95)
		stars.add_child(smi)

	# Whirlwind Swirl Rings (Phase 3)
	var swirl := Node3D.new()
	swirl.position = Vector3(0.0, -0.7, 0.0)
	swirl.visible = false
	body.add_child(swirl)
	var swirl_mat := PBRMaterialFactory.make_emissive(Color("#9AD8FF"), 1.6)
	for i in range(3):
		var tmi := MeshInstance3D.new()
		var tor := TorusMesh.new()
		tor.inner_radius = 1.25 - i * 0.18
		tor.outer_radius = 1.38 - i * 0.18
		tmi.mesh = tor
		tmi.material_override = swirl_mat
		tmi.position = Vector3(0.0, i * 0.45, 0.0)
		swirl.add_child(tmi)

	return {
		"root": root,
		"body": body,
		"material": mat,
		"core_light": core_light,
		"keys": keys,
		"stars": stars,
		"swirl": swirl,
	}
