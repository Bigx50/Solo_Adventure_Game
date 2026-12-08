extends Node3D

## Act II: The Drive Home — Twilight Maplewood / Saint Paul 3-Lane Arcade Driving
## Wet specular asphalt (SSR), warm sodium street lamps, glowing homes, all 5 MN obstacles,
## floating Gold Stars & Heart Bubbles for Backseat Giggles, and forgiving no-Game-Over honk slowdown!

const LANE_X: Array[float] = [-2.7, 0.0, 2.7]

var _cam: Camera3D
var _car_root: Node3D
var _scenery_root: Node3D

var _lane_idx: int = 1
var _car_x: float = 0.0
var _progress: float = 0.0
var _slowdown_timer: float = 0.0
var _wobble_timer: float = 0.0
var _scroll_offset: float = 0.0
var _spawn_timer: float = 1.15
var _star_spawn_timer: float = 1.4
var _arriving: bool = false
var _arrive_timer: float = 0.0

var _obstacles: Array[Dictionary] = []
var _collectibles: Array[Dictionary] = []


func _ready() -> void:
	var world_env := WorldEnvironment.new()
	world_env.environment = GraphicsManager.create_aaa_environment("twilight_road")
	add_child(world_env)
	GraphicsManager.register_world_environment(world_env)

	var moon_light := DirectionalLight3D.new()
	moon_light.rotation_degrees = Vector3(-36.0, -28.0, 0.0)
	moon_light.light_color = Color("#B5C8FF")
	moon_light.light_energy = 0.72
	moon_light.shadow_enabled = true
	add_child(moon_light)

	_cam = Camera3D.new()
	_cam.fov = 48.0
	_cam.position = Vector3(0.0, 4.8, 9.2)
	add_child(_cam)
	_cam.current = true

	# Twilight Moon & Stars
	var moon := MeshInstance3D.new()
	var msp := SphereMesh.new()
	msp.radius = 2.0
	moon.mesh = msp
	moon.material_override = PBRMaterialFactory.make_emissive(Color("#FFF2B8"), 2.0)
	moon.position = Vector3(14.0, 15.0, -54.0)
	add_child(moon)

	# Wet Reflective Neighborhood Road + Lawn Borders
	var lawn := MeshInstance3D.new()
	var lplane := PlaneMesh.new()
	lplane.size = Vector2(72.0, 120.0)
	lawn.mesh = lplane
	lawn.material_override = PBRMaterialFactory.make_grass()
	lawn.position = Vector3(0.0, -0.02, -32.0)
	add_child(lawn)

	var road := MeshInstance3D.new()
	var rplane := PlaneMesh.new()
	rplane.size = Vector2(9.6, 120.0)
	road.mesh = rplane
	road.material_override = PBRMaterialFactory.make_asphalt(true) # Wet twilight SSR reflections!
	road.position = Vector3(0.0, 0.0, -32.0)
	add_child(road)

	_build_scrolling_neighborhood()

	# Player Metallic Family SUV (facing -Z) with real SpotLight3D Headlights!
	var suv := RealisticProps.build_family_suv(true)
	_car_root = suv["root"]
	add_child(_car_root)
	for lx in [-0.68, 0.68]:
		var spot := SpotLight3D.new()
		spot.light_color = Color("#FFF3CC")
		spot.light_energy = 8.5
		spot.spot_range = 24.0
		spot.spot_angle = 36.0
		spot.position = Vector3(lx, 0.85, -2.1)
		spot.rotation_degrees = Vector3(-10.0, 0.0, 0.0)
		_car_root.add_child(spot)

	# Pre-seed lively initial Minnesota obstacles & Backseat Giggle collectibles
	_spawn_obstacle("cone", 2, -18.0)
	_spawn_obstacle("geese", 1, -31.0)
	_spawn_obstacle("puddle", 0, -43.0)
	_spawn_obstacle("sedan", 2, -55.0)
	_spawn_collectible("star", 0, -15.0)
	_spawn_collectible("heart", 2, -27.0)
	_spawn_collectible("star", 1, -39.0)


func _build_scrolling_neighborhood() -> void:
	_scenery_root = Node3D.new()
	add_child(_scenery_root)
	var dash_mat := PBRMaterialFactory.make_emissive(Color("#EBC85E"), 0.45)
	var pole_mat := PBRMaterialFactory.make_metal(Color("#2B3038"), 0.5, 0.7)
	var bulb_mat := PBRMaterialFactory.make_emissive(Color("#FFE08A"), 4.2)
	var win_mat := PBRMaterialFactory.make_emissive(Color("#FFD97D"), 2.4)
	var house_cols := [Color("#B89A7E"), Color("#91A38F"), Color("#B8A582"), Color("#8F9EB0"), Color("#AF897E")]

	for i in range(10):
		var row := Node3D.new()
		row.position.z = -float(i) * 10.0
		_scenery_root.add_child(row)

		for dx in [-1.35, 1.35]:
			var dash := MeshInstance3D.new()
			var dp := PlaneMesh.new()
			dp.size = Vector2(0.16, 4.2)
			dash.mesh = dp
			dash.material_override = dash_mat
			dash.position = Vector3(dx, 0.02, 0.0)
			row.add_child(dash)

		# Street Lamps (with warm OmniLight3D on closer rows for lush wet-asphalt reflections)
		for side in [-1, 1]:
			var pole := MeshInstance3D.new()
			var pc := CylinderMesh.new()
			pc.top_radius = 0.07
			pc.bottom_radius = 0.09
			pc.height = 4.4
			pole.mesh = pc
			pole.material_override = pole_mat
			pole.position = Vector3(side * 5.3, 2.2, 0.0)
			row.add_child(pole)

			var bulb := MeshInstance3D.new()
			var bsp := SphereMesh.new()
			bsp.radius = 0.24
			bulb.mesh = bsp
			bulb.material_override = bulb_mat
			bulb.position = Vector3(side * 4.75, 4.25, 0.0)
			row.add_child(bulb)

			if i < 4 and i % 2 == 0:
				var lamp := OmniLight3D.new()
				lamp.light_color = Color("#FFCF78")
				lamp.light_energy = 3.2
				lamp.omni_range = 12.0
				lamp.position = Vector3(side * 4.6, 4.0, 0.0)
				row.add_child(lamp)

			# Sidewalk Maple Tree
			var tree := RealisticProps.build_minnesota_tree("maple", (i + side) % 2 == 0, 0.72)
			tree.position = Vector3(side * 6.9, 0.0, side * 3.0)
			row.add_child(tree)

			# Cozy Illuminated Minnesota House
			var h_node := Node3D.new()
			h_node.position = Vector3(side * 10.8, 0.0, -side * 2.0)
			row.add_child(h_node)
			var wall := MeshInstance3D.new()
			var wbox := BoxMesh.new()
			wbox.size = Vector3(4.6, 3.6, 4.8)
			wall.mesh = wbox
			wall.material_override = PBRMaterialFactory.make_wood(house_cols[(i + (1 if side > 0 else 0)) % house_cols.size()], 0.88)
			wall.position.y = 1.8
			h_node.add_child(wall)

			var roof := MeshInstance3D.new()
			var rc := CylinderMesh.new()
			rc.top_radius = 0.1
			rc.bottom_radius = 3.8
			rc.height = 1.8
			rc.radial_segments = 4
			roof.mesh = rc
			roof.material_override = PBRMaterialFactory.make_wood(Color("#3D2E28"), 0.88)
			roof.position.y = 4.4
			roof.rotation.y = PI * 0.25
			h_node.add_child(roof)

			var win := MeshInstance3D.new()
			var wp := PlaneMesh.new()
			wp.size = Vector2(1.0, 1.1)
			win.mesh = wp
			win.material_override = win_mat
			win.position = Vector3(-side * 2.32, 2.0, 0.4)
			win.rotation = Vector3(PI * 0.5, 0.0, side * PI * 0.5)
			h_node.add_child(win)


func _spawn_obstacle(kind: String, lane_idx: int, z_pos: float) -> void:
	var n := Node3D.new()
	n.position = Vector3(LANE_X[lane_idx], 0.0, z_pos)
	add_child(n)

	match kind:
		"cone":
			var cone := MeshInstance3D.new()
			var cm := CylinderMesh.new()
			cm.top_radius = 0.05
			cm.bottom_radius = 0.30
			cm.height = 0.78
			cone.mesh = cm
			cone.material_override = PBRMaterialFactory.make_car_paint(Color("#F0681D"))
			cone.position.y = 0.42
			n.add_child(cone)
			var band := MeshInstance3D.new()
			var bm := CylinderMesh.new()
			bm.top_radius = 0.14
			bm.bottom_radius = 0.19
			bm.height = 0.16
			band.mesh = bm
			band.material_override = PBRMaterialFactory.make_emissive(Color("#FFFFFF"), 0.9)
			band.position.y = 0.48
			n.add_child(band)
		"puddle":
			var pud := MeshInstance3D.new()
			var pm := CylinderMesh.new()
			pm.top_radius = 1.05
			pm.bottom_radius = 1.05
			pm.height = 0.03
			pud.mesh = pm
			var pmat := PBRMaterialFactory.make_glass(Color(0.24, 0.54, 0.78, 0.86))
			pmat.roughness = 0.03
			pud.material_override = pmat
			pud.position.y = 0.02
			n.add_child(pud)
		"branch":
			var br := MeshInstance3D.new()
			var bm := CylinderMesh.new()
			bm.top_radius = 0.10
			bm.bottom_radius = 0.14
			bm.height = 1.9
			br.mesh = bm
			br.material_override = PBRMaterialFactory.make_wood(Color("#5C3D24"), 0.92)
			br.position.y = 0.14
			br.rotation = Vector3(0.0, 0.35, PI * 0.5)
			n.add_child(br)
		"geese":
			var g_body := PBRMaterialFactory.make_fabric(Color("#7C6C5E"), 0.85)
			var g_neck := PBRMaterialFactory.make_fabric(Color("#1A1A1E"), 0.8)
			for gz in [-0.65, 0.0, 0.65]:
				var gb := MeshInstance3D.new()
				var gsp := SphereMesh.new()
				gsp.radius = 0.22
				gb.mesh = gsp
				gb.material_override = g_body
				gb.position = Vector3(gz, 0.32, 0.0)
				gb.scale = Vector3(1.2, 0.85, 0.85)
				n.add_child(gb)
				var gn := MeshInstance3D.new()
				var gnc := CylinderMesh.new()
				gnc.top_radius = 0.05
				gnc.bottom_radius = 0.06
				gnc.height = 0.38
				gn.mesh = gnc
				gn.material_override = g_neck
				gn.position = Vector3(gz + 0.14, 0.56, 0.0)
				n.add_child(gn)
		"sedan":
			var s_body := MeshInstance3D.new()
			var sb := BoxMesh.new()
			sb.size = Vector3(1.68, 0.62, 3.15)
			s_body.mesh = sb
			s_body.material_override = PBRMaterialFactory.make_car_paint(Color("#A8473B"))
			s_body.position.y = 0.56
			n.add_child(s_body)
			var s_cab := MeshInstance3D.new()
			var sc := BoxMesh.new()
			sc.size = Vector3(1.44, 0.48, 1.65)
			s_cab.mesh = sc
			s_cab.material_override = PBRMaterialFactory.make_glass()
			s_cab.position = Vector3(0.0, 1.06, -0.1)
			n.add_child(s_cab)
			var tl_mat := PBRMaterialFactory.make_emissive(Color("#FF3333"), 3.0)
			for tx in [-0.58, 0.58]:
				var tl := MeshInstance3D.new()
				var tb := BoxMesh.new()
				tb.size = Vector3(0.28, 0.16, 0.06)
				tl.mesh = tb
				tl.material_override = tl_mat
				tl.position = Vector3(tx, 0.62, 1.59)
				n.add_child(tl)

	_obstacles.append({
		"node": n,
		"kind": kind,
		"hit": false,
		"goose_dir": 1.0 if randf() > 0.5 else -1.0,
	})


func _spawn_collectible(kind: String, lane_idx: int, z_pos: float) -> void:
	var n := MeshInstance3D.new()
	var sp := SphereMesh.new()
	sp.radius = 0.36
	n.mesh = sp
	n.material_override = PBRMaterialFactory.make_emissive(Color("#FFE04A") if kind == "star" else Color("#FF74A8"), 2.8)
	n.position = Vector3(LANE_X[lane_idx], 1.05, z_pos)
	if kind == "star":
		n.scale = Vector3(0.85, 1.15, 0.85)
	add_child(n)
	_collectibles.append({"node": n, "kind": kind})


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("move_left"):
		_lane_idx = max(0, _lane_idx - 1)
	elif event.is_action_pressed("move_right"):
		_lane_idx = min(2, _lane_idx + 1)


func _process(delta: float) -> void:
	if _arriving:
		_arrive_timer += delta
		_car_root.position.x = lerpf(_car_root.position.x, 4.5, minf(1.0, delta * 1.8))
		_car_root.rotation.y = lerpf(_car_root.rotation.y, -0.45, minf(1.0, delta * 2.0))
		if _arrive_timer > 1.7:
			GameState.set_scene(GameState.SCENE_BIRTHDAY_PARTY)
		return

	if _slowdown_timer > 0.0:
		_slowdown_timer -= delta
	if _wobble_timer > 0.0:
		_wobble_timer -= delta

	var boost := Input.is_action_pressed("move_forward")
	var speed := 11.5 if _slowdown_timer > 0.0 else (26.0 if boost else 19.5)
	_scroll_offset = fmod(_scroll_offset + speed * delta, 10.0)
	_scenery_root.position.z = _scroll_offset

	_progress = minf(100.0, _progress + (speed / 4.8) * delta)
	GameState.set_drive_progress(_progress)
	if _progress >= 100.0:
		_arriving = true
		GameState.show_toast("Home sweet home! Pulling into the driveway...", 1.8)
		return

	var target_x := LANE_X[_lane_idx]
	_car_x = lerpf(_car_x, target_x, minf(1.0, delta * 11.0))
	_car_root.position.x = _car_x
	var wobble := sin(_wobble_timer * 28.0) * 0.14 if _wobble_timer > 0.0 else 0.0
	_car_root.rotation.z = (_car_x - target_x) * 0.06 + wobble
	_car_root.rotation.y = (target_x - _car_x) * -0.05

	_cam.position = _cam.position.lerp(Vector3(_car_x * 0.38, 4.8, 9.2), minf(1.0, delta * 6.0))
	_cam.look_at(Vector3(_car_x * 0.45, 1.0, -12.0), Vector3.UP)

	# Spawn oncoming obstacles
	_spawn_timer -= delta
	if _spawn_timer <= 0.0 and _progress < 93.0:
		_spawn_timer = randf_range(1.1, 1.65)
		var kinds := ["cone", "puddle", "branch", "geese", "sedan"]
		_spawn_obstacle(kinds[randi() % kinds.size()], randi() % 3, -62.0)

	var oi := _obstacles.size() - 1
	while oi >= 0:
		var o: Dictionary = _obstacles[oi]
		var node: Node3D = o["node"]
		var o_speed := speed * 0.62 if o["kind"] == "sedan" else speed
		node.position.z += o_speed * delta
		if o["kind"] == "geese":
			node.position.x += o["goose_dir"] * 1.9 * delta
			if absf(node.position.x) > 3.5:
				o["goose_dir"] *= -1.0

		if not o["hit"] and absf(node.position.z) < 2.0 and absf(node.position.x - _car_x) < 1.35:
			o["hit"] = true
			_slowdown_timer = 1.5
			_wobble_timer = 0.7
			if o["kind"] == "puddle":
				SoundManager.play_splash()
				GameState.show_toast("SPLASH! Storm puddle spray! (Slowed 1.5s)", 1.6)
			else:
				SoundManager.play_horn_honk()
				GameState.show_toast("HONK-HONK! Excuse us on the way home!", 1.6)

		if node.position.z > 10.0:
			node.queue_free()
			_obstacles.remove_at(oi)
		oi -= 1

	# Spawn & collect Gold Stars / Heart Bubbles
	_star_spawn_timer -= delta
	if _star_spawn_timer <= 0.0 and _progress < 94.0:
		_star_spawn_timer = randf_range(1.4, 2.0)
		_spawn_collectible("star" if randf() > 0.4 else "heart", randi() % 3, -60.0)

	var ci := _collectibles.size() - 1
	while ci >= 0:
		var c: Dictionary = _collectibles[ci]
		var cnode: Node3D = c["node"]
		cnode.position.z += speed * delta
		cnode.rotation.y += delta * 3.0
		if absf(cnode.position.z) < 2.1 and absf(cnode.position.x - _car_x) < 1.35:
			GameState.increment_drive_giggles()
			SoundManager.play_star_collect()
			if randf() > 0.5:
				GameState.show_toast("Owen & Luka giggle in the backseat!", 1.4)
			cnode.queue_free()
			_collectibles.remove_at(ci)
		elif cnode.position.z > 9.0:
			cnode.queue_free()
			_collectibles.remove_at(ci)
		ci -= 1
