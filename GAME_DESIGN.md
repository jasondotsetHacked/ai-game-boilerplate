# GAME_DESIGN.md

## Working Title

Scrapline Runner

---

## One-Sentence Pitch

A third-person cyberpunk hovercraft game where the player builds long cable-linked resource networks, harvests energy and metal, fights escalating enemies, crafts equipment, and upgrades a persistent hovercraft between long exploration runs.

---

## Core Player Fantasy

What should the player feel like they are doing?

Examples:

- Piloting a nimble hovercraft through dangerous environments
- Manipulating gravity and physics objects to solve puzzles
- Exploring a surreal low-poly world with reactive destruction

Current direction:

- Piloting a snappy Matrix-inspired hovercraft through a large dark cyberpunk field.
- Starting in a safe central tutorial base that teaches cable connection and resource routing.
- Manually dragging cables from node to node while hovering, creating visible long-distance networks.
- Connecting the central main node to energy nodes, metal extractors, refineries, and crafting stations.
- Exploring farther from the base to find richer nodes, denser enemies, and higher-tier threats.
- Fighting enemies with target cycling, basic attacks, and numbered special attacks.
- Producing resources and crafted items that change both craft performance and visual appearance.
- Returning to menus between long loops to spend points, craft gear, manage equipment, and plan upgrades.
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

Build and expand a cable-linked base network, collect energy and metal from connected nodes, use those resources at crafting stations to build equipment, explore outward for better nodes and harder fights, and upgrade the hovercraft between runs.

### Core Loop

1. Start from the main base/menu with persistent craft upgrades and equipment.
2. Launch into the world at the central tutorial node.
3. Connect the main node to nearby energy and metal nodes by dragging cables while hovering.
4. Route energy and metal into refinery/crafting buildings.
5. Craft items, equipment, and building parts that improve or visually change the craft.
6. Explore farther from the center to discover additional nodes and fight escalating enemies.
7. Extend the network back toward the main node with long cable runs.
8. Return to the menu/base loop to spend points, equip items, and plan the next expansion.

### Win Condition

For the prototype, success is measured by run score, refined output, credits earned, and progression milestones rather than a final win state.

### Fail Condition

Runs should support long exploration sessions rather than constant in-world pressure. The player can return to the base/menu to manage progression. If the hovercraft is destroyed, the run ends with reduced or partially dropped rewards.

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
- Target-cycle nearest hostile units.
- Fire a basic attack.
- Use special attacks on numbered ability slots.
- Start cable placement from a socket, drag the cable while hovering, and connect it to another compatible socket.
- Build or connect machines such as energy nodes, metal extractors, refineries, and crafting stations.
- Craft resources, building parts, and equipment.
- Equip items that change craft stats and appearance.
- Boost for short bursts.
- Upgrade collection, speed, cargo, and automation between runs.

---

## Controls

### Keyboard

- `WASD` or arrow keys: move and steer.
- `Shift`: boost.
- `E`: interact with nodes, sockets, buildings, crafting stations, menus, and cable placement.
- `Tab`: cycle nearest hostile target.
- `Shift+Tab`: cycle target in reverse.
- `Q`: basic attack.
- `1` through `5`: special attacks.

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
- Energy and metal resource nodes.
- Demonic hazard zones.
- NPC enemy movement and projectile combat.
- Machine stations as fixed world objects.
- Manual cable dragging and socket-to-socket connections.
- Network graph behavior where connected nodes provide resources/power to linked buildings.
- Produced parts represented as physical world pickups.
- Later automation may use conveyor-like flows, drones, auto turrets, or station upgrades.

---

## World and Level Design

### Environment

A large dark cyberpunk extraction field with neon machine stations, corrupted hazard zones, hostile demonic patrols, and green fire energy clusters.

### Level Structure

Procedurally generated large map with a safe central tutorial/base area, nearby starter energy and metal nodes, and increasingly dangerous outer regions with richer resources and stronger enemies.

### Scale

Much larger than the current prototype. The center should remain easy and readable, while outward exploration should gradually increase enemy density, enemy tier, and node value.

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
- Selected target.
- Ability cooldowns for `Q` and `1` through `5`.
- Minimap with base, player, connected nodes, resource nodes, enemies, and discovered areas.
- Raw green fire count.
- Refined material/credits earned this run.
- Enemy kills.
- Machine network status.
- Current objective prompt.

### Menus

- Main menu / base management screen between gameplay loops.
- Inventory and equipment screen.
- Crafting screen.
- Upgrade/skill/points screen.
- Field HUD during exploration.
- Network/building interaction panels.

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
- Target selection feedback.
- Minimap discovery and ping feedback.
- Equipment appearance changes on the hovercraft.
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
- Target cycling.
- Basic attack on `Q`.
- Special attacks on `1` through `5`.
- Central tutorial base.
- Main node, energy node, metal extractor, refinery, and crafting station.
- Manual cable dragging between sockets.
- Basic network resource flow.
- Basic item/resource/equipment model.
- Minimap.
- Menu flow for upgrades and item management.
- End-of-run rewards.
- Local-only profile persistence using browser storage.
- Basic upgrades that affect future runs.

### Nice to Have Later

- More refinery station types.
- Automation helpers such as conveyors, drones, auto-collectors, auto turrets, or passive processors.
- Roguelike run modifiers.
- More procedural biomes / sectors.
- Larger building catalog.
- Equipment rarity, affixes, and visual variants.
- Deeper ability system.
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
- Equipment slots and item rarity.
- Base/network capacity.
- Cable range and throughput.
- Node extraction rates.

---

## Open Questions

- What should the strongest next automation feature be: conveyors, helper drones, auto turrets, passive refinery processing, or station upgrades?
- Should the roguelike layer provide temporary run modifiers, random upgrade choices, arena events, or all of these later?
- Should green fire energy orbs remain simple pickups, or should they become physics objects that can be knocked, pulled, and transported?
- Should combat become aim-based, remain auto-attack based, or split by weapon type?
- How deep should manual cable placement become: fixed sockets, free placement, or grid-based factory building?
- What resources should exist beyond energy and metal?
- Should crafted equipment be deterministic recipes, loot-randomized, or both?
- Should the world persist across sessions, or regenerate each run while profile/equipment persists?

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
