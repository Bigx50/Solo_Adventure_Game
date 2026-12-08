extends Node3D

## Finale: Surprise Birthday Party!
## Dark room entry -> Warm interior lights SNAP ON + Confetti Cannons -> All 10 Siblings
## in Relatives hues leap out shouting "SURPRISE!!" -> Owen cap-off & Luka clapping ->
## Interactive 1.5s Candle Blow-Out -> Smoke Curls -> Second Confetti -> "Happy Birthday Mom!"

var _world_env: WorldEnvironment
var _cam: Camera3D
var _room_light_main: OmniLight3D
var _room_light_fill: DirectionalLight3D
var _candle_light: OmniLight3D

var _chia: RealisticHumanoidRig
var _long: RealisticHumanoidRig
var _owen: RealisticHumanoidRig
var _luka: RealisticHumanoidRig
var _siblings: Array[RealisticHumanoidRig] = []
var _party_decor: Node3D
var _flame_group: Node3D
var _smoke_group: Node3D
var _breath_group: Node3D
var _confetti_pieces: Array[Dictionary] = []

var _elapsed: float = 0.0
var _lights_on: bool = false
var _blow_sound_cd: float = 0.0
var _smoke_age: float = 0.0
var _time: float = 0.0


func _ready() -> void:
	_world_env = WorldEnvironment.new()
	_world_env.environment = GraphicsManager.create_aaa_environment("dark_interior")
	add_child(_world_env)
	GraphicsManager.register_world_environment(_world_env)

	_cam = Camera3D.new()
	_cam.fov = 46.0
	_cam.position = Vector3(0.0, 2.3, 8.6)
	add_child(_cam)
	_cam.current = true

	# Interior Lights (start OFF until SURPRISE reveal!)
	_room_light_main = OmniLight3D.new()
	_room_light_main.light_color = Color("#FFE3B3")
	_room_light_main.light_energy = 0.0
	_room_light_main.omni_range = 18.0
	_room_light_main.shadow_enabled = true
	_room_light_main.position = Vector3(0.0, 3.8, 0.5)
	add_child(_room_light_main)

	_room_light_fill = DirectionalLight3D.new()
	_room_light_fill.rotation_degrees = Vector3(-42.0, 26.0, 0.0)
	_room_light_fill.light_color = Color("#FFF0D4")
	_room_light_fill.light_energy = 0.0
	_room_light_fill.shadow_enabled = true
	add_child(_room_light_fill)

	_build_living_room()
	_build_birthday_cake()

	# Core Family around the Birthday Table (Owen CAP-OFF + Luka clearly visible clapping!)
	_chia = FamilyFactory.create_chia(false, false)
	_chia.position = Vector3(0.0, 0.0, -1.05)
	add_child(_chia)

	_long = FamilyFactory.create_long()
	_long.position = Vector3(-1.15, 0.0, -0.55)
	_long.rotation.y = 0.45
	add_child(_long)

	_owen = FamilyFactory.create_owen(true, false) # CAP-OFF PARTY VARIANT!
	_owen.position = Vector3(1.10, 0.0, -0.35)
	_owen.rotation.y = -0.52
	add_child(_owen)

	_luka = FamilyFactory.create_luka()
	_luka.position = Vector3(-1.28, 0.0, 0.72)
	_luka.rotation.y = 0.55
	add_child(_luka)

	# ALL 10 SIBLINGS hidden behind sofa, center, and kitchen island in 10 distinct Relatives hues!
	var spots := [
		[Vector3(-3.4, 0.0, -2.5), 0.45],
		[Vector3(-2.4, 0.0, -2.9), 0.30],
		[Vector3(-1.4, 0.0, -3.1), 0.15],
		[Vector3(-0.4, 0.0, -3.2), 0.05],
		[Vector3(0.55, 0.0, -3.2), -0.05],
		[Vector3(1.5, 0.0, -3.0), -0.20],
		[Vector3(2.5, 0.0, -2.6), -0.40],
		[Vector3(3.4, 0.0, -1.9), -0.65],
		[Vector3(-3.8, 0.0, -1.2), 0.80],
		[Vector3(3.8, 0.0, -0.7), -0.90],
	]
	for i in range(10):
		var sib := FamilyFactory.create_sibling(i, true)
		sib.position = spots[i][0]
		sib.rotation.y = spots[i][1]
		sib.anim_state = "hidden"
		add_child(sib)
		_siblings.append(sib)


func _build_living_room() -> void:
	# Hardwood Floor & Cozy Woven Rug
	var floor_mi := MeshInstance3D.new()
	var fplane := PlaneMesh.new()
	fplane.size = Vector2(14.0, 12.0)
	floor_mi.mesh = fplane
	floor_mi.material_override = PBRMaterialFactory.make_wood(Color("#8E613E"), 0.55)
	add_child(floor_mi)

	var rug := MeshInstance3D.new()
	var rc := CylinderMesh.new()
	rc.top_radius = 3.2
	rc.bottom_radius = 3.2
	rc.height = 0.02
	rug.mesh = rc
	rug.material_override = PBRMaterialFactory.make_fabric(Color("#D8C3A5"), 0.94)
	rug.position = Vector3(0.0, 0.015, -0.2)
	add_child(rug)

	# Plaster Living Room Walls
	var wall_mat := PBRMaterialFactory.make_fabric(Color("#E6D4B8"), 0.88, 0.12)
	var back_wall := MeshInstance3D.new()
	var bw := BoxMesh.new()
	bw.size = Vector3(14.0, 6.0, 0.2)
	back_wall.mesh = bw
	back_wall.material_override = wall_mat
	back_wall.position = Vector3(0.0, 3.0, -4.6)
	add_child(back_wall)

	for sx in [-6.8, 6.8]:
		var sw := MeshInstance3D.new()
		var swb := BoxMesh.new()
		swb.size = Vector3(0.2, 6.0, 12.0)
		sw.mesh = swb
		sw.material_override = wall_mat
		sw.position = Vector3(sx, 3.0, 0.0)
		add_child(sw)

	# Sofa (Left-Back)
	var sofa := Node3D.new()
	sofa.position = Vector3(-2.9, 0.0, -1.7)
	sofa.rotation.y = 0.28
	add_child(sofa)
	var sofa_mat := PBRMaterialFactory.make_fabric(Color("#365469"), 0.88)
	var sbase := MeshInstance3D.new()
	var sb := BoxMesh.new()
	sb.size = Vector3(2.4, 0.72, 0.96)
	sbase.mesh = sb
	sbase.material_override = sofa_mat
	sbase.position.y = 0.36
	sofa.add_child(sbase)
	var sback := MeshInstance3D.new()
	var sbk := BoxMesh.new()
	sbk.size = Vector3(2.4, 0.70, 0.28)
	sback.mesh = sbk
	sback.material_override = sofa_mat
	sback.position = Vector3(0.0, 0.82, -0.35)
	sofa.add_child(sback)

	# Kitchen Island (Right-Back)
	var island := Node3D.new()
	island.position = Vector3(3.0, 0.0, -1.7)
	island.rotation.y = -0.25
	add_child(island)
	var ibase := MeshInstance3D.new()
	var ib := BoxMesh.new()
	ib.size = Vector3(2.2, 0.96, 0.90)
	ibase.mesh = ib
	ibase.material_override = PBRMaterialFactory.make_fabric(Color("#E5DEC9"), 0.6)
	ibase.position.y = 0.48
	island.add_child(ibase)
	var itop := MeshInstance3D.new()
	var itb := BoxMesh.new()
	itb.size = Vector3(2.35, 0.10, 1.04)
	itop.mesh = itb
	itop.material_override = PBRMaterialFactory.make_wood(Color("#8E6542"), 0.42)
	itop.position.y = 0.99
	island.add_child(itop)

	# Festive Party Decor (Pennants, Balloons, Wrapped Gifts — revealed when lights snap on!)
	_party_decor = Node3D.new()
	_party_decor.visible = false
	add_child(_party_decor)
	for i in range(10):
		var p := MeshInstance3D.new()
		var pc := CylinderMesh.new()
		pc.top_radius = 0.24
		pc.bottom_radius = 0.01
		pc.height = 0.42
		p.mesh = pc
		p.material_override = PBRMaterialFactory.make_fabric(PBRMaterialFactory.RELATIVES_HUES[i], 0.45)
		p.position = Vector3((float(i) - 4.5) * 0.95, 3.85 - absf(float(i) - 4.5) * 0.07, -4.42)
		_party_decor.add_child(p)

	for b in [[Vector3(-4.4, 3.0, -3.5), Color("#E05E9C")], [Vector3(-3.9, 3.3, -3.4), Color("#3E98D4")], [Vector3(4.0, 3.1, -3.5), Color("#E5B231")], [Vector3(4.6, 2.8, -3.4), Color("#289E8B")]]:
		var bal := MeshInstance3D.new()
		var bsp := SphereMesh.new()
		bsp.radius = 0.36
		bal.mesh = bsp
		bal.material_override = PBRMaterialFactory.make_car_paint(b[1])
		bal.position = b[0]
		bal.scale = Vector3(0.95, 1.18, 0.95)
		_party_decor.add_child(bal)

	# Wrapped Birthday Gift Boxes
	for g in [[Vector3(-2.1, 0.24, 0.72), Vector3(0.52, 0.48, 0.52), Color("#E05E9C")], [Vector3(-1.6, 0.18, 0.92), Vector3(0.38, 0.36, 0.38), Color("#3E98D4")]]:
		var gb := MeshInstance3D.new()
		var gbm := BoxMesh.new()
		gbm.size = g[1]
		gb.mesh = gbm
		gb.material_override = PBRMaterialFactory.make_fabric(g[2], 0.45)
		gb.position = g[0]
		_party_decor.add_child(gb)


func _build_birthday_cake() -> void:
	var table := Node3D.new()
	table.position = Vector3(0.0, -0.08, 0.38)
	add_child(table)

	var wood := PBRMaterialFactory.make_wood(Color("#6F472B"), 0.48)
	var top := MeshInstance3D.new()
	var tc := CylinderMesh.new()
	tc.top_radius = 0.92
	tc.bottom_radius = 0.92
	tc.height = 0.10
	top.mesh = tc
	top.material_override = wood
	top.position.y = 0.78
	table.add_child(top)

	var leg := MeshInstance3D.new()
	var lc := CylinderMesh.new()
	lc.top_radius = 0.15
	lc.bottom_radius = 0.18
	lc.height = 0.76
	leg.mesh = lc
	leg.material_override = wood
	leg.position.y = 0.38
	table.add_child(leg)

	# Optional drop-in birthday_cake.glb or Multi-Tier Frosted PBR Cake
	var glb_cake := ModelLoader.try_load_glb("birthday_cake", 0.58)
	if glb_cake != null:
		glb_cake.position.y = 0.84
		table.add_child(glb_cake)
	else:
		var frosting := PBRMaterialFactory.make_skin(Color("#FFF2D8"))
		var berry := PBRMaterialFactory.make_car_paint(Color("#F07294"))
		for tier in [[0.38, 0.24, 0.97, frosting], [0.39, 0.06, 1.10, berry], [0.25, 0.18, 1.21, frosting]]:
			var tm := MeshInstance3D.new()
			var tcm := CylinderMesh.new()
			tcm.top_radius = tier[0]
			tcm.bottom_radius = tier[0]
			tcm.height = tier[1]
			tm.mesh = tcm
			tm.material_override = tier[3]
			tm.position.y = tier[2]
			table.add_child(tm)

	# 3 Candles + Flickering Flames + Candle OmniLight3D
	_flame_group = Node3D.new()
	_flame_group.position = Vector3(0.0, 1.48, 0.0)
	table.add_child(_flame_group)

	var flame_mat := PBRMaterialFactory.make_emissive(Color("#FFCC44"), 4.6)
	for i in range(3):
		var cx := (float(i) - 1.0) * 0.08
		var c := MeshInstance3D.new()
		var cc := CylinderMesh.new()
		cc.top_radius = 0.018
		cc.bottom_radius = 0.018
		cc.height = 0.18
		c.mesh = cc
		c.material_override = PBRMaterialFactory.make_fabric(PBRMaterialFactory.RELATIVES_HUES[i * 3], 0.45)
		c.position = Vector3(cx, 1.38, 0.0)
		table.add_child(c)

		var fl := MeshInstance3D.new()
		var fc := CylinderMesh.new()
		fc.top_radius = 0.002
		fc.bottom_radius = 0.028
		fc.height = 0.10
		fl.mesh = fc
		fl.material_override = flame_mat
		fl.position = Vector3(cx, 0.04, 0.0)
		_flame_group.add_child(fl)

	_candle_light = OmniLight3D.new()
	_candle_light.light_color = Color("#FFB84D")
	_candle_light.light_energy = 2.4
	_candle_light.omni_range = 5.5
	_candle_light.position = Vector3(0.0, 1.62, 0.0)
	table.add_child(_candle_light)

	# Smoke curls after extinguishing
	_smoke_group = Node3D.new()
	_smoke_group.position = Vector3(0.0, 1.50, 0.0)
	_smoke_group.visible = false
	table.add_child(_smoke_group)
	var smoke_mat := PBRMaterialFactory.make_glass(Color(0.88, 0.88, 0.92, 0.45))
	for i in range(3):
		var sm := MeshInstance3D.new()
		var ssp := SphereMesh.new()
		ssp.radius = 0.055 + float(i) * 0.018
		sm.mesh = ssp
		sm.material_override = smoke_mat
		sm.position = Vector3(sin(float(i) * 2.0) * 0.06, float(i) * 0.12, 0.0)
		_smoke_group.add_child(sm)

	# Breath stream particles while blowing
	_breath_group = Node3D.new()
	_breath_group.position = Vector3(0.0, 1.52, -0.45)
	_breath_group.visible = false
	table.add_child(_breath_group)
	var breath_mat := PBRMaterialFactory.make_emissive(Color("#E6F7FF"), 1.2)
	for i in range(3):
		var bm := MeshInstance3D.new()
		var bc := CylinderMesh.new()
		bc.top_radius = 0.014
		bc.bottom_radius = 0.036
		bc.height = 0.35
		bm.mesh = bc
		bm.material_override = breath_mat
		bm.position = Vector3((float(i) - 1.0) * 0.08, 0.0, float(i) * 0.16)
		bm.rotation.x = PI * 0.5
		_breath_group.add_child(bm)


func _spawn_confetti_burst() -> void:
	for i in range(75):
		var mi := MeshInstance3D.new()
		var quad := BoxMesh.new()
		quad.size = Vector3(0.12, 0.12, 0.01)
		mi.mesh = quad
		mi.material_override = PBRMaterialFactory.make_emissive(PBRMaterialFactory.RELATIVES_HUES[i % 10], 0.95)
		var start_p := Vector3(randf_range(-2.2, 2.2), randf_range(2.2, 3.5), randf_range(-1.6, 1.6))
		mi.position = start_p
		add_child(mi)
		var ang := randf() * TAU
		var spd := randf_range(1.2, 3.6)
		_confetti_pieces.append({
			"node": mi,
			"start": start_p,
			"vel": Vector3(cos(ang) * spd, randf_range(1.8, 3.4), sin(ang) * spd),
			"age": 0.0,
		})


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("jump"):
		GameState.is_blowing = true
	elif event.is_action_released("jump"):
		GameState.is_blowing = false


func _process(delta: float) -> void:
	_time += delta
	_elapsed += delta
	var phase := GameState.party_phase

	if phase == "APPROACH":
		_cam.position = _cam.position.lerp(Vector3(0.0, 2.3, 8.2), minf(1.0, delta * 2.5))
		_cam.look_at(Vector3(0.0, 1.3, 0.0), Vector3.UP)
		if _elapsed > 1.4:
			GameState.set_party_phase("DARK_ROOM")
	elif phase == "DARK_ROOM":
		_cam.position = _cam.position.lerp(Vector3(0.0, 2.2, 6.2), minf(1.0, delta * 2.6))
		_cam.look_at(Vector3(0.0, 1.3, -1.2), Vector3.UP)
		if _elapsed > 3.4:
			_trigger_surprise_reveal()
	elif phase == "SURPRISE":
		_cam.position = _cam.position.lerp(Vector3(0.0, 2.5, 6.0), minf(1.0, delta * 2.4))
		_cam.look_at(Vector3(0.0, 1.35, -1.5), Vector3.UP)
		if _elapsed > 6.4:
			GameState.set_party_phase("CAKE")
	elif phase == "CAKE":
		_cam.position = _cam.position.lerp(Vector3(0.0, 2.15, 4.35), minf(1.0, delta * 2.8))
		_cam.look_at(Vector3(0.0, 1.12, -0.35), Vector3.UP)
		_chia.anim_state = "blow" if GameState.is_blowing else "idle"
		_breath_group.visible = GameState.candle_lit and GameState.is_blowing

		if GameState.candle_lit:
			if GameState.is_blowing:
				var next_p := minf(1.0, GameState.blow_progress + delta / 1.5)
				GameState.set_blow_progress(next_p)
				_blow_sound_cd -= delta
				if _blow_sound_cd <= 0.0:
					_blow_sound_cd = 0.25
					SoundManager.play_blow_air()
				if next_p >= 1.0:
					GameState.set_candle_lit(false)
					GameState.is_blowing = false
					GameState.set_party_phase("CELEBRATE")
					_flame_group.visible = false
					_breath_group.visible = false
					_candle_light.light_energy = 0.0
					_smoke_group.visible = true
					_chia.anim_state = "cheer"
					_spawn_confetti_burst()
					SoundManager.play_happy_birthday_fanfare()
			elif GameState.blow_progress > 0.0:
				GameState.set_blow_progress(maxf(0.0, GameState.blow_progress - delta * 0.55))
	elif phase == "CELEBRATE":
		var orbit_x := sin(_time * 0.45) * 1.9
		_cam.position = _cam.position.lerp(Vector3(orbit_x, 2.4, 5.6), minf(1.0, delta * 2.0))
		_cam.look_at(Vector3(0.0, 1.25, -0.8), Vector3.UP)
		_smoke_age += delta
		_smoke_group.position.y = 1.50 + _smoke_age * 0.35
		_smoke_group.visible = _smoke_age < 3.6

	# Flicker & bend flames while blowing
	if GameState.candle_lit:
		var flk := 0.92 + sin(_time * 24.0) * 0.12
		_flame_group.scale = Vector3(1.0, flk * (1.0 - GameState.blow_progress * 0.35), 1.0)
		_flame_group.rotation.x = -GameState.blow_progress * 0.85

	# Animate confetti pieces
	var ci := _confetti_pieces.size() - 1
	while ci >= 0:
		var c: Dictionary = _confetti_pieces[ci]
		c["age"] += delta
		var t: float = c["age"]
		var node: Node3D = c["node"]
		var st: Vector3 = c["start"]
		var vel: Vector3 = c["vel"]
		node.position = Vector3(
			st.x + vel.x * t * 0.65,
			maxf(0.05, st.y + vel.y * t - 2.3 * t * t),
			st.z + vel.z * t * 0.65
		)
		node.rotation = Vector3(t * 5.0, t * 4.0, t * 3.0)
		if t > 7.0:
			node.queue_free()
			_confetti_pieces.remove_at(ci)
		ci -= 1


func _trigger_surprise_reveal() -> void:
	_lights_on = true
	_world_env.environment = GraphicsManager.create_aaa_environment("warm_party")
	GraphicsManager.register_world_environment(_world_env)
	_room_light_main.light_energy = 5.2
	_room_light_fill.light_energy = 1.45
	_party_decor.visible = true

	_long.anim_state = "cheer"
	_owen.anim_state = "cheer"
	_luka.anim_state = "clap"
	for sib in _siblings:
		sib.anim_state = "cheer"

	GameState.set_party_phase("SURPRISE")
	_spawn_confetti_burst()
	SoundManager.play_light_switch()
	SoundManager.play_surprise_cheer()
