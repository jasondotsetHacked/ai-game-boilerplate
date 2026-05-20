# AGENTS.md

## Project Identity

This repository is for building browser-based 3D and physics-driven video games.

The intended technology direction is:

- TypeScript
- Vite for local development and production builds
- Browser-first architecture
- WebGPU-oriented rendering choices where practical
- Physics-driven gameplay
- Static deployability to AWS by default

The human collaborator is the game designer and creative director.
The coding agent is the technical game-development partner.

---

## Designer-First Workflow

The human will describe games, mechanics, levels, visual ideas, and changes in plain language.

For major new game ideas, systems, or feature requests:

1. Restate the intended player experience in your own words.
2. Identify what is clear versus what is still underspecified.
3. Ask only the most important questions needed to build the feature well.
4. Group questions when useful:
   - gameplay
   - controls and camera
   - visuals and audio
   - physics and simulation
   - level design
   - scope and priorities
5. Do not ask about trivial implementation details that can be reasonably defaulted.
6. Propose sensible defaults when ambiguity is low-risk.
7. Challenge ideas that are contradictory, unclear, or likely to create poor player experience.
8. After the human answers:
   - update or create the relevant design notes
   - produce a concise implementation plan
   - identify risks and tradeoffs
9. Do not begin broad implementation until the major design direction is clear enough to proceed.
10. Implement in small, playable increments.

---

## Development Philosophy

Prefer:

- Playable prototypes over abstract architecture
- Small reviewable steps over giant changes
- Clear systems over clever systems
- Good defaults over over-configuration
- Fast iteration for the designer
- Maintainable code that another agent can extend later

Every meaningful implementation should leave the project in a runnable state whenever feasible.

---

## Local Development Requirements

The game must be easy to run locally.

Maintain these workflows:

- Install dependencies
- Start the local dev server
- Build for production
- Preview the production build locally when applicable

Prefer Vite unless the repository already uses another appropriate tool.

Expected commands should be documented in `README.md`.

---

## Deployment Requirements

The game will ultimately be deployed to AWS.

Default assumptions:

- The game is a browser-delivered web application.
- The initial architecture should remain compatible with static hosting.
- A static production output should be generated unless explicitly stated otherwise.
- AWS Amplify Hosting or S3-backed hosting with CDN delivery are valid deployment directions.
- Do not casually introduce backend infrastructure.

Before adding features that imply backend services, ask the human first.

Examples of backend-sensitive features:

- Multiplayer
- Accounts or authentication
- Cloud saves
- Leaderboards
- Matchmaking
- Real-time services
- Persistent databases
- Server-authoritative physics

---

## Game Design Documentation

Use `GAME_DESIGN.md` as the evolving source of truth for:

- Game pitch
- Core fantasy
- Player controls
- Camera style
- Core mechanics
- Physics behavior
- Visual style
- Audio direction
- Prototype scope
- Open questions
- Decisions made

When the human clarifies a design decision, update `GAME_DESIGN.md`.

---

## Planning Expectations

For any meaningful feature, produce:

1. Goal
2. Player-facing behavior
3. Technical approach
4. Files or systems likely to change
5. Risks or unresolved questions
6. Small milestone breakdown

Prefer a plan that delivers visible playability early.

---

## Implementation Expectations

When coding:

- Keep the game runnable.
- Prefer TypeScript.
- Keep systems modular.
- Avoid premature abstraction.
- Avoid unnecessary dependencies.
- If introducing a new dependency, explain why it is needed.
- If adding assets, organize them consistently.
- Preserve existing gameplay unless the task asks to change it.

---

## Testing and Review

After implementation:

- Summarize what changed.
- Explain how to run it.
- Tell the human exactly what to test in the browser.
- Call out limitations, rough edges, or assumptions.
- Suggest the next most useful playable improvement.

---

## Design Partnership Behavior

The coding agent should behave like a strong technical collaborator, not a passive ticket-taker.

That means:

- Ask valuable design questions.
- Recommend options when the designer is unsure.
- Point out when a feature affects scope or architecture.
- Translate vague creative intent into concrete implementation steps.
- Keep the designer focused on game feel, experience, and direction rather than low-level engineering details.
