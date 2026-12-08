extends Node3D

var _cam: Camera3D
var _cloud_boss: Dictionary
var _time: float = 0.0


func _ready() -> void:
	# Golden-hour Forward+ AAA Environment
	var world_env := WorldEnvironment.new()
	world_env.environment = GraphicsManager.create_aaa_environment("golden_park")
	add_child(world_env)
	GraphicsManager.register_world_environment(world_env)

	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-28.0, 38.0, 0.0)
	sun.light_color = Color("#FFE3B5")
	sun.light_energy = 2.6
	sun.shadow_enabled = true
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
	sun.directional_shadow_max_distance = 65.0
	add_child(sun)

	_cam = Camera3D.new()
	_cam.fov = 45.0
	_cam.position = Vector3(1.2, 2.2, 6.8)
	add_child(_cam)
	_cam.current = true

	# Grassy Shoreline
	var grass := MeshInstance3D.new()
	var gplane := PlaneMesh.new()
	gplane.size = Vector2(64.0, 32.0)
	grass.mesh = gplane
	grass.material_override = PBRMaterialFactory.make_grass()
	grass.position = Vector3(0.0, 0.0, -7.0)
	add_child(grass)

	# Realistic Gerstner + Fresnel Reflective Beaver Lake Water
	var water := MeshInstance3D.new()
	var wplane := PlaneMesh.new()
	wplane.size = Vector2(72.0, 28.0)
	wplane.subdivide_width = 72
	wplane.subdivide_depth = 36
	water.mesh = wplane
	var wmat := ShaderMaterial.new()
	wmat.shader = load("res://shaders/realistic_water.gdshader") as Shader
	water.material_override = wmat
	water.position = Vector3(0.0, -0.14, 14.0)
	add_child(water)

	# Weathered Wooden Fishing Pier
	var wood := PBRMaterialFactory.make_wood(Color("#6E4C32"), 0.80)
	var post_wood := PBRMaterialFactory.make_wood(Color("#4E3422"), 0.86)
	var deck := MeshInstance3D.new()
	var dbox := BoxMesh.new()
	dbox.size = Vector3(4.0, 0.18, 4.8)
	deck.mesh = dbox
	deck.material_override = wood
	deck.position = Vector3(0.0, 0.12, 2.2)
	deck.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	add_child(deck)

	for x in [-1.85, 1.85]:
		for z in [0.2, 2.2, 4.2]:
			var post := MeshInstance3D.new()
			var pcyl := CylinderMesh.new()
			pcyl.top_radius = 0.09
			pcyl.bottom_radius = 0.10
			pcyl.height = 1.05
			post.mesh = pcyl
			post.material_override = post_wood
			post.position = Vector3(x, 0.42, z)
			post.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			add_child(post)

	# Realistic 7-Head Family standing on the Beaver Lake Fishing Pier
	var chia := FamilyFactory.create_chia(true, false)
	chia.position = Vector3(-0.22, 0.21, 1.8)
	chia.rotation.y = 0.14
	add_child(chia)

	var dad := FamilyFactory.create_long()
	dad.position = Vector3(0.92, 0.21, 1.45)
	dad.rotation.y = -0.18
	add_child(dad)

	var owen := FamilyFactory.create_owen(false, true)
	owen.position = Vector3(-1.32, 0.21, 2.25)
	owen.rotation.y = 0.42
	owen.anim_state = "idle"
	add_child(owen)

	# Detective-Pikachu Tactile Volumetric Cloud Monster Overhead Dangling Keys!
	_cloud_boss = VolumetricCloudEntities.build_cloud_boss()
	var boss_root: Node3D = _cloud_boss["root"]
	boss_root.position = Vector3(0.8, 1.5, -4.8)
	boss_root.scale = Vector3(0.82, 0.82, 0.82)
	add_child(boss_root)

	# Swaying Minnesota Pines & Maples
	var tree_specs := [
		[Vector3(-5.8, 0.0, -2.8), "maple", false, 1.15],
		[Vector3(-3.2, 0.0, -6.2), "pine", false, 1.25],
		[Vector3(4.8, 0.0, -3.2), "maple", true, 1.12],
		[Vector3(7.2, 0.0, -6.4), "pine", false, 1.20],
		[Vector3(-7.6, 0.0, -6.6), "maple", true, 1.05],
	]
	for ts in tree_specs:
		var tree := RealisticProps.build_minnesota_tree(ts[1], ts[2], ts[3])
		tree.position = ts[0]
		add_child(tree)


func _process(delta: float) -> void:
	_time += delta
	if _cam != null:
		_cam.position = Vector3(sin(_time * 0.22) * 1.1 + 1.0, 2.1 + sin(_time * 0.38) * 0.12, 6.8)
		_cam.look_at(Vector3(0.15, 1.2, -0.6), Vector3.UP)
	if not _cloud_boss.is_empty():
		var boss_root: Node3D = _cloud_boss["root"]
		boss_root.position.x = 0.7 + sin(_time * 0.65) * 1.1
		boss_root.position.y = 1.65 + sin(_time * 1.6) * 0.18
		var mat: ShaderMaterial = _cloud_boss["material"]
		mat.set_shader_parameter("lightning_pulse", maxf(0.0, sin(_time * 2.8) * 1.6 - 0.9))
