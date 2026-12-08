class_name FamilyFactory
extends RefCounted

## Constructs Chia (1.60m), Long (1.85m), Owen (1.05m), Luka (0.70m), and all 10 Siblings
## with exact target heights, CFA v3 r2 outfits/palettes, and automatic .glb drop-in slots.

const SIBLING_HEIGHTS: Array[float] = [1.58, 1.78, 1.62, 1.82, 1.66, 1.56, 1.74, 1.85, 1.60, 1.70]
const SIBLING_STYLES: Array[String] = ["chia_wavy", "short", "bob", "short", "ponytail", "curly", "chia_wavy", "short", "bob", "ponytail"]


static func create_chia(carrying_luka: bool = false, backpack_beside: bool = false) -> RealisticHumanoidRig:
	var rig := RealisticHumanoidRig.new()
	rig.name = "Chia"
	rig.setup_from_spec({
		"glb_name": "chia",
		"height": 1.60,
		"heads_tall": 7.1,
		"shoulder_width": 0.37,
		"hip_ratio": 0.50,
		"skin_color": PBRMaterialFactory.SKIN_MEDIUM,
		"hair_color": PBRMaterialFactory.CHIA_HAIR,
		"hair_style": "chia_wavy",
		"top_color": PBRMaterialFactory.CHIA_SWEATER,
		"pants_color": PBRMaterialFactory.CHIA_JEANS,
		"shoe_color": PBRMaterialFactory.CHIA_SHOES,
		"rolled_cuffs": true,
		"wedding_ring": true,
		"carrying_luka": carrying_luka,
	})
	if carrying_luka and rig.get_carrier_slot() != null:
		var luka := create_luka()
		luka.anim_state = "carried"
		luka.scale = Vector3(0.86, 0.86, 0.86)
		rig.get_carrier_slot().add_child(luka)
	if backpack_beside:
		var pack := RealisticProps.build_brown_carrier_pack()
		pack.position = Vector3(-0.44, 0.0, 0.06)
		pack.rotation.y = 0.25
		rig.add_child(pack)
	return rig


static func create_long() -> RealisticHumanoidRig:
	var rig := RealisticHumanoidRig.new()
	rig.name = "Long"
	rig.setup_from_spec({
		"glb_name": "long",
		"height": 1.85,
		"heads_tall": 7.3,
		"shoulder_width": 0.46,
		"hip_ratio": 0.49,
		"cap_extra": 0.03,
		"skin_color": PBRMaterialFactory.SKIN_MEDIUM,
		"hair_color": Color("#201A17"),
		"hair_style": "short",
		"hat_type": "long_cap",
		"top_color": PBRMaterialFactory.LONG_PULLOVER,
		"pants_color": PBRMaterialFactory.LONG_JEANS,
		"shoe_color": PBRMaterialFactory.LONG_SHOES,
		"half_zip": true,
		"phase_offset": 0.7,
	})
	return rig


static func create_owen(cap_off: bool = false, on_balance_bike: bool = false) -> RealisticHumanoidRig:
	var rig := RealisticHumanoidRig.new()
	rig.name = "Owen"
	rig.setup_from_spec({
		"glb_name": "owen_cap_off" if cap_off else "owen",
		"height": 1.05,
		"heads_tall": 5.2,
		"shoulder_width": 0.27,
		"hip_ratio": 0.45,
		"cap_extra": 0.0 if cap_off else 0.03,
		"skin_color": PBRMaterialFactory.SKIN_MEDIUM,
		"hair_color": Color("#1E1A18"),
		"hair_style": "owen_spiky",
		"hat_type": "none" if cap_off else "owen_pushed_back_cap",
		"top_color": PBRMaterialFactory.OWEN_CHARCOAL,
		"pants_color": PBRMaterialFactory.OWEN_PANTS_TEAL,
		"shoe_color": PBRMaterialFactory.OWEN_SHOES_BLUE,
		"hoodie_zip": true,
		"phase_offset": 1.3,
	})
	if on_balance_bike:
		var bike := RealisticProps.build_balance_bike()
		rig.attach_balance_bike(bike)
		rig.anim_state = "bike"
	return rig


static func create_luka() -> RealisticHumanoidRig:
	var rig := RealisticHumanoidRig.new()
	rig.name = "Luka"
	rig.setup_from_spec({
		"glb_name": "luka",
		"height": 0.70,
		"heads_tall": 4.1,
		"shoulder_width": 0.20,
		"hip_ratio": 0.42,
		"skin_color": PBRMaterialFactory.SKIN_LIGHT,
		"hair_color": Color("#211C19"),
		"hair_style": "spiky_baby",
		"top_material": PBRMaterialFactory.get_luka_onesie_material(),
		"pants_material": PBRMaterialFactory.get_luka_onesie_material(),
		"shoe_color": Color("#193961"),
		"phase_offset": 2.1,
	})
	return rig


static func create_sibling(index: int, party_hat: bool = true) -> RealisticHumanoidRig:
	var idx := absi(index) % 10
	var skins := [PBRMaterialFactory.SKIN_LIGHT, PBRMaterialFactory.SKIN_MEDIUM, PBRMaterialFactory.SKIN_WARM]
	var rig := RealisticHumanoidRig.new()
	rig.name = "Sibling_%d" % idx
	rig.setup_from_spec({
		"glb_name": "sibling_%d" % idx,
		"height": SIBLING_HEIGHTS[idx],
		"heads_tall": 7.1,
		"shoulder_width": SIBLING_HEIGHTS[idx] * 0.24,
		"hip_ratio": 0.49,
		"skin_color": skins[idx % 3],
		"hair_color": Color("#221B18"),
		"hair_style": SIBLING_STYLES[idx],
		"hat_type": "party_hat" if party_hat else "none",
		"party_hat_color": PBRMaterialFactory.RELATIVES_HUES[(idx + 4) % 10],
		"top_color": PBRMaterialFactory.RELATIVES_HUES[idx],
		"pants_color": Color("#223452") if (idx % 2 == 0) else Color("#2A2D36"),
		"shoe_color": Color("#ECEAE4"),
		"phase_offset": float(idx) * 0.55,
	})
	return rig
