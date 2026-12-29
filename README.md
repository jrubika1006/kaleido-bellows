# KALEIDO BELLOWS

A 2D horror arcade game built with HTML5, CSS3, Vanilla JavaScript, and the HTML5 Canvas API.

## Project Structure

```text
kaleido-bellows/
├── html/
│   └── index.html      # Main HTML entry point
├── css/
│   └── style.css       # Core styling and canvas layout
├── js/
│   └── main.js         # Game entry point
├── .gitignore          # Git ignore rules
└── README.md           # Project documentation & phase tracker
```

## Running Locally

Open `html/index.html` using a local development server (e.g., VS Code Live Server or `npx serve`) so ES modules load cleanly.

## Development Phases (1 / 25)

- [x] **Phase 1:** Project initialization, folder structure, Git setup
- [x] **Phase 2:** HTML structure (game container, canvas, main menu, instructions, 4-level selection, and game HUD)
- [x] **Phase 3:** Gothic horror theme & CSS3 stained-glass rose window UI design
- [x] **Phase 4:** HTML5 Canvas setup, `requestAnimationFrame` game loop, delta-time, and background rendering
- [x] **Phase 5:** Centralized game state management (Main Menu, Instructions, Level Select, Playing, Paused, Level Completed, Game Over, Victory)
- [x] **Phase 6:** Stained-glass rose window, gothic cathedral, and ancient forge environment with atmospheric embers
- [x] **Phase 7:** Procedural gothic player character with idle/movement animations and lantern aura
- [x] **Phase 8:** Smooth WASD/Arrow movement, obstacle & boundary collision, and focus-safe key handling
- [x] **Phase 9:** Symmetry Shard Bellows mechanism with selectable bellows, conduits, and rose-window nodes
- [x] **Phase 10:** Bellows compression & release mechanic (Spacebar/Mouse) with visible airflow particle effects
- [x] **Phase 11:** Airflow networks & linked forge hearths with animated paths and connection indicators
- [x] **Phase 12:** Individual hearth temperature management, target ranges, and overheat/cooling warnings
- [x] **Phase 13:** Symmetry-axis alignment mechanics with level-scaled complexity and alignment indicators
- [x] **Phase 14:** Level 1 ("The Silent Rose") — 1 bellows, 2 linked hearths, 1 symmetry axis, 30s hold-to-win goal
- [x] **Phase 15:** Level 2 ("The Crimson Forge") — Darker crimson arena, 2 bellows, 3 linked hearths, multiple symmetry axes, 45s goal
- [x] **Phase 16:** Unstable floor tiles for advanced levels with step detection, warning indicators, and crack animations
- [x] **Phase 17:** Exact 2-second floor collapse countdown & falling Game Over trigger
- [x] **Phase 18:** Level 3 ("The Fractured Sanctum") — Cracked stained-glass, 3 bellows, 4 hearths, 45° symmetry axes, unstable floor, 60s goal
- [x] **Phase 19:** Level 4 ("The Hollow Kaleidoscope") — 4 bellows, 4 hearths, shifting symmetry axes, 6 unstable tiles, 75s victory goal
- [x] **Phase 20:** Horror animations & effects (smoke, moving shadows, screen shake, flickering lights, Web Audio drone + sound toggle)
- [x] **Phase 21:** Functional HUD (level, timer, hearths, symmetry axes, airflow, floor warnings, continuous scoring)
- [x] **Phase 22:** Complete Main Menu (Play, How to Play, Level Select, Sound, Credits) & progressive level unlocking
- [x] **Phase 23:** Pause, Restart, Win/Lose screens, critical temperature, floor collapse, and timer expiration conditions
- [x] **Phase 24:** Testing & bug fixing across all 4 levels (syntax verified, symmetry chaos timer reset fixed)
- [x] **Phase 25:** Finalization, GitHub repository setup, and release preparation
