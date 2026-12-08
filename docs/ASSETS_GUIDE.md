# Photorealistic `.glb` Asset Drop-In Guide (`ASSETS_GUIDE.md`)

**Chia's Solo Adventure (Godot 4 Forward+ AAA Edition)** runs end-to-end immediately out of the box using high-detail realistic 7-head procedural PBR characters, vehicles, and Minnesota park props.

Whenever you want to swap in sculpted photorealistic 3D meshes (e.g., from **MakeHuman / MPFB2**, **Ready Player Me**, **Mixamo**, **Meshy**, **Blender**, or **Poly Haven**), simply drop `.glb` files into `res://assets/models/` using the exact filenames below. `ModelLoader.gd` automatically detects them at runtime, normalizes them to their exact target height in meters, preserves PBR materials, and plays standard Mixamo/Humanoid animation clips (`Idle`, `Walk`, `Run`, `Jump`, `Attack`, `Cheer`) if present!

---

## Character Drop-In Slots (`res://assets/models/`)

| File Path | Character | Auto-Normalized Height | Recommended Sources |
| :--- | :--- | :--- | :--- |
| `res://assets/models/chia.glb` | Chia (Mom) | `1.60 m` | MakeHuman/MPFB2, Ready Player Me, Blender + Mixamo |
| `res://assets/models/long.glb` | Long (Dad) | `1.85 m` | MakeHuman/MPFB2, Ready Player Me, Blender + Mixamo |
| `res://assets/models/owen.glb` | Owen (Cap On) | `1.05 m` | MakeHuman/MPFB2 child rig or Blender export |
| `res://assets/models/owen_cap_off.glb` | Owen (Party Cap-Off) | `1.02 m` | Same rig without cap |
| `res://assets/models/luka.glb` | Luka (18 mos) | `0.70 m` | MakeHuman toddler rig or Blender export |
| `res://assets/models/sibling_0.glb` … `sibling_9.glb` | 10 Siblings | `1.56 m – 1.85 m` | Any Mixamo/RPM humanoid `.glb` |

## Hero Prop & Environment Drop-In Slots (`res://assets/models/`)

| File Path | Asset | Target Scale |
| :--- | :--- | :--- |
| `res://assets/models/family_suv.glb` | Family Crossover SUV | `~4.2 m` length (facing `-Z` or `+X` auto-aligned per scene) |
| `res://assets/models/balance_bike.glb` | Owen's Balance Bike | `~0.85 m` length |
| `res://assets/models/pine_tree.glb` | Minnesota White Pine | `~6.0 m` height |
| `res://assets/models/maple_tree.glb` | Minnesota Sugar Maple | `~6.5 m` height |
| `res://assets/models/birthday_cake.glb` | Multi-Tier Birthday Cake | `~0.45 m` diameter |

---

## Importing in Godot 4.3+ with Humanoid Retargeting

1. Copy your `.glb` file into `assets/models/`.
2. Open the project in **Godot 4.3+ (Forward+)**. Godot will automatically import the `.glb`.
3. For rigged Mixamo / Ready Player Me characters, double-click the `.glb` in the FileSystem dock -> **Skeleton3D -> Retarget -> Bone Map -> New BoneMap -> Profile: SkeletonProfileHumanoid** -> **Reimport**.
4. Press **F5 (Play)** — `ModelLoader` automatically detects the `.glb`, scales it to the exact meter height, enables shadow casting on every `MeshInstance3D`, and replaces the procedural PBR fallback seamlessly!
