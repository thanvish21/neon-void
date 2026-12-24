# NEON VOID + Afterdark Arcade

Open **index.html** in a WebGL-capable browser. It contains the racer, music, 50 selectable themes, all ten arcade games and a bundled Three.js fallback. No account, installation or server is needed.

## NEON VOID

Steer with A/D or the arrow keys. Hold Space for nitro. Escape pauses, R restarts and M toggles audio. Collect energy, dodge barriers and aim for near misses. Select a theme from the top bar or open Garage to change vehicles. After a crash, review the distance, pickup and near-miss points before restarting. Best scores and your theme stay in browser storage when it is available.

## Afterdark

Select **Arcade** on the racer menu or open **arcade/index.html**. Choose a card or use 1–9 and 0, then press Enter. Each title shows its own controls. On phones, use landscape orientation, the movement pad, tap or hold to aim and the ACT button for the secondary action.

| Game | Objective |
| --- | --- |
| Time Debt | Freeze incoming fire, move cover and survive the accelerated repayment. |
| Echo Protocol | Fight alongside armed recordings of your last 15 seconds. |
| Gravity Thief | Lift towers and redirect gravity into drones. |
| The Last Color | Restore six springs and free trapped spirits using color combinations. |
| Don’t Look Away | Collect fuses and keep the wraith in sight using a rear mirror. |
| Roadwriter | Draw a highway, jump barriers and reuse your route over three laps. |
| Floorfire | Fire hex tiles as ammunition and leap across the gaps. |
| Planet Predator | Consume smaller bodies, capture moons and evolve into a black hole. |
| Shadow Business | Steal three drives using cover, shadow dashes and lamp jamming. |
| The Final Boss Is You | Train a rival for 45 seconds, then defeat it. |

## Development

Edit the racer in src/neon.html and arcade games in arcade/*.js. Rebuild both HTML entry points with Python 3 using `python3 arcade/bundle.py`. Run `python3 arcade/test.py` for Chromium smoke tests and `node arcade/test-road.cjs` for the three-lap simulation.

Three.js r160 is distributed under the MIT license in src/THREE-LICENSE.txt. The embedded instrumental soundtrack was generated with Sound.

## Stillwater

[Explore the baths](https://thanvish21.github.io/neon-void/pool/) · [Start in the deep end](https://thanvish21.github.io/neon-void/pool/?deep) · [Start on the stairs](https://thanvish21.github.io/neon-void/pool/?stairs)

Stillwater is a separate first-person WebGL experience. Click Enter Baths and use the mouse or drag to turn. Move with WASD, hold Shift to run or C to crouch. G switches indirect light on and off, H hides the camera overlay, R resets the view and Escape pauses. Touch devices have a left thumb pad and drag-to-look controls. Walk between the two handrails to enter and exit the basin.

Run locally from the repository root with `python3 -m http.server 8000 --bind 127.0.0.1`, then visit `http://127.0.0.1:8000/pool/`. The local HTTP server lets the browser load textures and the binary light field. A hardware-accelerated WebGL 2 browser is recommended.

### Rendering

- `pool/hall.js` constructs the architecture in metres. Three.js provides geometry, matrices, WebGL resource management and draw submission. Scene shading, reflections, lighting transport, movement and the camera are written for this project.
- `tools/pool/bake.cpp` builds a triangle hierarchy and traces 256 directions per probe through the hall, with up to three diffuse surface hits. At each hit it evaluates sunlight visibility and continues with cosine-weighted sampling. It stores irradiance for six orientations per point on a 23 × 16 × 40 lattice. Albedo at bake time is a per-material approximation. The renderer reconstructs directional light from the field. Indirect light is static.
- The renderer builds the directional shadow map at load. Moving elements include the body shadow approximation, view-dependent specular shading, separate clipped reflections for the water and deck, dust, ripples and volumetric sun shafts. HDR intermediates use half-float targets when supported, with an 8-bit fallback. The final output is tone mapped to a standard browser display.
- To reproduce the field on Linux, run `node tools/pool/mesh.cjs`, `g++ -std=c++17 -O3 -fopenmp tools/pool/bake.cpp -o /tmp/bake` and `/tmp/bake 256` from the root. The result is included. Run `node tools/pool/test.cjs` for movement, collision and field checks.

### Reference and assets

[Obsidian Urbex’s photographs of Moseley Road Baths](https://www.obsidianurbexphotography.com/leisure/moseley-road-baths-england/) informed the proportions, trusses and pool markings. This is a fictional building. No reference photos are embedded.

[Poly Haven CC0](https://polyhaven.com/license) materials and outdoor panorama used here are [Damaged Plaster](https://polyhaven.com/a/damaged_plaster), [Blue Plaster Weathered](https://polyhaven.com/a/blue_plaster_weathered), [Concrete Debris](https://polyhaven.com/a/concrete_debris), [Green Metal Rust](https://polyhaven.com/a/green_metal_rust), [Brown Planks 03](https://polyhaven.com/a/brown_planks_03), [Dirty Concrete](https://polyhaven.com/a/dirty_concrete) and [Autumn Park](https://polyhaven.com/a/autumn_park).
