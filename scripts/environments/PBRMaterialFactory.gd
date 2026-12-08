class_name PBRMaterialFactory
extends RefCounted

# Exact outfit & skin palette harmonized with docs/references/Solo Adventure.jpg (CFA v3 r2)
const SKIN_LIGHT := Color("#EFC29C")
const SKIN_MEDIUM := Color("#E29D6B")
const SKIN_WARM := Color("#CF8B5A")

const CHIA_HAIR := Color("#1E1614")
const CHIA_SWEATER := Color("#1E6F32")
const CHIA_JEANS := Color("#234E8F")
const CHIA_SHOES := Color("#F2EFEA")
const CHIA_CARRIER := Color("#7A5032")

const LONG_CAP_NAVY := Color("#1A3057")
const LONG_CAP_BRIM := Color("#966136")
const LONG_PULLOVER := Color("#7E848B")
const LONG_JEANS := Color("#183668")
const LONG_SHOES := Color("#666C73")

const OWEN_CHARCOAL := Color("#2E3038") # Exact hex from CFA v3 r2 spec
const OWEN_PANTS_TEAL := Color("#14645C")
const OWEN_SHOES_BLUE := Color("#1B54A6")

const LUKA_NAVY := Color("#1C3B70")
const LUKA_WHITE := Color("#F4F5F7")

const RELATIVES_HUES: Array[Color] = [
	Color("#8B52B8"), # 1. Purple
	Color("#9E355A"), # 2. Berry Maroon
	Color("#D94645"), # 3. Coral-Red
	Color("#289E8B"), # 4. Mint-Teal
	Color("#E5B231"), # 5. Goldenrod
	Color("#A95EC9"), # 6. Lavender
	Color("#E05E9C"), # 7. Rose-Pink
	Color("#3E98D4"), # 8. Sky Blue
	Color("#4F6791"), # 9. Slate Blue
	Color("#E68432"), # 10. Warm Orange
]

static var _noise_cache: Dictionary = {}
static var _luka_stripe_mat: StandardMaterial3D = null


static func _get_noise_normal(key: String, freq: float, octaves: int = 4, bump_strength: float = 4.0) -> NoiseTexture2D:
	if _noise_cache.has(key):
		return _noise_cache[key]
	var tex := NoiseTexture2D.new()
	tex.width = 256
	tex.height = 256
	tex.seamless = true
	tex.as_normal_map = true
	tex.bump_strength = bump_strength
	var noise := FastNoiseLite.new()
	noise.noise_type = FastNoiseLite.TYPE_SIMPLEX_SMOOTH
	noise.frequency = freq
	noise.fractal_octaves = octaves
	tex.noise = noise
	_noise_cache[key] = tex
	return tex


static func make_skin(color: Color) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.roughness = 0.52
	mat.metallic = 0.0
	mat.subsurf_scatter_enabled = true
	mat.subsurf_scatter_strength = 0.32
	mat.subsurf_scatter_skin_mode = true
	mat.normal_enabled = true
	mat.normal_texture = _get_noise_normal("skin_pores", 0.14, 3, 0.8)
	mat.normal_scale = 0.18
	return mat


static func make_hair(color: Color) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.roughness = 0.36
	mat.metallic = 0.04
	mat.anisotropy_enabled = true
	mat.anisotropy = 0.45
	mat.normal_enabled = true
	mat.normal_texture = _get_noise_normal("hair_strands", 0.24, 3, 2.2)
	mat.normal_scale = 0.35
	return mat


static func make_fabric(color: Color, roughness: float = 0.86, weave_scale: float = 0.22) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.roughness = roughness
	mat.metallic = 0.0
	mat.rim_enabled = true
	mat.rim = 0.22
	mat.rim_tint = 0.45
	mat.normal_enabled = true
	mat.normal_texture = _get_noise_normal("fabric_%s" % str(weave_scale), weave_scale, 3, 2.5)
	mat.normal_scale = 0.38
	return mat


static func make_leather(color: Color, roughness: float = 0.38) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.roughness = roughness
	mat.metallic = 0.02
	mat.normal_enabled = true
	mat.normal_texture = _get_noise_normal("leather", 0.12, 3, 1.8)
	mat.normal_scale = 0.25
	return mat


static func make_metal(color: Color, roughness: float = 0.18, metallic: float = 0.92) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.roughness = roughness
	mat.metallic = metallic
	return mat


static func make_car_paint(color: Color) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.metallic = 0.68
	mat.roughness = 0.18
	mat.clearcoat_enabled = true
	mat.clearcoat = 1.0
	mat.clearcoat_roughness = 0.06
	return mat


static func make_glass(tint: Color = Color(0.12, 0.20, 0.26, 0.72)) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = tint
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.metallic = 0.15
	mat.roughness = 0.05
	mat.clearcoat_enabled = true
	mat.clearcoat = 1.0
	return mat


static func make_wood(color: Color = Color("#6B4A31"), roughness: float = 0.78) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.roughness = roughness
	mat.normal_enabled = true
	mat.normal_texture = _get_noise_normal("wood_grain", 0.08, 4, 4.5)
	mat.normal_scale = 0.55
	mat.uv1_scale = Vector3(2.0, 6.0, 2.0)
	return mat


static func make_asphalt(wet: bool = false) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color("#24272D") if wet else Color("#3A3E46")
	mat.roughness = 0.24 if wet else 0.84
	mat.metallic = 0.08 if wet else 0.0
	mat.clearcoat_enabled = wet
	mat.clearcoat = 0.65 if wet else 0.0
	mat.clearcoat_roughness = 0.14
	mat.normal_enabled = true
	mat.normal_texture = _get_noise_normal("asphalt", 0.18, 4, 3.6)
	mat.normal_scale = 0.45
	mat.uv1_scale = Vector3(12.0, 24.0, 12.0)
	return mat


static func make_grass() -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color("#2F5A29")
	mat.roughness = 0.90
	mat.normal_enabled = true
	mat.normal_texture = _get_noise_normal("grass_ground", 0.15, 4, 5.0)
	mat.normal_scale = 0.65
	mat.uv1_scale = Vector3(18.0, 18.0, 18.0)
	return mat


static func make_emissive(color: Color, energy: float = 3.2) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.emission_enabled = true
	mat.emission = color
	mat.emission_energy_multiplier = energy
	mat.roughness = 0.2
	return mat


static func get_luka_onesie_material() -> StandardMaterial3D:
	if _luka_stripe_mat != null:
		return _luka_stripe_mat
	var img := Image.create(64, 128, false, Image.FORMAT_RGBA8)
	var stripe_h := 12
	for y in range(128):
		var col := LUKA_NAVY if ((y / stripe_h) % 2 == 0) else LUKA_WHITE
		for x in range(64):
			img.set_pixel(x, y, col)
	var tex := ImageTexture.create_from_image(img)
	var mat := make_fabric(Color.WHITE, 0.85, 0.28)
	mat.albedo_texture = tex
	_luka_stripe_mat = mat
	return mat
