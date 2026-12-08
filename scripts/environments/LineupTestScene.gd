extends Node3D

## Studio PBR 0.5m Height Verification Lineup Stage
## Verifies exact heights: Chia 1.60m, Long 1.85m, Owen 1.05m (#2E3038 + cap-off toggle), Luka 0.70m, and 10 Siblings.

var _cam: Camera3D
var _orbit_yaw: float = 0.0
var _orbit_pitch: float = -0.10
var _orbit_dist: float = 5.4
var _dragging: bool = false

var _owen_holder: Node3D
var _siblings_holder: Node3D


func _ready() -> void:
	var world_env := WorldEnvironment.new()
	world_env.environment = GraphicsManager.create_aaa_environment("studio_lineup")
	add_child(world_env)
	GraphicsManager.register_world_environment(world_env)

	# Three-point studio PBR lighting
	var key_light := DirectionalLight3D.new()
	key_light.rotation_degrees = Vector3(-40.0, 32.0, 0.0)
	key_light.light_color = Color("#FFF4E2")
	key_light.light_energy = 1.9
	key_light.shadow_enabled = true
	add_child(key_light)

	var rim_light := DirectionalLight3D.new()
	rim_light.rotation_degrees = Vector3(-22.0, -148.0, 0.0)
	rim_light.light_color = Color("#CBE0FF")
	rim_light.light_energy = 0.75
	add_child(rim_light)

	_cam = Camera3D.new()
	_cam.fov = 42.0
	add_child(_cam)
	_cam.current = true
	_update_camera()

	# Warm studio floor
	var floor_mesh := MeshInstance3D.new()
	var plane := PlaneMesh.new()
	plane.size = Vector2(22.0, 18.0)
	floor_mesh.mesh = plane
	var floor_mat := StandardMaterial3D.new()
	floor_mat.albedo_color = Color("#EFE7D4")
	floor_mat.roughness = 0.78
	floor_mesh.material_override = floor_mat
	add_child(floor_mesh)

	# 0.5m Precision Reference Grid (0.0m, 0.5m, 1.0m, 1.5m, 2.0m)
	_build_reference_grid()

	# Core Family Front Lineup (exact heights & order matching Solo Adventure.jpg)
	var chia := FamilyFactory.create_chia(false, true)
	chia.position = Vector3(-1.75, 0.0, 0.0)
	add_child(chia)

	var dad := FamilyFactory.create_long()
	dad.position = Vector3(-0.45, 0.0, 0.0)
	add_child(dad)

	_owen_holder = Node3D.new()
	_owen_holder.position = Vector3(0.85, 0.0, 0.0)
	add_child(_owen_holder)
	_rebuild_owen()

	var luka := FamilyFactory.create_luka()
	luka.position = Vector3(1.90, 0.0, 0.0)
	add_child(luka)

	# 10 Siblings Row (1-to-1 Relatives palette hues)
	_siblings_holder = Node3D.new()
	_siblings_holder.position = Vector3(0.0, 0.0, -2.1)
	add_child(_siblings_holder)
	for i in range(10):
		var sib := FamilyFactory.create_sibling(i, true)
		sib.position = Vector3((float(i) - 4.5) * 0.78, 0.0, 0.0)
		_siblings_holder.add_child(sib)
	_siblings_holder.visible = GameState.show_siblings_preview

	GameState.state_updated.connect(_on_state_updated)


func _on_state_updated() -> void:
	if is_instance_valid(_siblings_holder):
		_siblings_holder.visible = GameState.show_siblings_preview
	_rebuild_owen()


func _rebuild_owen() -> void:
	if not is_instance_valid(_owen_holder):
		return
	for c in _owen_holder.get_children():
		c.queue_free()
	var owen := FamilyFactory.create_owen(GameState.owen_cap_off_preview, false)
	_owen_holder.add_child(owen)


func _build_reference_grid() -> void:
	var grid_mi := MeshInstance3D.new()
	var im := ImmediateMesh.new()
	var line_mat := StandardMaterial3D.new()
	line_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	line_mat.vertex_color_use_as_albedo = true
	grid_mi.mesh = im
	grid_mi.material_override = line_mat
	add_child(grid_mi)

	im.surface_begin(Mesh.PRIMITIVE_LINES)
	# Horizontal 0.5m height lines behind characters
	for step in range(5):
		var y := float(step) * 0.5
		var col := Color("#6E5D4B") if step == 0 else Color("#C8B99D")
		im.surface_set_color(col)
		im.surface_add_vertex(Vector3(-3.2, y, -0.55))
		im.surface_add_vertex(Vector3(3.1, y, -0.55))

		var lbl := Label3D.new()
		lbl.text = "%.1f m" % y
		lbl.font_size = 34
		lbl.modulate = Color("#4A3A2C")
		lbl.position = Vector3(-3.55, y, -0.55)
		add_child(lbl)

	# Vertical 0.5m grid lines
	for xi in range(-6, 7):
		var x := float(xi) * 0.5
		im.surface_set_color(Color("#DFD4BC"))
		im.surface_add_vertex(Vector3(x, 0.0, -0.55))
		im.surface_add_vertex(Vector3(x, 2.0, -0.55))

	# Exact individual target height lines (red-terracotta)
	var targets := [
		[-1.75, 1.60, "Chia\n1.60 m", 0.36],
		[-0.45, 1.85, "Long (Dad)\n1.85 m", 0.40],
		[0.85, 1.05, "Owen\n1.05 m", 0.30],
		[1.90, 0.70, "Luka\n0.70 m", 0.24],
	]
	for t in targets:
		im.surface_set_color(Color("#C9523E"))
		im.surface_add_vertex(Vector3(t[0] - t[3], t[1], -0.20))
		im.surface_add_vertex(Vector3(t[0] + t[3], t[1], -0.20))

		var name_lbl := Label3D.new()
		name_lbl.text = t[2]
		name_lbl.font_size = 34
		name_lbl.modulate = Color("#2A1E19")
		name_lbl.position = Vector3(t[0], -0.18, 0.28)
		add_child(name_lbl)
	im.surface_end()


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseButton:
		var mb := event as InputEventMouseButton
		if mb.button_index == MOUSE_BUTTON_LEFT:
			_dragging = mb.pressed
		elif mb.button_index == MOUSE_BUTTON_WHEEL_UP and mb.pressed:
			_orbit_dist = clampf(_orbit_dist - 0.4, 2.2, 10.5)
			_update_camera()
		elif mb.button_index == MOUSE_BUTTON_WHEEL_DOWN and mb.pressed:
			_orbit_dist = clampf(_orbit_dist + 0.4, 2.2, 10.5)
			_update_camera()
	elif event is InputEventMouseMotion and _dragging:
		var mm := event as InputEventMouseMotion
		_orbit_yaw -= mm.relative.x * 0.008
		_orbit_pitch = clampf(_orbit_pitch - mm.relative.y * 0.006, -0.75, 0.25)
		_update_camera()


func _update_camera() -> void:
	if _cam == null:
		return
	var target := Vector3(0.08, 0.96, 0.0)
	var offset := Vector3(
		sin(_orbit_yaw) * cos(_orbit_pitch) * _orbit_dist,
		-sin(_orbit_pitch) * _orbit_dist + 0.15,
		cos(_orbit_yaw) * cos(_orbit_pitch) * _orbit_dist
	)
	_cam.position = target + offset
	_cam.look_at(target, Vector3.UP)
