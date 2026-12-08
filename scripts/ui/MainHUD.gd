extends CanvasLayer

## Persistent AAA HUD + Top-Right Scene Switcher + Live Forward+ Graphics Quality Preset Toggle

var _root: Control
var _title_panel: VBoxContainer
var _lineup_panel: HBoxContainer
var _hud_top_left: PanelContainer
var _hud_left_lbl: Label
var _boss_panel: PanelContainer
var _boss_lbl: Label
var _boss_bar: ProgressBar
var _drive_panel: PanelContainer
var _drive_lbl: Label
var _drive_bar: ProgressBar
var _caption_lbl: Label
var _toast_lbl: Label
var _surprise_lbl: Label
var _blow_btn: Button
var _blow_bar: ProgressBar
var _blow_box: PanelContainer
var _banner_box: PanelContainer
var _jump_row: HFlowContainer

var _scene_menu: VBoxContainer
var _graphics_btn: Button
var _sound_btn: Button
var _owen_cap_btn: Button
var _siblings_btn: Button

var _toast_timer: float = 0.0


func _ready() -> void:
	_root = Control.new()
	_root.set_anchors_preset(Control.PRESET_FULL_RECT)
	_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_root)

	_build_top_right_toolbar()
	_build_title_overlay()
	_build_lineup_toolbar()
	_build_gameplay_hud()
	_build_finale_overlays()

	GameState.scene_changed.connect(_refresh_ui)
	GameState.state_updated.connect(_refresh_ui)
	GameState.toast_requested.connect(_on_toast)
	GraphicsManager.preset_changed.connect(_on_preset_changed)
	_refresh_ui()


func _make_card_style(bg: Color = Color(0.11, 0.10, 0.12, 0.84), border: Color = Color(0.95, 0.84, 0.56, 0.72)) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	sb.set_border_width_all(2)
	sb.set_corner_radius_all(12)
	sb.set_content_margin_all(12)
	return sb


func _build_top_right_toolbar() -> void:
	var wrapper := VBoxContainer.new()
	wrapper.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	wrapper.offset_left = -360
	wrapper.offset_top = 14
	wrapper.offset_right = -14
	wrapper.alignment = BoxContainer.ALIGNMENT_END
	_root.add_child(wrapper)

	var bar := HBoxContainer.new()
	bar.alignment = BoxContainer.ALIGNMENT_END
	bar.add_theme_constant_override("separation", 8)
	wrapper.add_child(bar)

	_graphics_btn = Button.new()
	_graphics_btn.text = "GFX: %s" % GraphicsManager.get_preset_label()
	_graphics_btn.pressed.connect(GraphicsManager.cycle_preset)
	bar.add_child(_graphics_btn)

	_sound_btn = Button.new()
	_sound_btn.text = "Audio: On"
	_sound_btn.pressed.connect(GameState.toggle_sound)
	bar.add_child(_sound_btn)

	var scenes_btn := Button.new()
	scenes_btn.text = "Scenes v"
	scenes_btn.pressed.connect(func() -> void: _scene_menu.visible = not _scene_menu.visible)
	bar.add_child(scenes_btn)

	_scene_menu = VBoxContainer.new()
	_scene_menu.visible = false
	var menu_panel := PanelContainer.new()
	menu_panel.add_theme_stylebox_override("panel", _make_card_style())
	var menu_inner := VBoxContainer.new()
	menu_panel.add_child(menu_inner)
	_scene_menu.add_child(menu_panel)
	wrapper.add_child(_scene_menu)

	var opts := [
		["Title Screen", GameState.SCENE_TITLE],
		["Lineup Test (0.5m Grid)", GameState.SCENE_LINEUP],
		["Act I: Beaver Lake Park", GameState.SCENE_BEAVER_LAKE],
		["Interlude: Car Boarding", GameState.SCENE_CAR_CUTSCENE],
		["Act II: The Drive Home", GameState.SCENE_DRIVING_HOME],
		["Finale: Surprise Party", GameState.SCENE_BIRTHDAY_PARTY],
	]
	for opt in opts:
		var b := Button.new()
		b.text = opt[0]
		var target_scene: String = opt[1]
		b.pressed.connect(func() -> void:
			_scene_menu.visible = false
			GameState.set_scene(target_scene)
		)
		menu_inner.add_child(b)


func _build_title_overlay() -> void:
	_title_panel = VBoxContainer.new()
	_title_panel.set_anchors_preset(Control.PRESET_TOP_LEFT)
	_title_panel.offset_left = 36
	_title_panel.offset_top = 34
	_title_panel.offset_right = 560
	_title_panel.add_theme_constant_override("separation", 12)
	_root.add_child(_title_panel)

	var kicker := Label.new()
	kicker.text = "BEAVER LAKE PARK • MAPLEWOOD, MN • GODOT 4 FORWARD+ AAA"
	kicker.add_theme_color_override("font_color", Color("#FFE08A"))
	_title_panel.add_child(kicker)

	var title := Label.new()
	title.text = "Chia's Solo Adventure"
	title.add_theme_font_size_override("font_size", 46)
	title.add_theme_color_override("font_color", Color("#FFFDF7"))
	_title_panel.add_child(title)

	var sub_card := PanelContainer.new()
	sub_card.add_theme_stylebox_override("panel", _make_card_style())
	var sub := Label.new()
	sub.autowrap_mode = TextServer.AUTOWRAP_WORD
	sub.text = "A mischievous volumetric Cloud Monster swooped down over Beaver Lake and stole Chia's car keys! Team up with Long, Owen, and Luka to win them back and make it home for a huge surprise."
	sub_card.add_child(sub)
	_title_panel.add_child(sub_card)

	var btns := HBoxContainer.new()
	btns.add_theme_constant_override("separation", 12)
	_title_panel.add_child(btns)

	var start_btn := Button.new()
	start_btn.text = "  Start Adventure  "
	start_btn.pressed.connect(GameState.start_adventure)
	btns.add_child(start_btn)

	var lineup_btn := Button.new()
	lineup_btn.text = "  Family Lineup (0.5m Grid)  "
	lineup_btn.pressed.connect(func() -> void: GameState.set_scene(GameState.SCENE_LINEUP))
	btns.add_child(lineup_btn)


func _build_lineup_toolbar() -> void:
	_lineup_panel = HBoxContainer.new()
	_lineup_panel.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	_lineup_panel.offset_top = -62
	_lineup_panel.offset_bottom = -16
	_lineup_panel.alignment = BoxContainer.ALIGNMENT_CENTER
	_lineup_panel.add_theme_constant_override("separation", 12)
	_root.add_child(_lineup_panel)

	_owen_cap_btn = Button.new()
	_owen_cap_btn.pressed.connect(GameState.toggle_owen_cap_preview)
	_lineup_panel.add_child(_owen_cap_btn)

	_siblings_btn = Button.new()
	_siblings_btn.pressed.connect(GameState.toggle_siblings_preview)
	_lineup_panel.add_child(_siblings_btn)

	var play_btn := Button.new()
	play_btn.text = "Play Act I: Beaver Lake"
	play_btn.pressed.connect(GameState.start_adventure)
	_lineup_panel.add_child(play_btn)


func _build_gameplay_hud() -> void:
	_hud_top_left = PanelContainer.new()
	_hud_top_left.set_anchors_preset(Control.PRESET_TOP_LEFT)
	_hud_top_left.offset_left = 16
	_hud_top_left.offset_top = 16
	_hud_top_left.offset_right = 460
	_hud_top_left.add_theme_stylebox_override("panel", _make_card_style())
	_hud_left_lbl = Label.new()
	_hud_left_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD
	_hud_top_left.add_child(_hud_left_lbl)
	_root.add_child(_hud_top_left)

	_boss_panel = PanelContainer.new()
	_boss_panel.set_anchors_preset(Control.PRESET_CENTER_TOP)
	_boss_panel.offset_left = -180
	_boss_panel.offset_right = 180
	_boss_panel.offset_top = 16
	_boss_panel.add_theme_stylebox_override("panel", _make_card_style())
	var bv := VBoxContainer.new()
	_boss_lbl = Label.new()
	_boss_bar = ProgressBar.new()
	_boss_bar.max_value = 12
	bv.add_child(_boss_lbl)
	bv.add_child(_boss_bar)
	_boss_panel.add_child(bv)
	_root.add_child(_boss_panel)

	_drive_panel = PanelContainer.new()
	_drive_panel.set_anchors_preset(Control.PRESET_TOP_LEFT)
	_drive_panel.offset_left = 16
	_drive_panel.offset_top = 16
	_drive_panel.offset_right = 420
	_drive_panel.add_theme_stylebox_override("panel", _make_card_style())
	var dv := VBoxContainer.new()
	_drive_lbl = Label.new()
	_drive_bar = ProgressBar.new()
	_drive_bar.max_value = 100
	dv.add_child(_drive_lbl)
	dv.add_child(_drive_bar)
	_drive_panel.add_child(dv)
	_root.add_child(_drive_panel)

	_caption_lbl = Label.new()
	_caption_lbl.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	_caption_lbl.offset_top = -68
	_caption_lbl.offset_bottom = -20
	_caption_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_caption_lbl.add_theme_font_size_override("font_size", 20)
	_caption_lbl.add_theme_color_override("font_color", Color("#FFF3CC"))
	_root.add_child(_caption_lbl)

	_toast_lbl = Label.new()
	_toast_lbl.set_anchors_preset(Control.PRESET_CENTER_TOP)
	_toast_lbl.offset_left = -280
	_toast_lbl.offset_right = 280
	_toast_lbl.offset_top = 92
	_toast_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_toast_lbl.add_theme_font_size_override("font_size", 20)
	_toast_lbl.add_theme_color_override("font_color", Color("#FFE787"))
	_toast_lbl.visible = false
	_root.add_child(_toast_lbl)


func _build_finale_overlays() -> void:
	_surprise_lbl = Label.new()
	_surprise_lbl.set_anchors_preset(Control.PRESET_CENTER)
	_surprise_lbl.offset_left = -240
	_surprise_lbl.offset_right = 240
	_surprise_lbl.offset_top = -50
	_surprise_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_surprise_lbl.text = "SURPRISE!!"
	_surprise_lbl.add_theme_font_size_override("font_size", 64)
	_surprise_lbl.add_theme_color_override("font_color", Color("#FFE269"))
	_root.add_child(_surprise_lbl)

	_blow_box = PanelContainer.new()
	_blow_box.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	_blow_box.offset_left = -220
	_blow_box.offset_right = 220
	_blow_box.offset_top = -112
	_blow_box.offset_bottom = -22
	_blow_box.add_theme_stylebox_override("panel", _make_card_style())
	var bv := VBoxContainer.new()
	_blow_btn = Button.new()
	_blow_btn.text = "Hold SPACE (or Click & Hold) to Blow Out the Candle!"
	_blow_btn.button_down.connect(func() -> void: GameState.is_blowing = true)
	_blow_btn.button_up.connect(func() -> void: GameState.is_blowing = false)
	_blow_bar = ProgressBar.new()
	_blow_bar.max_value = 100
	bv.add_child(_blow_btn)
	bv.add_child(_blow_bar)
	_blow_box.add_child(bv)
	_root.add_child(_blow_box)

	_banner_box = PanelContainer.new()
	_banner_box.set_anchors_preset(Control.PRESET_CENTER)
	_banner_box.offset_left = -280
	_banner_box.offset_right = 280
	_banner_box.offset_top = -120
	_banner_box.offset_bottom = 120
	_banner_box.add_theme_stylebox_override("panel", _make_card_style(Color(0.99, 0.95, 0.85, 0.96), Color("#2A1E19")))
	var cv := VBoxContainer.new()
	cv.alignment = BoxContainer.ALIGNMENT_CENTER
	cv.add_theme_constant_override("separation", 10)
	var b_title := Label.new()
	b_title.text = "Happy Birthday Mom!"
	b_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	b_title.add_theme_font_size_override("font_size", 40)
	b_title.add_theme_color_override("font_color", Color("#C83349"))
	cv.add_child(b_title)

	var b_sub := Label.new()
	b_sub.text = "Love from Long, Owen, Luka, and all 10 siblings!"
	b_sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	b_sub.add_theme_color_override("font_color", Color("#4E3B31"))
	cv.add_child(b_sub)

	var act_row := HBoxContainer.new()
	act_row.alignment = BoxContainer.ALIGNMENT_CENTER
	act_row.add_theme_constant_override("separation", 12)
	var replay := Button.new()
	replay.text = "Replay Adventure"
	replay.pressed.connect(GameState.start_adventure)
	act_row.add_child(replay)

	var jump_btn := Button.new()
	jump_btn.text = "Jump to Any Scene"
	jump_btn.pressed.connect(func() -> void: _jump_row.visible = not _jump_row.visible)
	act_row.add_child(jump_btn)
	cv.add_child(act_row)

	_jump_row = HFlowContainer.new()
	_jump_row.visible = false
	for opt in [["Title", GameState.SCENE_TITLE], ["0.5m Lineup", GameState.SCENE_LINEUP], ["Beaver Lake", GameState.SCENE_BEAVER_LAKE], ["Car Cutscene", GameState.SCENE_CAR_CUTSCENE], ["Drive Home", GameState.SCENE_DRIVING_HOME], ["Birthday Party", GameState.SCENE_BIRTHDAY_PARTY]]:
		var jb := Button.new()
		jb.text = opt[0]
		var target_s: String = opt[1]
		jb.pressed.connect(func() -> void:
			_jump_row.visible = false
			GameState.set_scene(target_s)
		)
		_jump_row.add_child(jb)
	cv.add_child(_jump_row)
	_banner_box.add_child(cv)
	_root.add_child(_banner_box)


func _on_preset_changed(label: String) -> void:
	_graphics_btn.text = "GFX: %s" % label


func _on_toast(msg: String, duration: float) -> void:
	_toast_lbl.text = msg
	_toast_lbl.visible = true
	_toast_timer = duration


func _process(delta: float) -> void:
	if _toast_timer > 0.0:
		_toast_timer -= delta
		if _toast_timer <= 0.0:
			_toast_lbl.visible = false


func _refresh_ui(_arg = null) -> void:
	var sc := GameState.current_scene
	_sound_btn.text = "Audio: On" if GameState.sound_enabled else "Audio: Off"
	_title_panel.visible = (sc == GameState.SCENE_TITLE)
	_lineup_panel.visible = (sc == GameState.SCENE_LINEUP)
	_hud_top_left.visible = (sc == GameState.SCENE_BEAVER_LAKE or sc == GameState.SCENE_LINEUP or sc == GameState.SCENE_BIRTHDAY_PARTY)
	_boss_panel.visible = (sc == GameState.SCENE_BEAVER_LAKE and GameState.boss_active)
	_drive_panel.visible = (sc == GameState.SCENE_DRIVING_HOME)
	_caption_lbl.visible = (sc == GameState.SCENE_CAR_CUTSCENE)
	_surprise_lbl.visible = (sc == GameState.SCENE_BIRTHDAY_PARTY and GameState.party_phase == "SURPRISE")
	_blow_box.visible = (sc == GameState.SCENE_BIRTHDAY_PARTY and GameState.party_phase == "CAKE" and GameState.candle_lit)
	_banner_box.visible = (sc == GameState.SCENE_BIRTHDAY_PARTY and GameState.party_phase == "CELEBRATE")

	if sc == GameState.SCENE_LINEUP:
		_hud_left_lbl.text = "0.5m PBR Studio Verification — Chia 1.60m • Long 1.85m • Owen 1.05m (#2E3038) • Luka 0.70m\nLeft-drag to orbit • Scroll to zoom • Drop .glb models in res://assets/models/"
		_owen_cap_btn.text = "Owen Cap: Off (Party)" if GameState.owen_cap_off_preview else "Owen Cap: On (Pushed Back)"
		_siblings_btn.text = "Hide 10 Siblings" if GameState.show_siblings_preview else "Show 10 Siblings"
	elif sc == GameState.SCENE_BEAVER_LAKE:
		var hearts := ""
		for i in range(5):
			hearts += "♥ " if i < GameState.chia_health else "♡ "
		var keys_tag := "  [KEYS RECOVERED!]" if GameState.has_keys else ""
		_hud_left_lbl.text = "Chia & Luka: %s%s\n%s\nWASD/Arrows: Move  |  Space: Jump  |  Click / J: Super Mom Wave" % [hearts, keys_tag, GameState.act1_objective]
		_boss_lbl.text = "Cloud Monster Boss — Phase %d / 3" % GameState.boss_phase
		_boss_bar.value = GameState.boss_health
	elif sc == GameState.SCENE_CAR_CUTSCENE:
		_caption_lbl.text = "%s   [Space / Esc to Skip]" % GameState.cutscene_caption
	elif sc == GameState.SCENE_DRIVING_HOME:
		_drive_lbl.text = "Act II — Drive Home to Maplewood (%d%%)   |   Backseat Giggles: %d Stars\nA/D or Left/Right: Lanes   |   W/Up: Gentle Boost" % [int(GameState.drive_progress), GameState.drive_giggles]
		_drive_bar.value = GameState.drive_progress
	elif sc == GameState.SCENE_BIRTHDAY_PARTY:
		_hud_left_lbl.text = "Finale — Home Sweet Home (%s)" % GameState.party_phase
		_blow_bar.value = GameState.blow_progress * 100.0
