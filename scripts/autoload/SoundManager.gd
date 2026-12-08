extends Node

# Procedural real-time Web/Desktop AudioStreamGenerator SFX synthesizer.
# Zero external .wav files required; every game cue works immediately out of the box.

const SAMPLE_RATE := 22050.0
var _player: AudioStreamPlayer
var _playback: AudioStreamGeneratorPlayback
var _voices: Array[Dictionary] = []
var _rng := RandomNumberGenerator.new()


func _ready() -> void:
	_rng.randomize()
	_player = AudioStreamPlayer.new()
	var gen := AudioStreamGenerator.new()
	gen.mix_rate = SAMPLE_RATE
	gen.buffer_length = 0.12
	_player.stream = gen
	_player.volume_db = -4.0
	add_child(_player)
	_player.play()
	_playback = _player.get_stream_playback() as AudioStreamGeneratorPlayback


func _process(_delta: float) -> void:
	if _playback == null:
		return
	var frames_available := _playback.get_frames_available()
	if frames_available <= 0:
		return

	for _i in range(frames_available):
		var sample := 0.0
		if GameState.sound_enabled and not _voices.is_empty():
			var idx := _voices.size() - 1
			while idx >= 0:
				var v: Dictionary = _voices[idx]
				if v["delay"] > 0.0:
					v["delay"] -= 1.0 / SAMPLE_RATE
					idx -= 1
					continue
				var t: float = v["time"]
				var dur: float = v["duration"]
				if t >= dur:
					_voices.remove_at(idx)
					idx -= 1
					continue
				var progress := t / dur
				var freq: float = lerpf(v["freq_start"], v["freq_end"], progress)
				v["phase"] += TAU * freq / SAMPLE_RATE
				var env := minf(1.0, t / 0.015) * pow(1.0 - progress, 1.35)
				var raw := 0.0
				match v["wave"]:
					"sine":
						raw = sin(v["phase"])
					"triangle":
						raw = asin(sin(v["phase"])) * (2.0 / PI)
					"saw":
						raw = fmod(v["phase"] / PI, 2.0) - 1.0
					"noise":
						raw = _rng.randf_range(-1.0, 1.0)
				sample += raw * env * v["volume"]
				v["time"] = t + 1.0 / SAMPLE_RATE
				idx -= 1

		sample = clampf(sample, -0.85, 0.85)
		_playback.push_frame(Vector2(sample, sample))


func _add_voice(freq_start: float, duration: float, wave: String = "sine", volume: float = 0.22, delay: float = 0.0, freq_end: float = -1.0) -> void:
	if not GameState.sound_enabled:
		return
	if freq_end < 0.0:
		freq_end = freq_start
	_voices.append({
		"freq_start": freq_start,
		"freq_end": freq_end,
		"duration": duration,
		"wave": wave,
		"volume": volume,
		"delay": delay,
		"time": 0.0,
		"phase": 0.0,
	})


func play_jump() -> void:
	_add_voice(280.0, 0.16, "sine", 0.22, 0.0, 560.0)


func play_mom_wave() -> void:
	_add_voice(900.0, 0.16, "noise", 0.10, 0.0, 400.0)
	_add_voice(523.0, 0.14, "triangle", 0.20, 0.0, 784.0)
	_add_voice(659.0, 0.18, "sine", 0.18, 0.04, 1046.0)


func play_hit() -> void:
	_add_voice(210.0, 0.12, "saw", 0.14, 0.0, 110.0)
	_add_voice(440.0, 0.10, "triangle", 0.15, 0.02, 220.0)


func play_poof() -> void:
	_add_voice(523.0, 0.11, "sine", 0.18, 0.0)
	_add_voice(659.0, 0.11, "sine", 0.18, 0.06)
	_add_voice(784.0, 0.14, "sine", 0.20, 0.12)
	_add_voice(1046.0, 0.20, "triangle", 0.18, 0.18)


func play_chia_hurt() -> void:
	_add_voice(300.0, 0.18, "triangle", 0.20, 0.0, 170.0)


func play_heal() -> void:
	_add_voice(440.0, 0.12, "sine", 0.18, 0.0)
	_add_voice(554.0, 0.12, "sine", 0.18, 0.08)
	_add_voice(659.0, 0.18, "sine", 0.20, 0.16)


func play_bike_bell() -> void:
	_add_voice(1560.0, 0.16, "sine", 0.13, 0.0)
	_add_voice(1560.0, 0.18, "sine", 0.13, 0.12)


func play_lightning_crack() -> void:
	_add_voice(1200.0, 0.26, "noise", 0.18, 0.0, 300.0)
	_add_voice(180.0, 0.26, "saw", 0.15, 0.02, 70.0)


func play_gate_unlock() -> void:
	_add_voice(523.25, 0.14, "triangle", 0.18, 0.0)
	_add_voice(659.25, 0.14, "triangle", 0.18, 0.09)
	_add_voice(783.99, 0.20, "triangle", 0.20, 0.18)
	_add_voice(1046.5, 0.28, "sine", 0.20, 0.27)


func play_keys_collected() -> void:
	var notes := [523.0, 659.0, 784.0, 1046.0, 1318.0]
	for i in range(notes.size()):
		_add_voice(notes[i], 0.22, "triangle", 0.20, i * 0.09)


func play_key_fob_chirp() -> void:
	_add_voice(1800.0, 0.07, "sine", 0.18, 0.0, 2200.0)
	_add_voice(1800.0, 0.07, "sine", 0.18, 0.14, 2200.0)


func play_door_close() -> void:
	_add_voice(130.0, 0.10, "triangle", 0.22, 0.0, 65.0)
	_add_voice(400.0, 0.06, "noise", 0.12, 0.0, 200.0)


func play_engine_start() -> void:
	_add_voice(75.0, 0.45, "saw", 0.12, 0.0, 125.0)
	_add_voice(112.0, 0.50, "triangle", 0.11, 0.10, 140.0)


func play_horn_honk() -> void:
	_add_voice(349.0, 0.16, "saw", 0.13, 0.0)
	_add_voice(440.0, 0.16, "saw", 0.13, 0.0)
	_add_voice(349.0, 0.22, "saw", 0.13, 0.20)
	_add_voice(440.0, 0.22, "saw", 0.13, 0.20)


func play_splash() -> void:
	_add_voice(900.0, 0.26, "noise", 0.16, 0.0, 350.0)
	_add_voice(260.0, 0.16, "sine", 0.11, 0.0, 140.0)


func play_star_collect() -> void:
	_add_voice(784.0, 0.09, "sine", 0.18, 0.0)
	_add_voice(1046.5, 0.15, "triangle", 0.20, 0.06)


func play_light_switch() -> void:
	_add_voice(900.0, 0.03, "saw", 0.14, 0.0)


func play_surprise_cheer() -> void:
	var chord := [523.25, 659.25, 783.99, 1046.5]
	for i in range(chord.size()):
		_add_voice(chord[i], 0.55, "triangle", 0.18, i * 0.05)
	_add_voice(1500.0, 0.45, "noise", 0.10, 0.10, 900.0)


func play_blow_air() -> void:
	_add_voice(750.0, 0.18, "noise", 0.11, 0.0, 420.0)


func play_happy_birthday_fanfare() -> void:
	var melody := [
		[392.0, 0.18, 0.0],
		[392.0, 0.14, 0.20],
		[440.0, 0.34, 0.36],
		[392.0, 0.34, 0.72],
		[523.25, 0.34, 1.08],
		[493.88, 0.65, 1.44],
	]
	for note in melody:
		_add_voice(note[0], note[1], "triangle", 0.20, note[2])
		_add_voice(note[0] * 2.0, note[1] * 0.8, "sine", 0.08, note[2])
	_add_voice(1800.0, 0.48, "noise", 0.08, 0.15, 1200.0)
