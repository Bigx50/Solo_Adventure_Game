class_name RealisticHumanoidRig
extends Node3D

## Articulated realistic human rig (7-head adult / 5-head toddler / 4-head baby)
## with automatic drop-in .glb replacement via ModelLoader and smooth procedural animation.

@export var target_height: float = 1.60
@export var anim_state: String = "idle" # idle, walk, jump, attack, cheer, clap, blow, bike, lift, carried, hidden
@export var invulnerable: bool = false

var _glb_node: Node3D = null
var _glb_anim: AnimationPlayer = null

var _rig_root: Node3D = null
var _pelvis: Node3D = null
var _head_pivot: Node3D = null
var _left_leg: Node3D = null
var _right_leg: Node3D = null
var _left_arm: Node3D = null
var _right_arm: Node3D = null
var _carrier_luka_slot: Node3D = null
var _bike_node: Node3D = null
var _time: float = 0.0
var _phase_offset: float = 0.0


func setup_from_spec(spec: Dictionary) -> void:
	target_height = spec.get("height", 1.60)
	_phase_offset = spec.get("phase_offset", 0.0)
	var model_name: String = spec.get("glb_name", "")

	# 1. Check for user-supplied photorealistic .glb first!
	if model_name != "":
		_glb_node = ModelLoader.try_load_glb(model_name, target_height)
		if _glb_node != null:
			add_child(_glb_node)
			_glb_anim = ModelLoader.find_animation_player(_glb_node)
			return

	# 2. Build realistic anatomical PBR fallback rig normalized to exact target_height
	_build_anatomical_rig(spec)


func get_carrier_slot() -> Node3D:
	return _carrier_luka_slot


func attach_balance_bike(bike: Node3D) -> void:
	_bike_node = bike
	add_child(bike)


func _process(delta: float) -> void:
	_time += delta
	var t := _time + _phase_offset

	visible = true
	if invulnerable:
		visible = int(t * 14.0) % 2 == 0

	if _glb_anim != null:
		match anim_state:
			"walk":
				ModelLoader.play_matching_anim(_glb_anim, ["walk", "run", "jog"])
			"jump":
				ModelLoader.play_matching_anim(_glb_anim, ["jump"])
			"attack":
				ModelLoader.play_matching_anim(_glb_anim, ["attack", "cast", "wave"])
			"cheer", "clap":
				ModelLoader.play_matching_anim(_glb_anim, ["cheer", "victory", "clap", "dance"])
			_:
				ModelLoader.play_matching_anim(_glb_anim, ["idle", "breathe"])
		return

	if _rig_root == null:
		return

	# Hidden behind furniture (Birthday Party surprise crouch)
	if anim_state == "hidden":
		_rig_root.position.y = lerpf(_rig_root.position.y, -target_height * 0.72, minf(1.0, delta * 10.0))
		return

	var base_y := 0.10 if _bike_node != null else 0.0
	var bounce := 0.0
	var swing := 0.0

	match anim_state:
		"walk":
			swing = sin(t * 9.5)
			bounce = absf(sin(t * 9.5)) * (target_height * 0.022)
		"bike":
			swing = sin(t * 8.5)
			bounce = absf(sin(t * 8.5)) * 0.02
		"cheer", "clap":
			bounce = absf(sin(t * 7.2)) * (target_height * 0.042)
		"carried":
			bounce = sin(t * 4.5) * 0.015
		_:
			bounce = sin(t * 2.1) * 0.005

	_rig_root.position.y = lerpf(_rig_root.position.y, base_y + bounce, minf(1.0, delta * 14.0))

	if _left_leg != null and _right_leg != null:
		if _bike_node != null:
			_left_leg.rotation.x = -0.35 + swing * 0.28
			_right_leg.rotation.x = -0.35 - swing * 0.28
			_left_leg.rotation.z = 0.22
			_right_leg.rotation.z = -0.22
		elif anim_state == "jump":
			_left_leg.rotation.x = -0.35
			_right_leg.rotation.x = 0.25
		else:
			_left_leg.rotation.x = swing * 0.52
			_right_leg.rotation.x = -swing * 0.52
			_left_leg.rotation.z = 0.0
			_right_leg.rotation.z = 0.0

	if _left_arm != null and _right_arm != null:
		if _bike_node != null:
			_left_arm.rotation = Vector3(-0.85, 0.0, 0.14)
			_right_arm.rotation = Vector3(-0.85, 0.0, -0.14)
		elif anim_state == "attack":
			_left_arm.rotation = Vector3(-1.35, 0.0, 0.45)
			_right_arm.rotation = Vector3(-1.35, 0.0, -0.45)
		elif anim_state == "cheer":
			_left_arm.rotation = Vector3(-2.55 + sin(t * 9.0) * 0.25, 0.0, 0.24)
			_right_arm.rotation = Vector3(-2.55 - sin(t * 9.0) * 0.25, 0.0, -0.24)
		elif anim_state == "clap":
			var clap := sin(t * 14.0) * 0.25
			_left_arm.rotation = Vector3(-1.25, 0.0, -0.34 + clap)
			_right_arm.rotation = Vector3(-1.25, 0.0, 0.34 - clap)
		elif anim_state == "lift":
			_left_arm.rotation = Vector3(-1.15, 0.0, 0.08)
			_right_arm.rotation = Vector3(-1.15, 0.0, -0.08)
		elif _carrier_luka_slot != null:
			_left_arm.rotation = Vector3(-0.52 + swing * 0.12, 0.0, -0.16)
			_right_arm.rotation = Vector3(-0.52 - swing * 0.12, 0.0, 0.16)
		else:
			_left_arm.rotation = Vector3(-swing * 0.45, 0.0, 0.07)
			_right_arm.rotation = Vector3(swing * 0.45, 0.0, -0.07)

	if _head_pivot != null:
		_head_pivot.rotation.x = 0.18 if anim_state == "blow" else 0.0
		_head_pivot.rotation.z = sin(t * 4.5) * 0.05 if anim_state == "cheer" else sin(t * 1.6) * 0.015


func _add_mesh(parent: Node3D, mesh: Mesh, mat: Material, pos: Vector3, rot: Vector3 = Vector3.ZERO, scl: Vector3 = Vector3.ONE) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = mesh
	mi.material_override = mat
	mi.position = pos
	mi.rotation = rot
	mi.scale = scl
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	parent.add_child(mi)
	return mi


func _build_anatomical_rig(spec: Dictionary) -> void:
	_rig_root = Node3D.new()
	add_child(_rig_root)

	var h: float = spec.get("height", 1.60)
	var heads_tall: float = spec.get("heads_tall", 7.1) # 7.1 adults, 5.2 toddler, 4.0 baby
	var shoulder_w: float = spec.get("shoulder_width", h * 0.23)
	var head_h: float = h / heads_tall
	var head_r: float = head_h * 0.49

	# Vertical landmarks (feet grounded at y = 0.0, crown/cap apex at y = h exact!)
	var cap_extra: float = spec.get("cap_extra", 0.0)
	var head_center_y: float = h - cap_extra - head_r * 1.05
	var neck_base_y: float = head_center_y - head_r * 1.28
	var hip_y: float = h * spec.get("hip_ratio", 0.48)
	var torso_h: float = maxf(0.14, neck_base_y - hip_y)
	var shoe_h: float = h * 0.055
	var leg_len: float = maxf(0.12, hip_y - shoe_h * 0.6)

	var skin_mat: StandardMaterial3D = PBRMaterialFactory.make_skin(spec.get("skin_color", PBRMaterialFactory.SKIN_MEDIUM))
	var hair_mat: StandardMaterial3D = PBRMaterialFactory.make_hair(spec.get("hair_color", PBRMaterialFactory.CHIA_HAIR))
	var top_mat: StandardMaterial3D = spec.get("top_material", PBRMaterialFactory.make_fabric(spec.get("top_color", PBRMaterialFactory.CHIA_SWEATER)))
	var pants_mat: StandardMaterial3D = spec.get("pants_material", PBRMaterialFactory.make_fabric(spec.get("pants_color", PBRMaterialFactory.CHIA_JEANS), 0.90, 0.30))
	var shoe_mat: StandardMaterial3D = PBRMaterialFactory.make_leather(spec.get("shoe_color", PBRMaterialFactory.CHIA_SHOES), 0.42)
	var sole_mat: StandardMaterial3D = PBRMaterialFactory.make_leather(Color("#E5E2DC"), 0.72)

	# --- LEGS (Articulated at hip_y) ---
	var hip_x: float = shoulder_w * 0.29
	var leg_r: float = shoulder_w * 0.18
	for side in [-1, 1]:
		var leg_pivot := Node3D.new()
		leg_pivot.position = Vector3(side * hip_x, hip_y, 0.0)
		_rig_root.add_child(leg_pivot)
		if side > 0:
			_left_leg = leg_pivot
		else:
			_right_leg = leg_pivot

		var leg_cap := CapsuleMesh.new()
		leg_cap.radius = leg_r
		leg_cap.height = leg_len
		_add_mesh(leg_pivot, leg_cap, pants_mat, Vector3(0.0, -leg_len * 0.48, 0.0))

		# Rolled denim cuff for Chia
		if spec.get("rolled_cuffs", false):
			var cuff := CylinderMesh.new()
			cuff.top_radius = leg_r * 1.12
			cuff.bottom_radius = leg_r * 1.12
			cuff.height = 0.05
			var cuff_mat := PBRMaterialFactory.make_fabric(Color("#3267B8"), 0.88)
			_add_mesh(leg_pivot, cuff, cuff_mat, Vector3(0.0, -leg_len + 0.03, 0.0))

		# Realistic Sneaker
		var shoe_box := CapsuleMesh.new()
		shoe_box.radius = shoe_h * 0.56
		shoe_box.height = h * 0.145
		_add_mesh(leg_pivot, shoe_box, shoe_mat, Vector3(0.0, -hip_y + shoe_h * 0.55, h * 0.032), Vector3(PI * 0.5, 0.0, 0.0))
		var sole := BoxMesh.new()
		sole.size = Vector3(leg_r * 2.1, shoe_h * 0.34, h * 0.145)
		_add_mesh(leg_pivot, sole, sole_mat, Vector3(0.0, -hip_y + shoe_h * 0.17, h * 0.03))

	# --- PELVIS & ANATOMICAL TORSO ---
	_pelvis = Node3D.new()
	_pelvis.position = Vector3(0.0, hip_y, 0.0)
	_rig_root.add_child(_pelvis)

	var hip_sphere := SphereMesh.new()
	hip_sphere.radius = 1.0
	_add_mesh(_rig_root, hip_sphere, pants_mat, Vector3(0.0, hip_y + 0.02, 0.0), Vector3.ZERO, Vector3(shoulder_w * 0.46, h * 0.055, shoulder_w * 0.30))

	var torso_mesh := CapsuleMesh.new()
	torso_mesh.radius = shoulder_w * 0.45
	torso_mesh.height = torso_h + shoulder_w * 0.35
	_add_mesh(_rig_root, torso_mesh, top_mat, Vector3(0.0, hip_y + torso_h * 0.52, 0.0), Vector3.ZERO, Vector3(1.0, 1.0, 0.64))

	# Long's half-zip pullover collar, white tee peek & metallic zipper
	if spec.get("half_zip", false):
		var collar := TorusMesh.new()
		collar.inner_radius = head_r * 0.42
		collar.outer_radius = head_r * 0.68
		_add_mesh(_rig_root, collar, top_mat, Vector3(0.0, neck_base_y + 0.01, 0.0))
		var v_tee := CylinderMesh.new()
		v_tee.top_radius = 0.045
		v_tee.bottom_radius = 0.005
		v_tee.height = 0.09
		_add_mesh(_rig_root, v_tee, PBRMaterialFactory.make_fabric(Color("#F4F5F7"), 0.85), Vector3(0.0, neck_base_y - 0.03, shoulder_w * 0.27))
		var zip := BoxMesh.new()
		zip.size = Vector3(0.014, torso_h * 0.35, 0.014)
		_add_mesh(_rig_root, zip, PBRMaterialFactory.make_metal(Color("#2D323A"), 0.35, 0.75), Vector3(0.0, neck_base_y - torso_h * 0.24, shoulder_w * 0.29))

	# Owen's hoodie center zip & draped hood collar
	if spec.get("hoodie_zip", false):
		var zip := BoxMesh.new()
		zip.size = Vector3(0.012, torso_h * 0.82, 0.012)
		_add_mesh(_rig_root, zip, PBRMaterialFactory.make_metal(Color("#7A808D"), 0.35, 0.7), Vector3(0.0, hip_y + torso_h * 0.50, shoulder_w * 0.28))

	# --- ARMS (Natural anatomical shoulder-to-hand taper) ---
	var arm_len: float = torso_h * 1.08
	var arm_r: float = shoulder_w * 0.135
	var shoulder_y: float = neck_base_y - arm_r * 0.65
	for side in [-1, 1]:
		var arm_pivot := Node3D.new()
		arm_pivot.position = Vector3(side * shoulder_w * 0.49, shoulder_y, 0.0)
		_rig_root.add_child(arm_pivot)
		if side > 0:
			_left_arm = arm_pivot
		else:
			_right_arm = arm_pivot

		var sleeve := CapsuleMesh.new()
		sleeve.radius = arm_r
		sleeve.height = arm_len
		_add_mesh(arm_pivot, sleeve, top_mat, Vector3(side * 0.01, -arm_len * 0.45, 0.0), Vector3(0.0, 0.0, side * 0.06))

		var hand := SphereMesh.new()
		hand.radius = arm_r * 0.86
		_add_mesh(arm_pivot, hand, skin_mat, Vector3(side * 0.02, -arm_len * 0.94, 0.01), Vector3.ZERO, Vector3(0.88, 1.15, 0.72))

		# CHIA'S GOLD + DIAMOND WEDDING RING ON LEFT RING FINGER (+X hand when facing +Z)
		if side > 0 and spec.get("wedding_ring", false):
			var band := TorusMesh.new()
			band.inner_radius = 0.011
			band.outer_radius = 0.018
			_add_mesh(arm_pivot, band, PBRMaterialFactory.make_metal(Color("#F6C945"), 0.12, 0.96), Vector3(side * 0.028, -arm_len * 0.97, 0.036), Vector3(0.25, 0.0, 0.0))
			var gem := SphereMesh.new()
			gem.radius = 0.011
			_add_mesh(arm_pivot, gem, PBRMaterialFactory.make_emissive(Color("#FFFDF5"), 1.6), Vector3(side * 0.028, -arm_len * 0.97, 0.052))

	# --- NECK & REALISTIC 7-HEAD PROPORTION HEAD ---
	var neck := CylinderMesh.new()
	neck.top_radius = head_r * 0.38
	neck.bottom_radius = head_r * 0.44
	neck.height = head_r * 0.85
	_add_mesh(_rig_root, neck, skin_mat, Vector3(0.0, neck_base_y + head_r * 0.35, 0.0))

	_head_pivot = Node3D.new()
	_head_pivot.position = Vector3(0.0, head_center_y, 0.0)
	_rig_root.add_child(_head_pivot)

	# Anatomically oval cranium + gentle jaw
	var head_sphere := SphereMesh.new()
	head_sphere.radius = head_r
	_add_mesh(_head_pivot, head_sphere, skin_mat, Vector3.ZERO, Vector3.ZERO, Vector3(0.84, 1.06, 0.92))

	# Ears
	for side in [-1, 1]:
		var ear := SphereMesh.new()
		ear.radius = head_r * 0.18
		_add_mesh(_head_pivot, ear, skin_mat, Vector3(side * head_r * 0.84, -head_r * 0.04, -head_r * 0.04), Vector3.ZERO, Vector3(0.55, 1.15, 0.72))

	# Realistic Facial Features (NO toon ink outlines — PBR glossy eyes, sclera, eyebrows, nose, warm smile)
	_build_realistic_face(_head_pivot, head_r, spec.get("skin_color", PBRMaterialFactory.SKIN_MEDIUM), spec.get("hair_color", PBRMaterialFactory.CHIA_HAIR))

	# Hair / Hat styling matching Solo Adventure.jpg
	_build_hair_and_hat(_head_pivot, head_r, hair_mat, spec)

	# Optional front baby carrier slot for Chia (Act I)
	if spec.get("carrying_luka", false):
		var carrier_mat := PBRMaterialFactory.make_fabric(PBRMaterialFactory.CHIA_CARRIER, 0.88, 0.32)
		var pouch := BoxMesh.new()
		pouch.size = Vector3(shoulder_w * 0.76, torso_h * 0.54, 0.17)
		_add_mesh(_rig_root, pouch, carrier_mat, Vector3(0.0, hip_y + torso_h * 0.42, shoulder_w * 0.36))
		_carrier_luka_slot = Node3D.new()
		_carrier_luka_slot.position = Vector3(0.0, hip_y + torso_h * 0.08, shoulder_w * 0.42)
		_rig_root.add_child(_carrier_luka_slot)


func _build_realistic_face(head: Node3D, r: float, skin_color: Color, hair_color: Color) -> void:
	var sclera_mat := PBRMaterialFactory.make_leather(Color("#FAF8F5"), 0.08)
	var iris_mat := PBRMaterialFactory.make_leather(Color("#2B1C14"), 0.04)
	var brow_mat := PBRMaterialFactory.make_hair(hair_color)
	var lip_mat := PBRMaterialFactory.make_skin(skin_color.lerp(Color("#B85852"), 0.45))
	var nose_mat := PBRMaterialFactory.make_skin(skin_color.darkened(0.04))

	var z_front := r * 0.87
	for side in [-1, 1]:
		var eye_pos := Vector3(side * r * 0.30, r * 0.08, z_front * 0.96)
		var sclera := SphereMesh.new()
		sclera.radius = r * 0.115
		_add_mesh(head, sclera, sclera_mat, eye_pos, Vector3.ZERO, Vector3(1.15, 0.82, 0.55))

		var iris := SphereMesh.new()
		iris.radius = r * 0.068
		_add_mesh(head, iris, iris_mat, eye_pos + Vector3(0.0, 0.0, r * 0.048), Vector3.ZERO, Vector3(1.0, 1.0, 0.45))

		var brow := CapsuleMesh.new()
		brow.radius = r * 0.028
		brow.height = r * 0.24
		_add_mesh(head, brow, brow_mat, eye_pos + Vector3(0.0, r * 0.16, r * 0.01), Vector3(0.0, 0.0, PI * 0.5 - side * 0.10))

	# Sculpted nose bridge & tip
	var nose := CapsuleMesh.new()
	nose.radius = r * 0.062
	nose.height = r * 0.24
	_add_mesh(head, nose, nose_mat, Vector3(0.0, -r * 0.05, z_front * 1.03), Vector3(-0.22, 0.0, 0.0))

	# Warm natural smile
	var smile := CapsuleMesh.new()
	smile.radius = r * 0.045
	smile.height = r * 0.28
	_add_mesh(head, smile, lip_mat, Vector3(0.0, -r * 0.34, z_front * 0.95), Vector3(0.0, 0.0, PI * 0.5))


func _build_hair_and_hat(head: Node3D, r: float, hair_mat: StandardMaterial3D, spec: Dictionary) -> void:
	var hair_style: String = spec.get("hair_style", "short")

	# Base hair cap
	var crown := SphereMesh.new()
	crown.radius = r * 1.02
	_add_mesh(head, crown, hair_mat, Vector3(0.0, r * 0.16, -r * 0.10), Vector3.ZERO, Vector3(0.92, 0.96, 0.96))

	match hair_style:
		"chia_wavy":
			for side in [-1, 1]:
				for i in range(4):
					var curl := SphereMesh.new()
					curl.radius = r * (0.46 - i * 0.03)
					_add_mesh(head, curl, hair_mat, Vector3(side * r * (0.94 + (i % 2) * 0.10), r * (0.12 - i * 0.62), -r * 0.06))
			var back_hair := CapsuleMesh.new()
			back_hair.radius = r * 0.88
			back_hair.height = r * 2.4
			_add_mesh(head, back_hair, hair_mat, Vector3(0.0, -r * 0.85, -r * 0.58), Vector3.ZERO, Vector3(1.1, 1.0, 0.55))
		"bob":
			for side in [-1, 1]:
				var bob_side := CapsuleMesh.new()
				bob_side.radius = r * 0.42
				bob_side.height = r * 1.2
				_add_mesh(head, bob_side, hair_mat, Vector3(side * r * 0.88, -r * 0.25, -r * 0.10))
		"ponytail":
			var tail := CapsuleMesh.new()
			tail.radius = r * 0.35
			tail.height = r * 1.35
			_add_mesh(head, tail, hair_mat, Vector3(0.0, -r * 0.15, -r * 1.05), Vector3(0.45, 0.0, 0.0))
		"curly":
			for offset in [Vector3(-0.85, 0.25, -0.1), Vector3(0.85, 0.25, -0.1), Vector3(-0.5, 0.85, -0.1), Vector3(0.5, 0.85, -0.1), Vector3(0.0, 0.95, -0.1)]:
				var puff := SphereMesh.new()
				puff.radius = r * 0.52
				_add_mesh(head, puff, hair_mat, offset * r)
		"spiky_baby", "owen_spiky":
			for x in [-0.45, -0.15, 0.18, 0.46]:
				var spike := CylinderMesh.new()
				spike.top_radius = 0.004
				spike.bottom_radius = r * 0.22
				spike.height = r * 0.45
				_add_mesh(head, spike, hair_mat, Vector3(x * r, r * 0.96, r * 0.12), Vector3(0.18, 0.0, -x * 0.7))

	# Hats & Caps
	var hat_type: String = spec.get("hat_type", "none")
	if hat_type == "long_cap":
		var cap_mat := PBRMaterialFactory.make_fabric(PBRMaterialFactory.LONG_CAP_NAVY, 0.82)
		var brim_mat := PBRMaterialFactory.make_leather(PBRMaterialFactory.LONG_CAP_BRIM, 0.65)
		var dome := SphereMesh.new()
		dome.radius = r * 1.04
		dome.height = r * 1.15
		dome.is_hemisphere = true
		_add_mesh(head, dome, cap_mat, Vector3(0.0, r * 0.25, -r * 0.04), Vector3(-0.12, 0.0, 0.0))
		var visor := CylinderMesh.new()
		visor.top_radius = r * 0.85
		visor.bottom_radius = r * 0.88
		visor.height = r * 0.12
		_add_mesh(head, visor, brim_mat, Vector3(0.0, r * 0.40, r * 0.68), Vector3(0.12, 0.0, 0.0), Vector3(1.0, 1.0, 0.75))
	elif hat_type == "owen_pushed_back_cap":
		var cap_mat := PBRMaterialFactory.make_fabric(PBRMaterialFactory.OWEN_CHARCOAL, 0.85)
		var cap_group := Node3D.new()
		cap_group.position = Vector3(0.0, r * 0.24, -r * 0.18)
		cap_group.rotation = Vector3(-0.34, 0.0, 0.0) # Pushed back so eyes & brows are 100% clear!
		head.add_child(cap_group)
		var dome := SphereMesh.new()
		dome.radius = r * 1.05
		dome.height = r * 1.15
		dome.is_hemisphere = true
		_add_mesh(cap_group, dome, cap_mat, Vector3.ZERO)
		var brim := CylinderMesh.new()
		brim.top_radius = r * 0.78
		brim.bottom_radius = r * 0.80
		brim.height = r * 0.11
		_add_mesh(cap_group, brim, cap_mat, Vector3(0.0, r * 0.06, -r * 0.62), Vector3(-0.22, 0.0, 0.0), Vector3(1.0, 1.0, 0.68))
	elif hat_type == "party_hat":
		var cone := CylinderMesh.new()
		cone.top_radius = 0.005
		cone.bottom_radius = r * 0.56
		cone.height = r * 1.25
		var hat_col: Color = spec.get("party_hat_color", Color("#E5B231"))
		_add_mesh(head, cone, PBRMaterialFactory.make_fabric(hat_col, 0.45), Vector3(0.0, r * 1.52, 0.0), Vector3(0.0, 0.0, 0.10))
		var pom := SphereMesh.new()
		pom.radius = r * 0.18
		_add_mesh(head, pom, PBRMaterialFactory.make_emissive(Color("#FFE875"), 0.8), Vector3(-r * 0.07, r * 2.18, 0.0))
