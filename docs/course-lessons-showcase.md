# AI Token Clicker — Course Lessons Showcase

How the capstone project applies what we learned across the AI course sessions.

**Project:** AI Token Clicker — an AI-themed incremental "clicker" game.
**Stack:** React + Vite, Vitest + React Testing Library, `localStorage` state,
static SPA deployed to GitHub Pages via GitHub Actions. No backend.

---

## At a glance

| Session | Lesson focus | Used? | Where it shows up |
| --- | --- | --- | --- |
| S2 | Copilot basics, full-stack JS, testing | Partial | React app + services layer + unit tests (no backend/E2E) |
| S3 | Requirements/MVP scoping, component UI | Yes | `functional-requirements.md` spec-first, component architecture |
| S4 | MCP integration | Excluded | Doesn't fit a static, backendless game |
| S5 | Agentic dev, TDD, lint-fix loops | Yes | Red-green TDD on all services, iterative phased build |
| S6 | Code quality, architecture, custom instructions | Yes | KISS/DRY/SOLID, `copilot-instructions.md`, coding guidelines |
| S7 | DevOps golden path, CI/CD | Partial | GitHub Actions deploy to Pages (no Terraform/AWS/Docker) |

---

## Lessons used heavily

### S2 / S3 / S6 — Component architecture + services layer
A clean separation-of-concerns split, exactly as the coding guidelines prescribe:

- `src/data/` — static generator definitions (no logic)
- `src/services/` — **pure** functions (game engine, storage, formatting). No React.
- `src/hooks/` — React state, the ~100 ms game loop, and persistence
- `src/components/` — presentational components (Header, ClickZone, GeneratorList, GeneratorCard)

This mirrors the S6 component architecture pattern (TodoForm / TodoList / TodoCard /
services → Header / ClickZone / GeneratorList / GeneratorCard).

### S2 / S3 / S5 / S6 — Unit tests / TDD
Vitest + React Testing Library throughout. Every pure function in `src/services/`
has a matching `.test.js`:

- `gameEngine.test.js`, `storage.test.js`, `format.test.js`
- `achievements.test.js`, `audio.test.js`, `devTools.test.js`, `frenzy.test.js`,
  `progression.test.js`, `theme.test.js`, `terminalStream.test.js`
- Component tests for Header, ClickZone, GeneratorCard, GeneratorList, and more

Built the engine test-first (red-green-refactor), which is the S5 TDD discipline.
Result: 160+ tests, ~95% coverage on logic.

### S6 — Code quality + custom instructions
- `.github/copilot-instructions.md` — naming, DRY/KISS/SOLID, component conventions
- `docs/coding-guidelines.md` — mirrors the S6 guidelines doc style
- `docs/functional-requirements.md` — a frozen spec-of-record, written before any code
  (the S3/S6 requirements-first workflow)

### S7 — CI/CD golden path
- `.github/workflows/deploy.yml` — install → lint → test → build → deploy-to-Pages
- Applies S7 best practices: **least-privilege permissions**
  (`contents: read`, `pages: write`, `id-token: write`), **actions pinned to commit
  SHAs**, and concurrency control
- `.github/instructions/github-actions.instructions.md` — scoped guidance for workflow files

---

## Lessons deliberately excluded

### S4 — MCP integration
Dropped by design. An MCP server is an odd fit for a static, backendless game — there
is no server-side capability for it to expose.

### S2 / S5 — Playwright E2E
Kept testing at the unit and component level. E2E browser automation was out of scope
for a small game.

### S7 — Terraform / OIDC AWS / Docker / security scanning
The S7 lesson also covered IaC (Terraform), OIDC AWS auth, Docker, and security
scanning (checkov/tflint). None apply here because GitHub Pages is static hosting — so
only the **CI/CD + GitHub Actions** slice of S7 was taken. This was an intentional
constraint, not an omission.

---

## Beyond the original plan (stretch work)
The build went well past the MVP spec, reusing the same lesson patterns (pure services
+ tests) for new features:

- **Generator upgrades** and **Feature Frenzy / golden tokens** (`frenzy.js`)
- **Achievements** (`achievements.js`), **audio** (`audio.js`), **themes** (`theme.js`),
  **dev tools** (`devTools.js`)
- A **3D Three.js singularity visualization** and terminal background (cosmetic,
  spec'd in `docs/`)

Each stretch feature kept logic in a pure service with its own test suite — the same
architecture and TDD habits from S5/S6, applied to new scope.

---

## Takeaways for the class
- **Leaned most on:** S2/3/6 (architecture), S5/6 (TDD + code quality + custom
  instructions), and the CI/CD portion of S7.
- **Intentionally skipped:** S4 (MCP), Playwright E2E, and the AWS/Terraform/Docker
  half of S7 — because a static SPA doesn't need them.
- **Key lesson:** matching the tools to the constraints. A static, backendless game
  uses a focused slice of the golden path, not the whole thing.
