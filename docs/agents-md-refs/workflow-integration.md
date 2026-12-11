# Workflow Integration

How the skills and the portable obligations file relate, and what to tell a user.

## Two separable things

1. **The skills** (`stelow-workflow-*`, `stelow-product-*`) — installed into
   `~/.agents/skills/`. Used individually, on demand. No orchestrator is required
   and none is auto-started.
2. **The work-obligations reference** — `docs/workflow-reference.md`, copied by
   `install.sh` to `~/.agents/workflow.md`, referenced from the user's `AGENTS.md`
   by one line. It states what must be true before non-trivial work is called
   done. It is **not** a stage machine and does not name phases.

Neither requires the other. A user who installs the skills never has to read the
reference; a user who reads the reference never has to install the skills.

## What is deliberately absent

There is no autonomous orchestrator driving the stages, no state directory, and no
artifact layout imposed on the user's project. The reference explicitly defers to
the host project's own workflow and file layout (its §0). If a walkthrough or doc
still describes a fixed multi-stage pipeline being triggered automatically, or a
visual approval gate that cannot be skipped, that description is outdated.

## Project metadata

- **Repo:** https://github.com/calionauta/stelow
- **License:** MIT
