class_name ModelLoader
extends RefCounted

## Drop-in .glb asset loader with automatic meter-scale normalization and shadow setup.
## If res://assets/models/<model_name>.glb exists, loads and normalizes it to target_height_m;
## otherwise returns null so the procedural 7-head PBR fallback renders seamlessly.

static func try_load_glb(model_name: String, target_height_m: float = 0.0) -> Node3D:
	var path := "res://assets/models/%s.glb" % model_name
	if not ResourceLoader.exists(path):
		return null
	var packed := load(path) as PackedScene
	if packed == null:
		return null
	var inst := packed.instantiate() as Node3D
	if inst == null:
		return null

	_enable_shadows_recursive(inst)

	if target_height_m > 0.0:
		var bounds := _compute_combined_aabb(inst)
		if bounds.size.y > 0.001:
			var s := target_height_m / bounds.size.y
			inst.scale = Vector3(s, s, s)
			inst.position.y = -bounds.position.y * s

	return inst


static func find_animation_player(root: Node) -> AnimationPlayer:
	if root is AnimationPlayer:
		return root as AnimationPlayer
	for child in root.get_children():
		var found := find_animation_player(child)
		if found != null:
			return found
	return null


static func play_matching_anim(anim_player: AnimationPlayer, preferred_names: Array[String]) -> void:
	if anim_player == null:
		return
	var available := anim_player.get_animation_list()
	for target in preferred_names:
		for anim_name in available:
			if anim_name.to_lower().contains(target.to_lower()):
				if anim_player.current_animation != anim_name:
					anim_player.play(anim_name, 0.18)
				return


static func _enable_shadows_recursive(node: Node) -> void:
	if node is MeshInstance3D:
		(node as MeshInstance3D).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	for child in node.get_children():
		_enable_shadows_recursive(child)


static func _compute_combined_aabb(root: Node3D) -> AABB:
	var result := AABB()
	var has_any := false
	var stack: Array[Node] = [root]
	while not stack.is_empty():
		var n: Node = stack.pop_back()
		if n is MeshInstance3D:
			var mi := n as MeshInstance3D
			var aabb := mi.get_aabb()
			if aabb.size.length_squared() > 0.0:
				var xform := root.global_transform.affine_inverse() * mi.global_transform
				var transformed := xform * aabb
				if not has_any:
					result = transformed
					has_any = true
				else:
					result = result.merge(transformed)
		for child in n.get_children():
			stack.append(child)
	return result
