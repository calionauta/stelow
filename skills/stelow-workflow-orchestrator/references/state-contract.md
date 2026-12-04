# State Contract

This document defines the canonical state model for the stelow skills-only
workflow. It is the authoritative reference for humans and LLMs editing or
reading workflow state files.

---

## Files

| File | Location | Authored by |
|---|---|---|
| `state.md` | `$STELOW_STATE`, or `<git-root>/state.md` when unset | LLM (content fields) + `stelow advance` (stage transitions) |
| `invariants.json` | `$STELOW_STATEDIR/invariants.json`, or `<git-root>/.stelow/invariants.json` when unset | `stelow advance` only |

Standalone workflows use the project root. Hosts that run concurrent workflows
must set `STELOW_STATE` (and normally `STELOW_STATEDIR`) to a per-workflow
directory; the helper must never fall back to another workflow's root state.

---

## state.md

### Purpose

Single human-readable + LLM-editable state file. Tracks workflow name, intent,
config, current stage, completed stages, artifact paths, and history.

### Format

YAML frontmatter + body markdown.

```yaml
---
name: payroll-pipeline
intent: feature          # new-product | feature | bugfix | refactor | investigate | unknown
current_stage: shape     # single string, always one of the stage names below
status: active           # active | paused | archived | completed
config:
  quality: production   # production | experimental
  exploration_count: 3  # 1-5
  exploration_hybrid: true
  appetite: Core          # DEPRECATED alias, mapped once, then rewritten
  review_mode: "Auto"     # Auto | "Product Spec Gate" | "Product Spec + Interface + Scopes" | "Product Spec + Interface + Tech Review + Code Diff"
  product_type: software  # software | docs | infra | data | research
stages:
  setup: done
  context: done
  shape: in-progress
  critique: pending
  gate: pending
  scope: pending
  interface: pending
  int-gate: pending
  selection: pending
  planning: pending
  plan-gate: pending
  execution: pending
  verification: pending
  diff-gate: pending
  audit: pending
artifacts:
  - stage: shape
    kind: document
    label: spec product v1
    path: .stelow/2026-08-13/abc123/plans/spec-product_v1.md
    generated_at: 2026-08-13T10:00:00Z
history:
  - stage: setup
    at: 2026-08-13T09:00:00Z
    status: done
  - stage: context
    at: 2026-08-13T09:30:00Z
    status: done
---
```

`artifacts` is the complete typed manifest of material outputs. At a successful
transition, `scripts/stelow advance` records every previously unregistered file
in the workflow directory with the stage it is leaving — `.md` files as
`kind: document`, anything else (`.json`, `.mmd`, `.html`) as `kind: artifact`.
Hosts can therefore show each artifact beside its producing stage without a
second index or filename-based stage inference.

**An artifact is handed over as a file.** The manifest names it and the host
carries it; the hand-off message says what the artifact means and never carries
the artifact itself. A spec, a wireframe, a contrast table or a plan pasted into
a message cannot be read as a document, downloaded, or diffed against the next
version, and the next stage receives a paraphrase instead of the artifact.

### Valid Stage Names

`triage`, `select`, `setup`, `context`, `shape`, `critique`, `gate`,
`scope`, `interface`, `int-gate`, `selection`, `architecture`, `planning`,
`plan-gate`, `execution`, `verification`, `diff-gate`, `audit`.

### Valid Stage Statuses

`pending` | `in-progress` | `done` | `skipped`.

### Valid Intent Values

`new-product` | `feature` | `bugfix` | `refactor` | `investigate` | `unknown`.

### Valid Review Modes

`Auto` | `Product Spec Gate` | `Product Spec + Interface Gates` |
`Product Spec + Interface + Scopes` | `Product Spec + Interface + Tech Review` |
`Product Spec + Interface + Tech Review + Code Diff`.

### Authorship Rules

| Field group | Written by |
|---|---|
| `name`, `intent`, `config.*` | LLM |
| `current_stage`, `stages.*`, `status`, `history`, `artifacts` | `stelow advance` only |

**The LLM must never hand-write a stage transition.** Use `stelow advance <stage>`
to change `current_stage` or `stages.*`.

**The LLM must never edit `invariants.json` directly.** Only `stelow advance`
writes it.

---

## invariants.json

### Purpose

Machine-checkable bookkeeping for scope records, discovered tasks, and the
spec-tech artifact path. Used by `execution-critique` and `stelow doctor`.

### Location

`<git-root>/.stelow/invariants.json`

### Schema

```json
{
  "$schema": "stelow-invariants-v1",
  "version": "1.0.0",
  "updated": "<ISO-8601 timestamp>",
  "spec_tech_file": "<path or null>",
  "scopes": [
    {
      "id": "<scope-id>",
      "status": "pending | in-progress | completed | skipped | failed",
      "record": {
        "completed_at": "<ISO-8601 or empty>",
        "files_count": 0,
        "commands_count": 0,
        "verified": false,
        "suggested_commit": "<string or null>"
      },
      "discovered_tasks_count": 0,
      "tasks": [
        {
          "id": "<task-id>",
          "name": "<task-name>",
          "source": "planned | discovered",
          "status": "pending | done | skipped",
          "discovered_in_iter": "<number or absent>",
          "components": ["<component>"] | null,
          "risk": 1,
          "note": "<string or null>"
        }
      ]
    }
  ]
}
```

### Field Rules

| Field | Type | Required | Rule |
|---|---|---|---|
| `record.completed_at` | string | yes | ISO-8601; empty string `""` if not completed |
| `record.files_count` | number | yes | >= 0 |
| `record.commands_count` | number | yes | >= 0 |
| `record.verified` | boolean | yes | |
| `record.suggested_commit` | string\|null | yes | commit message hint or null |
| `tasks[].source = "discovered"` | — | — | `note` is **required** |
| `discovered_tasks_count` | number | no | >= 0 when present |

---

## Worked Example

See `assets/state-template.md` for a full `state.md` template.
See `assets/invariants-example.json` for a complete `invariants.json` example.

---

## stelow.json Worker Lineage (Optional, Host-Managed)

Hosts that run workflows inside managed worker threads may record worker lineage on the workflow entry
in `stelow.json`, so thread history survives outside any single plugin
database and the worker itself can read it for continuity:

```json
"workers": [
  {
    "thread_id": "thr_abc123",
    "preset": "preset id or name that spawned it, or null",
    "started_at": "2026-09-04T17:14:57.065Z",
    "ended_at": "2026-09-04T19:36:33.000Z",
    "ended_reason": "restart | reseed | band-swap | initial | archived"
  }
]
```

### Field Rules

| Field | Type | Required | Rule |
|---|---|---|---|
| `thread_id` | string | yes | Opaque host thread identifier. Never interpreted, only referenced. |
| `preset` | string\|null | no | Preset that spawned the worker, for audit. |
| `started_at` | string | yes | ISO-8601 creation of the worker thread. |
| `ended_at` | string\|null | yes | `null` while the worker is live; exactly one open row per workflow. |
| `ended_reason` | string\|null | yes | Transition that replaced the worker (`initial` only closes nothing). |

### Authorship Rules

- Written by the **host integration only** (the spawner), never by the LLM
  and never by `stelow advance`.
- On replacement: close the open row (`ended_at` + `ended_reason`), then
  append the new open row. Never rewrite history.
- Best-effort: a failed lineage write must never break a spawn, reseed,
  or restart.
- Hosts without managed threads simply omit `workers`. Consumers treat a
  missing array as "no lineage", never as an error.

---

## Who mints what

The state has two halves, and only one of them is a host's business.

| fact | may a host mint it? | fallback when it does not |
|---|---|---|
| **position** (current stage) | yes — a board column, a card lane, a PR state | `state.md#current_stage` |
| **hand-off delivery** (where the block lands) | yes — a comment, a card message, a receipt | append to `state.md#history` |
| **gate receipt** (who approved, when) | yes — an inbox item, a decision record | `.stelow/approvals/` |
| **artifacts** (paths produced) | no — always derived from the state dir | — |
| **intent** (which route this run takes) | **never** | `state.md#intent` |
| **review_mode** (which stages run) | **never** | `state.md#config` |
| **invariants** (scopes, tasks, discovered) | **never** | `.stelow/invariants.json` |
| **artifact → stage typing** | **never** | the state dir layout |

A host that mints position is an *optimization*, never a precondition: when it
is absent, the file backend above is the whole contract and the workflow runs
unchanged. A host that would have to invent `intent`, `review_mode`,
`invariants`, or artifact typing has forked the method — refuse it, and let the
worker read them from the file instead.

Host implementations: `bb-plugin-stelow` (cards mint position, receipts mint
gates) and `stelow-host-multica` (issue status mints position, the issue
comment mints the hand-off, gates are columns).

---

## Anti-Drift Rules

- One canonical state path per workflow: `$STELOW_STATE` / `$STELOW_STATEDIR`
  when supplied; otherwise `<git-root>/state.md` / `<git-root>/.stelow/invariants.json`.
- **No mirrors.** No generated `index.json`, `status.json`, or per-workflow
  state copies.
- `stelow doctor` compares `state.md` artifact paths against on-disk
  directories to detect orphans and drift.
- `stelow doctor` checks the advance lock (`.stelow/lock/`) for staleness and a live
  pid, and reports the per-file locks held under `.stelow/locks/`.
- **Every refusal names a move the machine accepts.** A guard with no exit is a
  bug in the methodology, not in the host that shells out to it — so a redirect
  is printed only after the same legality check `advance` applies to a legal
  move, and a stage that cannot name a successor names the legal set instead.
  A stage that ends its route (`investigate` ends at `audit`) has no successor
  and an empty legal set at all: there the refusal names the move that still
  exists — finish the card, open a rework scope, or, for `audit-trail
  --strict`, register the file in the `artifacts:` manifest in `state.md`,
  which is the manifest an advance would have rebuilt.
- **A failed probe is not a fact about the workflow.** "No legal move" and "I
  could not ask for the legal moves" are different answers, and one boolean
  cannot carry both: reading a dead resolver as "the route ends" told a
  `feature` card at `audit` to stop advancing when its legal move was
  `execution`, differing only in an unreadable transitions file or an unknown
  `review_mode`. Refusals that ask the transition rule carry three outcomes —
  advance, terminal, unresolved — and the unresolved one reports the
  resolver's own diagnosis. The probe also runs inside a subshell: `die` calls
  `exit 1`, so a bare `if resolve_transition_context` terminates the command
  instead of returning to it.

---

## Locking

Concurrent session safety: `stelow advance` acquires a POSIX `mkdir`-based
lock with the configurable `STELOW_LOCK_TTL_SEC` (120 seconds by default)
before writing. If the lock directory exists and is not stale, the advance
fails with a clear message and no mutation occurs.

Lock directory: `$STELOW_STATEDIR/lock/`, or `<git-root>/.stelow/lock/` in
standalone mode.

---

## Rollback

If a `stelow advance` corrupts state, restore from git:

```bash
git checkout HEAD -- state.md .stelow/invariants.json
```

This works because both files are git-tracked. A revert to the previous
`stelow advance` is also available: `git revert <sha>` (since each advance
is a separate commit).
