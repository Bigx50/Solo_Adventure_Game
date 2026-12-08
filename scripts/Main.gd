extends Node

## Root Scene Orchestrator for Chia's Solo Adventure (Godot 4 Forward+ AAA Edition)

const SCENE_SCRIPTS := {
	"TITLE": "res://scripts/environments/TitleScene.gd",
	"LINEUP_TEST": "res://scripts/environments/LineupTestScene.gd",
	"BEAVER_LAKE": "res://scripts/environments/BeaverLakeScene.gd",
	"CAR_CUTSCENE": "res://scripts/environments/CarBoardingCutscene.gd",
	"DRIVING_HOME": "res://scripts/environments/DrivingHomeScene.gd",
	"BIRTHDAY_PARTY": "res://scripts/environments/BirthdayPartyScene.gd",
}

var _scene_container: Node3D
var _active_scene: Node3D = null


func _ready() -> void:
	_scene_container = Node3D.new()
	_scene_container.name = "SceneContainer"
	add_child(_scene_container)

	var hud_script := load("res://scripts/ui/MainHUD.gd") as Script
	var hud := CanvasLayer.new()
	hud.name = "MainHUD"
	hud.set_script(hud_script)
	add_child(hud)

	GameState.scene_changed.connect(_load_scene)
	_load_scene(GameState.current_scene)


func _load_scene(scene_key: String) -> void:
	if is_instance_valid(_active_scene):
		_active_scene.queue_free()
		_active_scene = null

	var script_path: String = SCENE_SCRIPTS.get(scene_key, SCENE_SCRIPTS["TITLE"])
	var sc_script := load(script_path) as Script
	var root := Node3D.new()
	root.name = scene_key
	root.set_script(sc_script)
	_scene_container.add_child(root)
	_active_scene = root
