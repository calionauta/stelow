# Overview

Stelow brings product methodology to AI coding agents — as a **library of
skills**, not as a process that runs you.

There are two separable things here, and either works without the other:

1. **34 skills.** Each one is a method you can point an agent at, on its own,
   for one piece of work: shape a proposal, criticise a plan, compare
   architectural directions, execute a scope, audit what shipped. Nothing
   chains them. Nothing triggers them automatically. You choose one, use it,
   put it down.
2. **`docs/workflow-reference.md`,** a host-agnostic statement of what must be
   true before non-trivial work can be called done. `install.sh` copies it to
   `~/.agents/workflow.md`. It names no phases and runs nothing.

> **Pre-1.0 status:** Stelow is under active product and market validation.
> Its public release line is `0.x`; the skills and their contracts may change
> incompatibly before a stable `1.0.0`.

## Using a skill

Skills install flat into `~/.agents/skills/` and are plain Markdown. There is
no entry command and no status to check:

```text
Read ~/.agents/skills/stelow-workflow-shape-up/SKILL.md and shape this idea.
```

Swap the skill name for the one that fits what you are doing:

| You are about to… | Reach for |
|---|---|
| decide what to build and what not to | `stelow-workflow-shape-up` |
| find the gaps in a product plan | `stelow-workflow-plan-critique` |
| compare architectural directions | `stelow-workflow-architecture-alternatives` |
| turn a decision into typed delivery scopes | `stelow-workflow-tech-planning` |
| execute work against acceptance criteria | `stelow-workflow-testing-execution` |
| audit what shipped | `stelow-workflow-execution-critique` |
| understand audience, offer, or business model | any `stelow-product-*` |

`docs/skills.md` lists all 34 with what each is for.

## What Stelow does not do

- **No orchestrator.** No stage machine, no state file to advance, no
  `status`/`next`/`advance` commands, no mode detection. If you want an order,
  you pick the order.
- **No scheduler of its own.** Run a skill when you want it.
- **No TUI in this repo.** Visual overlays are host-owned.
- **No extension code, no compiled plugin, no per-host adapter** — just
  Markdown skills plus the portable obligations file.
