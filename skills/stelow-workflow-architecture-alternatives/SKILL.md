---
name: stelow-workflow-architecture-alternatives
description: >
  [stelow] Diverge architecture directions with five construction archetypes. Use
  when exploring responsibility splits, sync vs event-driven flow, data
  ownership, rollout, or integration before committing to a construction. Produces
  1 to 5 independent directions depending on the caller's breadth, each with its
  own structural sketch and trade-offs, plus an optional composed hybrid when
  more than one exists. Never ranks or picks; works standalone or in a host.
metadata:
  frequency: monthly
  category: workflow
  execution:
    mode: orchestrated
    recipe: architecture-alternatives
    capabilities: [fanout, structured-output]
    write_policy: artifact
    permission_profile: inherit
  context-cost: medium
  author: calionauta
  author-url: https://github.com/calionauta
---

# Architecture Alternatives

> **Tools:** See `../../references/cli-tools/subagents.md` for parallel worker
> patterns.

## Overview

This skill is **divergence, not a decision**. It generates 1 to 5 independent
construction directions plus an optional hybrid. Interaction asks how the product
behaves; architecture asks how it is built. Never present palette, naming, or
sibling-implementation variants as distinct construction directions. The skill
stops after proposals; `stelow-workflow-architecture-contrast` owns convergence.

## Inputs and breadth

Read the request and any supplied inputs — for example `spec-product.md` or a
brief, `tech-recon.md`, approved scopes, `selected-interface.md`, a breadboard
map, codebase recon, or constraints. Those files are context, not prerequisites. Derive explicit assumptions from the
request and ask only when missing information would materially change the
construction; never invent approved scope or technical authority.

The caller selects exploration breadth; default to **3 directions + hybrid** when
none is given. Count `1` means one direction and no hybrid. Count `2` to `5` means
that many distinct direction seeds plus a hybrid unless the caller explicitly
disables it.

| Count | Directions | Hybrid |
|---|---|---|
| `1` | 1 direct direction only; no divergence round | skip |
| `2` | 2 most-different directions | yes |
| `3` | default: A, D, E (or justified substitutes) | yes |
| `4` | 4 most-different directions | yes |
| `5` | all five direction seeds | yes |

Direction seeds; choose the `count` most-differentiated for the problem and
never pad with near-duplicates:

- **A — Conventional build.** Safest established construction: boring splits,
  synchronous calls, single ownership. Optimize for predictability and onboarding.
- **B — Decoupled flow.** Events, queues, or streams. Optimize for independent
  evolution of parts.
- **C — Intelligence-led.** Models, predictions, or realtime sync collapse work;
  accept implementation complexity only where it changes the outcome.
- **D — Radical reduction.** Fewest moving parts that still serve committed
  scopes; collapse services, merge stores, defer abstractions.
- **E — Power-operator build.** Expert throughput through CLIs, SDKs, batch
  paths, dense contracts, minimal ceremony.

D removes parts to stay understandable; E removes ceremony to stay fast. They are
not interchangeable.

## Process

**Step 1 — read the method references before generating:**

| File | Covers | When to read |
|---|---|---|
| `references/architecture-output-format.md` | required sections per direction | **Before generating** |
| `references/architecture-context.md` | when to use, mapping, clarification | **Before starting** |

**Step 2 — generate each direction independently.** Use parallel fresh workers
via `../../references/cli-tools/subagents.md` when available; otherwise generate
each direction in a fresh reasoning pass without cross-contamination. Each worker
gets one seed and all supplied context (brief, scopes, chosen interface, map,
constraints when they exist). For count `1`, run one pass only. When a breadboard
or interface map exists, each direction must name where the code affordances it
uses (`N…`) live and which stores (`S…`) they read and write, so the construction
serves the chosen interface wiring instead of silently redesigning it.

Each direction MUST contain every section from
`references/architecture-output-format.md`: Construction Pattern Declaration,
Philosophy and Construction Guidelines, Components and Construction Flow, Main
Structure Sketch (ASCII), Construction Flow (ASCII), Trade-Off Analysis, Risk and
Unknowns Audit, and Scope Compatibility Table. Each direction needs its own
component/structural sketch and at least 600 words.

Each direction names its core bet, explicit cost or sacrifice, reversibility,
strongest objection, scope compatibility, and evidence that would change the
choice. Its Trade-Off section argues when this direction wins and what it gives
up; it never ranks sibling proposals or records a pick. When approved scopes are
absent, name assumed boundaries explicitly rather than inventing scope authority.
If an interaction direction or interface map exists, serve it; never silently
reinterpret it. This skill owns divergence and per-direction audit/trade-off
arguments; decision-level comparison and the pick belong to
`stelow-workflow-architecture-contrast` or the human.

**Step 3 — add the hybrid only after every independent direction is complete.**
When enabled and more than one direction exists, compose a hybrid by merging
directions without cross-contaminating their initial generation. The hybrid
carries its own composed component sketch in a fenced block, names the directions
it composes, states what it borrows and sacrifices, and names what must not be
combined. Never let one seed generate with another's output in view.

**Step 4 — stop at the proposals.** Hand over the independent directions and
optional hybrid as one readable document. Do not rank proposals, adopt one, ask
a choice question, or write a selected architecture, approval, or routing
artifacts. The human or architecture contrast owns any pick.

## Output

Write ONE readable Markdown architecture-directions document at the artifact
path the caller supplies (standalone convention:
`architecture-alternatives.md`). The caller may additionally request a
structured record for its own schema; this skill writes no selected architecture,
choice receipt, or machine verification file by default.

Completeness contract (the host validates these minima per direction, following
the caller's breadth):

criteria:
  - id: direction-sections
    kind: count
    text: "All output-format sections present per direction"
  - id: word-count
    kind: count
    text: "At least 600 words"
  - id: tradeoff-decisiveness
    kind: semantic
    text: "Each Trade-Off section argues when its own direction wins and what it sacrifices, without ranking sibling proposals"

## When to Use and Examples

Use when comparing construction directions before planning or code, or composing
a hybrid from directions that already exist.

### Example 1: Sync pipeline

**Input:** "Explore 2 construction directions for a sync pipeline."

**Steps:** generate the two most-different seeds independently with all required
sections and sketches, then compose a hybrid with its own component sketch and
explicit sacrifices.

**Output:** two independent directions plus an optional hybrid; no winner or pick.

### Example 2: Standalone with a verbal request

**Input:** "Which shape fits a small offline notes app? A single local store or a
server sync layer?" with no files.

**Steps:** choose 2 or 3 relevant seeds, generate each independently, state
assumptions about scope and rollout, and stop at the proposals.

**Output:** a directions document with explicit assumptions and no invented
approval or selected architecture.

Should activate: "2 construction options for the sync pipeline", "hybrid from
these architecture directions". Should NOT activate: "implement this direction"
(execution), "pick the UI" (interface methods), "choose the winning construction"
(architecture contrast).

## Edge Cases

### Count allows one direction only

- Generate exactly one direction and skip the hybrid; nothing else exists to
  combine.

### No approved scope map exists

- Derive boundaries from the brief or request, state assumptions explicitly, and
  mark unmapped boundaries instead of inventing scope authority.

### A selected interface or map already exists

- Serve that direction and map; do not redesign the interaction while proposing
  construction. Name any conflict as a decision that belongs to its owner.

### No architecture references are reachable

- State the assumption and proceed with the archetype library; never invent
  feasibility evidence.

## Related Skills

- **stelow-workflow-architecture-contrast**: convergence that contrasts
  construction directions against invariants and records a human pick.
- **stelow-workflow-interface-alternatives**: sibling divergence method for how
  the product behaves before construction is chosen.
- **stelow-workflow-shape-up**: optional input when a shaped product brief exists.

## Environment Adaptation

See `../../references/cli-tools/README.md` when a tool is unavailable and use its
documented fallback. The method still works without subagents; state which
fallback was used.
