extends Node

signal scene_changed(new_scene: String)
signal state_updated
signal toast_requested(message: String, duration: float)

const SCENE_TITLE := "TITLE"
const SCENE_LINEUP := "LINEUP_TEST"
const SCENE_BEAVER_LAKE := "BEAVER_LAKE"
const SCENE_CAR_CUTSCENE := "CAR_CUTSCENE"
const SCENE_DRIVING_HOME := "DRIVING_HOME"
const SCENE_BIRTHDAY_PARTY := "BIRTHDAY_PARTY"

var current_scene: String = SCENE_TITLE
var chia_health: int = 5
var boss_active: bool = false
var boss_phase: int = 1
var boss_health: int = 12
var boss_max_health: int = 12
var has_keys: bool = false
var storm_puffs_defeated: int = 0
var act1_objective: String = "The Cloud Monster swooped down and stole your car keys! Clear the Storm Puffs to unlock the trail gate!"

var cutscene_caption: String = ""
var drive_progress: float = 0.0
var drive_giggles: int = 0
var drive_slowdown: bool = false

var candle_lit: bool = true
var party_phase: String = "APPROACH" # APPROACH, DARK_ROOM, SURPRISE, CAKE, CELEBRATE
var blow_progress: float = 0.0
var is_blowing: bool = false

var dev_mode: bool = true
var sound_enabled: bool = true
var owen_cap_off_preview: bool = false
var show_siblings_preview: bool = false


func set_scene(scene_name: String) -> void:
	current_scene = scene_name
	match scene_name:
		SCENE_BEAVER_LAKE:
			chia_health = 5
			boss_active = false
			boss_phase = 1
			boss_health = 12
			has_keys = false
			storm_puffs_defeated = 0
			act1_objective = "The Cloud Monster swooped down and stole your car keys! Clear the Storm Puffs to unlock the trail gate!"
		SCENE_CAR_CUTSCENE:
			cutscene_caption = "Returning to the Beaver Lake parking lot with the keys..."
		SCENE_DRIVING_HOME:
			drive_progress = 0.0
			drive_giggles = 0
			drive_slowdown = false
		SCENE_BIRTHDAY_PARTY:
			candle_lit = true
			party_phase = "APPROACH"
			blow_progress = 0.0
			is_blowing = false
	emit_signal("scene_changed", current_scene)
	emit_signal("state_updated")


func start_adventure() -> void:
	set_scene(SCENE_BEAVER_LAKE)


func damage_chia(amount: int = 1) -> void:
	chia_health = max(0, chia_health - amount)
	if chia_health <= 0:
		# Forgiving family design: Long immediately cheers Chia up (no Game Over!)
		chia_health = 3
		SoundManager.play_heal()
		show_toast("Long: 'You got this, Chia!' (+3 Hearts)", 2.6)
	emit_signal("state_updated")


func heal_chia(amount: int = 1) -> void:
	chia_health = min(5, chia_health + amount)
	emit_signal("state_updated")


func set_boss_state(active: bool, phase: int, hp: int) -> void:
	boss_active = active
	boss_phase = clampi(phase, 1, 3)
	boss_health = max(0, hp)
	emit_signal("state_updated")


func set_has_keys(val: bool) -> void:
	has_keys = val
	emit_signal("state_updated")


func set_act1_objective(text: String) -> void:
	act1_objective = text
	emit_signal("state_updated")


func set_cutscene_caption(text: String) -> void:
	cutscene_caption = text
	emit_signal("state_updated")


func set_drive_progress(val: float) -> void:
	drive_progress = clampf(val, 0.0, 100.0)
	emit_signal("state_updated")


func increment_drive_giggles() -> void:
	drive_giggles += 1
	emit_signal("state_updated")


func set_party_phase(phase: String) -> void:
	party_phase = phase
	emit_signal("state_updated")


func set_blow_progress(val: float) -> void:
	blow_progress = clampf(val, 0.0, 1.0)
	emit_signal("state_updated")


func set_candle_lit(lit: bool) -> void:
	candle_lit = lit
	emit_signal("state_updated")


func show_toast(message: String, duration: float = 2.5) -> void:
	emit_signal("toast_requested", message, duration)


func toggle_sound() -> void:
	sound_enabled = not sound_enabled
	emit_signal("state_updated")


func toggle_owen_cap_preview() -> void:
	owen_cap_off_preview = not owen_cap_off_preview
	emit_signal("state_updated")


func toggle_siblings_preview() -> void:
	show_siblings_preview = not show_siblings_preview
	emit_signal("state_updated")
