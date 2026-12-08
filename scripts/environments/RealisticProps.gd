class_name RealisticProps
extends RefCounted

## Builds realistic PBR hero props & Minnesota park flora, with automatic .glb drop-in support.

static var _foliage_shader: Shader = null


static func _get_foliage_shader() -> Shader:
	if _foliage_shader == null:
		_foliage_shader = load("res://shaders/foliage_wind.gdshader") as Shader
	return _foliage_shader


static func _add_part(parent: Node3D, mesh: Mesh, mat: Material, pos: Vector3, rot: Vector3 = Vector3.ZERO, scl: Vector3 = Vector3.ONE) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = mesh
	mi.material_override = mat
	mi.position = pos
	mi.rotation = rot
	mi.scale = scl
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	parent.add_child(mi)
	return mi


static func build_brown_carrier_pack() -> Node3D:
	var root := Node3D.new()
	var main_mat := PBRMaterialFactory.make_fabric(PBRMaterialFactory.CHIA_CARRIER, 0.86, 0.28)
	var dark_mat := PBRMaterialFactory.make_leather(Color("#5C3A21"), 0.55)
	var body := CapsuleMesh.new()
	body.radius = 0.16
	body.height = 0.50
	_add_part(root, body, main_mat, Vector3(0.0, 0.26, 0.0), Vector3.ZERO, Vector3(1.15, 1.0, 0.82))
	var pocket := BoxMesh.new()
	pocket.size = Vector3(0.26, 0.20, 0.10)
	_add_part(root, pocket, dark_mat, Vector3(0.0, 0.17, 0.14))
	return root


static func build_balance_bike() -> Node3D:
	var glb := ModelLoader.try_load_glb("balance_bike", 0.58)
	if glb != null:
		return glb

	var root := Node3D.new()
	var frame_mat := PBRMaterialFactory.make_car_paint(Color("#C93232"))
	var tire_mat := PBRMaterialFactory.make_leather(Color("#1F2126"), 0.82)
	var chrome_mat := PBRMaterialFactory.make_metal(Color("#DDE2E8"), 0.16, 0.94)
	var brass_mat := PBRMaterialFactory.make_metal(Color("#F0C543"), 0.15, 0.95)
	var grip_mat := PBRMaterialFactory.make_leather(PBRMaterialFactory.OWEN_PANTS_TEAL, 0.65)

	for z_pos in [-0.34, 0.34]:
		var tire := TorusMesh.new()
		tire.inner_radius = 0.115
		tire.outer_radius = 0.165
		_add_part(root, tire, tire_mat, Vector3(0.0, 0.17, z_pos), Vector3(0.0, 0.0, PI * 0.5))
		var hub := CylinderMesh.new()
		hub.top_radius = 0.095
		hub.bottom_radius = 0.095
		hub.height = 0.04
		_add_part(root, hub, chrome_mat, Vector3(0.0, 0.17, z_pos), Vector3(0.0, 0.0, PI * 0.5))

	var bar := CylinderMesh.new()
	bar.top_radius = 0.022
	bar.bottom_radius = 0.022
	bar.height = 0.64
	_add_part(root, bar, frame_mat, Vector3(0.0, 0.31, 0.0), Vector3(PI * 0.5 - 0.18, 0.0, 0.0))

	var fork := CylinderMesh.new()
	fork.top_radius = 0.020
	fork.bottom_radius = 0.020
	fork.height = 0.46
	_add_part(root, fork, frame_mat, Vector3(0.0, 0.36, 0.28), Vector3(-0.24, 0.0, 0.0))

	var handle := CylinderMesh.new()
	handle.top_radius = 0.015
	handle.bottom_radius = 0.015
	handle.height = 0.42
	_add_part(root, handle, chrome_mat, Vector3(0.0, 0.56, 0.23), Vector3(0.0, 0.0, PI * 0.5))

	for x_side in [-0.18, 0.18]:
		var grip := CylinderMesh.new()
		grip.top_radius = 0.022
		grip.bottom_radius = 0.022
		grip.height = 0.09
		_add_part(root, grip, grip_mat, Vector3(x_side, 0.56, 0.23), Vector3(0.0, 0.0, PI * 0.5))

	var bell := SphereMesh.new()
	bell.radius = 0.030
	_add_part(root, bell, brass_mat, Vector3(0.11, 0.59, 0.24))

	var seat := CapsuleMesh.new()
	seat.radius = 0.045
	seat.height = 0.18
	_add_part(root, seat, PBRMaterialFactory.make_leather(Color("#241B17"), 0.55), Vector3(0.0, 0.43, -0.12), Vector3(PI * 0.5, 0.0, 0.0))

	return root


static func build_family_suv(facing_neg_z: bool = true) -> Dictionary:
	## Returns Dictionary with "root", "tailgate", "rear_door", "headlights", "taillights"
	var root := Node3D.new()
	var glb := ModelLoader.try_load_glb("family_suv", 1.72)
	if glb != null:
		if not facing_neg_z:
			glb.rotation.y = -PI * 0.5
		root.add_child(glb)
		return {"root": root, "tailgate": null, "rear_door": null, "headlights": [], "taillights": []}

	var body := Node3D.new()
	if not facing_neg_z:
		body.rotation.y = -PI * 0.5 # Default built facing -Z; rotate to face +X when needed
	root.add_child(body)

	var paint := PBRMaterialFactory.make_car_paint(Color("#214B63"))
	var glass := PBRMaterialFactory.make_glass(Color(0.08, 0.14, 0.20, 0.78))
	var chrome := PBRMaterialFactory.make_metal(Color("#D8DFE6"), 0.14, 0.94)
	var trim := PBRMaterialFactory.make_leather(Color("#1A1D22"), 0.65)
	var tire_mat := PBRMaterialFactory.make_leather(Color("#181A1E"), 0.85)

	# Sculpted Lower Body & Hood
	var lower := BoxMesh.new()
	lower.size = Vector3(1.94, 0.68, 4.28)
	_add_part(body, lower, paint, Vector3(0.0, 0.68, 0.0))

	var bumper_f := BoxMesh.new()
	bumper_f.size = Vector3(1.96, 0.28, 0.25)
	_add_part(body, bumper_f, trim, Vector3(0.0, 0.44, -2.08))
	_add_part(body, bumper_f, trim, Vector3(0.0, 0.44, 2.08))

	# Upper Cabin + Tinted Windows
	var cabin := BoxMesh.new()
	cabin.size = Vector3(1.72, 0.60, 2.32)
	_add_part(body, cabin, paint, Vector3(0.0, 1.30, 0.22))

	var win_band := BoxMesh.new()
	win_band.size = Vector3(1.76, 0.44, 2.04)
	_add_part(body, win_band, glass, Vector3(0.0, 1.30, 0.22))

	# Sloped Front Windshield
	var windshield := BoxMesh.new()
	windshield.size = Vector3(1.66, 0.66, 0.08)
	_add_part(body, windshield, glass, Vector3(0.0, 1.24, -1.04), Vector3(0.55, 0.0, 0.0))

	# Silver Roof Rails
	for rx in [-0.70, 0.70]:
		var rail := BoxMesh.new()
		rail.size = Vector3(0.06, 0.05, 1.95)
		_add_part(body, rail, chrome, Vector3(rx, 1.63, 0.24))

	# Side Mirrors
	for mx in [-1.04, 1.04]:
		var mirror := BoxMesh.new()
		mirror.size = Vector3(0.22, 0.13, 0.16)
		_add_part(body, mirror, paint, Vector3(mx, 1.12, -0.78))

	# Animated Tailgate (+Z rear)
	var tailgate := Node3D.new()
	tailgate.position = Vector3(0.0, 1.54, 2.12)
	body.add_child(tailgate)
	var gate_panel := BoxMesh.new()
	gate_panel.size = Vector3(1.64, 0.88, 0.10)
	_add_part(tailgate, gate_panel, paint, Vector3(0.0, -0.44, 0.02))

	# Animated Rear Side Door (+X side)
	var rear_door := Node3D.new()
	rear_door.position = Vector3(0.98, 0.84, 0.12)
	body.add_child(rear_door)
	var door_panel := BoxMesh.new()
	door_panel.size = Vector3(0.08, 0.72, 1.05)
	_add_part(rear_door, door_panel, paint, Vector3(0.0, 0.0, 0.52))

	# 4 Wheels with Chrome Alloy Hubs
	for w_pos in [Vector3(-0.96, 0.36, -1.32), Vector3(0.96, 0.36, -1.32), Vector3(-0.96, 0.36, 1.32), Vector3(0.96, 0.36, 1.32)]:
		var wheel := CylinderMesh.new()
		wheel.top_radius = 0.36
		wheel.bottom_radius = 0.36
		wheel.height = 0.24
		_add_part(body, wheel, tire_mat, w_pos, Vector3(0.0, 0.0, PI * 0.5))
		var hub := CylinderMesh.new()
		hub.top_radius = 0.20
		hub.bottom_radius = 0.20
		hub.height = 0.26
		_add_part(body, hub, chrome, w_pos, Vector3(0.0, 0.0, PI * 0.5))

	# LED Headlights (-Z front) & Taillights (+Z rear)
	var headlights: Array[MeshInstance3D] = []
	var taillights: Array[MeshInstance3D] = []
	var hl_mat := PBRMaterialFactory.make_emissive(Color("#FFF6D6"), 2.4)
	var tl_mat := PBRMaterialFactory.make_emissive(Color("#FF2E2E"), 2.6)
	for lx in [-0.68, 0.68]:
		var hl := BoxMesh.new()
		hl.size = Vector3(0.34, 0.16, 0.08)
		headlights.append(_add_part(body, hl, hl_mat, Vector3(lx, 0.76, -2.14)))
		taillights.append(_add_part(body, hl, tl_mat, Vector3(lx, 0.78, 2.14)))

	return {
		"root": root,
		"tailgate": tailgate,
		"rear_door": rear_door,
		"headlights": headlights,
		"taillights": taillights,
	}


static func build_minnesota_tree(kind: String = "maple", autumn: bool = false, tree_scale: float = 1.0) -> Node3D:
	var glb := ModelLoader.try_load_glb("pine_tree" if kind == "pine" else "maple_tree", 6.0 * tree_scale)
	if glb != null:
		return glb

	var root := Node3D.new()
	root.scale = Vector3(tree_scale, tree_scale, tree_scale)
	var bark := PBRMaterialFactory.make_wood(Color("#4E3726"), 0.92)

	var fol_mat := ShaderMaterial.new()
	fol_mat.shader = _get_foliage_shader()
	if kind == "pine":
		fol_mat.set_shader_parameter("foliage_color_a", Color(0.08, 0.23, 0.12))
		fol_mat.set_shader_parameter("foliage_color_b", Color(0.14, 0.34, 0.18))
		fol_mat.set_shader_parameter("backlight_tint", Color(0.24, 0.42, 0.20))
		var trunk := CylinderMesh.new()
		trunk.top_radius = 0.10
		trunk.bottom_radius = 0.24
		trunk.height = 4.2
		_add_part(root, trunk, bark, Vector3(0.0, 2.1, 0.0))
		for tier in range(4):
			var cone := CylinderMesh.new()
			cone.top_radius = 0.04
			cone.bottom_radius = 1.75 - tier * 0.32
			cone.height = 1.85 - tier * 0.15
			_add_part(root, cone, fol_mat, Vector3(0.0, 2.1 + tier * 1.15, 0.0))
	else:
		if autumn:
			fol_mat.set_shader_parameter("foliage_color_a", Color(0.68, 0.28, 0.08))
			fol_mat.set_shader_parameter("foliage_color_b", Color(0.88, 0.56, 0.14))
			fol_mat.set_shader_parameter("backlight_tint", Color(0.95, 0.58, 0.18))
		else:
			fol_mat.set_shader_parameter("foliage_color_a", Color(0.14, 0.36, 0.14))
			fol_mat.set_shader_parameter("foliage_color_b", Color(0.26, 0.52, 0.20))
			fol_mat.set_shader_parameter("backlight_tint", Color(0.45, 0.66, 0.22))
		var trunk := CylinderMesh.new()
		trunk.top_radius = 0.16
		trunk.bottom_radius = 0.28
		trunk.height = 2.6
		_add_part(root, trunk, bark, Vector3(0.0, 1.3, 0.0))
		for cluster in [
			[Vector3(0.0, 3.6, 0.0), 1.45],
			[Vector3(-0.95, 2.95, 0.35), 1.05],
			[Vector3(0.92, 3.05, -0.25), 1.08],
			[Vector3(0.15, 3.15, 0.85), 0.92],
			[Vector3(-0.25, 3.25, -0.82), 0.95],
		]:
			var s := SphereMesh.new()
			s.radius = cluster[1]
			_add_part(root, s, fol_mat, cluster[0], Vector3.ZERO, Vector3(1.08, 0.86, 1.05))
	return root


static func build_golden_keys() -> Node3D:
	var root := Node3D.new()
	var gold := PBRMaterialFactory.make_metal(Color("#FFD34D"), 0.14, 0.96)
	var fob_mat := PBRMaterialFactory.make_leather(Color("#1E2229"), 0.35)
	var fob := BoxMesh.new()
	fob.size = Vector3(0.16, 0.24, 0.06)
	_add_part(root, fob, fob_mat, Vector3(0.0, -0.04, 0.0))
	var ring := TorusMesh.new()
	ring.inner_radius = 0.06
	ring.outer_radius = 0.09
	_add_part(root, ring, gold, Vector3(0.0, 0.13, 0.0))
	var blade := BoxMesh.new()
	blade.size = Vector3(0.05, 0.28, 0.025)
	_add_part(root, blade, gold, Vector3(0.13, -0.06, 0.0), Vector3(0.0, 0.0, -0.42))
	return root
