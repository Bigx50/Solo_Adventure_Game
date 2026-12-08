extends Node3D

## Interlude: Getting in the Car — 5-Beat Choreographed 13.8s Golden-Hour Cutscene (Skippable with Space / Esc)

var _cam: Camera3D
var _suv: Dictionary
var _chia: RealisticHumanoidRig
var _long: RealisticHumanoidRig
var _owen: RealisticHumanoidRig
var _detached_bike: Node3D
var _headlight_glow: OmniLight3D

var _elapsed: float = 0.0
var _beat_done: Dictionary = {}
var _boarded: bool = false


func _ready() -> void:
	var world_env := WorldEnvironment.new()
	world_env.environment = GraphicsManager.create_aaa_environment("golden_park")
	add_child(world_env)
	GraphicsManager.register_world_environment(world_env)

	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-18.0, 42.0, 0.0)
	sun.light_color = Color("#FFCB85")
	sun.light_energy = 2.7
	sun.shadow_enabled = true
	add_child(sun)

	_cam = Camera3D.new()
	_cam.fov = 44.0
	_cam.position = Vector3(-5.5, 3.2, 8.6)
	add_child(_cam)
	_cam.current = true

	# Golden-Hour Parking Lot Asphalt
	var lot := MeshInstance3D.new()
	var lplane := PlaneMesh.new()
	lplane.size = Vector2(54.0, 24.0)
	lot.mesh = lplane
	lot.material_override = PBRMaterialFactory.make_asphalt(false)
	add_child(lot)

	# Parking Lines
	var stripe_mat := PBRMaterialFactory.make_fabric(Color("#EAE6D9"), 0.9)
	for lx in [-3.4, 3.4]:
		var st := MeshInstance3D.new()
		var sp := PlaneMesh.new()
		sp.size = Vector2(0.16, 4.6)
		st.mesh = sp
		st.material_override = stripe_mat
		st.position = Vector3(lx, 0.02, 0.0)
		add_child(st)

	# Park Trees & Lake Horizon Backdrop
	var grass := MeshInstance3D.new()
	var gplane := PlaneMesh.new()
	gplane.size = Vector2(64.0, 18.0)
	grass.mesh = gplane
	grass.material_override = PBRMaterialFactory.make_grass()
	grass.position = Vector3(0.0, -0.02, -16.0)
	add_child(grass)
	for ts in [[Vector3(-8.5, 0.0, -10.5), "maple", false], [Vector3(-3.2, 0.0, -12.0), "maple", true], [Vector3(3.4, 0.0, -11.5), "pine", false], [Vector3(8.5, 0.0, -10.2), "maple", false]]:
		var tr := RealisticProps.build_minnesota_tree(ts[1], ts[2], 1.2)
		tr.position = ts[0]
		add_child(tr)

	# Metallic Family Crossover SUV (facing +X)
	_suv = RealisticProps.build_family_suv(false)
	var suv_root: Node3D = _suv["root"]
	suv_root.position = Vector3(0.4, 0.0, 0.0)
	add_child(suv_root)

	_headlight_glow = OmniLight3D.new()
	_headlight_glow.light_color = Color("#FFF4B8")
	_headlight_glow.light_energy = 0.0
	_headlight_glow.omni_range = 8.0
	_headlight_glow.position = Vector3(2.9, 0.9, 0.0)
	add_child(_headlight_glow)

	# Family Walking to SUV
	_chia = FamilyFactory.create_chia(true, false)
	_chia.position = Vector3(-5.5, 0.0, 1.5)
	_chia.rotation.y = PI * 0.5
	_chia.anim_state = "walk"
	add_child(_chia)

	_long = FamilyFactory.create_long()
	_long.position = Vector3(-6.6, 0.0, -0.4)
	_long.rotation.y = PI * 0.5
	_long.anim_state = "walk"
	add_child(_long)

	_owen = FamilyFactory.create_owen(false, true)
	_owen.position = Vector3(-4.6, 0.0, 0.5)
	_owen.rotation.y = PI * 0.5
	_owen.anim_state = "bike"
	add_child(_owen)

	_detached_bike = RealisticProps.build_balance_bike()
	_detached_bike.position = Vector3(-2.1, 0.1, 0.0)
	_detached_bike.rotation.y = PI * 0.5
	_detached_bike.visible = false
	add_child(_detached_bike)


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("skip_cutscene"):
		GameState.set_scene(GameState.SCENE_DRIVING_HOME)


func _process(delta: float) -> void:
	_elapsed += delta
	var t := _elapsed
	var suv_root: Node3D = _suv["root"]
	var tailgate: Node3D = _suv["tailgate"]
	var rear_door: Node3D = _suv["rear_door"]

	if t < 3.0:
		if not _beat_done.has(1):
			_beat_done[1] = true
			GameState.set_cutscene_caption("Returning to the Beaver Lake parking lot with the keys!")
		var p := t / 3.0
		_chia.position = Vector3(lerpf(-5.5, -1.6, p), 0.0, 1.5)
		_long.position = Vector3(lerpf(-6.6, -2.5, p), 0.0, -0.4)
		_owen.position = Vector3(lerpf(-4.6, -1.8, p), 0.0, 0.5)
		_cam.position = Vector3(lerpf(-5.5, -2.5, p), 3.3, 8.6)
		_cam.look_at(Vector3(0.0, 1.1, 0.0), Vector3.UP)
	elif t < 5.0:
		if not _beat_done.has(2):
			_beat_done[2] = true
			_chia.anim_state = "cheer"
			_long.anim_state = "idle"
			GameState.set_cutscene_caption("Chia clicks the key fob — Chirp-chirp! LED headlights flash!")
			SoundManager.play_key_fob_chirp()
		var flash := (int((t - 3.0) * 6.0) % 2 == 0) and t < 4.15
		_headlight_glow.light_energy = 7.5 if flash else 0.0
		_cam.position = _cam.position.lerp(Vector3(3.0, 2.3, 6.2), minf(1.0, delta * 3.0))
		_cam.look_at(Vector3(0.5, 1.0, 0.0), Vector3.UP)
	elif t < 8.0:
		if not _beat_done.has(3):
			_beat_done[3] = true
			_headlight_glow.light_energy = 0.0
			_detached_bike.visible = true
			_long.anim_state = "lift"
			_chia.anim_state = "idle"
			GameState.set_cutscene_caption("Long lifts Owen's balance bike into the open trunk.")
		var p := (t - 5.0) / 3.0
		if tailgate != null:
			var open_amt := minf(1.0, p * 3.0) if p < 0.75 else maxf(0.0, (1.0 - p) * 4.0)
			tailgate.rotation.x = -open_amt * 1.15
		var lift := sin(minf(1.0, p * 1.4) * PI)
		_detached_bike.position = Vector3(lerpf(-2.1, -1.25, minf(1.0, p * 1.35)), 0.1 + lift * 0.95, 0.0)
		_detached_bike.visible = p < 0.80
		_cam.position = _cam.position.lerp(Vector3(-4.8, 2.4, 5.2), minf(1.0, delta * 3.0))
		_cam.look_at(Vector3(-1.2, 1.0, 0.0), Vector3.UP)
	elif t < 10.8:
		if not _beat_done.has(4):
			_beat_done[4] = true
			_long.anim_state = "idle"
			GameState.set_cutscene_caption("Chia and Long buckle Owen and Luka safely into their car seats!")
		var p := (t - 8.0) / 2.8
		if rear_door != null:
			rear_door.rotation.y = 0.95 if p < 0.72 else lerpf(0.95, 0.0, (p - 0.72) / 0.28)
		if p > 0.65 and not _boarded:
			_boarded = true
			_chia.visible = false
			_long.visible = false
			_owen.visible = false
			SoundManager.play_door_close()
		_cam.position = _cam.position.lerp(Vector3(0.4, 2.2, 5.8), minf(1.0, delta * 3.0))
		_cam.look_at(Vector3(0.2, 1.0, 0.0), Vector3.UP)
	elif t < 13.8:
		if not _beat_done.has(5):
			_beat_done[5] = true
			_chia.visible = false
			_long.visible = false
			_owen.visible = false
			GameState.set_cutscene_caption("All buckled up! Pulling out onto the road home...")
			SoundManager.play_engine_start()
		var p := (t - 10.8) / 3.0
		suv_root.position.x = 0.4 + p * p * 14.5
		_cam.position = _cam.position.lerp(Vector3(-5.5, 2.5, 2.4), minf(1.0, delta * 3.5))
		_cam.look_at(Vector3(suv_root.position.x + 1.2, 1.0, 0.0), Vector3.UP)
	else:
		GameState.set_scene(GameState.SCENE_DRIVING_HOME)
