For backend development, use `uv` for dependency management.

Useful Commands

    # Sync dependencies from lockfile
    uv sync

    # Add a new package
    uv add <PACKAGE-NAME>

    # Run Python files
    uv run python <PYTHON-FILE>

    regular git workflow:
    regulary commit to git

## Standard workflow

- Branch from `main` with a `feat/` or `fix/` name (e.g.
  `feat/assistant-live`). Never work directly on `main`.
- Keep the assistant model split unchanged:
  `[NVIDIA_MODEL_FAST, NVIDIA_MODEL_FAST, NVIDIA_MODEL_STRONG]`.
- Read-only recon first: inspect code, config and live service state
  (variable *names* and non-secret values only) before changing anything.
- Work in small slices, each verified on its own (tests, build, or a live
  check) before moving on.
- Report actual results only. Label any mocked/simulated evidence `MOCKED`;
  never present mocked results as live.
- Never print, echo, log or commit secrets. Set secret values via stdin
  (e.g. `railway variable set KEY --stdin`), never as command-line arguments.
  Read only the specific variables you need from local `.env` files; never
  copy a whole local `.env` into a hosted service.
- Open a **DRAFT** pull request with the PR template filled in, using
  `gh pr create --draft --body-file <file>` (do not rely on GitHub auto-fill).
  **Never merge** — merging is the reviewer's decision.
- Update `PHASE_REPORT.md` with the actual results (including blockers and
  mocked-vs-live labelling) before opening the PR.

## Code Map

- backend/: application source
- frontend/: application source
- docs/: project documentation
- .github/: project configuration 