# Scopes, Tasks & Records — Execution Model

> **Covers:** the three-layer runtime model for scope execution — what's planned up front, what emerges during building, and what proves it happened — plus the plan's declared rows, a projection into the tracker rather than a layer of its own.

## Why three layers

Shape Up's core insight: **scope boundaries are set before execution, but the work inside them is discovered as you build.** Stelow models this with three distinct layers (a fourth row in the table below — the plan's declared rows — is a projection into the tracker, not a layer):

```
┌──────────────────────────────────────────────────────┐
│  Scope (committed at planning)                       │
│  ├── Scope ceiling: 9 maximum, discovered by mapping (never a target)│
│  ├── target_files, DoD, ACs                          │
│  ├──────────────────────────────────────────────┐    │
│  │  Task (checklist, emerges during execution)   │    │
│  │  ├── declared: the plan's Tasks table rows   │    │
│  │  ├── planned: the rows a worker claimed       │    │
│  │  ├── discovered: added by LLM with note:why  │    │
│  │  └── status: pending → done | skipped         │    │
│  └──────────────────────────────────────────────┘    │
│  ┌──────────────────────────────────────────────┐    │
│  │  Record (evidence, captured at scope close)   │    │
│  │  ├── files touched (git diff --name-only)     │    │
│  │  ├── commands run (verify/vet commands)       │    │
│  │  ├── verification checklist (ACs × done)      │    │
│  │  ├── baseline (pre-change verify exits)       │    │
│  │  ├── timing + cost (machine-written)          │    │
│  │  ├── limitations / non-claims (honest scope)  │    │
│  │  └── suggested_commit                          │    │
│  └──────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────┘
```

| Layer | Created by | When | Mutability | Stored in | Purpose |
|---|---|---|---|---|---|
| **Scope** | Tech-planning subagent | Planning time | **Frozen** after spec-tech.md | `wf.scopes[i]` in stelow.json | Atomic delivery unit. Cannot be changed mid-cycle. |
| **Task** | Scope-executor (planner child LLM) | Execution time | **Mutable** — planned can be marked done/skipped; discovered can be appended | `wf.scopes[i].tasks[]` | Sub-item checklist. The hill chart collapsed into one scope. |
| **Declared row** | Tech-planning subagent, copied by `stelow sync-scopes` | Planning time, re-read on every sync | **Derived** — the plan is the only author | `wf.scopes[i].declaredTasks[]` | What the plan promises. Not work: a declared row is not in `tasks[]` until a worker claims it, and `scope done` refuses an unclaimed one. |
| **Record** | Scope-executor at scope close | Close time | **Frozen** after close (v2 enforcement) | `wf.scopes[i].record` + `iteration-state-{SCOPE-ID}.md` | Claim-proof evidence. Without it, the ✅ is unearned. |

## Pipeline: from planning to close

```mermaid
flowchart LR
    A[Tech Planning<br/>planning 10] -->|spec tech with Tasks table| B[Scope start<br/>Scope executor]
    B -->|seed tasks, source planned| C[Iteration loop<br/>Scope executor]
    C -->|discovered work, append as discovered| C
    C -->|acceptance met| D[Scope close<br/>Scope executor]
    D -->|capture Record and tasks snapshot| E[Audit<br/>Execution critique]
    E -->|Criterion 6 Record| F{All gaps fixed}
    E -->|Criterion 11 Tasks| F
    F -->|Yes| G[Close cycle]
    F -->|No, escalated| B
```

## Three skills, one model

| Skill | Handles | File |
|---|---|---|
| `stelow-workflow-tech-planning` | Generates scopes + planned tasks table in spec-tech.md | `skills/stelow-workflow-tech-planning/SKILL.md` |
| `stelow-workflow-scope-executor` | Seeds tasks, appends discovered, marks done/skipped, creates Record at close | `skills/stelow-workflow-scope-executor/SKILL.md` (Steps 2–3; Record/Tasks conventions in `references/records-and-tasks.md` 3e-bis/3e-ter) |
| `stelow-workflow-execution-critique` | Criterion 6 (Record) + Criterion 11 (Tasks Tracking) — audits both layers | `skills/stelow-workflow-execution-critique/SKILL.md` |

## Field status

| Field | Status |
|---|---|
| `scope.record` | Required for `status: 'completed'`. Runtime validation ON by default. Pre-commit hook blocks commits with missing records. |
| `scope.tasks` | Optional as a field, but blocking at close: `stelow scope done` refuses while any task is open or while a declared row has no claimed task. Checked by execution-critique Criterion 11. |
| `scope.declaredTasks` | Derived by `stelow sync-scopes` from the plan's Tasks table (`[{id, name}]`, statusless). Never written by a worker and never merged into `tasks`; a scope with no table declares nothing and the guard stays silent. |
| `scope.discovered_tasks_count` | Bash-incremented counter. Documented in the state contract; validated at runtime when present. |

## Rules of thumb

- **If a discovered task grows large enough to be a delivery unit**, ESCALATE it as a new scope in the next cycle. Do not bloat the current scope.
- **If `discovered_tasks_count > 5`**, the scope was probably under-planned. Surface in Lessons Learned — don't block close.
- **If a scope closed with no tasks and no Record**, it's unauditable. The doer may have done good work, but the system cannot prove it. Block.
- **If a scope closed with all tasks `status: 'pending'`**, the executor skipped tracking. Either the scope was trivially small (do-nothing pattern), or tracking failed. Investigate.
- **If the plan declares a task no worker claimed**, the scope cannot close: claim it (`stelow scope seed-tasks`, `skipped` included) or drop the row in the plan with the reason recorded, then re-run `stelow sync-scopes`. Dropping is the only plan-side exit — a renumber keeps the work declared under the new id, so it refuses until that id is claimed. Editing a row's text keeps its id declared, so claim the adapted row too. A declaration is a promise, not a record of work.
- **Discovered tasks without `note:`** are rejected at write time (validation is ON by default). When `STELOW_VALIDATE=0`, the runtime validator skips the check; execution-critique Criterion 11 still warns about them.
