# `extensions/` — Historical (resolved in 1.0.0)

> ⚠️ **This tree no longer exists.** The `extensions/` directory was deleted in
> SCOPE-7 (`dcbd49c`, 1.0.0). This file is kept only as historical context.

## What happened

- The SCOPE-5 "skills-only" refactor froze `extensions/` behind
  `scripts/check-extensions-freeze.sh`, blocking accidental drift during the
  transition window.
- SCOPE-7 removed the entire legacy host-integration tree (extensions,
  the `WORKFLOW_COMMANDS` command registry, and the rest of the core) plus the
  freeze guard itself.

## Current state

The product is skills-only: 34 portable skills in `skills/`, each usable on its
own, plus the portable obligations file `docs/workflow-reference.md`. There is
no helper CLI and no stage model. See [architecture.md](architecture.md).
