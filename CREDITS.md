# Credits

| Asset | Source | Licence | Used in |
|---|---|---|---|
| three.js r187 (core, GLTFLoader, SkeletonUtils, BufferGeometryUtils, RoomEnvironment, post-processing passes) | https://github.com/mrdoob/three.js | MIT | `lib/` |
| Universal Base Characters | Quaternius (quaternius.com) | CC0 | `chars/body_*.json`, `chars/hair.json`, textures |
| Universal Animation Library | Quaternius (quaternius.com) | CC0 | `chars/anims.json`, `chars/anims_all.json` |
| **The people: players, dealers and the crowd (rebuilt Dec 26).** From MakeHuman: the hm08 base mesh, its body, face, ethnicity and measurement targets, rig weights, high-poly eyes; the system assets: skins (young caucasian, african and asian, female and male), eyebrows 001 and 005, eyelashes 01 and 02, hair (long01, bob02, short01 to short04, ponytail01, braid01, afro01), clothes (female_casualsuit01 and 02, female_elegantsuit01, female_sportsuit01, male_casualsuit02 to 06, male_elegantsuit01, shoes04, shoes05) | MakeHuman team / Data Collection AB, Joel Palmius, Jonas Hauquier; released CC0 in September 2020 (github.com/makehumancommunity/makehuman, `LICENSE.ASSETS.md`); the system assets pack from github.com/Makehuman-2/MH2_Asset_Repository_CCO | CC0 | `chars/nf*`, `chars/nm*`, `chars/np_*`, `chars/pd2_*`, `chars/ps3_*`, `chars/hj/gear2*`, built by `tools/people/`: bodies and faces mixed from the targets, garments refitted, recut and thinned, skins cleaned and repainted, everything packed into shared atlases. The bikinis and the lined lace set are this game's own (`tools/people/swim.py`) |
| Hair and shoes for the same people: curled under bob, inverted bob with bangs, blunt bob with bangs, ballet flats, ankle boots (female and male) by **MRT**; messy bun by **Rehman**; twintails (author not named in the file) | MakeHuman community asset packs, github.com/Makehuman-2/MH2_Asset_Repository_CCO (each file is marked CC0) | CC0 | the same `chars/n*` files |
| The shape of the two new faces: averages and variations of real head scans, mixed into new faces that are nobody's | ICT-FaceKit, USC Institute for Creative Technologies (Li et al., "Learning Formation of Physically-Based Face Attributes", CVPR 2020), github.com/ICT-VGL/ICT-FaceKit | MIT, (c) 2020 USC Institute for Creative Technologies | `chars/nf*`, `chars/nm*`; build: `tools/people/face/` |
| The skin of the two new faces: portraits of people who do not exist, made with an open image model, laid onto the scanned shape. No real person was used or copied | FLUX.2 [klein] 4B by Black Forest Labs, huggingface.co/black-forest-labs | Apache 2.0 | `tools/people/faces/`, `chars/n*_l.jpg`, `chars/n*_d.jpg` |
| Finding eyes, nose and mouth in those portraits, at build time only | MediaPipe Face Landmarker, Google | Apache 2.0 | `tools/people/face/points.py` |
| MakeHuman base mesh (hm08), shape targets, default rig weights and high-poly eyes with the brown eye texture | MakeHuman team / Data Collection AB, github.com/makehumancommunity/makehuman | CC0 | the shared human base for all five dealers: `chars/mh_d*.json`, `chars/mh_eye.jpg` and the re-tinted `chars/mh_d*_eye.jpg`, built by `tools/mhbase/`. Made in that tool for this game: freckles, flush, lip colour, nails, the pore normal map, the modelled shoes and the lace sets (painted in the body shader) |
| MakeHuman system assets: eyebrows (eyebrow001, 002, 003, 006, 010), eyelashes (eyelashes01, 02, 03), hair (bob01, bob02, long01, ponytail01) with their textures, the young light-skinned female skin texture, and the eye colour textures (brownlight, grey, green, bluegreen) | MakeHuman team / Data Collection AB, released CC0 in 2020 (licence: `LICENSE.ASSETS.md` in github.com/makehumancommunity/makehuman); files from the public mirror github.com/dmaugis/makehuman-py3-assets (commit 2f4033a) | CC0 | the dealers' brows, lashes, hair, skin and eyes: fitted onto each dealer and recoloured by `tools/mhbase/assets.py` into `chars/mh_d*.json` and `chars/mh_d*_{skin,hair,hair_a,brow,brow_a,eye}.jpg` (skin toned to each dealer, hair and brows recoloured to hers, bob fringes cut clear of the eyes) |
| Crude Clothing Kit: CrudeBra and CrudeFemaleUnderwear (`.mhclo` proxies and meshes), release archive `hm08-crude_kit_CC0.zip` | Joel Palmius, MakeHuman community; from github.com/Makehuman-2/MH2_Asset_Repository_CCO (release CC0) | CC0 | the dealers' beach bikinis, `dealers/outfits/meshes/*_bikini.json`, fitted to each dealer by `tools/mhbase/outfit.py`: the bra's cups clipped into triangles (centre gore removed, band and shoulder straps kept), the briefs' back panel stretched down to normal full coverage, both subdivided, smoothed and pushed clear of the skin; colours set per dealer in `dealers/outfits/<dealer>.json`. The Swimwear case items show the same pieces |
| (Not shown any more since the raceway overhaul of Dec 24; the files are kept) Pickup truck, flatbed truck and delivery van from Kenney's **Car Kit**; pine trees (tree_pineDefaultA, tree_pineTallA_detailed) from Kenney's **Nature Kit** | Kenney (kenney.nl/assets/car-kit, kenney.nl/assets/nature-kit), taken from the npm mirror `@netforge/asset-library-files` 0.2.0, whose NOTICE lists these packs as CC0 1.0. Converted (meshopt decoded, quantization removed, the kart's driver figure removed, node transforms baked) into one plain JSON file of vertex arrays, `chars/kt_models.json`; the shared palette is `chars/kt_colormap.jpg` | CC0 | the Raceway (`src/js/world/karts.js`): `chars/kt_models.json`, `chars/kt_colormap.jpg`. The kart's purple panels are repainted in each driver's colour, the pines' leaves are tinted a darker green |
| (No longer shown since the raceway and kart overhauls of Dec 24; kept here for the record) **Racing Kit** (2.0): roadStraight, roadCornerLargeBorder, barrierWall, fenceStraight (and its net texture), pitsGarage, pitsGarageCorner, pitsOffice, pitsOfficeCorner, pitsOfficeRoof, grandStandCovered, overheadLights, flagCheckers, flagRed, flagGreen, bannerTowerRed, bannerTowerGreen, tent, tentLong, lightPostLarge, pylon, billboard; the **Mini Shop** kit's mannequin; the **Car Kit** kart driver's helmet | Kenney (kenney.nl/assets/racing-kit, kenney.nl/assets/mini-shop, kenney.nl/assets/car-kit), downloaded from kenney.nl. Converted by `tools/kenney/glb2json.py` (node transforms baked, Kenney's colour-map textures sampled into vertex colours) and cut, scaled and combined by `tools/kenney/build_racing.py` into one plain JSON file, `chars/kt_racing.json`; the fence net's alpha is `chars/kt_net.jpg`. Changes: the road and the corner kerb are cross-sections bent along our own track line; garage walls slimmed so a module holds two 6 m bays, a walk-through door cut into each bay's back wall, its logo band replaced by our garage name boards; the billboards' logo replaced by our own sign; one billboard, scaled up beside the main straight, is the race leaderboard (a live canvas face drawn by `kartrace.js`); the race start lights are discs on both faces of the overheadLights light box; the mannequin's head and ears left off and its pole lengthened (it takes the race suit's colours); the helmet is the driver's shell with the driver's face recoloured as a dark visor (it takes the suit colour) | CC0 | the Raceway (`src/js/world/karts.js`, `ktRacingIn`): track surface, pit lane, kerbs, barrier walls and catch fences, pit wall, the pit building (garages, end units, office storey), grandstand, start gantry, flags, banner towers, floodlights, tents, cones, billboards, the suit stands in the garages and the drivers' helmets |
| City neon sign lettering and bus-shelter posters: drawn in code, made-up names (the kart sounds are recordings now, `tools/snd/src_kart.json`, credited in the sound list) | original | - |
| (Not shown any more since the raceway overhaul of Dec 24; the files are kept) Raceway Lounge and track decor: wall, wallWindow, floorFull, loungeSofa, loungeChair, tableCoffee, rugRectangle, televisionModern, cabinetTelevision, kitchenBar, kitchenBarEnd, stoolBar, kitchenCoffeeMachine, lampRoundFloor, lampSquareCeiling, speaker, pottedPlant, trashcan from Kenney's **Furniture Kit**; raceCarRed/Green/Orange/White, tentClosed, grandStand, radarEquipment, lightPostModern, treeLarge, treeSmall from the **Racing Kit**; cone, debris-tire, box from the **Car Kit**; grass_large, grass_leafsLarge, flower_redA, flower_yellowB, flower_purpleA, plant_bushLarge, rock_largeA, fence_simple from the **Nature Kit** | Kenney (kenney.nl), taken from the CC0 packs in series-ai/jam-ready-assets on GitHub. Converted with `tools/kenney/glb2json.py` into `chars/kt_deco.json`; laid out in `src/js/world/kartdeco.js`; Nature Kit grass tinted to match the track's grass. | CC0 1.0 |
| Dealer voices, the speakers: short reference clips of five women who recorded sentences for the open **CSTR VCTK Corpus** (speakers p318 hold'em, p299 blackjack, p231 roulette, p300 baccarat, p339 craps; the ten voice samples also use p276, p294, p330, p361 and p362). The clips are kept in `tools/voice/refs/` with the file name and text of each sentence; changed: trimmed, resampled to 24 kHz, joined and levelled. The dealers' lines are computer-made in these voices: the speakers did not say them and do not endorse the game | Junichi Yamagishi, Christophe Veaux, Kirsten MacDonald: "CSTR VCTK Corpus: English Multi-speaker Corpus for CSTR Voice Cloning Toolkit" (version 0.92), University of Edinburgh, The Centre for Speech Technology Research, doi.org/10.7488/ds/2645; downloaded from huggingface.co/datasets/sanchit-gandhi/vctk | CC BY 4.0 (creativecommons.org/licenses/by/4.0) | `chars/voice_*.json`, `tools/voice/refs/`, `tools/voice/samples/` |
| Dealer voices, the speech model: every dealer line pre-generated with **Chatterbox Turbo** (its inaudible Perth watermark, which marks AI audio, is left in). Nothing of the model is shipped or runs in the game. Lines checked with **Whisper** small.en through **faster-whisper**, and scored with **UTMOS**, at build time only | Resemble AI (github.com/resemble-ai/chatterbox, huggingface.co/ResembleAI/chatterbox-turbo); OpenAI and SYSTRAN (faster-whisper); UTMOS by sarulab-speech (TorchScript copy huggingface.co/balacoon/utmos) | MIT | made by `tools/voice/build_voice.py` from `tools/voice/lines.py`; played by `src/js/ui/voice.js` |
| Delphine's voice, the speaker: seven short sentences by a professional actress, a Black American woman (speaker 1060), who recorded for the open **CREMA-D** collection; lowered two semitones. The reference is kept in `tools/voice/refs/delphine.wav`. Delphine's lines are AI speech modelled on it; the actress never said them and is not connected with this game | CREMA-D: H. Cao, D. G. Cooper, M. K. Keutmann, R. C. Gur, A. Nenkova, R. Verma (github.com/CheyneyComputerScience/CREMA-D) | Open Database License 1.0, contents DbCL 1.0 | `chars/voice_dl.json`, her lines at the bar |
| Delphine's voice, the speech model: every line pre-generated with **Qwen3-TTS** Base 1.7B. Nothing of the model is shipped or runs in the game. Lines checked with **Whisper** small.en through **faster-whisper** | Qwen team, Alibaba Cloud (huggingface.co/Qwen); OpenAI; SYSTRAN | Apache-2.0; MIT; MIT | `chars/voice_dl.json` |
| Slot cabinets, bar and lounge (Dec 24): wood, leather and velvet surfaces in `chars/bar_mat.jpg` are made from the photo textures **rosewood_veneer_02**, **leather_white** and **velour_velvet** | Poly Haven (polyhaven.com) | CC0 | `chars/bar_mat.jpg`, laid over the bar and lounge models |
| Slot cabinets, bar and lounge (Dec 24): lettering cut into the models and pictures with the font **Abril Fatface** (TypeTogether) | Google Fonts | SIL OFL 1.1 | `chars/slots*.json`, `chars/slots_art.jpg`, `chars/bar*.json`, `chars/bar_btl.jpg` |
| Slot cabinets, bar and lounge (Dec 24): every model, bottle, label, picture and light map | The game's own: modelled and baked in Blender by `tools/props/` | original | `chars/slots*`, `chars/bar*` |
| Restrooms (Dec 25): the room, its doors, stains, toilets, basins, taps, cabinets, wallpaper and marble are the game's own (`tools/rooms/`). Floor, wall tiles and walnut are photo surfaces [floor_tiles_06](https://polyhaven.com/a/floor_tiles_06), [long_white_tiles](https://polyhaven.com/a/long_white_tiles), [walnut_veneer](https://polyhaven.com/a/walnut_veneer); the small things are the models [potted_plant_01](https://polyhaven.com/a/potted_plant_01), [potted_plant_04](https://polyhaven.com/a/potted_plant_04), [brass_vase_03](https://polyhaven.com/a/brass_vase_03), [plunger](https://polyhaven.com/a/plunger), [bleach_bottle](https://polyhaven.com/a/bleach_bottle), [WetFloorSign_01](https://polyhaven.com/a/WetFloorSign_01), thinned and re-lit | Poly Haven (polyhaven.com) | CC0 | `chars/rm_bath*` |
| Raceway Lounge, corridor and pit hangar (Dec 25): the rooms, bar, cup, signs and frames are the game's own (`tools/raceway/`). Photo surfaces [herringbone_parquet](https://polyhaven.com/a/herringbone_parquet), [walnut_veneer](https://polyhaven.com/a/walnut_veneer), [poly_wool_herringbone](https://polyhaven.com/a/poly_wool_herringbone), [velour_velvet](https://polyhaven.com/a/velour_velvet), [concrete_floor_worn_001](https://polyhaven.com/a/concrete_floor_worn_001), [hangar_concrete_floor](https://polyhaven.com/a/hangar_concrete_floor), [box_profile_metal_sheet](https://polyhaven.com/a/box_profile_metal_sheet), [concrete_block_wall](https://polyhaven.com/a/concrete_block_wall), [garage_floor](https://polyhaven.com/a/garage_floor), [concrete_floor_painted](https://polyhaven.com/a/concrete_floor_painted) and scanned models [sofa_02](https://polyhaven.com/a/sofa_02), [mid_century_lounge_chair](https://polyhaven.com/a/mid_century_lounge_chair), [modern_arm_chair_01](https://polyhaven.com/a/modern_arm_chair_01), [modern_coffee_table_02](https://polyhaven.com/a/modern_coffee_table_02), [modern_wooden_cabinet](https://polyhaven.com/a/modern_wooden_cabinet), [side_table_01](https://polyhaven.com/a/side_table_01), [bar_chair_round_01](https://polyhaven.com/a/bar_chair_round_01), [wine_bottles_01](https://polyhaven.com/a/wine_bottles_01), [brass_goblets](https://polyhaven.com/a/brass_goblets), [brass_vase_01](https://polyhaven.com/a/brass_vase_01), [potted_plant_01](https://polyhaven.com/a/potted_plant_01), [potted_plant_02](https://polyhaven.com/a/potted_plant_02); pit building: [concrete_wall_008](https://polyhaven.com/a/concrete_wall_008), [plastered_wall_04](https://polyhaven.com/a/plastered_wall_04), [metal_plate](https://polyhaven.com/a/metal_plate), [painted_metal_shutter](https://polyhaven.com/a/painted_metal_shutter), [bench_vice_01](https://polyhaven.com/a/bench_vice_01), [metal_toolbox](https://polyhaven.com/a/metal_toolbox), [lubricant_spray](https://polyhaven.com/a/lubricant_spray), [oil_tin](https://polyhaven.com/a/oil_tin), [metal_jerrycan](https://polyhaven.com/a/metal_jerrycan), [plastic_jerrycan](https://polyhaven.com/a/plastic_jerrycan), [power_box_01](https://polyhaven.com/a/power_box_01), [fire_alarm](https://polyhaven.com/a/fire_alarm), [cardboard_box_01](https://polyhaven.com/a/cardboard_box_01), [metal_trash_can](https://polyhaven.com/a/metal_trash_can), [ladder_sectioned_01](https://polyhaven.com/a/ladder_sectioned_01), [combination_wrench](https://polyhaven.com/a/combination_wrench), [adjustable_wrench](https://polyhaven.com/a/adjustable_wrench), [ratchet_wrench](https://polyhaven.com/a/ratchet_wrench), [pipe_wrench](https://polyhaven.com/a/pipe_wrench), [pliers](https://polyhaven.com/a/pliers), [tongue_groove_pliers](https://polyhaven.com/a/tongue_groove_pliers), [cross_pein_hammer](https://polyhaven.com/a/cross_pein_hammer), [screwdriver](https://polyhaven.com/a/screwdriver), [flathead_screwdriver](https://polyhaven.com/a/flathead_screwdriver), [rusted_hacksaw](https://polyhaven.com/a/rusted_hacksaw) | Poly Haven (polyhaven.com) | CC0 | `chars/rm_kl3*`, `chars/rm_kp3*`, `chars/kh_ph*` |
| Casino floor (Dec 25): the room, the coffered ceiling, columns, the pit's ring and the baked light are the game's own (`tools/casino/`). Photo surfaces [dirty_carpet](https://polyhaven.com/a/dirty_carpet), [floor_tiles_06](https://polyhaven.com/a/floor_tiles_06), [plastered_wall_04](https://polyhaven.com/a/plastered_wall_04), [rosewood_veneer1](https://polyhaven.com/a/rosewood_veneer1) (the carpet's pile under the game's own pattern; the marble of the walk, its bands, the plinths and the columns, cut slab by slab from a scanned marble floor and dyed; the ceiling's plaster; the beams); models [Chandelier_03](https://polyhaven.com/a/Chandelier_03), [Chandelier_01](https://polyhaven.com/a/Chandelier_01), [sofa_03](https://polyhaven.com/a/sofa_03), [ArmChair_01](https://polyhaven.com/a/ArmChair_01), [coffee_table_round_01](https://polyhaven.com/a/coffee_table_round_01) | Poly Haven (polyhaven.com) | CC0 | `chars/rm_cs2*` |
| Casino furniture (Dec 26): the tables, stools, lamps, rope posts, billiards table, doors, arch, Plinko's front and every frame are the game's own shapes, built and lit in Blender (`tools/casino/furn.py`). Photo surfaces: [rosewood_veneer1](https://polyhaven.com/a/rosewood_veneer1) and [black_walnut_veneer_01](https://polyhaven.com/a/black_walnut_veneer_01) by Jenelle van Heerden (wood), [leather_red_02](https://polyhaven.com/a/leather_red_02) and [floor_tiles_06](https://polyhaven.com/a/floor_tiles_06) by Rob Tuytel (leather, black marble), [velour_velvet](https://polyhaven.com/a/velour_velvet) and [scuba_suede](https://polyhaven.com/a/scuba_suede) by colormass and Rico Cilliers (velvet, billiards cloth) | Poly Haven (polyhaven.com) | CC0 | `chars/rm_ct1*` |
| Race tracks and kart hall: every road, barrier, rock, building, sign and hall piece (`src/js/world/trk-*.js`). Their photos, skies, plants and scanned things (Dec 25, `chars/rw/*.json`) are from Poly Haven, listed under The Raceway | The game's own shapes, built in code; sponsor names are invented | own work | the Raceway |

Everything else (game logic, slot machines and their art, signs, room, textures drawn in code) is original to this project.
Add a row for every outside asset or library before using it. Allowed licences: MIT, Apache, BSD, CC0, or CC-BY (with credit).

The tin signs, family photos, labels, rugs and props in `src/js/world/ambiance.js` are drawn procedurally in code for this game (original designs and made-up brand names); no outside images are used.

## Multiplayer on the free web host
- [Trystero](https://github.com/dmotz/trystero) 0.27.0 by Dan Motzenbecker, MIT licence: peer-to-peer WebRTC rooms with free public Nostr relays and MQTT brokers for finding each other. Bundled as `lib/trystero-multi.js` by `tools/trystero/build.sh` (esbuild, includes its MIT dependencies @trystero-p2p/core, @trystero-p2p/nostr, @trystero-p2p/mqtt and [MQTT.js](https://github.com/mqttjs/MQTT.js) 5.18.0). Used only by `p2p.js`, only on the web host.
- YouTube on the lounge TV uses YouTube's own embedded player (IFrame Player API), loaded from youtube.com, only on the web host.

## Neon Derby
- All art (horses, jockeys, track, screens) is drawn in code; no third-party assets. Horse names are made up.

## The Raceway
- **Photos and scans on the tracks and in the hall (Dec 25):** all from [Poly Haven](https://polyhaven.com), all **CC0 1.0** (no credit needed; given anyway), cut, recoloured, thinned and packed into `chars/rw/*.json` by `tools/tracks/`. Surfaces: [asphalt_pit_lane](https://polyhaven.com/a/asphalt_pit_lane), [asphalt_track](https://polyhaven.com/a/asphalt_track), [bicolour_gravel](https://polyhaven.com/a/bicolour_gravel), [brown_planks_09](https://polyhaven.com/a/brown_planks_09), [clay_roof_tiles](https://polyhaven.com/a/clay_roof_tiles), [cliff_side](https://polyhaven.com/a/cliff_side), [concrete_pavement_02](https://polyhaven.com/a/concrete_pavement_02), [garage_floor](https://polyhaven.com/a/garage_floor), [gravel_floor_02](https://polyhaven.com/a/gravel_floor_02), [gravelly_sand](https://polyhaven.com/a/gravelly_sand), [hangar_concrete_floor](https://polyhaven.com/a/hangar_concrete_floor), [leafy_grass](https://polyhaven.com/a/leafy_grass), [leaves_forest_ground](https://polyhaven.com/a/leaves_forest_ground), [medieval_wall_02](https://polyhaven.com/a/medieval_wall_02), [mud_cracked_dry_03](https://polyhaven.com/a/mud_cracked_dry_03), [plastered_wall_02](https://polyhaven.com/a/plastered_wall_02), [red_brick_03](https://polyhaven.com/a/red_brick_03), [roof_tiles_14](https://polyhaven.com/a/roof_tiles_14), [stone_wall_03](https://polyhaven.com/a/stone_wall_03), [thatch_roof_angled](https://polyhaven.com/a/thatch_roof_angled), [worn_brick_wall](https://polyhaven.com/a/worn_brick_wall). Skies: [autumn_hill_view](https://polyhaven.com/a/autumn_hill_view), [evening_road_01_puresky](https://polyhaven.com/a/evening_road_01_puresky), [goegap_road](https://polyhaven.com/a/goegap_road), [kloofendal_48d_partly_cloudy_puresky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky). Plants, photographed in Blender from eight sides: [island_tree_01](https://polyhaven.com/a/island_tree_01), [tree_small_02](https://polyhaven.com/a/tree_small_02), [searsia_lucida](https://polyhaven.com/a/searsia_lucida), [fir_sapling_medium](https://polyhaven.com/a/fir_sapling_medium), [jacaranda_tree](https://polyhaven.com/a/jacaranda_tree), [didelta_spinosa](https://polyhaven.com/a/didelta_spinosa), [searsia_burchellii](https://polyhaven.com/a/searsia_burchellii), [quiver_tree_01](https://polyhaven.com/a/quiver_tree_01), [wild_rooibos_bush](https://polyhaven.com/a/wild_rooibos_bush), [shrub_02](https://polyhaven.com/a/shrub_02), [grass_medium_01](https://polyhaven.com/a/grass_medium_01), [grass_medium_02](https://polyhaven.com/a/grass_medium_02), [shrub_01](https://polyhaven.com/a/shrub_01). Scanned things: [Barrel_01](https://polyhaven.com/a/Barrel_01), [WetFloorSign_01](https://polyhaven.com/a/WetFloorSign_01), [cardboard_box_01](https://polyhaven.com/a/cardboard_box_01), [concrete_road_barrier](https://polyhaven.com/a/concrete_road_barrier), [covered_car](https://polyhaven.com/a/covered_car), [exterior_aircon_unit](https://polyhaven.com/a/exterior_aircon_unit), [fire_hydrant](https://polyhaven.com/a/fire_hydrant), [hand_truck](https://polyhaven.com/a/hand_truck), [korean_fire_extinguisher_01](https://polyhaven.com/a/korean_fire_extinguisher_01), [metal_tool_chest](https://polyhaven.com/a/metal_tool_chest), [metal_trash_can](https://polyhaven.com/a/metal_trash_can), [namaqualand_boulder_02](https://polyhaven.com/a/namaqualand_boulder_02), [namaqualand_boulder_03](https://polyhaven.com/a/namaqualand_boulder_03), [namaqualand_boulder_05](https://polyhaven.com/a/namaqualand_boulder_05), [old_military_compressor](https://polyhaven.com/a/old_military_compressor), [old_tyre](https://polyhaven.com/a/old_tyre), [plastic_crate_02](https://polyhaven.com/a/plastic_crate_02), [portable_generator](https://polyhaven.com/a/portable_generator), [small_lpg_tank](https://polyhaven.com/a/small_lpg_tank), [steel_frame_shelves_01](https://polyhaven.com/a/steel_frame_shelves_01), [tool_cart](https://polyhaven.com/a/tool_cart), [trashbag](https://polyhaven.com/a/trashbag), [utility_box_02](https://polyhaven.com/a/utility_box_02). The cacti and date palms (`tools/tracks/own_plants.py`) are our own models, and the spectators are pictures of the game's own people (`people_sheet.html`).
- **Added in the realism pass (Dec 26):** cliffs of the canyon (`tools/tracks/cliffs.py`, thinned, their colour is the game's own beds of rock): [Namaqualand Cliff 01](https://polyhaven.com/a/namaqualand_cliff_01) by Jenelle van Heerden, Rico Cilliers; [Namaqualand Cliff 02](https://polyhaven.com/a/namaqualand_cliff_02) by Dario Barresi, Rico Cilliers; [Rock Face 01](https://polyhaven.com/a/rock_face_01) by Dario Barresi; [Rock Face 02](https://polyhaven.com/a/rock_face_02) by Dario Barresi, Rico Cilliers; [Coastal Cliff 02](https://polyhaven.com/a/coastal_cliff_02) by Rob Tuytel; [Coast Land Rocks 02](https://polyhaven.com/a/coast_land_rocks_02) by Rob Tuytel, Rico Cilliers; [Coast Land Rocks 04](https://polyhaven.com/a/coast_land_rocks_04) by Rob Tuytel, Rico Cilliers. House fronts of the night city (`tools/tracks/facade.py`, photographed in Blender into sixteen bays; the bays themselves, shop fronts and signs are our own): [Modular Factory Facade](https://polyhaven.com/a/modular_factory_facade) by James Ray Cock; [Modular Urban Apartments Facade](https://polyhaven.com/a/modular_urban_apartments_facade) by James Ray Cock; [Concrete Tile Facade](https://polyhaven.com/a/concrete_tile_facade) by Charlotte Baglioni; [Precast Concrete Wall](https://polyhaven.com/a/precast_concrete_wall) by Dimitrios Savva; [Concrete Wall 008](https://polyhaven.com/a/concrete_wall_008) by Dario Barresi, Charlotte Baglioni; [Rollershutter Window 02](https://polyhaven.com/a/rollershutter_window_02) by MP; and Concrete Wall 004 and Exterior Aircon Unit (credited under The back alley). All [Poly Haven](https://polyhaven.com), **CC0 1.0**. The parked cars and vans (`tools/tracks/cars.py`) and the cracks and rubber on the asphalt (`tools/tracks/road.py`) are our own.
- Open-source models: see the Kenney rows in the table above (paddock vehicles, pines; the Racing Kit track pieces, pit building, grandstand and gantry; the Mini Shop mannequin; the Car Kit helmet; all CC0).
- Still drawn in code: the ground, hills and sky, the painted start line and grid boxes, the paddock's back wall, the doors, the garages' peg boards, tool chests and strip lights, the signs, and the race suits on players (painted by the character shader).

- The kart hall (`src/js/world/karthall.js`) is the game's own, built in code.

## The hats (Dec 25)
All 83 hats were redone (`tools/hats/` in [Blender](https://www.blender.org), a build-time tool only; outputs `chars/sc/hats_*.json`). Models by the people below, from [Sketchfab](https://sketchfab.com) through the [Objaverse](https://objaverse.allenai.org) collection. Each was changed: reshaped to fit the game's heads, cut, recoloured or given new cloth, joined with the game's own trim, thinned and baked into small pictures. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

| Hat | Model | By | Licence |
|---|---|---|---|
| tiara | [Tiara](https://sketchfab.com/3d-models/019c5ddf853e4618a686feeb7c70cb3f) | adityajaiswal9968 | CC BY 4.0 |
| tricorn | [Tricorn](https://sketchfab.com/3d-models/05360cf92138434d87fddbf5d504d8a1) | BenjaminHuguenin | CC BY 4.0 |
| wheelhat | [Roulette](https://sketchfab.com/3d-models/0eff056ac99f4f6d8be474c7a1a7fdf8) | KillerBear | CC BY 4.0 |
| sombrero | [Sombrero](https://sketchfab.com/3d-models/0f2b2014bb0945ea91ab650934ba6a49) | Jackmcm | CC BY 4.0 |
| cap | [Baseball Cap](https://sketchfab.com/3d-models/1c1d34d73fd94e6b9e8f82b1eb7194a0) | Scott VanArsdale | CC BY 4.0 |
| wyrm | [White Dragon](https://sketchfab.com/3d-models/2256de6edef84134913269f409ea3d65) | MatoyBoii | CC BY 4.0 |
| antlers | [White-Tailed Deer Skull With Antlers](https://sketchfab.com/3d-models/29bccce82a184e93bea39933d33b4760) | RISD Nature Lab | CC BY 4.0 |
| hardhat | [Construction Helmet (Orange)](https://sketchfab.com/3d-models/2f9546f0aa9e4dbdade316e1b9d59f04) | SuperMopsek | CC BY 4.0 |
| wizard | [Witch Hat](https://sketchfab.com/3d-models/36c02ceb5710414b8d8eaa39f1bf49d9) | Microsoft | CC BY 4.0 |
| farmer | [Female beach hat](https://sketchfab.com/3d-models/37edd5526e474a51a9390c004b6e375d) | assetfactory | CC BY 4.0 |
| dragonhorns, horns | [Horns](https://sketchfab.com/3d-models/39f7994f67e9420b8328b9a3ffc0892a) | Vezonia | CC BY 4.0 |
| bowler | [Bowler Hat](https://sketchfab.com/3d-models/3c3f5bfb98284924a70cf410ab532bc9) | Joycestick | CC BY 4.0 |
| octopus | [Octopus](https://sketchfab.com/3d-models/3e08df9bc33f462bafe1fb42110e8e88) | AIUM2 | CC BY 4.0 |
| ushanka | [Caraqule military hat - ushanka](https://sketchfab.com/3d-models/4658536e3f3a4c3487359c86fded8821) | Skyrout | CC BY 4.0 |
| captain | [Sailor Hat](https://sketchfab.com/3d-models/4717e1faa9ad4d1fa0764f3950ed8e06) | oday | CC BY 4.0 |
| bigdie | [Dice](https://sketchfab.com/3d-models/48979fb08afc4ad8a3dd17a07c2879c9) | shibi | CC BY 4.0 |
| toadstool | [AMANITA MUSCARIA](https://sketchfab.com/3d-models/4a9b48bdd678408a81a488dcd380e6d8) | 2be3D | CC BY 4.0 |
| beret | [Beret](https://sketchfab.com/3d-models/511acaa7d1514f24b4ce70629f93fb65) | CedwardsDesign | CC BY 4.0 |
| panama | [Fedora 3D](https://sketchfab.com/3d-models/544270f711e94f38ad6e5763a0be9043) | Aswaaq | CC BY 4.0 |
| trilby | [ROTANG HAT](https://sketchfab.com/3d-models/5b32d39eef874ecaa0aeca5f186ebdae) | kokeko | CC BY 4.0 |
| fedora | [Fedora hat](https://sketchfab.com/3d-models/644c7f6a6b984642920df73b50717dec) | charan9121 | CC BY 4.0 |
| bunny | [Bunny Ears Headband No Textures](https://sketchfab.com/3d-models/65766487cd2045319e816fb5317d7808) | Alysen | CC BY 4.0 |
| nightcap | [Santa Hat](https://sketchfab.com/3d-models/73e47e8d858f4d5992508da5987951b2) | 3d-Pauer | CC BY 4.0 |
| backcap | [Baseball Cap](https://sketchfab.com/3d-models/75d11d363e1c4884a714a776049ea4a0) | jomalon | CC BY 4.0 |
| viking | [Viking Helm](https://sketchfab.com/3d-models/7f0002a6e8e341ecbf36d9461135fc12) | kevinruiz | CC BY 4.0 |
| stripe | [Hat Winter 2](https://sketchfab.com/3d-models/8120ab4c7d214d77ac34220c10397fa8) | Kiril..Pronichev | CC BY 4.0 |
| housecrown | [Crown](https://sketchfab.com/3d-models/8ad2c5cb23f247e4a5aee99612a4f2a2) | dhimanvenay93 | CC BY 4.0 |
| sharkbite | [Great White Shark Attack Bite Animation Loop](https://sketchfab.com/3d-models/936d4110b39945f5a46cb2d831ece920) | LasquetiSpice | CC BY 4.0 |
| pumpkin | [Jack O Lantern](https://sketchfab.com/3d-models/95e7150f77d0456b8132e90e5e12cc34) | Lee Drake | CC BY 4.0 |
| crescent | [Suji Kabuto Helmet](https://sketchfab.com/3d-models/a0027de8463b4446a7b1c4277e7f786c) | EduVelazquez | CC BY 4.0 |
| saucer | [Retro UFO](https://sketchfab.com/3d-models/a198a969caed46f4b58ff30167339650) | fudailshajahan | CC BY 4.0 |
| butterflies | [Butterfly-B](https://sketchfab.com/3d-models/a2f385420e0842efb354a25b72f05d15) | Tan | CC BY 4.0 |
| flame | [Old Crown](https://sketchfab.com/3d-models/a71f4fbe14b84b5a8df45244a7645605) | Macovei Tudor | CC BY 4.0 |
| burger | [Burger](https://sketchfab.com/3d-models/a9620352dbf94f5fb3b4bb17adb2d8c7) | PatelDev | CC BY 4.0 |
| propeller | [Propeller Hat](https://sketchfab.com/3d-models/ac50695f2ab24b2382ab7ebb8ba89d2d) | tamzidfarhan | CC BY 4.0 |
| porkpie | [Pork Pie Hat](https://sketchfab.com/3d-models/c0686894c7c64a95ba1b03a0db5a82e7) | The Elliseran Modeller | CC BY 4.0 |
| aviatorcap | [Classic Pilot Helmet](https://sketchfab.com/3d-models/c9e848982b4e49e893d2b9b55f2d01a8) | chung_the_artist | CC BY 4.0 |
| umbrella | [Elegant umbrella](https://sketchfab.com/3d-models/ca9bb8c8ffc640c6a9be8ad5f341c9c4) | Araon | CC BY 4.0 |
| chef | [Chef Hat](https://sketchfab.com/3d-models/cacfc7474a604ed4b0275b8a3293eff6) | IsiahSlater | CC BY 4.0 |
| clockhalo | [Clockwork](https://sketchfab.com/3d-models/cba0fdd0720d464ba19a678d0c8d1dd5) | Danil Shtangeev | CC BY 4.0 |
| cowboy | [Cowboy Hat](https://sketchfab.com/3d-models/d4bee845c7a443adbdc7dee04f63a423) | SusanKing | CC BY 4.0 |
| phones | [Headphones Free Model Oscar Creative](https://sketchfab.com/3d-models/db92168ca39541939d0110e64a37f92e) | OSCAR CREATIVO | CC BY 4.0 |
| beanie | [Black Knit Beanie](https://sketchfab.com/3d-models/edb7f2c044b64d5da40484495239fee3) | Arkify 3D | CC BY 4.0 |
| tophat | [Tophat](https://sketchfab.com/3d-models/f4ab0103956b4e9787ebaece0fe574b5) | Skuso | CC BY 4.0 |
| crown | [A royal crown – a prop](https://sketchfab.com/3d-models/fcd365eacab747d58b8a54ccd178bcb4) | Virtual Museums of Małopolska | CC0 1.0 |

Cloth and leather photos from [Poly Haven](https://polyhaven.com), **CC0 1.0** (no credit needed; given anyway): [cotton_jersey](https://polyhaven.com/a/cotton_jersey), [crepe_satin](https://polyhaven.com/a/crepe_satin), [curly_teddy_natural](https://polyhaven.com/a/curly_teddy_natural), [denim_fabric_03](https://polyhaven.com/a/denim_fabric_03), [fabric_leather_01](https://polyhaven.com/a/fabric_leather_01), [gingham_check](https://polyhaven.com/a/gingham_check), [poly_wool_herringbone](https://polyhaven.com/a/poly_wool_herringbone), [scuba_suede](https://polyhaven.com/a/scuba_suede), [stretch_poplin](https://polyhaven.com/a/stretch_poplin), [terry_cloth](https://polyhaven.com/a/terry_cloth), [velour_velvet](https://polyhaven.com/a/velour_velvet). Every other hat, and all ribbons, pins, jewels, feathers, flowers, chips, cards, crystals, clouds and light effects, are the game's own.

## Crate items overhaul
- The plain stand-in hats (`src/js/ui/hats-hq.js`, shown only until the models above load), and card backs and chip designs (`src/js/ui/table-skins.js`) are the game's own, built in code (lathe and tube shapes, procedural normal maps and canvas art). No third-party assets: the open model sites (Sketchfab, Poly Haven, Quaternius) can't be reached from this build environment.

## The karts, race suit and drivers
- The kart (`chars/kt_sprint*`) is the game's own design, modelled from measurements by `tools/karts/` in [Blender](https://www.blender.org) run as a Python module (GPL, a build-time tool only, nothing of it ships): tube frames, bodywork, engines, suspension, wheels, with the lettering and wear drawn in code. It follows no real maker's kart; the sponsor names are made up.
- It replaced the owner's three Meshy kart bodies (`assets/meshy/karts`).
- The race suit (`chars/ps3_f.*`, `ps3_m.*`) is the game's own: cut and sewn by a cloth simulation in Blender (`tools/people/racesuit.py`) over the players' MakeHuman bodies (CC0, above), with boots and gloves.
- Raceway trackside (grandstands, crowd, sponsor and braking boards, marshal posts, bridge), tyre marks, smoke, sparks and the extra engine, wind and crowd sounds (`src/js/world/kartfx.js`) are made in code for this game. The sponsor names are made up.

- The driver helmet, the 19 exhausts (`tools/race/`) and every racing crate design, livery and smoke shape (`src/js/ui/raceart.js`, `racefx.js`) are the game's own, modelled and drawn from scratch.

## The owner's Meshy figures
- **The Veiled Bride** (`chars/npc_bride*`) and **Quiet Lines** (`chars/npc_quiet*`) are the owner's own models, made with Meshy (source zips in `assets/meshy/`, not shipped). Decimated with [meshoptimizer](https://github.com/zeux/meshoptimizer) (MIT, a build-time tool only, not shipped) by `tools/meshy/npc_convert.mjs`: the bride from 421k to 12k triangles (4.8k LOD), Quiet Lines from 765k to 14k (7.3k LOD, head kept at full detail). Textures cut down from Meshy's 2048 px PBR maps. The idle motion is the game's own vertex shader (`src/js/world/meshynpc.js`).
- **The Veiled Bride as the dealer at every table** (`chars/vb2.json`, `vb2.jpg`, `vb2_n.jpg`): the same model of the owner's, refitted in [Blender](https://www.blender.org) run as a Python module (GPL, a build-time tool only, nothing of it ships) by `tools/meshy/bride/build.py`: put on the dealers' skeleton, back veil cut to half, new bell sleeves modelled, 421k triangles brought down to 12k (2.2k far away) with the full model's folds and shading baked into her textures. Her hands and forearms are the dealers' own (MakeHuman, CC0, above).
- **The dealers' earlier body, "Midnight Blade Sentinel"** (not in the game since the new dealers of Dec 23; her files were removed on Dec 25) is the owner's own model, made with Meshy. Its sword was cut off and her right hand replaced by a mirror of her left; it was decimated from 1.8M to 20k triangles (12k far away) with [meshoptimizer](https://github.com/zeux/meshoptimizer) (MIT, build time only), skinned to the dealers' existing skeleton with bone-heat weights from [Blender](https://www.blender.org) run as a Python module (GPL, a build-time tool only, nothing of it ships), and plays the dealers' existing animations. Pipeline in `tools/meshy/sentinel/`.

## The paintball arena
- The arena, inflatable bunkers, nets, stand, markers, cleats, splats and all skins (`src/js/world/pb*.js`, `src/js/ui/pb-ui.js`, `chars/pb/*`) are the game's own designs. They are modelled and lit by `tools/paintball/` and `tools/sculpt/` in [Blender](https://www.blender.org) run as a Python module (GPL, a build-time tool only, nothing of it ships); skins and splats are shader patterns. The bunkers follow the same shape formulas the paintballs collide with.
- The 21 paintball masks (`chars/sc/pm*.json`, made by `tools/masks/`) are the game's own designs: modelled as solids in code, thinned in Blender (as above), unwrapped with [xatlas](https://github.com/jpcy/xatlas) (MIT, build time only). Leather, cloth, rust and rock on them come from [Poly Haven](https://polyhaven.com), CC0: [Brown Leather](https://polyhaven.com/a/brown_leather) and [Leather White](https://polyhaven.com/a/leather_white) by Rob Tuytel, [Hessian 230](https://polyhaven.com/a/hessian_230) by colormass and Rico Cilliers, [Rust Coarse 01](https://polyhaven.com/a/rust_coarse_01) by Dimitrios Savva and Rico Cilliers, [Dark Rock](https://polyhaven.com/a/dark_rock) by Amal Kumar.
- The clubhouse is built from six photographed surfaces, graded and packed by `tools/paintball/club.py`: [Black Painted Planks](https://polyhaven.com/a/black_painted_planks), [Weathered Brown Planks](https://polyhaven.com/a/weathered_brown_planks), [Concrete Block Wall](https://polyhaven.com/a/concrete_block_wall), [Concrete Floor Worn 001](https://polyhaven.com/a/concrete_floor_worn_001), [Plywood](https://polyhaven.com/a/plywood) and [Corrugated Iron 02](https://polyhaven.com/a/corrugated_iron_02), all [Poly Haven](https://polyhaven.com), CC0. The signs are drawn in code.
- The sky, trees and daylight are baked from the HDRI [Autumn Park](https://polyhaven.com/a/autumn_park) by Sergej Majboroda, and the worn dirt from [Brown Mud Dry](https://polyhaven.com/a/brown_mud_dry) and [Dirt Floor](https://polyhaven.com/a/dirt_floor): all [Poly Haven](https://polyhaven.com), CC0. The lettering printed on the bunkers is set in [Anton](https://fonts.google.com/specimen/Anton) (SIL Open Font License 1.1).
- The Sawmill, paintball's second field (Dec 26): the mill, camps, log piles, lumber, crates, spools, drums, tyres, boulders, signs and the baked light are the game's own (`tools/paintball/mill.py`). Photo surfaces [pine_bark](https://polyhaven.com/a/pine_bark), [bark_brown_02](https://polyhaven.com/a/bark_brown_02), [wood_planks_grey](https://polyhaven.com/a/wood_planks_grey), [weathered_brown_planks](https://polyhaven.com/a/weathered_brown_planks), [raw_plank_wall](https://polyhaven.com/a/raw_plank_wall), [weathered_planks](https://polyhaven.com/a/weathered_planks), [rusty_corrugated_iron](https://polyhaven.com/a/rusty_corrugated_iron), [worn_corrugated_iron](https://polyhaven.com/a/worn_corrugated_iron), [rusty_metal_02](https://polyhaven.com/a/rusty_metal_02), [mossy_rock](https://polyhaven.com/a/mossy_rock), [forest_leaves_02](https://polyhaven.com/a/forest_leaves_02), [mud_forest](https://polyhaven.com/a/mud_forest), [aerial_wood_snips](https://polyhaven.com/a/aerial_wood_snips); scanned stumps and trunks [tree_stump_01](https://polyhaven.com/a/tree_stump_01), [tree_stump_02](https://polyhaven.com/a/tree_stump_02), [dead_tree_trunk_02](https://polyhaven.com/a/dead_tree_trunk_02); the trees and ferns are pictures taken in Blender of [pine_tree_01](https://polyhaven.com/a/pine_tree_01), [fir_sapling_medium](https://polyhaven.com/a/fir_sapling_medium), [fern_02](https://polyhaven.com/a/fern_02); sky, far trees and light from [misty_pines](https://polyhaven.com/a/misty_pines) Poly Haven: Rob Tuytel, Dimitrios Savva, Rico Cilliers, Dario Barresi, Charlotte Baglioni, Jenelle van Heerden, Greg Zaal, eye-candy.xyz CC0 `chars/rm_pbw1*`, `chars/pb/w_*`
- **The announcer** (`chars/pb_call.json`, `tools/paintball/announce.py`): spoken by [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) by hexgrad (Apache-2.0), run with [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) (MIT); loudspeaker sound added by us.
- **On the clubhouse's viewing deck (Dec 25, `chars/rm_pbl2*`)**: the boards and rail, match desk, gear board, lounge, stools, plants, hanging lamps, paint crates, cases of paint, cups and the hall's benches are laid out, built and lit by `tools/paintball/lounge.py` (with `tools/rooms/kit.py`) under the same Autumn Park sky as the field; the rug, counter, benches, paint crates, cups, mugs, magazines, labels, pots and rail are the game's own. Surfaces and scanned things are from [Poly Haven](https://polyhaven.com), all **CC0 1.0** (no credit needed; given anyway), thinned, recoloured, re-lit and packed into the game's own sheets. Surfaces: [Wood Floor Deck](https://polyhaven.com/a/wood_floor_deck) and [Black Painted Planks](https://polyhaven.com/a/black_painted_planks) (Dimitrios Savva), [Plywood](https://polyhaven.com/a/plywood) (Rob Tuytel). Models: [Cardboard Box 01](https://polyhaven.com/a/cardboard_box_01) (Rahul Chaudhary), [Throw Pillows 01](https://polyhaven.com/a/throw_pillows_01) (Serhii Khromov), [Plastic Thermos](https://polyhaven.com/a/plastic_thermos) (PierreB3D), [Sofa 02](https://polyhaven.com/a/sofa_02) (Kirill Sannikov), [Modern Arm Chair 01](https://polyhaven.com/a/modern_arm_chair_01) (Vibrant Nordic), [Modern Coffee Table 01](https://polyhaven.com/a/modern_coffee_table_01) (Amin), [Side Table 01](https://polyhaven.com/a/side_table_01), [Outdoor Table Chair Set 01](https://polyhaven.com/a/outdoor_table_chair_set_01), [Steel Frame Shelves 02](https://polyhaven.com/a/steel_frame_shelves_02), [Wooden Crate 01](https://polyhaven.com/a/wooden_crate_01) and [Potted Plant 04](https://polyhaven.com/a/potted_plant_04) (James Ray Cock), [Metal Stool 01](https://polyhaven.com/a/metal_stool_01) (Ulan Cabanilla), [Hanging Industrial Lamp](https://polyhaven.com/a/hanging_industrial_lamp) (Kuutti Siitonen), [Plastic Container](https://polyhaven.com/a/plastic_container) (PierreB3D), [Plastic Bottle Gallon](https://polyhaven.com/a/plastic_bottle_gallon) (Rahul Chaudhary), [Boombox](https://polyhaven.com/a/boombox) (Thomas Paul Mouilleron), [Binoculars](https://polyhaven.com/a/binoculars) (Derek Wight), [Pachira Aquatica 01](https://polyhaven.com/a/pachira_aquatica_01) (Rob Tuytel, Rico Cilliers), [Metal Trash Can](https://polyhaven.com/a/metal_trash_can) (GurJas Studios).
- Announcer countdown (`chars/pb_sfx.json`, made by `tools/pb_sfx.py`; the horn and whistle in that file are now only spare, the arena plays recorded ones): "three, two, one" is the roulette dealer's line from `chars/voice_rl.json` (Chatterbox Turbo, VCTK speaker p231, credited above), lowered and processed; the horn and whistle are synthesized for this game.

## Badges
- The achievement badges' and gift icons (`src/js/ui/badge-icons.js`) are from [game-icons.net](https://game-icons.net) by Lorc, Delapouite and contributors, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), taken from the `@iconify-json/game-icons` package; recoloured and set in the game's own medal frames.
- The winners' laurels, the race broadcast on the TVs and the stakes signs are drawn in code for this game.

## Card backs, chips and Mythic win effects
- The pictures on them (`src/js/ui/motifs.js`, made by `tools/motifs.mjs`) are from [game-icons.net](https://game-icons.net) by Lorc, Delapouite and contributors, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), taken from the `@iconify-json/game-icons` package; recoloured, given edges and animated here. The four-leaf clover is our own.
- The patterns, frames, layouts, moving shaders, name colours and effects are the game's own, drawn in code.

## The bar and the back alley
- **Delphine, the bartender** (`chars/mh_dl*`, built by `tools/mhbase/delphine.py`): MakeHuman base mesh, shape targets (African features, body weight), the young dark-skinned female skin, eyebrow002, eyelashes02 and the brown eye, all **CC0** (MakeHuman team / Data Collection AB and the MakeHuman community, see the table above). Her hair, headband, earrings, chain, wrap top, trousers, shoes and towel are made for this game. Thinned with [meshoptimizer](https://github.com/zeux/meshoptimizer) (MIT, build time only, not shipped).
- **Every drink, cigarette, cigar, vape and back-alley gadget** (`src/js/ui/barprops.js`), Delphine's shaker and bottle, Murk's coat, hat, glasses, scarf and case (`src/js/world/murk.js`) are the game's own models, built in code. No third-party assets, and every name and label is made up.
- Their sounds are recordings, listed under Recorded sounds and music.
- **The effects** (screen looks, postures, particles, `src/js/ui/party.js` and `styTick` in `g3d/avatar.js`) are original code.

**The back alley (Dec 25, rebuilt Dec 26, `chars/al3*`)**, built and lit in Blender by `tools/alley/`. All from [Poly Haven](https://polyhaven.com), all **CC0 1.0** (no credit needed; given anyway), thinned, recoloured and baked:
- Surfaces: [Red Brick 03](https://polyhaven.com/a/red_brick_03) by Rob Tuytel; [Factory Brick](https://polyhaven.com/a/factory_brick) by Rob Tuytel; [Brick Wall 10](https://polyhaven.com/a/brick_wall_10) by Dimitrios Savva; [Cobblestone Embedded Asphalt](https://polyhaven.com/a/cobblestone_embedded_asphalt) by Amal Kumar; [Worn Plaster Wall](https://polyhaven.com/a/worn_plaster_wall) by Dimitrios Savva; [Asphalt 02](https://polyhaven.com/a/asphalt_02) by Rob Tuytel; [Concrete Wall 004](https://polyhaven.com/a/concrete_wall_004) by Dario Barresi, Charlotte Baglioni; [Green Metal Rust](https://polyhaven.com/a/green_metal_rust) by Rob Tuytel; [Rusty Metal 02](https://polyhaven.com/a/rusty_metal_02) by Rob Tuytel.
- Things standing about: [Trashbag](https://polyhaven.com/a/trashbag) by Benny Weimer; [Cardboard Box 01](https://polyhaven.com/a/cardboard_box_01) by Rahul Chaudhary; [Wooden Crate 01](https://polyhaven.com/a/wooden_crate_01) by James Ray Cock; [Wooden Crate 02](https://polyhaven.com/a/wooden_crate_02) by James Ray Cock, Jurita Burger; [Plastic Crate 01](https://polyhaven.com/a/plastic_crate_01) by PierreB3D; [Exterior Aircon Unit](https://polyhaven.com/a/exterior_aircon_unit) by Monsta3D; [Metal Trash Can](https://polyhaven.com/a/metal_trash_can) by GurJas Studios; [Utility Box 01](https://polyhaven.com/a/utility_box_01) by James Ray Cock; [Power Box 01](https://polyhaven.com/a/power_box_01) by Rico Cilliers, Yann Kervran; [Rollershutter Window 01](https://polyhaven.com/a/rollershutter_window_01) by MP; [Water Manhole Cover](https://polyhaven.com/a/water_manhole_cover) by Raunox; [Street Rat](https://polyhaven.com/a/street_rat) by Sean Buckley; [Can Rusted](https://polyhaven.com/a/can_rusted) by Rahul Chaudhary; [Old Tyre](https://polyhaven.com/a/old_tyre) by MP; [Modular Fire Escape](https://polyhaven.com/a/modular_fire_escape) by Juniix; [Modular Pipes](https://polyhaven.com/a/modular_pipes) by Kuutti Siitonen; [Rollershutter Door](https://polyhaven.com/a/rollershutter_door) by MP; [Industrial Caged Sconce](https://polyhaven.com/a/industrial_caged_sconce) by Ulan Cabanilla; [Utility Box 02](https://polyhaven.com/a/utility_box_02) by James Ray Cock; [Hand Truck](https://polyhaven.com/a/hand_truck) by Mutanzom3D; [Barrel 01](https://polyhaven.com/a/Barrel_01) by Jorge Camacho; [Painted Wooden Chair 01](https://polyhaven.com/a/painted_wooden_chair_01) by Kuutti Siitonen; [Metal Jerrycan](https://polyhaven.com/a/metal_jerrycan) by Sean Buckley; [Propane Tank](https://polyhaven.com/a/propane_tank) by Slinc; [Security Camera 01](https://polyhaven.com/a/security_camera_01) by Alexander Otterbeck, Yann Kervran.
- The house fronts over the road are the night city's bays and the parked cars the tracks' own (both under The Raceway). The laundry, street lamps, hydrant, the steel door of The Job, the dumpster, windows, thin pipes, lamps, fence, posters, signs and graffiti are the game's own.

## The sportsbook (Dec 25)
- **The room (`chars/rm_sb1*`)** is laid out, built and lit in Blender by `tools/sportsbook/room.py` (with `tools/rooms/kit.py`): the counter, terminals, screen wall, odds boards, ticker, lamps, rail, rug and signs are the game's own. Surfaces and scanned things are from [Poly Haven](https://polyhaven.com), all **CC0 1.0** (no credit needed; given anyway), thinned, recoloured, re-lit and baked into the game's own sheets. Surfaces: [dirty_carpet](https://polyhaven.com/a/dirty_carpet), [smoked_walnut_veneer](https://polyhaven.com/a/smoked_walnut_veneer). Models: [modern_arm_chair_01](https://polyhaven.com/a/modern_arm_chair_01), [side_table_01](https://polyhaven.com/a/side_table_01), [bar_chair_round_01](https://polyhaven.com/a/bar_chair_round_01), [sofa_02](https://polyhaven.com/a/sofa_02), [modern_coffee_table_02](https://polyhaven.com/a/modern_coffee_table_02), [american_football](https://polyhaven.com/a/american_football), [baseball_01](https://polyhaven.com/a/baseball_01), [baseball_bat](https://polyhaven.com/a/baseball_bat), [football](https://polyhaven.com/a/football), [potted_plant_02](https://polyhaven.com/a/potted_plant_02), [wall_clock](https://polyhaven.com/a/wall_clock), [binder_notebook](https://polyhaven.com/a/binder_notebook).
- **Schedules, scores and lines** are read live from ESPN's public scoreboard pages (`site.api.espn.com`, no key, no account; the lines it carries are DraftKings'). Nothing from it is stored in the game or shipped with it. Team and league names are shown as plain text only: no logos, no league marks. Where the feed has no line, the house sets one from the teams' records (`sbHouse` in `src/js/games/sbcore.js`, the game's own). Play chips only.
- **Ratings** (`src/js/games/sbrate.js`) are the game's own numbers, worked out from public results by `tools/sports/ratings.py`.
- **Call It** reads live, without a key: questions, odds and final answers from Polymarket's public market data; coin prices from Coinbase Exchange's public market data, forecasts from [Open-Meteo](https://open-meteo.com) (CC BY 4.0), daily climate reports from the US National Weather Service (public domain). Nothing of it ships with the game.

## Walls, red couches, plants and the two back doors

All from [Poly Haven](https://polyhaven.com), all **CC0 1.0** (no credit needed; given anyway). They were cut down, recoloured, re-lit and baked into the game's own sheets (`chars/dc_*`) with Blender by `tools/decor/`.

| Asset | Author | Source | Used for |
|---|---|---|---|
| Rosewood Veneer1 | Jenelle van Heerden | https://polyhaven.com/a/rosewood_veneer1 | wood of the wainscot and pilasters |
| Walnut Veneer | Jenelle van Heerden | https://polyhaven.com/a/walnut_veneer | dark wood rails |
| Floral Jacquard | colormass, Rico Cilliers | https://polyhaven.com/a/floral_jacquard | the walls' green damask (dyed) |
| Leather Red 02 | Rob Tuytel | https://polyhaven.com/a/leather_red_02 | couch leather |
| Leather Red 03 | Rob Tuytel | https://polyhaven.com/a/leather_red_03 | couch leather |
| Velour Velvet | colormass, Rico Cilliers | https://polyhaven.com/a/velour_velvet | cloth on the couches |
| Green Metal Rust | Rob Tuytel | https://polyhaven.com/a/green_metal_rust | alley door paint |
| Blue Metal Plate | Rob Tuytel | https://polyhaven.com/a/blue_metal_plate | paintball door paint |
| Metal Plate | Rob Tuytel | https://polyhaven.com/a/metal_plate | kick plates |
| Sofa 02 (model) | Kirill Sannikov | https://polyhaven.com/a/sofa_02 | the red couch, reupholstered and thinned |
| Pachira Aquatica 01 (model) | Rob Tuytel, Rico Cilliers | https://polyhaven.com/a/pachira_aquatica_01 | the money trees |
| Fern 02 (model) | Rob Tuytel, Rico Cilliers | https://polyhaven.com/a/fern_02 | ferns on the corner couches |
| Calathea Orbifolia 01 (model) | Rob Tuytel, Rico Cilliers | https://polyhaven.com/a/calathea_orbifolia_01 | the leafy bushes |
| Potted Plant 04 (model) | James Ray Cock | https://polyhaven.com/a/potted_plant_04 | the small succulents |

The peacock-and-suits damask, the panelling, pilasters, cornice, wall lamps, tufted corner couches, pots and both doors (with their lettering and paint splats) are original, made for this game in the same scripts.

## The pictures on the casino walls
30 real works (33 pictures: the four queens share a frame): posters, paintings, prints and bar signs, all made before 1929 and all released by their museums as **CC0 1.0** (the Met's
[Open Access](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access) and [Smithsonian Open Access](https://www.si.edu/openaccess)). Downloaded from the Met's public
image bucket on Google Cloud and the Smithsonian's on AWS. Changes: photo margins and paper edges cropped off, crooked photos straightened, shrunk, packed into one
texture (`chars/wallart_*.jpg`, by `tools/wallart/build_atlas.py`); five dark paintings (Culverhouse, Hals, Seurat, Thayer, Ryder)
brightened a little; the tavern sign's museum photo is black and white, so it is toned like old wood and set in a post frame modelled on its own.
The frames, lamps and name plates are the game's own (`src/js/world/wallart.js`). The museums do not endorse the game.

| Work | Artist, date | Collection and number | Image file | Licence | Hangs |
|---|---|---|---|---|---|
| [The Card Players](https://www.metmuseum.org/art/collection/search/435868) | Paul Cézanne, 1890–92 | The Metropolitan Museum of Art, New York, 61.101.1 | [file](https://storage.googleapis.com/gcs-public-data--met/435868/0.jpg) | CC0 1.0 | back wall, left |
| [The Fortune-Teller](https://www.metmuseum.org/art/collection/search/436838) | Georges de La Tour, probably 1630s | The Metropolitan Museum of Art, New York, 60.30 | [file](https://storage.googleapis.com/gcs-public-data--met/436838/0.jpg) | CC0 1.0 | back wall, right |
| [Moulin Rouge: La Goulue (poster)](https://www.metmuseum.org/art/collection/search/333990) | Henri de Toulouse-Lautrec, 1891 | The Metropolitan Museum of Art, New York, 32.88.12 | [file](https://storage.googleapis.com/gcs-public-data--met/333990/0.jpg) | CC0 1.0 | bar corner |
| [Circus Sideshow (Parade de cirque)](https://www.metmuseum.org/art/collection/search/437654) | Georges Seurat, 1887–88 | The Metropolitan Museum of Art, New York, 61.101.17 | [file](https://storage.googleapis.com/gcs-public-data--met/437654/0.jpg) | CC0 1.0 | back wall, right |
| [Merrymakers at Shrovetide](https://www.metmuseum.org/art/collection/search/436622) | Frans Hals, ca. 1616–17 | The Metropolitan Museum of Art, New York, 14.40.605 | [file](https://storage.googleapis.com/gcs-public-data--met/436622/0.jpg) | CC0 1.0 | west booth |
| [Dutch Tavern Scene](https://americanart.si.edu/collections/search/artwork/?id=6041) | Johann Mongles Culverhouse, 1846 | Smithsonian American Art Museum, 1978.122 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/saam/SAAM-1978.122_2.jpg) | CC0 1.0 | over the jukebox |
| [Still Life with Fruit and Champagne](https://americanart.si.edu/collections/search/artwork/?id=22098) | Helen Searle, 1869 | Smithsonian American Art Museum, 1983.69 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/saam/SAAM-1983.69_1.jpg) | CC0 1.0 | over the bar |
| [Still Life with Fruit, Oysters, and Wine](https://americanart.si.edu/collections/search/artwork/?id=14041) | Everhart Kuhn, ca. 1865 | Smithsonian American Art Museum, 1952.13.83A | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/saam/SAAM-1952.13.83A_1.jpg) | CC0 1.0 | over the bar |
| [Tiger's Head](https://americanart.si.edu/collections/search/artwork/?id=51105) | Abbott Handerson Thayer, ca. 1874 | Smithsonian American Art Museum, 2000.50 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/saam/SAAM-2000.50_1.jpg) | CC0 1.0 | back wall, left corner |
| [Moonlight](https://americanart.si.edu/collections/search/artwork/?id=21453) | Albert Pinkham Ryder, 1887 | Smithsonian American Art Museum, 1909.10.2 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/saam/SAAM-1909.10.2_1.jpg) | CC0 1.0 | back wall, right corner |
| [Man with Cigarette](https://americanart.si.edu/collections/search/artwork/?id=1258) | Alice Pike Barney, 1896 | Smithsonian American Art Museum, 1952.13.45 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/saam/SAAM-1952.13.45_1.jpg) | CC0 1.0 | east wall by Crash |
| [Fifty-Seventh Street](https://americanart.si.edu/collections/search/artwork/?id=7971) | Louis M. Eilshemius, 1908 | Smithsonian American Art Museum, 1989.43.2 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/saam/SAAM-1989.43.2_1.jpg) | CC0 1.0 | lounge |
| [Spanish Dancer Wearing a Lace Mantilla](https://americanart.si.edu/collections/search/artwork/?id=3835) | Mary Cassatt, 1873 | Smithsonian American Art Museum, 1967.40 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/saam/SAAM-1967.40_1.jpg) | CC0 1.0 | lounge corner |
| [Cafe at Biskra, Algeria](https://americanart.si.edu/collections/search/artwork/?id=33494) | Frederic Arthur Bridgman, 1884 | Smithsonian American Art Museum, 1993.8 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/saam/SAAM-1993.8_1.jpg) | CC0 1.0 | lounge |
| [Peytona and Fashion's Great Match (lithograph)](https://n2t.net/ark:/65665/ng49ca746b5-1328-704b-e053-15f76fa0b4fa) | Henry R. Robinson after Charles Severin, 1845 | National Museum of American History, Smithsonian, record nmah_326138 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/nmah/NMAH-2011-04525.jpg) | CC0 1.0 | by the Neon Derby |
| [The Great Fight, between Tom Hyer and Yankee Sullivan (lithograph)](https://n2t.net/ark:/65665/ng49ca746a3-ca13-704b-e053-15f76fa0b4fa) | James S. Baillie, 1849 | National Museum of American History, Smithsonian, record nmah_325105 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/nmah/NMAH-2003-24446.jpg) | CC0 1.0 | by the east restroom |
| [A. White Tavern Sign (painted wood)](https://n2t.net/ark:/65665/ng49ca746a4-b3a1-704b-e053-15f76fa0b4fa) | unknown maker, 1770 | National Museum of American History, Smithsonian, record nmah_661987 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/nmah/NMAH-83-30047-16.jpg) | CC0 1.0 | beside the bar |
| [Loïe Fuller, Folies-Bergère (poster)](https://npg.si.edu/object/npg_NPG.2012.97) | Jules Chéret, 1897 | National Portrait Gallery, Smithsonian, NPG.2012.97 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/npg/NPG-NPG_2012_97Fuller-000001.jpg) | CC0 1.0 | by the slots, under the Billiards neon |
| [Advertisement for Beer (lithograph)](https://collection.cooperhewitt.org/view/objects/asitem/id/139852) | unknown maker, ca. 1898 | Cooper Hewitt, Smithsonian Design Museum, 1967-59-26 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/chsdm/CHSDM-139852_02-000001.jpg) | CC0 1.0 | bar corner |
| [Queen of Clubs, from the "Jeu Imperial–Second Empire–Napoleon III" playing cards](https://collection.cooperhewitt.org/view/objects/asitem/id/128992) | B. P. Grimaud, Paris, 1858 | Cooper Hewitt, Smithsonian Design Museum, 1961-105-63-3 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/chsdm/CHSDM-1D7E3E78922A2-000001.jpg) | CC0 1.0 | back wall, left (one frame) |
| [Queen of Diamonds, from the "Jeu Imperial–Second Empire–Napoleon III" playing cards](https://collection.cooperhewitt.org/view/objects/asitem/id/129006) | B. P. Grimaud, Paris, 1858 | Cooper Hewitt, Smithsonian Design Museum, 1961-105-63-42 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/chsdm/CHSDM-9029F37201952-000001.jpg) | CC0 1.0 | back wall, left (one frame) |
| [Queen of Hearts, from the "Jeu Imperial–Second Empire–Napoleon III" playing cards](https://collection.cooperhewitt.org/view/objects/asitem/id/128991) | B. P. Grimaud, Paris, 1858 | Cooper Hewitt, Smithsonian Design Museum, 1961-105-63-29 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/chsdm/CHSDM-7C56E465929A2-000001.jpg) | CC0 1.0 | back wall, left (one frame) |
| [Queen of Spades, from the "Jeu Imperial–Second Empire–Napoleon III" playing cards](https://collection.cooperhewitt.org/view/objects/asitem/id/128977) | B. P. Grimaud, Paris, 1858 | Cooper Hewitt, Smithsonian Design Museum, 1961-105-63-16 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/chsdm/CHSDM-810BC89B8B5C2-000001.jpg) | CC0 1.0 | back wall, left (one frame) |
| [S.T. Suit's Pure Kentucky Bourbon (lithographed advertising sign)](https://n2t.net/ark:/65665/ng49ca746a1-2df2-704b-e053-15f76fa0b4fa) | New York Printing Company, 1872 | National Museum of American History, Smithsonian, DL.60.3077 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/nmah/NMAH-2003-24393.jpg) | CC0 1.0 | bar corner, above the lamp |
| [El Gran Mundo (cigar label, lithograph)](https://collection.cooperhewitt.org/view/objects/asitem/id/155245) | unknown maker, 1898–1920 | Cooper Hewitt, Smithsonian Design Museum, 1975-74-2-21 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/chsdm/CHSDM-EB11C139F23D2-000001.jpg) | CC0 1.0 | bar corner, above the beer light |
| [Raising Him the Limit (lithograph)](https://n2t.net/ark:/65665/ng49ca746a1-40e5-704b-e053-15f76fa0b4fa) | M. F. Tobin, before 1892 | National Museum of American History, Smithsonian, DL.60.2381 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/nmah/NMAH-2003-24437.jpg) | CC0 1.0 | back wall, over the alley door |
| [I Am Coming (poster)](https://npg.si.edu/object/npg_NPG.87.55) | Courier Lithography Company, 1900 | National Portrait Gallery, Smithsonian, NPG.87.55 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/npg/NPG-NPG_87_55_inex.jpg) | CC0 1.0 | back wall, over the paintball door |
| [Leslie Carter (poster)](https://npg.si.edu/object/npg_NPG.2019.1) | Alphonse Mucha, 1908 | National Portrait Gallery, Smithsonian, NPG.2019.1 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/npg/NPG-B9000002B.jpg) | CC0 1.0 | back wall, beside The Card Players |
| [The Chap-Book (Blue Lady) (poster)](https://collection.cooperhewitt.org/view/objects/asitem/id/224572) | William Henry Bradley, 1894 | Cooper Hewitt, Smithsonian Design Museum, 2003-6-1 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/chsdm/CHSDM-CHP6744.jpg) | CC0 1.0 | back wall, beside The Fortune-Teller |
| [Josephine Baker, La Sirène des Tropiques (poster)](https://npg.si.edu/object/npg_NPG.86.66) | G. Rader, ca. 1927 | National Portrait Gallery, Smithsonian, NPG.86.66 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/npg/NPG-NPG_86_66.jpg) | CC0 1.0 | lounge, above the photos |
| [Greatest Show on Earth (poster)](https://npg.si.edu/object/npg_NPG.77.115) | Strobridge Lithography Company, ca. 1881–91 | National Portrait Gallery, Smithsonian, NPG.77.115 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/npg/NPG-NPG_77_115GreatestShowonEarth-000001.jpg) | CC0 1.0 | above the Raceway board by the bar |
| [Champion Match Johnson-Jeffries (poster)](https://npg.si.edu/object/npg_NPG.89.27) | Adolph Friedländer Lithography Company, ca. 1910 | National Portrait Gallery, Smithsonian, NPG.89.27 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/npg/NPG-NPG_89_27S_int.jpg) | CC0 1.0 | over the east restroom |
| [Independence (Squire Jack Porter)](https://americanart.si.edu/collections/search/artwork/?id=16618) | Frank Blackwell Mayer, 1858 | Smithsonian American Art Museum, 1906.9.11 | [file](https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/saam/SAAM-1906.9.11_1.jpg) | CC0 1.0 | over the west restroom |

<!-- sounds: written by tools/snd/credits.py -->
## Recorded sounds and music (Dec 24)
Real recordings, cut, filtered, levelled and in places layered or shifted in pitch for this game, then packed into `chars/snd_*.json` (by `tools/snd/pack.py`)
and `chars/mus_*.json` (by `tools/snd/music.py`); played by `src/js/world/sound.js`. None of the authors endorse the game.
Licences: [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/), [CC-BY 3.0](https://creativecommons.org/licenses/by/3.0/).

### Music
| In the game | Recording and author | Page | Licence |
|---|---|---|---|
| Rhythm Changes, Tenor Sax (`mus_f1`) | "saximpov_rhythm_changes.aiff", emirdemirel | https://freesound.org/s/416063/ | CC0 1.0 |
| Simple Swing (`mus_f2`) | "Simple_Swing_wav", ValentinSosnitskiy | https://freesound.org/s/486662/ | CC-BY 4.0 |
| Rhythm Changes, Trumpet (`mus_f3`) | "trumpetimprov_rhythm_changes.aiff", emirdemirel | https://freesound.org/s/416062/ | CC0 1.0 |
| Jazz Guitars (`mus_f4`) | "Instrumental jazz - rhytm and solo guitars", ValentinSosnitskiy | https://freesound.org/s/218810/ | CC-BY 4.0 |
| Bossa in E Minor (`mus_b1`) | "Acoustic performance in Ableton Live", ValentinSosnitskiy | https://freesound.org/s/511819/ | CC-BY 4.0 |
| Bossa Improvisation (`mus_b2`) | "Valentin`s_bossa.mp3", ValentinSosnitskiy | https://freesound.org/s/268288/ | CC-BY 4.0 |

### Sounds
| Recording and author | Page | Licence | Used in (pack: sounds) |
|---|---|---|---|
| "Indoors_Shed_RainOnTinRoof_01.wav", MrFossy | https://freesound.org/s/521773/ | CC0 1.0 | den: den_rain |
| "Downtown LA, Little Tokyo, late night semi distant traffic.wav", janbezouska | https://freesound.org/s/330427/ | CC0 1.0 | den: den_city |
| "siren police north american distant city echo changes behind buildings", kyles | https://freesound.org/s/635741/ | CC0 1.0 | den: den_siren |
| "taxi NYC CB radio dispatch dry.wav", kyles | https://freesound.org/s/629935/ | CC0 1.0 | den: den_chat |
| "AM radio noise", LukaCafuka | https://freesound.org/s/759967/ | CC0 1.0 | den: den_static, den_chat |
| "End radio transmission", ReadeOnly | https://freesound.org/s/47646/ | CC0 1.0 | den: den_chat |
| "Flickering Fluorescent Light with Background Hum (Seamless Loop, 44100", kentspublicdomain | https://freesound.org/s/777053/ | CC0 1.0 | den: den_tube |
| "FXLM neon lights flicker bathroom.wav", LudwigMueller | https://freesound.org/s/202612/ | CC0 1.0 | den: den_tube |
| "neon sign buzz hum frizzy mono3.flac", kyles | https://freesound.org/s/637729/ | CC0 1.0 | den: den_neon |
| "Water Drips", Zwecker | https://freesound.org/s/155457/ | CC0 1.0 | den: den_drip |
| "Distant Thunder", richwise | https://freesound.org/s/361401/ | CC0 1.0 | den: den_thunder |
| "LION ROAR", Podcapocalipsis | https://freesound.org/s/559600/ | CC0 1.0 | exh: x_lion |
| "Trumpet - staccato - E#5 (Sum_SHTrumpet_stac_F4_v3_rr2.wav)", sgossner | https://freesound.org/s/374125/ | CC0 1.0 | exh: x_fan |
| "FND100-konk-zooben-saxophone.wav", nowherestudios | https://freesound.org/s/520364/ | CC0 1.0 | exh: x_sax |
| "wah wah sad trombone.wav", kirbydx | https://freesound.org/s/175409/ | CC0 1.0 | exh: x_gram |
| "whistling teapot.wav", keweldog | https://freesound.org/s/181718/ | CC0 1.0 | exh: x_kettle |
| "Fighter Cockpit Flight Loop", Qvantor | https://freesound.org/s/883850/ | CC0 1.0 | exh: x_turb |
| "Spaceship Engine Start", Qvantor | https://freesound.org/s/883843/ | CC0 1.0 | exh: x_react |
| "Coins in the machine.wav", ArnyDnD | https://freesound.org/s/232557/ | CC0 1.0 | exh: x_coins |
| "CoinsSlide_04.wav", Faulkin | https://freesound.org/s/336480/ | CC0 1.0 | exh: x_coins |
| "Light rain on street.wav", BonnyOrbit | https://freesound.org/s/380651/ | CC0 1.0 | hjz: hz_rain |
| "cars passing on wet road.aiff", jc144940 | https://freesound.org/s/180933/ | CC0 1.0 | hjz: hz_car |
| "Cars passing in a rainy street.WAV", BonnyOrbit | https://freesound.org/s/399822/ | CC0 1.0 | hjz: hz_car |
| "water trickle run onto floor from ice melt leaky faucet tap gutter drain.wav", kyles | https://freesound.org/s/452664/ | CC0 1.0 | hjz: hz_gutter |
| "070916 Machine room server rack fans 3.wav", thaighaudio | https://freesound.org/s/349689/ | CC0 1.0 | hjz: hz_server |
| "MACHAppl_Brazil-Machines, Appliances, Refrigerator, fridge, loud hum, light frequency, interior, Apartment, Rio de Janeiro, Zoom H6, contact mic_BF_mono", quehablas | https://freesound.org/s/818086/ | CC0 1.0 | hjz: hz_fridge |
| "Fluorescent lightbulb hum buzz (Extended)", Developer_Jake | https://freesound.org/s/638895/ | CC0 1.0 | hjz: hz_tube |
| "Clock Ticking", shazzakip | https://freesound.org/s/380300/ | CC0 1.0 | hjz: hz_clock |
| "industrial steam pipes hiss hum.flac", kyles | https://freesound.org/s/453462/ | CC0 1.0 | hjz: hz_steam |
| "Creepy air through vent sound", SoundsofTheMachine | https://freesound.org/s/832950/ | CC0 1.0 | hjz: hz_vent |
| "room tone large room church basement heavy deep ventilation or furnace hum.flac", kyles | https://freesound.org/s/451924/ | CC0 1.0 | hjz: hz_vault |
| "Vending Machine Hum.wav", doom.blu | https://freesound.org/s/636034/ | CC0 1.0 | hjz: hz_vend |
| "AR15 M4 Gun Hardware Magazine Movement Sounds", jackthemurray | https://freesound.org/s/393732/ | CC0 1.0 | hj: hj_selector |
| "Cloth Rustle 3.wav", zazz.sound.design | https://freesound.org/s/435289/ | CC0 1.0 | hj: hj_ads, hj_hit_soft, hj_bag_throw, hj_mask_on |
| "A pistol being moved around and handled w/ foley", serøutōnin--deprivəd | https://freesound.org/s/725400/ | CC0 1.0 | hj: hj_ads |
| "Metal rattling", dynamique | https://freesound.org/s/617023/ | CC0 1.0 | hj: hj_ads, hj_step_gear |
| "Gun draw holster.wav", huddwink | https://freesound.org/s/239959/ | CC0 1.0 | hj: hj_holster |
| "Pistol Draw Unholster", nioczkus | https://freesound.org/s/377145/ | CC0 1.0 | hj: hj_draw |
| "Draw 2.mp3", Pjkasinski3 | https://freesound.org/s/171617/ | CC0 1.0 | hj: hj_draw |
| "Brass bullet shell casing drop onto concrete, multiple takes", GrayJoy | https://freesound.org/s/210102/ | CC0 1.0 | hj: hj_casing_hard |
| ".30 Shell Bouncing", Danwardvs | https://freesound.org/s/205126/ | CC0 1.0 | hj: hj_casing_soft |
| "12 guage shotgun shell drop", MrGungus | https://freesound.org/s/773860/ | CC0 1.0 | hj: hj_shell_drop |
| "12 Gauge Shell drop", rammbostein | https://freesound.org/s/436070/ | CC0 1.0 | hj: hj_shell_drop |
| "Concrete Hit 2", dslrguide | https://freesound.org/s/321478/ | CC0 1.0 | hj: hj_hit_conc, hj_hit_wood |
| "Quick Clack", effectator | https://freesound.org/s/443328/ | CC0 1.0 | hj: hj_hit_conc, hj_hit_wood |
| "Fall debris (crash)", xkeril | https://freesound.org/s/703248/ | CC0 1.0 | hj: hj_hit_conc |
| "Bullet impact ground (subsonic) SFX", modusmogulus | https://freesound.org/s/789388/ | CC0 1.0 | hj: hj_hit_conc |
| "Wood crack", Diramus | https://freesound.org/s/351422/ | CC0 1.0 | hj: hj_hit_wood |
| "HeavyBulletPing.mp3", wilhellboy | https://freesound.org/s/351371/ | CC0 1.0 | hj: hj_hit_metal, hj_hit_armor |
| "hit - metallic 01.wav", Anthousai | https://freesound.org/s/406562/ | CC0 1.0 | hj: hj_hit_metal, hj_hit_armor |
| "Metal Clank (Hitting the Lid of the Pan)", Mish7913 | https://freesound.org/s/741357/ | CC0 1.0 | hj: hj_hit_metal |
| "bullet ricochet.wav", aust_paul | https://freesound.org/s/30932/ | CC0 1.0 | hj: hj_hit_metal |
| "hit - glass - window 01.wav", Anthousai | https://freesound.org/s/406261/ | CC0 1.0 | hj: hj_hit_glass, hj_glass_break |
| "Crack and Crunch", Aurelon | https://freesound.org/s/422623/ | CC0 1.0 | hj: hj_hit_glass |
| "Hard Glass Impact", deleted_user_3656686 | https://freesound.org/s/418194/ | CC0 1.0 | hj: hj_hit_glass |
| "Glass.ogg", egomassive | https://freesound.org/s/536763/ | CC0 1.0 | hj: hj_glass_break |
| "Glass Break", unfa | https://freesound.org/s/221528/ | CC0 1.0 | hj: hj_glass_break |
| "Heavy glass break 1", LPHypeR | https://freesound.org/s/660214/ | CC0 1.0 | hj: hj_glass_break |
| "Window break.wav", 5plus5equalspatata | https://freesound.org/s/648134/ | CC0 1.0 | hj: hj_glass_break |
| "Hard Glass Break 3", ElevatorFan2020 | https://freesound.org/s/861044/ | CC0 1.0 | hj: hj_glass_break |
| "Loud Pillow Hit 2.wav", saturdaysoundguy | https://freesound.org/s/388035/ | CC0 1.0 | hj: hj_hit_soft, hj_hit_armor |
| "Pillow hit.wav", bsmacbride | https://freesound.org/s/108521/ | CC0 1.0 | hj: hj_hit_soft, hj_hit_armor |
| "VisceralBulletImpacts.wav", u1769092 | https://freesound.org/s/423301/ | CC0 1.0 | hj: hj_hit_flesh |
| "body_hit.wav", insanity54 | https://freesound.org/s/276600/ | CC0 1.0 | hj: hj_hit_flesh |
| "Headshot.wav", Pablobd | https://freesound.org/s/511194/ | CC0 1.0 | hj: hj_hit_flesh |
| "Meaty Splosh", magnuswaker | https://freesound.org/s/528834/ | CC0 1.0 | hj: hj_hit_flesh |
| "CartImpact1.wav", FFeller | https://freesound.org/s/532874/ | CC0 1.0 | hj: hj_hit_armor |
| "Real Bullet Flyby Sound", qubodup | https://freesound.org/s/855248/ | CC0 1.0 | hj: hj_whiz |
| "Whizzby", Daleonfire | https://freesound.org/s/505238/ | CC0 1.0 | hj: hj_whiz |
| "Fly-by whiz SFX (subsonic)", modusmogulus | https://freesound.org/s/789222/ | CC0 1.0 | hj: hj_whiz |
| "Bullet Fly By", GO_s0unds123 | https://freesound.org/s/730351/ | CC0 1.0 | hj: hj_whiz |
| "Bullet Ricochet 1_3", Joao_Janz | https://freesound.org/s/478345/ | CC0 1.0 | hj: hj_ricochet |
| "BLLTBy_Bullet Fly By with Ricochet x 4", harrisonlace | https://freesound.org/s/886465/ | CC0 1.0 | hj: hj_ricochet |
| "Body fall_02.wav", deleted_user_2104797 | https://freesound.org/s/346694/ | CC0 1.0 | hj: hj_body_fall, hj_bag_land |
| "Body Fall Over.wav", raubana | https://freesound.org/s/82027/ | CC0 1.0 | hj: hj_body_fall |
| "Fall Body Floor", DavidJohnson2019 | https://freesound.org/s/862811/ | CC0 1.0 | hj: hj_body_fall |
| "Jump Landing.wav", Shamewap | https://freesound.org/s/389678/ | CC0 1.0 | hj: hj_step_gear |
| "Voice_AdultMale_PainGrunts_09.wav", MrFossy | https://freesound.org/s/547209/ | CC0 1.0 | hj: hj_grunt_hurt |
| "Male Grunting In Pain", elynch0901 | https://freesound.org/s/464486/ | CC0 1.0 | hj: hj_grunt_hurt |
| "Male Grunts", abraksil | https://freesound.org/s/727827/ | CC0 1.0 | hj: hj_grunt_hurt |
| "Zisa, Pain, Shout Short, Impact_6.wav", hisoul | https://freesound.org/s/520275/ | CC0 1.0 | hj: hj_grunt_hurt_f |
| "Woman getting pain", Guinamun | https://freesound.org/s/796094/ | CC0 1.0 | hj: hj_grunt_hurt_f |
| "FemaleGrunt2.wav", BranndyBottle | https://freesound.org/s/464674/ | CC0 1.0 | hj: hj_grunt_hurt_f |
| "Hurt_Dying", Rickplayer | https://freesound.org/s/533840/ | CC0 1.0 | hj: hj_death |
| "Male Death Sound", Blankened | https://freesound.org/s/554443/ | CC0 1.0 | hj: hj_death |
| "MaleDeathSound13.wav", Blankened | https://freesound.org/s/577032/ | CC0 1.0 | hj: hj_death |
| "Woman Screaming", DanJFilms | https://freesound.org/s/845164/ | CC0 1.0 | hj: hj_scream |
| "Female Scream", IENBA | https://freesound.org/s/850699/ | CC0 1.0 | hj: hj_scream |
| "Young Male Scream", annatabernero | https://freesound.org/s/219654/ | CC0 1.0 | hj: hj_scream |
| "Female Scream", DigestContent | https://freesound.org/s/449702/ | CC0 1.0 | hj: hj_scream |
| "Crowd in panic", IENBA | https://freesound.org/s/491405/ | CC0 1.0 | hj2: hj_crowd_panic |
| "hj_heartbeat (made for this game, not a recording)", the game's authors | tools/heist/snd/synth.py | CC0 1.0 | hj2: hj_heartbeat |
| "Respiración agitada (heavy breathing).wav", Amekiano | https://freesound.org/s/516696/ | CC0 1.0 | hj2: hj_breath |
| "Ear Ringing Long (Extended Falloff)", deleted_user_9482149 | https://freesound.org/s/456698/ | CC0 1.0 | hj2: hj_tinnitus |
| "Angle grinder on/off grinding", Kinoton | https://freesound.org/s/347446/ | CC0 1.0 | hj2: hj_drill |
| "Corded Drill Drilling Into Metal Bar.wav", shelbyshark | https://freesound.org/s/501176/ | CC0 1.0 | hj2: hj_drill, hj_drill_start, hj_drill_jam |
| "Angle Grinder On Metal (2).wav", shelbyshark | https://freesound.org/s/501172/ | CC0 1.0 | hj2: hj_drill, hj_drill_jam |
| "Heavy steal door closing and locking.WAV", Sandermotions | https://freesound.org/s/275441/ | CC0 1.0 | hj2: hj_drill_jam, hj_vault_open |
| "Gas Torch Burn", SyntaxSeed | https://freesound.org/s/244230/ | CC0 1.0 | hj2: hj_thermite, hj_thermite_start |
| "ROAD FLARE.wav", frankelmedico | https://freesound.org/s/348766/ | CC0 1.0 | hj2: hj_thermite, hj_thermite_start |
| "sparkler_fuse_nm.wav", Alex_hears_things | https://freesound.org/s/316682/ | CC0 1.0 | hj2: hj_thermite |
| "Torch - Ignite flame bang short", ldezem | https://freesound.org/s/386383/ | CC0 1.0 | hj2: hj_thermite_start |
| "House Door Open Close Interior", squareal | https://freesound.org/s/237403/ | CC0 1.0 | hj: hj_door_open, hj_door_close |
| "Door Closing and Opening", shaunhillyard | https://freesound.org/s/830497/ | CC0 1.0 | hj: hj_door_close |
| "locked door", -+Fugu+- | https://freesound.org/s/829092/ | CC0 1.0 | hj: hj_door_locked |
| "door wood old heavy kick open good impact 1 with rattle 1 without.wav", kyles | https://freesound.org/s/452609/ | CC0 1.0 | hj: hj_door_kick |
| "Explosion_Debris_Short_Stereo.wav", Nox_Sound | https://freesound.org/s/560510/ | CC0 1.0 | hj: hj_door_breach |
| "CTS 7290.wav", areniporgen | https://freesound.org/s/693421/ | CC0 1.0 | hj: hj_door_breach, hj_flashbang; hj3: hj_boom |
| "Kicking/Forcing/Breaking Wooden Door", qubodup | https://freesound.org/s/160213/ | CC0 1.0 | hj: hj_door_breach |
| "Flashbang", modusmogulus | https://freesound.org/s/737326/ | CC0 1.0 | hj: hj_door_breach, hj_flashbang; hj2: hj_loud |
| "Key Locking and Unlocking Door", qubodup | https://freesound.org/s/192057/ | CC-BY 3.0 | hj2: hj_lockpick |
| "Unlocking Door Lock", qubodup | https://freesound.org/s/160215/ | CC0 1.0 | hj: hj_lock_open |
| "Door_Unlocking.wav", IPaddeh | https://freesound.org/s/422852/ | CC0 1.0 | hj: hj_lock_open |
| "Blip 5", deleted_user_2906614 | https://freesound.org/s/262861/ | CC0 1.0 | hj: hj_keycard, hj_cam_loop |
| "door metal heavy push bar beep open close with security deadbolt unlock click3 +tone.flac", kyles | https://freesound.org/s/453966/ | CC0 1.0 | hj: hj_keycard |
| "Access Denied.wav", LilMati | https://freesound.org/s/489486/ | CC0 1.0 | hj: hj_keycard_deny |
| "Vault 2", lezaarth | https://freesound.org/s/445099/ | CC0 1.0 | hj2: hj_vault_open |
| "Closing large metal door-002", AudioPapkin | https://freesound.org/s/814977/ | CC0 1.0 | hj2: hj_vault_open |
| "small-metal-hit-13.wav", newagesoup | https://freesound.org/s/337874/ | CC0 1.0 | hj2: hj_vault_open |
| "JailDoorClose.wav", TurtleLG | https://freesound.org/s/80449/ | CC0 1.0 | hj: hj_gate |
| "Bag Zipper", OwlStorm | https://freesound.org/s/212180/ | CC0 1.0 | hj: hj_bag_zip |
| "HAULAGE", magnuswaker | https://freesound.org/s/697827/ | CC0 1.0 | hj: hj_bag_pick, hj_bag_land |
| "Bag Rustle.wav", binxa | https://freesound.org/s/595827/ | CC0 1.0 | hj: hj_bag_pick |
| "FX - Swoosh - Low Pitch", bolkmar | https://freesound.org/s/475135/ | CC0 1.0 | hj: hj_bag_throw |
| "Large duffel bag drop", vintage2005 | https://freesound.org/s/438988/ | CC0 1.0 | hj: hj_bag_land |
| "paper money sound", florianreichelt | https://freesound.org/s/447458/ | CC0 1.0 | hj: hj_cash_grab |
| "Cable tie zipping", JonCon_Library | https://freesound.org/s/487524/ | CC0 1.0 | hj: hj_zip_tie |
| "gloves latex rubber snap.flac", kyles | https://freesound.org/s/637585/ | CC0 1.0 | hj: hj_mask_on |
| "PagerBeeps.wav", snardin42 | https://freesound.org/s/72561/ | CC0 1.0 | hj2: hj_pager |
| "Motorola PTT.mp3", areniporgen | https://freesound.org/s/692588/ | CC-BY 4.0 | hj: hj_radio_in |
| "Walkie-talkie end of transmission", LukaCafuka | https://freesound.org/s/760245/ | CC0 1.0 | hj: hj_radio_out |
| "End radio transmission", ReadeOnly | https://freesound.org/s/47646/ | CC0 1.0 | hj: hj_radio_out |
| "Kill Switch (Large Breaker Switch) .WAV", EchoCinematics | https://freesound.org/s/131599/ | CC0 1.0 | hj2: hj_power_down |
| "Big Switch Off with Hum", Qvantor | https://freesound.org/s/886834/ | CC0 1.0 | hj2: hj_power_down |
| "Nuclear Alarm", Qvantor | https://freesound.org/s/882935/ | CC0 1.0 | hj4: hj_horn |
| "Police Siren", TitanKaempfer | https://freesound.org/s/746302/ | CC0 1.0 | hj2: hj_siren |
| "Police Sirens(far).wav", Crowbar20 | https://freesound.org/s/400071/ | CC0 1.0 | hj2: hj_siren_far |
| "UH‑60 Black Hawk Helicopter Hover Loop 1", qubodup | https://freesound.org/s/854493/ | CC0 1.0 | hj2: hj_heli |
| "Megaphone feedback.wav", deleted_user_2104797 | https://freesound.org/s/326071/ | CC0 1.0 | hj2: hj_megaphone_squeal |
| "Firecracker Explosion", unfa | https://freesound.org/s/609588/ | CC0 1.0 | hj: hj_flashbang, hj_smoke_pop |
| "gasExplosion.wav", Zabuhailo | https://freesound.org/s/145400/ | CC0 1.0 | hj: hj_smoke_pop |
| "Gas Grenade.wav", Themiwa100 | https://freesound.org/s/551429/ | CC0 1.0 | hj: hj_smoke_pop |
| "Ford 115 T350 - Side door sliding shut (from interrior)", Sadiquecat | https://freesound.org/s/819037/ | CC0 1.0 | hj: hj_van_door |
| "Van Engine Start then Idle", joeffl | https://freesound.org/s/842194/ | CC0 1.0 | hj2: hj_van_start |
| "engine idle van diesel exhaust CBC microwave truck side4 nearby.flac", kyles | https://freesound.org/s/453995/ | CC0 1.0 | hj2: hj_van_idle |
| "drive_away_FORD_TRANSIT_AMBULANCE.wav", gladkiy | https://freesound.org/s/332386/ | CC0 1.0 | hj2: hj_van_away |
| "Velcro_Rip.aif", kbnevel | https://freesound.org/s/119862/ | CC0 1.0 | hj: hj_revive |
| "Pill Bottle, Shaking", AudioWay | https://freesound.org/s/460153/ | CC0 1.0 | hj: hj_revive |
| "hj_ping (made for this game, not a recording)", the game's authors | tools/heist/snd/synth.py | CC0 1.0 | hj: hj_ping |
| "hj_detect (made for this game, not a recording)", the game's authors | tools/heist/snd/synth.py | CC0 1.0 | hj2: hj_detect |
| "Suspense Sting Cellos", Qvantor | https://freesound.org/s/879275/ | CC0 1.0 | hj2: hj_alert |
| "Cinematic Low Pitch Impact", Jofae | https://freesound.org/s/408141/ | CC0 1.0 | hj2: hj_loud |
| "Distant Explosion", Qvantor | https://freesound.org/s/879283/ | CC0 1.0 | hj2: hj_loud |
| "hj_win (made for this game, not a recording)", the game's authors | tools/heist/snd/synth.py | CC0 1.0 | hj2: hj_win |
| "hj_fail (made for this game, not a recording)", the game's authors | tools/heist/snd/synth.py | CC0 1.0 | hj2: hj_fail |
| "City_Garage_ventilation_system.wav", Lydmakeren | https://freesound.org/s/510475/ | CC0 1.0 | hj2: hj_amb_in |
| "070916 Machine room transformer hum 1.wav", thaighaudio | https://freesound.org/s/349688/ | CC0 1.0 | hj2: hj_amb_in, hj_amb_safe |
| "Exterior Night Rain - Concrete, Sirens, Urban", SecureSubset | https://freesound.org/s/797659/ | CC0 1.0 | hj2: hj_amb_out |
| "ambience, garage, parking, city, Moscow", AlexanderChe | https://freesound.org/s/362946/ | CC0 1.0 | hj2: hj_amb_safe |
| "Chair falling21100214.wav", werrie.f_ | https://freesound.org/s/594503/ | CC0 1.0 | hj3: hj_fall_wood |
| "Trash can falling", Nestra | https://freesound.org/s/498434/ | CC0 1.0 | hj3: hj_fall_metal |
| "Breaking a glass bottle", dasebr | https://freesound.org/s/212698/ | CC0 1.0 | hj3: hj_bottle |
| "large explosion 1", V-ktor | https://freesound.org/s/482993/ | CC0 1.0 | hj3: hj_boom |
| "Explosion 1.wav", Deganoth | https://freesound.org/s/165911/ | CC0 1.0 | hj3: hj_boom |
| "gun_9mm_5m_left_side_m10.wav", johanwestling | https://freesound.org/s/377787/ | CC0 1.0 | hjg: hj_g17 |
| "Glock 19X", areniporgen | https://freesound.org/s/828786/ | CC0 1.0 | hjg: hj_g17, hj_mp5 |
| "Short Barrel AK 47 Firing", dwightsabeast | https://freesound.org/s/553848/ | CC-BY 3.0 | hjg: hj_g17, hj_1911, hj_mp5, hj_870, hj_m4, hj_akm, hj_sniper, hj_g17_s, hj_1911_s, hj_mp5_s, hj_m4_s, hj_akm_s |
| "Magnum Research Desert Eagle", areniporgen | https://freesound.org/s/712310/ | CC0 1.0 | hjg: hj_1911 |
| "desert_eagle2.wav", gezortenplotz | https://freesound.org/s/19515/ | CC-BY 3.0 | hjg: hj_1911, hj_far_pistol |
| "[RAW] MP5 Shoot (16) Auto Mag Dump.wav", smill.and.welson | https://freesound.org/s/698853/ | CC-BY 4.0 | hjg: hj_mp5 |
| "[SEMI-RAW] MP5 Shoot (5) Single.wav", smill.and.welson | https://freesound.org/s/698869/ | CC-BY 4.0 | hjg: hj_mp5 |
| "Shot Gun - 12 Gauge- Fire Four Shots Quickly", mrrap4food | https://freesound.org/s/619041/ | CC0 1.0 | hjg: hj_870 |
| "SPAS-12", duesto | https://freesound.org/s/156904/ | CC0 1.0 | hjg: hj_870 |
| "Shotgun Shots.flac", qubodup | https://freesound.org/s/184418/ | CC0 1.0 | hjg: hj_870 |
| "20 gauge shotgun gunshot", michorvath | https://freesound.org/s/427595/ | CC0 1.0 | hjg: hj_870, hj_tail_out_s |
| "Colt M4A1 SOCOM", areniporgen | https://freesound.org/s/737569/ | CC0 1.0 | hjg: hj_m4, hj_tail_out_p, hj_tail_out_r, hj_tail_out_s |
| "Colt Model 733, Exterior close", areniporgen | https://freesound.org/s/704511/ | CC0 1.0 | hjg: hj_m4 |
| "AR15 pistol shot", michorvath | https://freesound.org/s/427598/ | CC0 1.0 | hjg: hj_m4 |
| "AR15 rifle shot", michorvath | https://freesound.org/s/427596/ | CC0 1.0 | hjg: hj_m4, hj_akm, hj_tail_out_p, hj_tail_out_r |
| "Rifle Gun Shot AK47. close recording in a shooting range.", felix.blume | https://freesound.org/s/136399/ | CC0 1.0 | hjg: hj_akm |
| "AK-74U", duesto | https://freesound.org/s/157900/ | CC-BY 3.0 | hjg: hj_akm |
| "308_rifle_02.wav", gezortenplotz | https://freesound.org/s/43756/ | CC-BY 3.0 | hjg: hj_sniper |
| "Sniper Shot Echoey", qubodup | https://freesound.org/s/815476/ | CC0 1.0 | hjg: hj_sniper |
| "Glock 19 Handgun Pistol Slide Cocking Sounds", jackthemurray | https://freesound.org/s/393734/ | CC0 1.0 | hjg: hj_me_g17, hj_rb_g17, hj_rf_g17 |
| "1911 .45 Inserting Magazine Chambering Round.wav", shelbyshark | https://freesound.org/s/508242/ | CC0 1.0 | hjg: hj_me_1911, hj_in_m1911, hj_rb_m1911, hj_rf_m1911 |
| "MP5 Bolt Slap (2).ogg", smill.and.welson | https://freesound.org/s/698834/ | CC-BY 4.0 | hjg: hj_me_mp5, hj_rf_mp5 |
| "AR15 Various Sounds", wadaltmon | https://freesound.org/s/263513/ | CC0 1.0 | hjg: hj_me_m4, hj_rb_mp5, hj_out_m4, hj_in_m4, hj_rb_m4, hj_rf_m4 |
| "AK47_RELOAD_96kHz-24bit.wav", ermfilm | https://freesound.org/s/162535/ | CC-BY 4.0 | hjg: hj_me_akm, hj_out_akm, hj_in_akm, hj_rf_akm |
| "SIG Sauer P226 (Suppressed)", areniporgen | https://freesound.org/s/828790/ | CC0 1.0 | hjg: hj_g17_s, hj_mp5_s |
| "92FS- Suppressed Gunshot", Astronaut77890 | https://freesound.org/s/714331/ | CC-BY 4.0 | hjg: hj_g17_s |
| "Springfield Armory 1911 Operator (Suppressed)", areniporgen | https://freesound.org/s/827945/ | CC0 1.0 | hjg: hj_1911_s |
| "1911- Suppressed Gunshot", Astronaut77890 | https://freesound.org/s/714330/ | CC-BY 4.0 | hjg: hj_1911_s |
| "Silenced Sniper Rifle.flac", qubodup | https://freesound.org/s/182815/ | CC0 1.0 | hjg: hj_m4_s, hj_akm_s |
| "MP5 submachine gun down the block.aif", Franki-01234 | https://freesound.org/s/201672/ | CC0 1.0 | hjg: hj_far_smg |
| "AK47 down the block.aif", Franki-01234 | https://freesound.org/s/201669/ | CC0 1.0 | hjg: hj_far_rifle |
| "AR15 rifle shot from 50 yards away", michorvath | https://freesound.org/s/427597/ | CC0 1.0 | hjg: hj_far_rifle |
| "glock17_02.wav", gezortenplotz | https://freesound.org/s/34982/ | CC-BY 3.0 | hjg: hj_far_pistol |
| "6 distant shotgun reports with echo outdoors", moto_harmony | https://freesound.org/s/347225/ | CC-BY 4.0 | hjg: hj_far_shotgun |
| "shotgun targetside.mp3", cedarstudios | https://freesound.org/s/148841/ | CC0 1.0 | hjg: hj_far_shotgun, hj_tail_out_s |
| "Small pistol gunshot indoors", acidsnowflake | https://freesound.org/s/402789/ | CC0 1.0 | hjg: hj_tail_in_p |
| "Pocket Pistol gunshot 2 (indoor)", mahecic | https://freesound.org/s/803495/ | CC0 1.0 | hjg: hj_tail_in_p |
| "Kalashnikov 1 (indoor)", mahecic | https://freesound.org/s/812210/ | CC0 1.0 | hjg: hj_tail_in_r |
| "Kalashnikov 2 (indoor)", mahecic | https://freesound.org/s/812211/ | CC0 1.0 | hjg: hj_tail_in_r, hj_tail_in_s |
| "AK47 and various other gunshots at indoor shooting range", acidsnowflake | https://freesound.org/s/402791/ | CC0 1.0 | hjg: hj_tail_in_r, hj_tail_in_s |
| "AK47 Fire into Street.aif", Franki-01234 | https://freesound.org/s/201670/ | CC0 1.0 | hjg: hj_tail_out_p, hj_tail_out_r |
| "M16 burst in street.aif", Franki-01234 | https://freesound.org/s/201668/ | CC0 1.0 | hjg: hj_tail_out_r |
| "Glock17_Magazine", Stoniac | https://freesound.org/s/842729/ | CC0 1.0 | hjg: hj_out_g17, hj_in_g17, hj_out_m1911 |
| "Pistol - Glock 17 Handling", Benthran | https://freesound.org/s/880542/ | CC0 1.0 | hjg: hj_rf_g17, hj_dry |
| "G3 Mag Out (2) [Raw]", smill.and.welson | https://freesound.org/s/858729/ | CC-BY 4.0 | hjg: hj_out_mp5 |
| "AR15 M4 Gun Hardware Magazine Movement Sounds", jackthemurray | https://freesound.org/s/393732/ | CC0 1.0 | hjg: hj_in_mp5 |
| "AK-47 Assault Rifle being unloaded and reloaded", serøutōnin--deprivəd | https://freesound.org/s/674742/ | CC0 1.0 | hjg: hj_in_akm |
| "AK 47 Action Rack 4.wav", dwightsabeast | https://freesound.org/s/543597/ | CC-BY 3.0 | hjg: hj_rb_akm, hj_rf_akm |
| "Remington 870 12 gauge shotgun pump racking cha chock", TotallyPhilip | https://freesound.org/s/755495/ | CC0 1.0 | hjg: hj_pump_a, hj_pump_b |
| "A SPAS 12 shotgun being loaded with 3 shells and cocked", serøutōnin--deprivəd | https://freesound.org/s/882671/ | CC0 1.0 | hjg: hj_shell_in |
| "Supermoto Polish Championship - May 2025 - vol.12 - Racing Circuit Slomczyn", lapuafox | https://freesound.org/s/815156/ | CC0 1.0 | kart: eng_hi |
| "motorbike hornet 600 onboard.clip 0005.N3.F.wav", martian | https://freesound.org/s/181161/ | CC0 1.0 | kart: eng_lo, eng_mid, eng_off |
| "Motorcycle - Benelli", Vrymaa | https://freesound.org/s/737778/ | CC0 1.0 | kart: eng_idle |
| "Chrysler LHS tire squeal 04 (04-25-2009).wav", audible-edge | https://freesound.org/s/71739/ | CC0 1.0 | kart: squeal |
| "rumble strip exit 41.wav", bsumusictech | https://freesound.org/s/62652/ | CC0 1.0 | kart: kerb |
| "Tires on Gravel Road 1", OBXJohn | https://freesound.org/s/251661/ | CC0 1.0 | kart: gravel |
| "Wind-inside car-091007.wav", ra_gun | https://freesound.org/s/82267/ | CC0 1.0 | kart: wind |
| "S023_Metal_Rail_Scrape_Mono.wav", Pól | https://freesound.org/s/385939/ | CC0 1.0 | kart: scrape |
| "car pass by - afterfire crackle-tune crackle map anti-lag street - Chr. Huygensweg ‘s-Hertogenbosch -Netherlands 1025 am 261002_00036", klankbeeld | https://freesound.org/s/873008/ | CC-BY 4.0 | kpop: pop, crackle |
| "Firecracker", j1987 | https://freesound.org/s/140711/ | CC0 1.0 | kpop: pop, crackle |
| "firecrackers.wav", sbarncar | https://freesound.org/s/121557/ | CC0 1.0 | kpop: pop, crackle |
| "Car Antilag (No cleanup, 32float)", modusmogulus | https://freesound.org/s/797835/ | CC0 1.0 | kpop: pop, crackle |
| "Fast Collision", qubodup | https://freesound.org/s/332056/ | CC0 1.0 | kart: hit |
| "Collision", qubodup | https://freesound.org/s/332058/ | CC0 1.0 | kart: hit |
| "Impact on metal", JoMungus | https://freesound.org/s/726486/ | CC0 1.0 | kart: hit |
| "Car Crash", squareal | https://freesound.org/s/237375/ | CC0 1.0 | kart: crunch |
| "Crowd Cheer", FoolBoyMedia | https://freesound.org/s/397434/ | CC0 1.0 | kart: roar |
| "Dirt drag", C-V | https://freesound.org/s/813533/ | CC0 1.0 | pb: slide_turf |
| "Falling In Dirt.wav", FocusBay | https://freesound.org/s/210867/ | CC0 1.0 | pb: slide_turf |
| "Paintball Gun Shots.wav", Arq1998 | https://freesound.org/s/408274/ | CC0 1.0 | pb: marker, marker_far |
| "air_nailer_single_shot_1.wav", reg7783 | https://freesound.org/s/131304/ | CC0 1.0 | pb: marker |
| "splats.wav", FreqMan | https://freesound.org/s/42962/ | CC-BY 4.0 | pb: splat, splat_wall |
| "squishes.wav", Cheddrock | https://freesound.org/s/412919/ | CC0 1.0 | pb: splat, hit_me |
| "Airsoft Bullet Impact", Benjamin152 | https://freesound.org/s/445110/ | CC-BY 3.0 | pb: splat_wall |
| "Wet Splat 2.mp3", nebulasnails | https://freesound.org/s/495117/ | CC0 1.0 | pb: splat_wall |
| "Clothed Body Hit 1 .wav", Flem0527 | https://freesound.org/s/629977/ | CC0 1.0 | pb: hit_me |
| "Hit_Impact", gulfstreamav | https://freesound.org/s/842508/ | CC0 1.0 | pb: hit_me |
| "Body Wall Impact.wav", jawbutch | https://freesound.org/s/344402/ | CC0 1.0 | pb: hit_me |
| "Shirt Whoosh 1.wav", saturdaysoundguy | https://freesound.org/s/391448/ | CC0 1.0 | pb: whizz |
| "paintball gun reload recorded sound Kevin Williams", 231189 | https://freesound.org/s/708619/ | CC0 1.0 | pb: dry, reload, hopper |
| "Marbles_Palstic bowl (dropped).wav", KaleidacousticsAudio | https://freesound.org/s/628998/ | CC0 1.0 | pb: reload, hopper |
| "Velcro Pull 01", Rudmer_Rotteveel | https://freesound.org/s/536231/ | CC0 1.0 | pb: mask |
| "Velcro", WeeJee_vdH | https://freesound.org/s/267713/ | CC0 1.0 | pb: mask |
| "Airhorn", jacksonacademyashmore | https://freesound.org/s/414208/ | CC0 1.0 | pb: airhorn |
| "Industrial Air Horn", mcpable | https://freesound.org/s/131930/ | CC0 1.0 | pb: airhorn |
| "Referee whistle blow, gymnasium.wav", SpliceSound | https://freesound.org/s/218318/ | CC0 1.0 | pb: whistle |
| "Coach whistle", Chaos-Kid | https://freesound.org/s/817398/ | CC0 1.0 | pb: whistle |
| "referee_whistle_01.wav", joedeshon | https://freesound.org/s/78508/ | CC-BY 4.0 | pb: whistle |
| "small crowd cheering", HowardV | https://freesound.org/s/264377/ | CC0 1.0 | pb: cheer |
| "cheering and clapping crowd 1", AlaskaRobotics | https://freesound.org/s/221568/ | CC0 1.0 | pb: cheer |
| "cheering and clapping crowd 2", AlaskaRobotics | https://freesound.org/s/221567/ | CC0 1.0 | pb: cheer |
| "beep.wav", jeckkech | https://freesound.org/s/391650/ | CC0 1.0 | pb: beep |
| "Arcade button presses", Sadiquecat | https://freesound.org/s/737421/ | CC0 1.0 | slots: press |
| "slot machine reels sound.m4a", aghirlandaio | https://freesound.org/s/415074/ | CC0 1.0 | slots: reel |
| "Briefcase latches.wav", Scottrex05 | https://freesound.org/s/593478/ | CC0 1.0 | slots: stop |
| "Tape Deck Buttons and Switches", Nekkowe | https://freesound.org/s/403247/ | CC0 1.0 | slots: stop |
| "ChangeMachine", jinkybat | https://freesound.org/s/877551/ | CC0 1.0 | slots: payout |
| "SlotLoadedCoinTray.wav", LampEight | https://freesound.org/s/177985/ | CC0 1.0 | slots: payout |
| "slot machine payout.wav", jack126guy | https://freesound.org/s/361346/ | CC0 1.0 | slots: payout |
| "Twin Bell Alarm Clock Continuous Ringing", cryptidcat | https://freesound.org/s/743963/ | CC0 1.0 | slots: bell |
| "Peliautomaatti, Yksikätinen rosvo / Old slot machine, game, mechanical One armed bandit from the 1970s (Aristocrat Olympia), playing sounds, big win, jackpot, jingle, coins fall into a metal cup, coins tinkle", YleArkisto | https://freesound.org/s/316887/ | CC-BY 4.0 | slots: amb |
| "GAMECas-Blue Snowball Microphone, CU_Slot Machine, Antique, Lever Pulls_Nicholas Judy_TDC", designerschoice | https://freesound.org/s/808161/ | CC-BY 4.0 | slots: amb |
| "[ MPooman ] Casino Chip Sounds (SE479) (High Quality)", MPooman | https://freesound.org/s/667567/ | CC0 1.0 | table: chip_lay, chip_toss |
| "Poker Chips Handling", Flip_Book | https://freesound.org/s/850377/ | CC0 1.0 | table: chip_stack, chip_pay |
| "casino chips.wav", reg7783 | https://freesound.org/s/633997/ | CC0 1.0 | table: chip_rake, chip_push |
| "AllInPushChips.wav", Joma86 | https://freesound.org/s/532861/ | CC0 1.0 | table: chip_push |
| "AllInPushChips2.wav", Joma86 | https://freesound.org/s/532860/ | CC0 1.0 | table: chip_push |
| "Playing cards - Shuffling deck & deal", Vrymaa | https://freesound.org/s/734631/ | CC0 1.0 | table: card_deal, card_gather |
| "Playing cards on a wooden table", snuq | https://freesound.org/s/564128/ | CC0 1.0 | table: card_flip |
| "cards riffle shuffle.wav", 5ro4 | https://freesound.org/s/611107/ | CC0 1.0 | table: card_shuffle |
| "Rolling Dice", SoundBiterSFX | https://freesound.org/s/730909/ | CC0 1.0 | table: dice_shake, dice_throw |
| "Ruletti / Roulette, a few rolls, close sound", YleArkisto | https://freesound.org/s/280200/ | CC-BY 4.0 | table: roul_spin, roul_drop |
| "GAMECas-Samsung Galaxy Smartphone, CU_Spin To Win Wheel_Nicholas Judy_TDC", designerschoice | https://freesound.org/s/808132/ | CC-BY 4.0 | table: wheel_tick |
| "Marble Impact", Ryanz-Official | https://freesound.org/s/639754/ | CC0 1.0 | games: peg |
| "billiard ball clack", Za-Games | https://freesound.org/s/539854/ | CC0 1.0 | games: pool_hit |
| "SPRTIndor_Billiard Cue Ball Strike 01_KVV AUDIO_FREE", KVV_Audio | https://freesound.org/s/830221/ | CC-BY 4.0 | games: pool_hit, pool_cue |
| "SPRTIndor-BILLIARDS_Dropping Ball In Pocket 01_KVV AUDIO_FREE", KVV_Audio | https://freesound.org/s/851090/ | CC-BY 4.0 | games: pool_pocket |
| "service bell ring", AlaskaRobotics | https://freesound.org/s/221515/ | CC0 1.0 | games: bell_desk |
| "ding 3.wav", organicmanpl | https://freesound.org/s/149268/ | CC0 1.0 | games: bell_desk |
| "GLASImpt_Glass Clink 03_KVV AUDIO_FREE", KVV_Audio | https://freesound.org/s/859218/ | CC-BY 4.0 | games: gem |
| "Big Explosion", qubodup | https://freesound.org/s/741173/ | CC0 1.0 | games: boom, crash_bust |
| "R14-05-Horses Gallop By.wav", craigsmith | https://freesound.org/s/479742/ | CC0 1.0 | games: horse_gallop |
| "G39-09-Boxing Fight Bell.wav", craigsmith | https://freesound.org/s/438626/ | CC0 1.0 | games: gate_bell |
| "Orbital Rocket Exhaust Close", ImAFoley | https://freesound.org/s/617902/ | CC0 1.0 | games: crash_up |
| "Fall debris (crash)", xkeril | https://freesound.org/s/703248/ | CC0 1.0 | games: crash_bust |
| "130111 light switches, clicks, dimmer slides, hotel London ON", TRP | https://freesound.org/s/713997/ | CC0 1.0 | ui: btn |
| "Tape Deck Buttons and Switches", Nekkowe | https://freesound.org/s/403247/ | CC0 1.0 | ui: btn2 |
| "Book - medium-sized, leather cover, flipping through, slamming shut.wav", jodybruchon | https://freesound.org/s/433862/ | CC0 1.0 | ui: page |
| "Opening/closing a wooden drawer", fleurescence | https://freesound.org/s/573154/ | CC0 1.0 | ui: open |
| "Opening/closing a wooden drawer", fleurescence | https://freesound.org/s/573159/ | CC0 1.0 | ui: open |
| "Opening/closing a wooden drawer", fleurescence | https://freesound.org/s/573161/ | CC0 1.0 | ui: close |
| "Opening/closing a wooden drawer", fleurescence | https://freesound.org/s/573162/ | CC0 1.0 | ui: close |
| "CoinDrop8.wav", NickMorris | https://freesound.org/s/184744/ | CC0 1.0 | ui: coin |
| "Single Coin Drop", mokasza | https://freesound.org/s/810185/ | CC-BY 4.0 | ui: coin |
| "Coin Interaction", andersmmg | https://freesound.org/s/522077/ | CC-BY 4.0 | ui: coin |
| "Briefcase Latch close.wav", bcginn | https://freesound.org/s/185715/ | CC0 1.0 | ui: latch |
| "briefcase latch open close click.wav", rsellick | https://freesound.org/s/545521/ | CC0 1.0 | ui: latch |
| "SFX - various briefcase latch sounds", blouhond | https://freesound.org/s/440710/ | CC-BY 4.0 | ui: lid |
| "snare - Premier Artist Maple - loose - buzz roll x3.wav", bigjoedrummer | https://freesound.org/s/111653/ | CC0 1.0 | win: drumroll |
| "small group applauding (48/24)", neilraouf | https://freesound.org/s/484513/ | CC0 1.0 | win: applause |
| "Applause 1.mp3", bowlingballout | https://freesound.org/s/481646/ | CC0 1.0 | win: applause |
| "Voice_Crowd_Small_Expression_Applause_Cheer_Stereo", Nox_Sound | https://freesound.org/s/752709/ | CC0 1.0 | win: cheers |
| "Small Auditorium Crowd Applause and Cheering", ElevatorFan2020 | https://freesound.org/s/859009/ | CC0 1.0 | win: cheers |
| "Coins Being Poured", TheWoodlandNomad | https://freesound.org/s/363089/ | CC0 1.0 | win: coins |
| "ChangeMachine", jinkybat | https://freesound.org/s/877551/ | CC0 1.0 | win: coins |
| "FootstepsCarpet.wav", MindlessTrails | https://freesound.org/s/509534/ | CC0 1.0 | walk: step_carpet |
| "steps on marble", StarSoundzzz | https://freesound.org/s/878006/ | CC0 1.0 | walk: step_marble |
| "Shoe footsteps on Wood.wav", Noted451 | https://freesound.org/s/582202/ | CC0 1.0 | walk: step_wood |
| "WetFootsteps.wav", sqeeeek | https://freesound.org/s/326543/ | CC0 1.0 | walk: step_wet |
| "ConcreteFootsteps.wav", JamGrif | https://freesound.org/s/554380/ | CC0 1.0 | walk: step_concrete |
| "land_linoleum.wav", Mihacappy | https://freesound.org/s/880998/ | CC0 1.0 | walk: land |
| "Wooden door 1, opening and closing with different speeds and articulations", Pfannkuchn | https://freesound.org/s/342873/ | CC0 1.0 | walk: door_open, door_close |
| "stairwell door-panic bar and slam.wav", klangfabrik | https://freesound.org/s/341176/ | CC0 1.0 | walk: door_metal |
| "Sink Faucet Running", JacksonML | https://freesound.org/s/336368/ | CC0 1.0 | walk: sink |
| "Toilet Flush 2.wav", lighteningjimmy88 | https://freesound.org/s/485562/ | CC0 1.0 | walk: flush |
| "Hand-Dryer.wav", chebere1001 | https://freesound.org/s/153386/ | CC0 1.0 | walk: dryer |
| "Foley_Cloth_Movement_Jacket_96khz.wav", Nox_Sound | https://freesound.org/s/555307/ | CC0 1.0 | walk: cloth |
| "Chair Scrape", bangcorrupt | https://freesound.org/s/832998/ | CC0 1.0 | walk: chair |
| "Pouring drink into glass.wav", speedygonzo | https://freesound.org/s/235720/ | CC0 1.0 | bar: pour |
| "Whiskey.wav", FunkApache | https://freesound.org/s/438942/ | CC0 1.0 | bar: pour |
| "Pouring Beer into Short Glass 170428_1478.wav", megashroom | https://freesound.org/s/390335/ | CC0 1.0 | bar: pour_fizz |
| "soda in ice.wav", makemebad | https://freesound.org/s/95741/ | CC0 1.0 | bar: pour_fizz |
| "Food-and-drink, misc, mixing-drink, cocktail, cocktail-shaker. ice, liquid, metal 02", Oldome | https://freesound.org/s/870391/ | CC0 1.0 | bar: shaker |
| "Food-and-drink, misc, mixing-drink, cocktail, cocktail-shaker. ice, liquid, metal 01", Oldome | https://freesound.org/s/870390/ | CC0 1.0 | bar: shaker |
| "Ice Cubes Dropped in a Glass.aif", ftpalad | https://freesound.org/s/119917/ | CC0 1.0 | bar: ice |
| "Open or Uncork Champagne Bottle 2", Centraca | https://freesound.org/s/818931/ | CC0 1.0 | bar: cork |
| "Open or Uncork Champagne Bottle 1", Centraca | https://freesound.org/s/818930/ | CC0 1.0 | bar: cork |
| "Popping the cork off a champagne bottle: Loud pop, light bubbles. Slight reverb tail. Recorded with ZoomH6, with Rifle Microphone, a compressor was used to ensure no clipping.", Kate_is_yellow | https://freesound.org/s/708201/ | CC0 1.0 | bar: cork |
| "Open A Guiness Can", balloonhead | https://freesound.org/s/411216/ | CC0 1.0 | bar: can |
| "open_can2.wav", fuzzpapi | https://freesound.org/s/147342/ | CC0 1.0 | bar: can |
| "Opening Beer Bottle Cap Opener", qubodup | https://freesound.org/s/827555/ | CC0 1.0 | bar: cap |
| "Opening Beer Bottle 170428_1469.wav", megashroom | https://freesound.org/s/390337/ | CC0 1.0 | bar: cap |
| "Wine Glasses", Ultra-Edward | https://freesound.org/s/799584/ | CC0 1.0 | bar: clink |
| "Glass cup pick up put down on wood table.wav", SpliceSound | https://freesound.org/s/218333/ | CC0 1.0 | bar: glass_down |
| "Sip - man", 14G_Panska_Kaminkova_A | https://freesound.org/s/419994/ | CC0 1.0 | bar: sip |
| "Sipping Drink", Sheyvan | https://freesound.org/s/471078/ | CC0 1.0 | bar: sip |
| "Sipping Drink", VPP_2015 | https://freesound.org/s/411973/ | CC0 1.0 | bar: sip |
| "Drink_Gulp.mp3", Defaultv | https://freesound.org/s/534336/ | CC0 1.0 | bar: gulp |
| "Gulp - Hard Swallow", magnuswaker | https://freesound.org/s/531755/ | CC0 1.0 | bar: gulp |
| "heavy_swallow.wav", Mikes-MultiMedia | https://freesound.org/s/368711/ | CC0 1.0 | bar: gulp |
| "zippo_light_5shots.wav", vibe_crc | https://freesound.org/s/47988/ | CC0 1.0 | bar: lighter |
| "Match strike 03", scalywhale | https://freesound.org/s/423811/ | CC0 1.0 | bar: match |
| "Match strike, light up cigarette, exhale.wav", AldebaranCW | https://freesound.org/s/453082/ | CC0 1.0 | bar: match |
| "Smoke Exhale Blow Humdrum", petercornell | https://freesound.org/s/837240/ | CC0 1.0 | bar: puff |
| "Hookah bubling.wav", oresamp | https://freesound.org/s/417603/ | CC0 1.0 | bar: bubble |
| "The Best Burp Sample On The Internet", scooterfort | https://freesound.org/s/570266/ | CC0 1.0 | bar: burp |
| "a burp from a man", Belizarius | https://freesound.org/s/869302/ | CC0 1.0 | bar: burp |
| "Hiccups", 9voltfan | https://freesound.org/s/776025/ | CC0 1.0 | bar: hic |
| "blender", misternormmedia | https://freesound.org/s/742317/ | CC0 1.0 | bar: blender |
| "Big Maraca OS 1", Sadiquecat | https://freesound.org/s/792505/ | CC0 1.0 | bar: maraca |
| "Single-maraca-shake.wav", hollandm | https://freesound.org/s/692810/ | CC0 1.0 | bar: maraca |
| "whoosh_short_mid.wav", DJT4NN3R | https://freesound.org/s/449996/ | CC0 1.0 | bar: whoosh |
| "Shirt Whoosh 1.wav", saturdaysoundguy | https://freesound.org/s/391448/ | CC0 1.0 | bar: whoosh |
| "Tesla Tower Zap - Electric Zap Short - Game SFX", el_boss | https://freesound.org/s/853286/ | CC0 1.0 | bar: zap |
| "Spark", elliott.klein | https://freesound.org/s/189630/ | CC0 1.0 | bar: zap |
| "ELECArc_Sparking Electricity Bed", harrisonlace | https://freesound.org/s/871766/ | CC0 1.0 | bar: zap |
| "MONO beach waves pebbles-008.wav", krnfa | https://freesound.org/s/663014/ | CC0 1.0 | bar: wave |
| "Frog croaking sound effect", betterchinese | https://freesound.org/s/354132/ | CC0 1.0 | bar: croak |
| "Birds Chirping 02", swiftoid | https://freesound.org/s/182502/ | CC0 1.0 | bar: birds |
| "Thunder Clap", DaniloSFX | https://freesound.org/s/672776/ | CC0 1.0 | bar: thunder |
| "Stomp", dilly_deelin | https://freesound.org/s/784295/ | CC0 1.0 | bar: stomp |
| "Balloon Pop", little_dog4000 | https://freesound.org/s/478764/ | CC0 1.0 | bar: balloon |
| "Balloon Pop.mp3", brownsugargal | https://freesound.org/s/449682/ | CC0 1.0 | bar: balloon |
| "Service bell louder", Squidems | https://freesound.org/s/709925/ | CC0 1.0 | bar: bell_small |
| "BELLHand_Ringing Small Hand Bell_HvD_OwSFX", Hano_van_Dalen | https://freesound.org/s/767307/ | CC0 1.0 | bar: bell_small |
| "dollar bills flipping counting.wav", hopflog | https://freesound.org/s/40952/ | CC0 1.0 | bar: paper |
| "crowd int medium murmur convention space large cavernous.flac", kyles | https://freesound.org/s/451600/ | CC0 1.0 | amb: amb_floor, amb_arena |
| "Busy Bar Ambience", deleted_user_7146007 | https://freesound.org/s/383265/ | CC0 1.0 | amb: amb_floor |
| "Walla_Wetherspoons_The_Counting_House_Dundee_Scotland_01", SignatureSoundsOrg | https://freesound.org/s/872737/ | CC0 1.0 | amb: amb_bar |
| "crowd int medium murmur restaurant busy buffet dishes cutlery tinkling Montreal, Canada.flac", kyles | https://freesound.org/s/455727/ | CC0 1.0 | amb: amb_bar |
| "Room tone air conditioning equipment 4", mbezzola | https://freesound.org/s/652477/ | CC0 1.0 | amb: amb_room |
| "rain medium alley drippy +cars.flac", kyles | https://freesound.org/s/637779/ | CC0 1.0 | amb: amb_alley |
| "Fans at Basketball Game (Crowd)", phillyfan972 | https://freesound.org/s/412160/ | CC0 1.0 | amb: amb_arena |
| Versilian Community Sample Library (single notes and hits of real instruments; the short win and loss tunes were written for this game and put together from them), Versilian Studios (Sam Gossner) | https://github.com/sgossner/VCSL | CC0 1.0 | chime, cymbal, jackpot, tick, turn, win_l, win_m, win_s |
| VSCO 2 Community Edition (single notes and hits of real instruments; the short win and loss tunes were written for this game and put together from them), Versilian Studios (Sam Gossner) | https://github.com/sgossner/VSCO-2-CE | CC0 1.0 | jackpot, lose, win_l, win_m, win_s |
<!-- /sounds -->

## Felt & Fang cards

The 120 card pictures were painted for this game with FLUX.2 [klein] 4B by Black Forest Labs (open model, Apache License 2.0, https://huggingface.co/black-forest-labs/FLUX.2-klein-4B), run on our own machine from descriptions written for this game (`tools/cards/cards.py`), which name no artist, game or person. The model itself is not part of the game. Card names, words, rules, the metal frames (`tools/cards/frames.py`), the card design and the pack and card models (Blender, `tools/cards/models.py`) are original. The words on the wrappers use Abril Fatface and Outfit (both SIL Open Font License 1.1, from Fontsource).

## The Job: voices

- Every line (`chars/voice_hj.json`, `voice_hj2.json`: the crew, guards, police, control and civilians) is AI speech made ahead with **Qwen3-TTS** Base 1.7B
  (Apache-2.0) and checked with **faster-whisper** (MIT), by `tools/voice/heist.py`. The voices are modelled on short sentences by actors who
  recorded for the open **CREMA-D** collection (speakers 1084, 1069, 1082, 1064, 1044, 1033, 1009, 1057 and 1062): H. Cao, D. G. Cooper,
  M. K. Keutmann, R. C. Gur, A. Nenkova, R. Verma (github.com/CheyneyComputerScience/CREMA-D), Open Database License 1.0, contents DbCL 1.0.
  The actors never said these lines and are not connected with this game.

## The Job: relief and surface grain
- `chars/hj/*_n2.jpg`, `*_h.jpg`, `hk_dt.jpg`: height, slopes and close-up grain cut by `tools/heist/pbr.py` from scans by **Poly Haven** (CC0, polyhaven.com), the same surfaces the level is painted with, plus Asphalt 04.

## The Job: character gear

- Plate carrier, vests, chest rig, belts, holsters, gloves, pads, helmet, cap, balaclava (`chars/hj/gear.json`, `gear_l.json`): made for
  this game by `tools/heist/people/gear.py` from the game's own bodies (MakeHuman CC0 base, see above). No outside models or pictures.
- Its one picture (cloth and webbing tiles, word patches, badge) is drawn in code by `tools/heist/people/atlas.py`; the patch lettering
  is set in DejaVu Sans Bold (Bitstream Vera / DejaVu licence, free to use and embed). Words and badge are invented: no real force or firm.
- Stances and falls (`LFAV.hj` in `g3d/avatar.js`) are written in code; no motion capture.

## The Job: weapons, vehicles, officers and props

Models by the people below, from [Sketchfab](https://sketchfab.com) through the [Objaverse](https://objaverse.allenai.org) collection, all
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Each was changed: thinned, recoloured, relit, makers' badges and real forces'
names taken off, clothes refitted to the game's own bodies. The makers are not connected with this game and don't endorse it.

| Model | By | Used for |
|---|---|---|
| [G17 9mm Pistol](https://sketchfab.com/3d-models/b4136758508c486cadcd96c74d7882b8) | 3dvachevsky | Glock 17 |
| [Desert Eagle .50AE](https://sketchfab.com/3d-models/6df0ae09a0034540975c804a28df7037) | drcrazzie | Desert Eagle |
| [Modern Warefare M4A1](https://sketchfab.com/3d-models/167dd49ffff14d41ab11b6417f128bf1) | Nneako (nickolasa.mcintosh) | M4A1 |
| [AK-74M Assault Rifle](https://sketchfab.com/3d-models/9084c3bae8224d338103997bc3101480) | FJH | AK-74 |
| [SPAS Shotgun](https://sketchfab.com/3d-models/fea7b12a18d24b8da18d8019f82496b9) | TORI106 | SPAS-12 |
| [Aug A3 M1with Aimpoint micro T2](https://sketchfab.com/3d-models/73e9323ba9ed40bfb308babd29c68280) | lightningocelot | red dot sight on long guns |
| [Swampfox Optics Kingslayer Reflex Sight](https://sketchfab.com/3d-models/9db967daeeff464eb8cac9d1f62012a4) | ense7en | red dot sight on pistols |
| [EOTECH Vudu 1-6x24](https://sketchfab.com/3d-models/2d2f9025c2374f39a9155b7dc5f89e68) | Se_Oscar_Ya | the magnified scope |
| [fps animated carbine](https://sketchfab.com/3d-models/62977bb4c53047a185b9f3a0cdf56b87) | bumstrum | the arms and gloves, the hands and movements of the M4A1 |
| [fps AK animated](https://sketchfab.com/3d-models/b0b1bae40337449189483f6187cf7af7) | bumstrum | the hands and movements of the AK-74 |
| [fps animated smg](https://sketchfab.com/3d-models/ea3dad7478624495a5a46f40127b0579) | bumstrum | the hands and movements of the submachine gun |
| [MP5 submachinegun](https://sketchfab.com/3d-models/mp5-submachinegun-2a9ce66fe96643fc8f20927401e5054c) | Michael Karel (michaelkarel) | MP5 |
| [Attachments of M4A1 carbine](https://sketchfab.com/3d-models/42c45b925fa5413086e547ec65a9ba8c) | Namelezz404 | the laser and the foregrip |
| [AB NightVision Goggle](https://sketchfab.com/3d-models/b5e66700ecad4bcfb86d08298b66252b) | Netraraj | night vision goggles |
| [fps pistol Animated](https://sketchfab.com/3d-models/a8cdd6c2e936484aaf67e1786c8320d9) | bumstrum | the hands and movements of the Glock 17 |
| [shotgun animated](https://sketchfab.com/3d-models/226237e0f49c4f69a9fc5a78df6a236c) | bumstrum | the hands and movements of the SPAS-12 |
| [heavy pistol animated](https://sketchfab.com/3d-models/b7c78c533ced40cd986c44594b778ed6) | bumstrum | the hands and movements of the Desert Eagle |
| [Old Chevy van - Low poly model](https://sketchfab.com/3d-models/09d718c9cf72401b8534d265a06a803f) | Daniel Zhabotinsky (DanielZhabotinsky) | the crew's van |
| [Police car](https://sketchfab.com/3d-models/9166b13b6ae341f4bfc093edb71d74f4) | jeandiz (Mateusz Woliński) | the police cars |
| [Lenco BearCat G3](https://sketchfab.com/3d-models/fc9d85ead28d4756ae7bc2a44c63d731) | Stas_SayHallo | the armoured police truck |
| [SWAT operator](https://sketchfab.com/3d-models/9e82fabf26194896b5ad4a364d864eab) | jeandiz (Mateusz Woliński), with clothing pieces by ErhanMatur, Bzovius, SrGeneroso, shedmon, Albin and Mayess | SWAT and federal officers' clothes and gear |
| [PoliceMan](https://sketchfab.com/3d-models/d47bb1f61fa340588b5801cdb63812c8) | spp_animation_studio | the patrol officers' uniform |
| [Lowpoly Gold Bar](https://sketchfab.com/3d-models/03a614bbd25a41cba8306c36089901e4) | l0wpoly | gold in the vault |
| [Cash bundle](https://sketchfab.com/3d-models/19c1558f1bbb403b943f338a9a70da89) | Vincent.Corleone (Dekrayzis) | cash |
| [Locker](https://sketchfab.com/3d-models/41f55ae53fca41c3b861cebe5244b5dd) | neverfollow81 | staff lockers |
| [Safe](https://sketchfab.com/3d-models/ce94013313394bd88c40621fb99e8791) | shedmon | the old safe |
| [Suitcase Full of Money - #SuitcaseChallenge](https://sketchfab.com/3d-models/6470ac1ca16f4769b65055a461bfe57a) | mmkh | the case of money |

- The guns and sights are worked over in Blender (`tools/heist/guns/`): makers' marks off, bevels, new unwrapping, every picture baked and painted
  anew (steel, polymer, wood, wear, dirt), into `chars/hj/vm4_*.json` and `gun4_*.json`. The hands' animations are their maker's (`tools/heist/vm/`); the people's copies, the vehicles
  and the small things are `chars/hj/kit3_*.json` (`tools/heist/glb/`); the officers' clothes `chars/hj/of*` (`tools/heist/people/outfit.py`).
- The round vault door, doors, suppressors, sight mounts, cartridges, spent cases, muzzle flashes, drill, thermite, bags and tools are made for this game in code
  (`tools/heist/glb/vaultdoor.py`, `tools/heist/kit/`), their surfaces painted by `tools/heist/kit/tex.py`.
- Firearm names say which real design a model follows; no maker's logo or trademark is drawn on them. The police crest, "City of
  Bellhaven", the van's laundry firm, the vault maker and the drill's brand are invented.
- Lettering is set in Liberation Sans (SIL Open Font License 1.1) and DejaVu (Bitstream Vera / DejaVu licence).

## The Job: level

- The street, yard, salon, back rooms, vault, alley and safehouse (`chars/hj/hkw2*`, `hke2*`, `hs1*`, `hk_lp3.jpg`) are built and lit for this
  game in Blender by `tools/heist/level.py` (`lv_w.py`, `lv_e.py`, `lv_s.py`, `lvlib.py`, `hkit.py`). Walls, tables, counters, cars, racks,
  lamps, the canopy, every sign, screen, poster, felt and picture are the game's own, drawn in code; shop names and the safe's maker are invented.
- Photo surfaces and scanned things are from [Poly Haven](https://polyhaven.com), all **CC0 1.0** (no credit needed; given anyway), fetched
  by `tools/heist/fetch.py`, then recoloured, thinned and packed. Surfaces: asphalt_02, red_brick_03, concrete_pavement, walnut_veneer, plywood,
  velour_velvet, brown_leather, smooth_concrete_floor, concrete_floor_worn_001,
  painted_metal_shutter. Models: Sofa_01, sofa_02, sofa_03, Chandelier_02, bar_chair_round_01, dining_chair_02, CashRegister_01,
  classic_laptop, desk_lamp_arm_01, office_notepads, binder_notebook, book_encyclopedia_set_01, brass_vase_03, wall_clock, dartboard,
  vintage_microwave, metal_trash_can, trashbag, korean_fire_extinguisher_01, fire_hydrant, water_manhole_cover, concrete_road_barrier,
  exterior_aircon_unit, power_box_01, utility_box_01, potted_plant_01, potted_plant_02, potted_plant_04, wooden_crate_02,
  cardboard_box_01, plastic_crate_01, plastic_crate_02, metal_tool_chest, metal_toolbox, bench_vice_01, hanging_industrial_lamp,
  old_tyre, metal_jerrycan, propane_tank, oil_tin, lubricant_spray, ammo_box, adjustable_wrench, combination_wrench, cross_pein_hammer,
  pliers, screwdriver, side_table_01, vintage_suitcase. Four of them are also the loose things you can knock over (`chars/hj/loose.json`,
  `tools/heist/loose.py`); the police shield, the breaching charge, the bottles and the burnt-through floor are made in code.
- The mission's realism pass (`lvreal.py`), more from Poly Haven, all **CC0 1.0**. Surfaces: brick_wall_10, concrete_block_wall, painted_plaster_wall, floral_jacquard,
  herringbone_parquet, rubber_tiles, worn_metal_rack. Models: ArmChair_01, Barrel_01, Barrel_02, barrel_03, WetFloorSign_01, fire_alarm, hand_truck, korean_public_payphone_01,
  marble_bust_01, modular_fire_escape, ornate_mirror_01, security_camera_02, utility_box_02. The parked cars are the tracks' own (`tools/tracks/cars.py`), the slot machines the casino's
  (`tools/props/slots.py`), the paintings the casino's museum pictures (CC0, see "The pictures on the casino walls"); stains, posters and paint on walls (`chars/hj/hk_dc.jpg`,
  `tools/heist/decals.py`) are drawn in code, and the monitors' pictures (`chars/hj/hk_cam.jpg`, `tools/heist/cams.js`) are shots of the level itself.
- The safehouse (`chars/hj/hs1*`, `lv_s.py`), more from Poly Haven, all **CC0 1.0**. Surfaces: concrete_floor_damaged_01, painted_worn_brick, worn_plaster_wall,
  worn_corrugated_iron, rusty_metal_shutter, rusty_metal_04, green_metal_rust, weathered_brown_planks, denim_fabric_03, dirty_carpet. Models: Camera_01, Drill_01,
  SchoolChair_01, Television_01, television_02, binoculars, bleach_bottle, bolt_cutters_01, cassette_player, cigarette_pack, crowbar_01, drill_press_01,
  flathead_screwdriver, garden_gloves_01, industrial_pipe_lamp, industrial_wall_lamp, long_life_food, measuring_tape_01, medical_box, medical_tape,
  metal_jerrycan_green, metal_office_desk, modified_thermos, old_military_crate, pipe_wrench, plastic_broom, plastic_container, portable_generator,
  portable_searchlight, portable_welding_cart, propane_torch, ratchet_wrench, retro_multimeter, russian_food_cans_01, rusted_hacksaw, service_pistol,
  sledgehammer_01, small_oil_can_01, spray_paint_bottles, stationery_supplies, throw_pillows_01, vintage_radio_transceiver, wooden_military_crate.
  The photos on its board and the pictures on its screens (`tools/heist/den/`, `chars/hj/hs1_cam.jpg`) are shots of this game's own level and people.
- Handwriting there is drawn with Permanent Marker (Font Diner, Apache License 2.0, `tools/heist/den/hand.ttf`); only pictures of the letters ship.
- Lettering on the signs and screens is set in Inter (Rasmus Andersson, SIL Open Font License 1.1); only pictures of the letters ship.
