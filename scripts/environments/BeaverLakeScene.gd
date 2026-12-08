extends Node3D

## Act I: Beaver Lake Park (Maplewood / Saint Paul, MN) — Godot 4 Forward+ AAA Edition
## Landmarks: wooden fishing dock, shore blocks, reflective Gerstner lake water, paved trail,
## picnic shelter, playground + swings, wetlands, rustic Trail Gate, boss clearing, parking lot.

const BOSS_CENTER := Vector3(0.0, 0.0, -21.0)

var _cam: Camera3D
var _chia: RealisticHumanoidRig
var _long: RealisticHumanoidRig
var _owen: RealisticHumanoidRig
var _boss: Dictionary

var _chia_pos := Vector3(0.0, 0.0, 12.2)
var _chia_vel_y: float = 0.0
var _chia_rot_y: float = PI
var _attack_timer: float = 0.0
var _attack_cooldown: float = 0.0
var _invuln_timer: float = 0.0

var _wave_mesh: MeshInstance3D
var _wave_mat: ShaderMaterial

var _long_drop_cd: float = 5.0
var _owen_bell_cd: float = 4.0

var _intro_time: float = 0.0
var _lightning_fired: bool = false
var _lightning_mesh: MeshInstance3D
var _trail_gate_bar: MeshInstance3D
var _trail_gate_open: bool = false

var _puffs: Array[Dictionary] = []
var _pickups: Array[Dictionary] = []
var _rain_rings: Array[Dictionary] = []
var _wind_streaks: Node3D

var _boss_active: bool = false
var _boss_defeated: bool = false
var _boss_hp: int = 12
var _boss_phase: int = 1
var _boss_state: String = "hover" # hover, raindrop, vulnerable, gust, whirlwind, dizzy, defeated
var _boss_state_timer: float = 0.0
var _boss_hit_flash: float = 0.0
var _boss_minions_spawned: bool = false
var _keys_pickup_node: Node3D = null
var _keys_collected: bool = false
var _transition_timer: float = -1.0
var _time: float = 0.0


func _ready() -> void:
	var world_env := WorldEnvironment.new()
	world_env.environment = GraphicsManager.create_aaa_environment("golden_park")
	add_child(world_env)
	GraphicsManager.register_world_environment(world_env)

	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-34.0, 34.0, 0.0)
	sun.light_color = Color("#FFE6BC")
	sun.light_energy = 2.55
	sun.shadow_enabled = true
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
	sun.directional_shadow_max_distance = 75.0
	add_child(sun)

	_cam = Camera3D.new()
	_cam.fov = 48.0
	_cam.position = Vector3(0.0, 6.4, 21.0)
	add_child(_cam)
	_cam.current = true

	_build_beaver_lake_environment()

	# Playable Chia carrying Luka
	_chia = FamilyFactory.create_chia(true, false)
	_chia.position = _chia_pos
	_chia.rotation.y = _chia_rot_y
	add_child(_chia)

	# Super Mom Wave refractive golden-emerald shockwave ring
	_wave_mesh = MeshInstance3D.new()
	var wquad := PlaneMesh.new()
	wquad.size = Vector2(2.0, 2.0)
	_wave_mesh.mesh = wquad
	_wave_mat = ShaderMaterial.new()
	_wave_mat.shader = load("res://shaders/magic_shockwave.gdshader") as Shader
	_wave_mesh.material_override = _wave_mat
	_wave_mesh.position = Vector3(0.0, 0.72, 0.0)
	_wave_mesh.visible = false
	_chia.add_child(_wave_mesh)

	# Companions: Long & Owen on his Balance Bike
	_long = FamilyFactory.create_long()
	_long.position = Vector3(2.2, 0.0, 13.4)
	_long.rotation.y = PI
	add_child(_long)

	_owen = FamilyFactory.create_owen(false, true)
	_owen.position = Vector3(-2.0, 0.0, 7.0)
	_owen.rotation.y = PI
	add_child(_owen)

	# 4 Trail Storm Puffs south of the Trail Gate
	for p_pos in [Vector3(-3.4, 0.0, 3.5), Vector3(3.8, 0.0, -1.5), Vector3(-4.0, 0.0, -6.5), Vector3(3.4, 0.0, -8.2)]:
		_spawn_storm_puff(p_pos)

	# 3-Phase Volumetric Cloud Monster Boss (starts above dock for opening key-snatch swoop!)
	_boss = VolumetricCloudEntities.build_cloud_boss()
	var boss_root: Node3D = _boss["root"]
	boss_root.position = Vector3(0.0, 0.0, 9.2)
	add_child(boss_root)

	# Phase 2 visible wind-gust streaks
	_wind_streaks = Node3D.new()
	_wind_streaks.visible = false
	add_child(_wind_streaks)
	var wind_mat := PBRMaterialFactory.make_emissive(Color("#B8ECFF"), 1.6)
	for i in range(4):
		var smi := MeshInstance3D.new()
		var cyl := CylinderMesh.new()
		cyl.top_radius = 0.03
		cyl.bottom_radius = 0.07
		cyl.height = 3.8
		smi.mesh = cyl
		smi.material_override = wind_mat
		smi.position = Vector3(-1.8 + float(i) * 1.2, 1.1 + (i % 2) * 0.4, float(i) * 0.5)
		smi.rotation.x = PI * 0.5
		_wind_streaks.add_child(smi)


func _spawn_storm_puff(pos: Vector3) -> void:
	var puff := VolumetricCloudEntities.build_storm_puff()
	var root: Node3D = puff["root"]
	root.position = pos
	add_child(root)
	_puffs.append({
		"root": root,
		"body": puff["body"],
		"mat": puff["material"],
		"base": pos,
		"hp": 2,
		"hit_flash": 0.0,
		"alive": true,
	})


func _build_beaver_lake_environment() -> void:
	# Grassy Park Terrain
	var ground := MeshInstance3D.new()
	var gplane := PlaneMesh.new()
	gplane.size = Vector2(64.0, 72.0)
	ground.mesh = gplane
	ground.material_override = PBRMaterialFactory.make_grass()
	ground.position = Vector3(0.0, 0.0, -10.0)
	add_child(ground)

	# Realistic Reflective Beaver Lake Water
	var water := MeshInstance3D.new()
	var wplane := PlaneMesh.new()
	wplane.size = Vector2(68.0, 20.0)
	wplane.subdivide_width = 68
	wplane.subdivide_depth = 28
	water.mesh = wplane
	var wmat := ShaderMaterial.new()
	wmat.shader = load("res://shaders/realistic_water.gdshader") as Shader
	water.material_override = wmat
	water.position = Vector3(0.0, -0.08, 21.0)
	add_child(water)

	# Shore Fishing Blocks
	var stone_mat := PBRMaterialFactory.make_wood(Color("#9D9A90"), 0.88)
	for bx in [-5.2, -3.6, 3.6, 5.2]:
		var blk := MeshInstance3D.new()
		var bbox := BoxMesh.new()
		bbox.size = Vector3(1.1, 0.44, 0.8)
		blk.mesh = bbox
		blk.material_override = stone_mat
		blk.position = Vector3(bx, 0.22, 12.6)
		blk.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		add_child(blk)

	# Wooden Fishing Pier (Start Landmark)
	var wood := PBRMaterialFactory.make_wood(Color("#6F4D33"), 0.80)
	var post_mat := PBRMaterialFactory.make_wood(Color("#4E3522"), 0.86)
	var dock := MeshInstance3D.new()
	var dbox := BoxMesh.new()
	dbox.size = Vector3(4.2, 0.16, 5.4)
	dock.mesh = dbox
	dock.material_override = wood
	dock.position = Vector3(0.0, 0.08, 13.8)
	dock.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	add_child(dock)

	for px in [-1.95, 1.95]:
		for pz in [11.6, 13.8, 16.0]:
			var post := MeshInstance3D.new()
			var pc := CylinderMesh.new()
			pc.top_radius = 0.09
			pc.bottom_radius = 0.10
			pc.height = 0.9
			post.mesh = pc
			post.material_override = post_mat
			post.position = Vector3(px, 0.44, pz)
			post.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			add_child(post)

	# Paved Lakeside Walking Trail
	var trail := MeshInstance3D.new()
	var tplane := PlaneMesh.new()
	tplane.size = Vector2(4.4, 30.0)
	trail.mesh = tplane
	trail.material_override = PBRMaterialFactory.make_asphalt(false)
	trail.position = Vector3(0.0, 0.02, -3.5)
	add_child(trail)

	# Rustic Beaver Lake Trail Gate (at z = -11.6)
	for gx in [-2.35, 2.35]:
		var gp := MeshInstance3D.new()
		var gc := CylinderMesh.new()
		gc.top_radius = 0.14
		gc.bottom_radius = 0.16
		gc.height = 2.6
		gp.mesh = gc
		gp.material_override = post_mat
		gp.position = Vector3(gx, 1.3, -11.6)
		gp.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		add_child(gp)

	var top_beam := MeshInstance3D.new()
	var tb := BoxMesh.new()
	tb.size = Vector3(5.2, 0.26, 0.28)
	top_beam.mesh = tb
	top_beam.material_override = wood
	top_beam.position = Vector3(0.0, 2.55, -11.6)
	add_child(top_beam)

	_trail_gate_bar = MeshInstance3D.new()
	var gb := BoxMesh.new()
	gb.size = Vector3(4.4, 0.22, 0.16)
	_trail_gate_bar.mesh = gb
	_trail_gate_bar.material_override = PBRMaterialFactory.make_emissive(Color("#E5A928"), 0.85)
	_trail_gate_bar.position = Vector3(0.0, 0.95, -11.6)
	add_child(_trail_gate_bar)

	# Opening Lightning Bolt Mesh
	_lightning_mesh = MeshInstance3D.new()
	var lcone := CylinderMesh.new()
	lcone.top_radius = 0.04
	lcone.bottom_radius = 0.32
	lcone.height = 4.6
	_lightning_mesh.mesh = lcone
	_lightning_mesh.material_override = PBRMaterialFactory.make_emissive(Color("#FFF59E"), 5.5)
	_lightning_mesh.position = Vector3(0.0, 2.8, 9.5)
	_lightning_mesh.rotation.z = 0.16
	_lightning_mesh.visible = false
	add_child(_lightning_mesh)

	# Boss Clearing Meadow Circle
	var clearing := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = 8.0
	cm.bottom_radius = 8.0
	cm.height = 0.04
	clearing.mesh = cm
	var clear_mat := PBRMaterialFactory.make_grass()
	clear_mat.albedo_color = Color("#3F7334")
	clearing.material_override = clear_mat
	clearing.position = Vector3(BOSS_CENTER.x, 0.01, BOSS_CENTER.z)
	add_child(clearing)

	# Picnic Shelter (West)
	var shelter := Node3D.new()
	shelter.position = Vector3(-8.4, 0.0, 1.5)
	add_child(shelter)
	for sx in [-2.0, 2.0]:
		for sz in [-2.0, 2.0]:
			var sp := MeshInstance3D.new()
			var sc := CylinderMesh.new()
			sc.top_radius = 0.12
			sc.bottom_radius = 0.12
			sc.height = 2.7
			sp.mesh = sc
			sp.material_override = post_mat
			sp.position = Vector3(sx, 1.35, sz)
			sp.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			shelter.add_child(sp)
	var roof := MeshInstance3D.new()
	var rc := CylinderMesh.new()
	rc.top_radius = 0.15
	rc.bottom_radius = 3.6
	rc.height = 1.35
	rc.radial_segments = 4
	roof.mesh = rc
	roof.material_override = PBRMaterialFactory.make_wood(Color("#6E3228"), 0.82)
	roof.position = Vector3(0.0, 3.2, 0.0)
	roof.rotation.y = PI * 0.25
	roof.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	shelter.add_child(roof)

	# Playground + Slide (East)
	var play := Node3D.new()
	play.position = Vector3(8.2, 0.0, -4.5)
	add_child(play)
	var tower := MeshInstance3D.new()
	var tbox := BoxMesh.new()
	tbox.size = Vector3(1.5, 2.2, 1.5)
	tower.mesh = tbox
	tower.material_override = PBRMaterialFactory.make_car_paint(Color("#2D6DA8"))
	tower.position = Vector3(0.0, 1.1, 0.0)
	tower.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	play.add_child(tower)
	var slide := MeshInstance3D.new()
	var sbox := BoxMesh.new()
	sbox.size = Vector3(2.2, 0.12, 0.68)
	slide.mesh = sbox
	slide.material_override = PBRMaterialFactory.make_car_paint(Color("#E5B324"))
	slide.position = Vector3(-1.4, 0.75, 0.0)
	slide.rotation.z = 0.56
	play.add_child(slide)

	# Parking Lot + Parked Family SUV (East-South)
	var lot := MeshInstance3D.new()
	var lplane := PlaneMesh.new()
	lplane.size = Vector2(6.5, 7.6)
	lot.mesh = lplane
	lot.material_override = PBRMaterialFactory.make_asphalt(false)
	lot.position = Vector3(9.4, 0.02, 9.0)
	add_child(lot)
	var suv := RealisticProps.build_family_suv(false)
	var suv_root: Node3D = suv["root"]
	suv_root.position = Vector3(9.4, 0.0, 9.0)
	add_child(suv_root)

	# Swaying Minnesota Pines & Maples framing the park
	var tree_positions := [
		[Vector3(-11.5, 0.0, 8.0), "pine", false, 1.2],
		[Vector3(-13.2, 0.0, 0.5), "maple", false, 1.3],
		[Vector3(-12.2, 0.0, -7.5), "maple", true, 1.15],
		[Vector3(-13.0, 0.0, -16.5), "pine", false, 1.35],
		[Vector3(-10.8, 0.0, -26.5), "maple", false, 1.25],
		[Vector3(11.5, 0.0, 6.5), "maple", false, 1.15],
		[Vector3(13.0, 0.0, -1.0), "maple", true, 1.25],
		[Vector3(12.2, 0.0, -10.5), "pine", false, 1.3],
		[Vector3(12.0, 0.0, -21.5), "pine", false, 1.25],
		[Vector3(0.0, 0.0, -31.5), "maple", true, 1.35],
		[Vector3(-6.0, 0.0, -30.5), "pine", false, 1.2],
		[Vector3(6.0, 0.0, -30.5), "maple", false, 1.2],
	]
	for tp in tree_positions:
		var tree := RealisticProps.build_minnesota_tree(tp[1], tp[2], tp[3])
		tree.position = tp[0]
		add_child(tree)


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("jump") and _chia_pos.y <= 0.05:
		_chia_vel_y = 7.0
		SoundManager.play_jump()
	if event.is_action_pressed("attack"):
		_trigger_super_mom_wave()


func _trigger_super_mom_wave() -> void:
	if _attack_cooldown > 0.0:
		return
	_attack_timer = 0.36
	_attack_cooldown = 0.45
	_wave_mesh.visible = true
	SoundManager.play_mom_wave()

	var attack_range := 3.7
	var defeated_count := 0
	for p in _puffs:
		if not p["alive"]:
			defeated_count += 1
			continue
		var p_pos: Vector3 = p["root"].position
		if Vector2(p_pos.x - _chia_pos.x, p_pos.z - _chia_pos.z).length() <= attack_range:
			p["hp"] -= 1
			p["hit_flash"] = 0.24
			if p["hp"] <= 0:
				p["alive"] = false
				p["root"].visible = false
				SoundManager.play_poof()
			else:
				SoundManager.play_hit()
		if not p["alive"]:
			defeated_count += 1

	GameState.storm_puffs_defeated = defeated_count
	if not _trail_gate_open and defeated_count >= 4:
		_trail_gate_open = true
		_trail_gate_bar.visible = false
		SoundManager.play_gate_unlock()
		GameState.set_act1_objective("Trail Gate unlocked! Head into the Lakeside Clearing to face the Cloud Monster!")
		GameState.show_toast("Trail Gate unlocked! Onward to the Cloud Monster!", 2.8)

	# Hit Cloud Monster Boss during vulnerable / dizzy / hover window
	if _boss_active and not _boss_defeated:
		var b_pos: Vector3 = _boss["root"].position
		var can_hit := _boss_state == "vulnerable" or _boss_state == "dizzy" or _boss_state == "hover"
		if can_hit and Vector2(b_pos.x - _chia_pos.x, b_pos.z - _chia_pos.z).length() <= 4.7:
			_boss_hp = max(0, _boss_hp - 1)
			_boss_hit_flash = 0.25
			SoundManager.play_hit()
			if _boss_hp <= 0:
				_defeat_boss()
			else:
				var new_phase := 3 if _boss_hp <= 4 else (2 if _boss_hp <= 8 else 1)
				if new_phase != _boss_phase:
					_boss_phase = new_phase
					_boss_state_timer = 0.0
					if _boss_phase == 2:
						_boss_state = "gust"
						GameState.show_toast("Phase 2: Gust Push! Watch out for Storm Puffs!", 2.8)
					elif _boss_phase == 3:
						_boss_state = "whirlwind"
						GameState.show_toast("Phase 3: Dizzy Whirlwind! Wait for the golden stars!", 2.8)
				GameState.set_boss_state(true, _boss_phase, _boss_hp)


func _defeat_boss() -> void:
	_boss_defeated = true
	_boss_state = "defeated"
	_wind_streaks.visible = false
	_boss["keys"].visible = false
	_boss["stars"].visible = false
	_boss["swirl"].visible = false
	var mat: ShaderMaterial = _boss["material"]
	mat.set_shader_parameter("cotton_candy_mix", 1.0)
	GameState.set_boss_state(false, 3, 0)
	SoundManager.play_poof()

	# Drop glowing Golden Car Keys with vertical golden light beam
	_keys_pickup_node = Node3D.new()
	var b_pos: Vector3 = _boss["root"].position
	_keys_pickup_node.position = Vector3(b_pos.x, 0.0, b_pos.z + 1.6)
	add_child(_keys_pickup_node)
	var keys_model := RealisticProps.build_golden_keys()
	keys_model.position.y = 0.95
	keys_model.scale = Vector3(1.8, 1.8, 1.8)
	_keys_pickup_node.add_child(keys_model)
	var key_light := OmniLight3D.new()
	key_light.light_color = Color("#FFE36E")
	key_light.light_energy = 4.0
	key_light.omni_range = 6.5
	key_light.position.y = 1.2
	_keys_pickup_node.add_child(key_light)

	GameState.set_act1_objective("Collect Chia's glowing Car Keys!")
	GameState.show_toast("Cloud Monster poofed into cotton candy! Grab your keys!", 3.2)


func _hurt_chia(msg: String) -> void:
	if _invuln_timer > 0.0 or _keys_collected:
		return
	_invuln_timer = 1.6
	_chia.invulnerable = true
	SoundManager.play_chia_hurt()
	GameState.damage_chia(1)
	GameState.show_toast(msg, 1.9)


func _process(delta: float) -> void:
	_time += delta
	_intro_time += delta

	if _transition_timer > 0.0:
		_transition_timer -= delta
		if _transition_timer <= 0.0:
			GameState.set_scene(GameState.SCENE_CAR_CUTSCENE)
		return

	# 1. Opening Swoop + Lightning Key-Snatch (0 - 2.6s)
	var boss_root: Node3D = _boss["root"]
	if not _boss_active and not _boss_defeated:
		if _intro_time < 0.7:
			boss_root.position = Vector3(sin(_intro_time * 8.0) * 1.3, 0.0, 9.2)
			if not _lightning_fired and _intro_time > 0.2:
				_lightning_fired = true
				_lightning_mesh.visible = true
				SoundManager.play_lightning_crack()
				GameState.show_toast("ZAP! The Cloud Monster snatched Chia's car keys!", 2.5)
		elif _intro_time < 2.6:
			_lightning_mesh.visible = false
			var p := (_intro_time - 0.7) / 1.9
			boss_root.position = Vector3(sin(p * TAU) * 2.4, 0.0, lerpf(9.2, BOSS_CENTER.z, p))
		else:
			boss_root.position = BOSS_CENTER

	# 2. Player Movement
	var move_dir := Vector3.ZERO
	if Input.is_action_pressed("move_forward"):
		move_dir.z -= 1.0
	if Input.is_action_pressed("move_back"):
		move_dir.z += 1.0
	if Input.is_action_pressed("move_left"):
		move_dir.x -= 1.0
	if Input.is_action_pressed("move_right"):
		move_dir.x += 1.0

	var moving := move_dir.length_squared() > 0.01
	if moving:
		move_dir = move_dir.normalized()
		_chia_pos.x += move_dir.x * 6.2 * delta
		_chia_pos.z += move_dir.z * 6.2 * delta
		var target_rot := atan2(move_dir.x, move_dir.z)
		_chia_rot_y = lerp_angle(_chia_rot_y, target_rot, minf(1.0, delta * 14.0))

	_chia_pos.x = clampf(_chia_pos.x, -11.5, 11.5)
	var min_z := -28.0 if _trail_gate_open else -10.8
	_chia_pos.z = clampf(_chia_pos.z, min_z, 15.5)

	if _chia_pos.y > 0.0 or _chia_vel_y > 0.0:
		_chia_pos.y += _chia_vel_y * delta
		_chia_vel_y -= 19.5 * delta
		if _chia_pos.y <= 0.0:
			_chia_pos.y = 0.0
			_chia_vel_y = 0.0

	if _attack_cooldown > 0.0:
		_attack_cooldown -= delta
	if _attack_timer > 0.0:
		_attack_timer -= delta
		var prog := 1.0 - maxf(0.0, _attack_timer) / 0.36
		var s := 0.8 + prog * 3.4
		_wave_mesh.scale = Vector3(s, 1.0, s)
		_wave_mat.set_shader_parameter("progress", prog)
		if _attack_timer <= 0.0:
			_wave_mesh.visible = false
	if _invuln_timer > 0.0:
		_invuln_timer -= delta
		if _invuln_timer <= 0.0:
			_chia.invulnerable = false

	_chia.position = _chia_pos
	_chia.rotation.y = _chia_rot_y
	if _keys_collected:
		_chia.anim_state = "cheer"
	elif _attack_timer > 0.0:
		_chia.anim_state = "attack"
	elif _chia_pos.y > 0.08:
		_chia.anim_state = "jump"
	elif moving:
		_chia.anim_state = "walk"
	else:
		_chia.anim_state = "idle"

	# Smooth 3rd-person follow camera
	var cam_target := Vector3(_chia_pos.x * 0.72, 6.2, _chia_pos.z + 9.2)
	_cam.position = _cam.position.lerp(cam_target, minf(1.0, delta * 5.2))
	_cam.look_at(Vector3(_chia_pos.x * 0.82, 1.2, _chia_pos.z - 2.4), Vector3.UP)

	# 3. Companion AI: Long follows & drops iced coffee/heart pickups when health < 4
	var to_chia := _chia_pos - _long.position
	to_chia.y = 0.0
	if to_chia.length() > 2.8:
		var step := minf(to_chia.length() - 2.5, 4.9 * delta)
		_long.position += to_chia.normalized() * step
		_long.rotation.y = atan2(to_chia.x, to_chia.z)
		_long.anim_state = "walk"
	else:
		_long.anim_state = "cheer" if _keys_collected else "idle"

	_long_drop_cd -= delta
	if _long_drop_cd <= 0.0 and GameState.chia_health < 4 and _pickups.size() < 2:
		_long_drop_cd = 7.0
		_spawn_coffee_pickup(_long.position + Vector3(randf_range(-1.2, 1.2), 0.0, -1.0))
		GameState.show_toast("Long tossed an iced coffee boost! (+1 Heart)", 2.3)

	var pk_i := _pickups.size() - 1
	while pk_i >= 0:
		var pk: Dictionary = _pickups[pk_i]
		var node: Node3D = pk["node"]
		node.rotation.y += delta * 2.4
		if Vector2(node.position.x - _chia_pos.x, node.position.z - _chia_pos.z).length() < 1.35:
			GameState.heal_chia(1)
			SoundManager.play_heal()
			node.queue_free()
			_pickups.remove_at(pk_i)
		pk_i -= 1

	# Companion AI: Owen zooms on balance bike ahead of Chia
	var owen_target := Vector3(sin(_time * 1.1) * 2.2, 0.0, -12.5 if _boss_active else maxf(-13.5, _chia_pos.z - 4.8))
	var to_owen := owen_target - _owen.position
	if to_owen.length() > 0.35:
		_owen.position += to_owen.normalized() * minf(to_owen.length(), 3.8 * delta)
		_owen.rotation.y = atan2(to_owen.x, to_owen.z)
	_owen_bell_cd -= delta
	if _owen_bell_cd <= 0.0 and not _boss_active:
		_owen_bell_cd = 8.5
		SoundManager.play_bike_bell()

	# 4. Storm Puffs patrol & contact check
	for p in _puffs:
		if not p["alive"]:
			continue
		var base: Vector3 = p["base"]
		var root: Node3D = p["root"]
		root.position.x = base.x + sin(_time * 1.4 + base.z) * 1.5
		root.position.z = base.z + cos(_time * 1.1 + base.x) * 1.0
		p["body"].position.y = 0.65 + absf(sin(_time * 4.5 + base.x)) * 0.25
		if p["hit_flash"] > 0.0:
			p["hit_flash"] = maxf(0.0, p["hit_flash"] - delta)
			p["mat"].set_shader_parameter("hit_flash", clampf(p["hit_flash"] * 4.0, 0.0, 1.0))
		if Vector2(root.position.x - _chia_pos.x, root.position.z - _chia_pos.z).length() < 1.05 and _chia_pos.y < 0.7:
			_hurt_chia("Puffed by a Storm Puff! Strike back with Super Mom Wave!")

	# 5. Cloud Monster Boss AI
	if not _boss_active and not _boss_defeated and _chia_pos.z < -12.0:
		_boss_active = true
		_boss_state = "raindrop"
		_boss_state_timer = 0.0
		GameState.set_boss_state(true, 1, _boss_hp)
		GameState.set_act1_objective("Defeat the Cloud Monster! Jump over Raindrop Rings & strike when it lowers!")
		GameState.show_toast("Cloud Monster Boss — Phase 1: Raindrop Rings!", 2.8)

	_update_boss(delta)

	# 6. Collect Golden Car Keys
	if _keys_pickup_node != null and not _keys_collected:
		_keys_pickup_node.rotation.y += delta * 2.5
		if Vector2(_keys_pickup_node.position.x - _chia_pos.x, _keys_pickup_node.position.z - _chia_pos.z).length() < 1.65:
			_keys_collected = true
			_keys_pickup_node.visible = false
			GameState.set_has_keys(true)
			SoundManager.play_keys_collected()
			GameState.set_act1_objective("Keys recovered! Heading back to the family car!")
			GameState.show_toast("Chia got her car keys back! Heading to the parking lot...", 2.4)
			_transition_timer = 2.2


func _spawn_coffee_pickup(pos: Vector3) -> void:
	var n := Node3D.new()
	n.position = Vector3(pos.x, 0.72, pos.z)
	add_child(n)
	var cup := MeshInstance3D.new()
	var cyl := CylinderMesh.new()
	cyl.top_radius = 0.16
	cyl.bottom_radius = 0.12
	cyl.height = 0.34
	cup.mesh = cyl
	cup.material_override = PBRMaterialFactory.make_emissive(Color("#FFF2D6"), 0.8)
	n.add_child(cup)
	var heart := MeshInstance3D.new()
	var sp := SphereMesh.new()
	sp.radius = 0.14
	heart.mesh = sp
	heart.material_override = PBRMaterialFactory.make_emissive(Color("#FF4F64"), 2.0)
	heart.position.y = 0.34
	n.add_child(heart)
	_pickups.append({"node": n})


func _spawn_rain_ring(origin: Vector3) -> void:
	var rmi := MeshInstance3D.new()
	var tor := TorusMesh.new()
	tor.inner_radius = 0.85
	tor.outer_radius = 1.0
	rmi.mesh = tor
	rmi.material_override = PBRMaterialFactory.make_emissive(Color("#44DEFF"), 2.4)
	rmi.position = Vector3(origin.x, 0.08, origin.z)
	add_child(rmi)
	_rain_rings.append({"node": rmi, "origin": origin, "radius": 0.8})


func _update_boss(delta: float) -> void:
	var boss_root: Node3D = _boss["root"]
	var boss_body: Node3D = _boss["body"]
	var boss_mat: ShaderMaterial = _boss["material"]

	if _boss_hit_flash > 0.0:
		_boss_hit_flash = maxf(0.0, _boss_hit_flash - delta)
		boss_mat.set_shader_parameter("hit_flash", clampf(_boss_hit_flash * 4.0, 0.0, 1.0))

	if not _boss_active or _boss_defeated:
		return

	_boss_state_timer += delta
	_boss["stars"].visible = (_boss_state == "dizzy")
	_boss["swirl"].visible = (_boss_state == "whirlwind")
	_wind_streaks.visible = (_boss_state == "gust")
	if _boss_state == "dizzy":
		_boss["stars"].rotation.y += delta * 4.5
	if _boss_state == "whirlwind":
		boss_body.rotation.y += delta * 13.0
	else:
		boss_body.rotation.y = lerpf(boss_body.rotation.y, 0.0, minf(1.0, delta * 5.0))

	var target_h := 1.15 if (_boss_state == "vulnerable" or _boss_state == "dizzy") else (2.4 + sin(_time * 3.0) * 0.2)
	boss_body.position.y = lerpf(boss_body.position.y, target_h, minf(1.0, delta * 5.0))
	boss_mat.set_shader_parameter("lightning_pulse", 1.8 if (_boss_state == "raindrop" or _boss_state == "whirlwind") else 0.3)

	if _boss_phase == 1:
		if _boss_state == "raindrop":
			boss_root.position.x = sin(_time * 1.1) * 3.2
			boss_root.position.z = BOSS_CENTER.z + cos(_time * 0.9) * 1.5
			if _rain_rings.size() < 2 and (absf(_boss_state_timer - 0.8) < 0.05 or absf(_boss_state_timer - 2.2) < 0.05):
				_spawn_rain_ring(boss_root.position)
			if _boss_state_timer > 3.6:
				_boss_state = "vulnerable"
				_boss_state_timer = 0.0
		else:
			if _boss_state_timer > 3.6:
				_boss_state = "raindrop"
				_boss_state_timer = 0.0
	elif _boss_phase == 2:
		if not _boss_minions_spawned:
			_boss_minions_spawned = true
			_spawn_storm_puff(Vector3(-3.5, 0.0, BOSS_CENTER.z + 3.5))
			_spawn_storm_puff(Vector3(3.5, 0.0, BOSS_CENTER.z + 3.5))
		if _boss_state == "gust":
			if _chia_pos.z < -12.5:
				_chia_pos.z += 2.3 * delta
			boss_root.position.x = sin(_time * 1.6) * 2.4
			_wind_streaks.position = Vector3(boss_root.position.x, 0.0, boss_root.position.z + 3.2)
			if _boss_state_timer > 3.2:
				_boss_state = "vulnerable"
				_boss_state_timer = 0.0
		else:
			if _boss_state_timer > 3.8:
				_boss_state = "gust"
				_boss_state_timer = 0.0
	else:
		if _boss_state == "whirlwind":
			boss_root.position.x = cos(_time * 2.8) * 3.8
			boss_root.position.z = BOSS_CENTER.z + sin(_time * 2.8) * 3.2
			if Vector2(boss_root.position.x - _chia_pos.x, boss_root.position.z - _chia_pos.z).length() < 1.65 and _chia_pos.y < 0.7:
				_hurt_chia("Whoa, dizzy tornado! Wait for the golden stars!")
			if _boss_state_timer > 3.2:
				_boss_state = "dizzy"
				_boss_state_timer = 0.0
				GameState.show_toast("Cloud Monster is DIZZY! Land your finishing Super Mom Wave!", 2.6)
		else:
			if _boss_state_timer > 4.0:
				_boss_state = "whirlwind"
				_boss_state_timer = 0.0

	# Expand Raindrop Rings
	var ri := _rain_rings.size() - 1
	while ri >= 0:
		var r: Dictionary = _rain_rings[ri]
		r["radius"] += 4.3 * delta
		var rad: float = r["radius"]
		r["node"].scale = Vector3(rad, 1.0, rad)
		var origin: Vector3 = r["origin"]
		var d := Vector2(_chia_pos.x - origin.x, _chia_pos.z - origin.z).length()
		if absf(d - rad) < 0.45 and _chia_pos.y < 0.45:
			_hurt_chia("Splash! Press SPACE to jump over the Raindrop Rings!")
		if rad > 8.6:
			r["node"].queue_free()
			_rain_rings.remove_at(ri)
		ri -= 1
