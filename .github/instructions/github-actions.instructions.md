---
applyTo: ".github/workflows/**/*.yml,.github/workflows/**/*.yaml"
---
# GitHub Actions Workflow Guidelines

Apply these practices whenever creating or editing workflow files.

## Action pinning
- Reference third-party and official actions by **version tag** (e.g. `actions/checkout@v5`),
  using the current major tag so patch/minor security fixes flow in automatically.
- Do **not** pin to full commit SHAs in this repo — prefer readable version tags.
- Keep the major version current; avoid deprecated majors.

## Security & permissions
- Set least-privilege `permissions` at the workflow (or job) level; start from
  `contents: read` and add only what a job needs (e.g. `pages: write`, `id-token: write`).
- Never hardcode secrets; use `secrets.*` and the `GITHUB_TOKEN` where possible.
- Prefer OIDC (`id-token: write`) over long-lived cloud credentials.

## Reliability & structure
- Pin `runs-on` to a specific runner label (e.g. `ubuntu-latest`).
- Use `concurrency` to avoid overlapping deploys; `cancel-in-progress: false` for
  production/deploy workflows, `true` for CI on feature branches.
- Enable dependency caching (e.g. `actions/setup-node` with `cache: npm`).
- Use `npm ci` (not `npm install`) in CI for reproducible installs from the lockfile.
- Separate build and deploy into distinct jobs; gate deploy with `needs:`.
- Add `workflow_dispatch` so workflows can be run manually.

## Conventions
- Give every workflow a clear `name:` and every step a descriptive `name:`.
- Keep one short comment per non-obvious block explaining *why*, not *what*.
- Trigger deploys only on the intended branch (usually `main`).
