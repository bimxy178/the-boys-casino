# Dealer outfits: how to swap one

Each dealer's standard outfit is one settings file in this folder, named for her table:

| File | Dealer | Body it is fitted to |
|---|---|---|
| `blackjack.json` | blackjack dealer (`DEALERS[0]`) | `mh_d0` |
| `holdem.json` | hold'em dealer (`DEALERS[1]`) | `mh_d1` |
| `roulette.json` | roulette dealer (`DEALERS[2]`) | `mh_d2` |
| `baccarat.json` | baccarat dealer (`DEALERS[4]`) | `mh_d4` |
| `craps.json` | craps dealer (`DEALERS[5]`) | `mh_d5` |

The game reads `dealers/outfits/<dealer>.json` when the dealer's body loads (`ofLoad` in `g3d/avatar.js`). If the file is
missing or broken she falls back to her old painted look; `?nooutfit` in the address skips all outfit files (for comparing).

## Settings in a dealer file

```json
{
  "dealer": "blackjack",                 // the file name, for reference
  "table": "Blackjack",
  "name": "Lilac beach bikini",          // shown nowhere yet, for people
  "body": "mh_d0",                       // must match her body (table above), or the outfit is ignored with a console warning
  "mesh": "dealers/outfits/meshes/blackjack_bikini.json",   // the fitted pieces (served path)
  "bareSkin": true,                      // true: nothing is painted on her skin under the outfit (no painted top, bottoms or lace)
  "pieces": {                            // one entry per mesh in the mesh file, by name
    "BikiniTop":    { "color": "#a88bd4", "roughness": 0.5, "sheen": 0.5 },
    "BikiniBottom": { "color": "#a88bd4", "roughness": 0.5, "sheen": 0.5 }
  }
}
```
(JSON has no comments: the `//` notes above are only for this page.)

- **Colour or finish only:** edit `color` (hex), `roughness` (0 shiny to 1 matte) or `sheen` (0 to 1, fabric glow at grazing
  angles on Medium graphics and up). No rebuild needed: raise `LF_BUILD`, build, publish.
- **A different outfit:** point `mesh` at another mesh file fitted to the same body, and list its pieces under `pieces`.
  Pieces not listed get a grey default.

## Making a mesh file

Mesh files are made by `tools/mhbase/outfit.py` (needs numpy, scipy, Pillow): `python3 tools/mhbase/outfit.py [blackjack ...]`.
It fits MakeHuman `.mhclo` clothes (CC0 community assets) onto each dealer's body the way MakeHuman does, pushes every vertex at
least 4.5 mm off her skin, gives each vertex the skin weights of the skin right under it (so the cloth bends with her in every
clip), and writes `dealers/outfits/meshes/<dealer>_bikini.json`. To use other MakeHuman clothes, change the `.mhclo` paths in
`make()`; keep the result a "lf-outfit-mesh 1" file: per mesh `name`, `pos` (float32 xyz), `nrm` (int8), `uv` (uint16),
`joints` (uint8, her skeleton's bone order), `weights` (uint8, sum 255) and `index` (uint16), all base64.
Check a fit offline with `OUTFIT=dealers/outfits/meshes/<file>.json python3 tools/mhbase/preview.py d0 chest` (views: chest,
chest34, tside, tback, hips, hips34, seat, seatside), and in the game with `node tests/toutfitshot.js`.

Only use clothes with a permissive licence (CC0, CC-BY with credit, MIT, ...) and add a row to `CREDITS.md`.
Content rules (CLAUDE.md): adults only, full coverage, nothing see-through, no thongs or micro cuts.
