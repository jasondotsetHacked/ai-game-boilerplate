# Scrapline Runner

Scrapline Runner is a browser-based third-person 3D prototype about cyberpunk hovercraft runs, green fire energy harvesting, demonic enemies, cable-linked automation, crafting, and persistent local progression.

## Intended Workflow

The human acts as:

- Game designer
- Creative director
- Playtester

The coding agent acts as:

- Technical planner
- Game programmer
- Systems implementer
- Documentation maintainer

Core project guidance lives in:

- `AGENTS.md`
- `GAME_DESIGN.md`
- `FIRST_TASK.md`

---

## Local Development

Install dependencies:

```bash
npm install
```

Start the local dev server:

```bash
npm run dev
```

Then open the local address printed in the terminal. Vite commonly uses:

```text
http://localhost:5173
```

---

## Production Build

Create a deployable production build with:

```bash
npm run build
```

Preview the production output locally with:

```bash
npm run preview
```

---

## Suggested First-Time Setup

The project is already scaffolded with Vite, TypeScript, and Three.js.

## First Playable Controls

- `WASD` or arrow keys: drive and steer
- `Shift`: boost
- `Tab` / `Shift+Tab`: cycle hostile targets
- `Q`: basic attack selected target or forward
- `1`-`5`: special attacks
- `E`: interact with extraction, menus, and nearby machine sockets
- `M`: open or close the base menu
- Drive through green fire energy orbs to load cargo
- Drive to the green refinery station to convert cargo into credits and stored base energy
- Press `E` near a node socket to start dragging a cable, then press `E` near another socket to connect it
- Connect the main node to energy nodes, metal extractors, refinery, and crafting station to power production
- Collect physical hover parts produced by the fabricator
- Use the minimap to track player, enemies, nodes, and connected cables
- Use the base menu to craft equipment, spend resources, and launch or pause field loops
- Craft upgrades at the cyan crafting station or buy specific upgrades from the right-side panel
- Use the extraction pad or Field Network button to return to the base menu
- Start another run from the end-of-run summary

Progression is stored locally in browser storage. Clearing site data resets the profile.

---

## AWS Deployment Direction

The initial project should remain compatible with static deployment.

Likely AWS paths:

- AWS Amplify Hosting
- Amazon S3-hosted assets with CDN-backed delivery

---

## AI Collaboration Loop

A productive workflow looks like this:

1. Describe the desired game or feature in plain language.
2. Let the agent ask important design questions.
3. Review the resulting design summary and plan.
4. Approve or redirect.
5. Let the agent implement a playable slice.
6. Run the game locally.
7. Playtest and describe changes in human terms.

Examples of human feedback:

- “Movement feels too floaty.”
- “The camera needs to stay lower and closer.”
- “The impacts should feel heavier.”
- “I want the player to feel fast and a little out of control.”
- “This is visually too plain. Add more atmosphere.”

---

## Dev Environment Expectations

For each implementation step, the agent should tell the designer:

- What changed
- How to run it
- What to test
- What may still be rough
- What the next logical improvement is
