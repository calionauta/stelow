---
name: stelow-workflow-entry
description: >
  [stelow] Workflow entry point. Classifies the user's intent, scaffolds
  state.md from the template, and picks the first stage from
  transitions.md. Never runs stage logic itself — that is the router's
  job. Loaded only when STELOW_WORKFLOW=1 is set on the host.
metadata:
  frequency: per-workflow
  category: workflow
  execution:
    mode: direct
    recipe: null
    capabilities: []
    write_policy: none
    permission_profile: inherit
  context-cost: low
  author: calionauta
---

# Entry (intent classification + state scaffold)

This skill is the **first** thing a workflow-mode stelow session loads
(via the marker `STELOW_WORKFLOW=1`). It does **not** run stage logic.
Its only job is to bootstrap the workflow: classify intent, write
`state.md`, and pick the first stage.

## When to load

Load this skill when:

- The host has `STELOW_WORKFLOW=1` in its environment, AND
- `state.md` is missing OR the user wants to start a new workflow, AND
- The user has expressed an intent (one of: `new-product`, `feature`,
  `bugfix`, `refactor`, `investigate`).

If `STELOW_WORKFLOW` is unset, fall back to standalone skill loading
(the older `/sw-*` and `/stelow-*` command names).

## Intent classification

Classify the user's request into one of:

| Intent | Marker | Examples |
|---|---|---|
| `new-product` | greenfield, no existing product, building from scratch | "build a billing system for X" |
| `feature` | brownfield, adding to existing product | "add a logout button" |
| `bugfix` | brownfield, fixing broken behavior | "the dashboard crashes on X" |
| `refactor` | brownfield, restructuring without behavior change | "extract this into a module" |
| `investigate` | exploratory, no commit intent | "what does our churn look like" |

If none of the above fits (or the user is ambiguous), ask once with
`ask_user_question` before scaffolding state.md. Do not guess.

### Research is a scope type, not an intent

`investigate` means the *whole task* is exploratory — it earns a short route
(`triage → select → setup → context → audit`) and produces no scopes. A task
that is genuinely "implement X" but needs research **first** is not this intent:
reclassifying it would skip shape, scope, planning and execution, which are
exactly the stages that research is supposed to feed.

That research belongs to a **`spike` scope** inside the normal route
(`stelow-workflow-tech-planning` → `scopes-and-sequencing.md`). It carries a
Done Criterion, it `blockedBy`-gates the feature scopes that consume it, and it
is executed as recon + research with consolidated findings. Prefer a spike over
an intent change whenever the task has commit intent.

The reclassification is still legal when the discovery is total — the task turned
out to have no build in it. Then record it:

```bash
# state.md: intent: feature -> investigate, then verify the route moved
sed -i 's/^intent: *feature$/intent: investigate/' "$STELOW_STATE"
stelow next --json    # forward must now be `audit`, not `shape`
```

Log the reason to `session.log`. A silent intent edit is an unlogged reslice, and
the audit can no longer tell a designed route from an abandoned one.

## Scaffold state.md

Once intent is locked:

```bash
git_root=$(git rev-parse --show-toplevel)
state_path="${STELOW_STATE:-$git_root/state.md}"
cp "$git_root/assets/state-template.md" "$state_path"
# then fill the YAML frontmatter:
#   name: <short project name derived from intent>
#   intent: <one of the 5 above>
#   current_stage: triage   (first canonical stage for every intent)
#   status: active
#   config:
#     quality/exploration: derived from intent + scope (production/3 defaults; legacy appetite mapped once)
#     review_mode: <Auto | Product Spec Gate | Product Spec + Interface Gates | Product Spec + Interface + Scopes | Product Spec + Interface + Tech Review | Product Spec + Interface + Tech Review + Code Diff>
#     product_type: <software | docs | infra | data | research>
```

Then append a single `# <project name>` heading to the body so the file
is non-empty and `stelow status` renders.

## Pick the first stage

Look up `current_stage` from the canonical intent route in
`../stelow-workflow-orchestrator/stages.yaml`. Every supported intent starts
at `triage`; the route's next transition is `select`, then the intent-specific
continuation. Do not maintain an entry-point shortcut here.

Write `current_stage` into the scaffolded `state.md`. When `STELOW_STATE` is
set, it is the workflow's canonical state file; never substitute a root
`state.md` or a guessed per-card path.

## Hand off

After scaffolding, hand off to the router. Do **not** start running any
stage skill — the router will.

```
## Hand-off (entry)

stage          : triage
artifacts      : state.md  (created)
next-candidate : select
router         : load skills/stelow-workflow-router/SKILL.md next
```
