# NEON VOID + Afterdark Arcade

Open **index.html** in a WebGL-capable browser. It contains the racer, music, 50 selectable themes, all ten arcade games and a bundled Three.js fallback. No account, installation or server is needed.

## NEON VOID

Steer with A/D or the arrow keys. Hold Space for nitro. Escape pauses, R restarts and M toggles audio. Collect energy, dodge barriers and aim for near misses. Select a theme from the top bar. Best scores and your theme stay in browser storage when it is available.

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
