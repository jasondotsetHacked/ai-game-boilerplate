# Browser Game Project

This repository is for building a browser-based 3D / physics-driven video game with an AI coding agent workflow.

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

This project is expected to run through a local development server.

Typical workflow:

```bash
npm install
npm run dev
```

Then open the local address printed in the terminal.

For Vite projects, this is commonly:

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

If the codebase has not been scaffolded yet, create it with:

```bash
npm create vite@latest
```

Recommended starting choices:

- Framework: Vanilla
- Variant: TypeScript

Then:

```bash
cd your-project-name
npm install
npm run dev
```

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
