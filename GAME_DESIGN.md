# GAME_DESIGN.md

## Working Title

Scrapline Runner

---

## One-Sentence Pitch

A third-person cyberpunk hovercraft game where the player harvests green fire energy, survives demonic enemies, links refinery machines with cables, and crafts persistent upgrades across roguelike-style runs.

---

## Core Player Fantasy

What should the player feel like they are doing?

Examples:

- Piloting a nimble hovercraft through dangerous environments
- Manipulating gravity and physics objects to solve puzzles
- Exploring a surreal low-poly world with reactive destruction

Current direction:

- Piloting a snappy Matrix-inspired hovercraft through a large dark cyberpunk field.
- Harvesting green fire energy orbs under time pressure.
- Avoiding demonic energy hazards and hostile NPC units.
- Fighting enemies with auto-attacks and special attacks while staying mobile.
- Feeding collected energy into refinery machinery and cable-linked fabricators.
- Producing physical crafting parts that can be collected and spent on hovercraft upgrades.
- Building an automation chain that starts small but compounds across repeated runs.
- Making visible progress in a single day, strong progress over several days, and long-term endgame progress over weeks.

---

## Target Platform

- Browser
- Desktop-first prototype unless otherwise stated
- Local development through a dev server
- AWS deployment target later

---

## Target Technology Direction

- TypeScript
- Vite
- 3D browser rendering stack
- WebGPU-oriented architecture where practical
- Physics-based gameplay

Exact rendering and physics libraries may be chosen based on the game requirements.

---

## Prototype Goal

The first prototype should prove the core fun of the game as quickly as possible.

The initial prototype should include:

- A playable scene
- Basic controls
- Core camera behavior
- The primary mechanic
- Enough visual feedback to evaluate feel

---

## Gameplay

### Primary Goal

Collect green fire energy during timed field runs, survive enemy pressure, refine energy into credits, use cable-linked machines to produce physical parts, and craft upgrades that improve future runs.

### Core Loop

1. Start a timed run with the current hovercraft and crafted upgrades.
2. Drive through a large cyberpunk field collecting green fire energy orbs.
3. Avoid demonic energy hazards and fight hostile units with auto-attacks and special attacks.
4. Deliver energy to refinery stations to bank credits and power the machine network.
5. Manually connect refinery/fabricator machines with cables to produce physical hover parts.
6. Collect produced parts and craft permanent hovercraft upgrades.
7. Extract early or survive the full run, then repeat with stronger tools and better automation.

### Win Condition

For the prototype, success is measured by run score, refined output, credits earned, and progression milestones rather than a final win state.

### Fail Condition

Runs end when the 15-minute timer expires, when the player manually extracts, or when the hovercraft is destroyed. Extraction and timer completion keep full rewards; destruction keeps reduced rewards.

---

## Player

### Player Character or Vehicle

A dark Matrix-inspired hovercraft with large electric hover pads, built for harvesting, combat, and feeding refinery machinery.

### Movement

Snappy arcade hover movement with quick acceleration, responsive steering, light drift, and optional boost.

### Abilities

- Collect nearby green fire energy orbs.
- Carry a limited amount of unstable energy.
- Deposit energy into refinery stations.
- Auto-attack nearby hostile units.
- Fire a forward special attack.
- Connect machine sockets with cables.
- Collect produced physical parts.
- Craft permanent hovercraft upgrades.
- Boost for short bursts.
- Upgrade collection, speed, cargo, and automation between runs.

---

## Controls

### Keyboard

- `WASD` or arrow keys: move and steer.
- `Shift`: boost.
- `E`: interact with extraction or cable sockets.
- `Q`: fire special attack.

### Mouse

Not required for the first prototype. Possible later use for camera control or UI interaction.

### Gamepad

Nice to have later, not required for the first playable.

---

## Camera

Possible directions:

- First-person
- Third-person follow camera
- Top-down
- Isometric
- Fixed cinematic camera

Current decision:

- Third-person smooth chase camera.
- Slightly elevated angle for arena readability.
- Camera should support snappy driving without making the player fight the view.

---

## Physics and Simulation

### Physics Importance

Medium-high. Physics should eventually support satisfying collisions, physical outputs, cable-linked machines, and hostile units without turning early prototypes into a full simulation project.

### Expected Physics Features

Possible examples:

- Gravity
- Momentum
- Rigid body collisions
- Joints or ropes
- Vehicle handling
- Destructible objects
- Projectiles
- Bounce, friction, drag

Current direction:

- Hover movement with arcade-style forces.
- Energy orb pickups.
- Demonic hazard zones.
- NPC enemy movement and projectile combat.
- Machine stations as fixed world objects.
- Cable connections between machine sockets.
- Produced parts represented as physical world pickups.
- Later automation may use conveyor-like flows, drones, auto turrets, or station upgrades.

---

## World and Level Design

### Environment

A large dark cyberpunk extraction field with neon machine stations, corrupted hazard zones, hostile demonic patrols, and green fire energy clusters.

### Level Structure

Large loopable arena with energy fields, refinery/fabricator/crafting stations, extraction pad, corrupted hazard clusters, and enemy patrol pockets.

### Scale

Large enough to support a typical 15-minute run, while keeping the first machine network close enough to understand quickly.

---

## Visual Direction

### Art Style

Possible examples:

- Low-poly stylized
- Clean sci-fi
- Toy-like
- Realistic industrial
- Dreamlike abstract

Current direction:

- Dark cyberpunk industrial sci-fi.
- Neon green fire energy as the main collectible read.
- Purple/red demonic corruption for danger.
- Electric cyan hover pads on the player craft.
- Readable silhouettes for machines, enemies, hazards, and extraction.

### Lighting Mood

Dark and high contrast, with neon green/cyan/purple readability. The game should feel cyberpunk without hiding important gameplay objects.

### Effects

Possible examples:

- Bloom
- Fog
- Trails
- Sparks
- Debris
- Screen shake
- Dynamic shadows

Current direction:

- Glowing green fire orbs.
- Deposit/refinery pulses.
- Cable glow when machines are connected.
- Electric hover pad glow.
- Projectile combat effects.
- Demonic hazard glow.
- Score/resource popups if time allows.

---

## Audio Direction

### Music

Not required for the first playable. Energetic industrial/electronic loop later.

### Sound Effects

Important later for game feel: pickup, deposit, boost, collision, upgrade purchase, timer warning.

---

## UI and Feedback

### HUD

- Run timer.
- Cargo count.
- Hull health.
- Run parts.
- Raw green fire count.
- Refined material/credits earned this run.
- Enemy kills.
- Machine network status.
- Current objective prompt.

### Menus

- Simple profile/progression screen during and between runs.
- Upgrade panel for spending crafted hover parts.
- Field network panel for cable connection, crafting, and extraction.

### Player Feedback

Possible examples:

- Impact effects
- Damage flashes
- Crosshair
- Speed indicator
- Cooldowns
- Objective marker

Current direction:

- Clear collection and deposit feedback.
- Health loss from hazards/enemies.
- Enemy kill feedback.
- Cable connection feedback.
- Physical part production feedback.
- Refinery state indicators.
- Upgrade purchase confirmation.
- End-of-run summary with gains and best-run stats.

---

## Scope

### Must Have for First Playable

- Third-person hovercraft movement.
- 15-minute timed runs with early extraction.
- Collectible green fire energy orbs.
- Demonic hazard zones.
- Enemy NPC patrols.
- Auto-attack and special attack.
- One or more refinery/deposit stations.
- Cable-connected fabricator.
- Physical produced parts.
- Crafting station upgrades.
- End-of-run rewards.
- Local-only profile persistence using browser storage.
- Basic upgrades that affect future runs.

### Nice to Have Later

- More refinery station types.
- Automation helpers such as conveyors, drones, auto-collectors, auto turrets, or passive processors.
- Roguelike run modifiers.
- Multiple arenas.
- Deeper upgrade tree and long-term milestones.
- Gamepad support.
- Audio pass.

---

## Progression Direction

Progression should support:

- Good visible progress in one play session.
- Great progress across multiple days.
- Long-term endgame targets that could take weeks.

Initial persistence should be local-only through browser storage. Do not add accounts, cloud saves, leaderboards, or backend services without explicit approval.

Possible stat tracking:

- Total runs.
- Best run score.
- Total raw scrap collected.
- Total refined material produced.
- Lifetime credits earned.
- Upgrades purchased.
- Fastest refinery cycle.
- Highest single-run refined output.

Initial upgrade categories:

- Vehicle speed.
- Boost capacity or recharge.
- Cargo capacity.
- Collection radius.
- Refinery speed.
- Refinery value multiplier.
- Basic automation efficiency.
- Weapon fire rate.
- Special attack cooldown.
- Hull durability.

---

## Open Questions

- What should the strongest next automation feature be: conveyors, helper drones, auto turrets, passive refinery processing, or station upgrades?
- Should the roguelike layer provide temporary run modifiers, random upgrade choices, arena events, or all of these later?
- Should green fire energy orbs remain simple pickups, or should they become physics objects that can be knocked, pulled, and transported?
- Should combat become aim-based, remain auto-attack based, or split by weapon type?
- How deep should manual cable placement become: fixed sockets, free placement, or grid-based factory building?

### Out of Scope for Now

Not defined yet.

---

## Deployment Notes

Default direction:

- Static frontend deployment
- AWS hosting later
- Avoid backend services unless the design requires them

Backend-sensitive features still undecided:

- Multiplayer
- Accounts
- Cloud saves
- Leaderboards

---

## Decisions Made

- Browser game
- Local dev server required
- AWS deployment planned
- Designer-first AI collaboration workflow

---

## Open Questions

1. What is the game concept?
2. What is the core moment-to-moment player activity?
3. What camera perspective should the first prototype use?
4. How central is physics to the gameplay?
5. What visual style should the first version target?
