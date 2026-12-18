---
name: stelow-workflow-interface-alternatives
description: >
  [stelow] Diverge interaction directions with the 5-archetype library. Use when
  exploring how an interface could work before any proposal is chosen. Produces
  1 to 5 independent directions depending on the caller's exploration breadth,
  each with its own wireframe and trade-offs, plus an optional hybrid when more
  than one exists. Never ranks or picks. Part of stelow and usable standalone.
metadata:
  frequency: monthly
  category: workflow
  execution:
    mode: orchestrated
    recipe: interface-alternatives
    capabilities: [fanout, structured-output]
    write_policy: artifact
    permission_profile: inherit
  context-cost: low
  author: calionauta
  author-url: https://github.com/calionauta
---

# Interface Alternatives

> **Tools:** See `../../references/cli-tools/subagents.md` for parallel worker
> patterns and `../../references/cli-tools/ui-design-research.md` for real
> reference exemplars before proposing layouts.

## Overview

This skill is **divergence, not a decision**. It generates 1 to 5 independent
interaction directions plus an optional hybrid. It stops before any ranking or
pick; `stelow-workflow-interface-contrast` is the convergence method when a
choice is needed.

## Inputs and breadth

Read the request and any supplied inputs — for example `spec-product.md` or a
brief, `tech-recon.md`, approved scopes, an existing interface or map, and
constraints. Those files are usual host inputs, not prerequisites: when one is
absent, derive explicit assumptions from the request and ask only when missing
information would materially change the interface. Never invent approved scope
or user evidence.

The caller selects exploration breadth; default to **3 directions + hybrid** when
none is given. Count `1` means one direction and no hybrid. Count `2` to `5` means
that many distinct archetype directions plus a hybrid unless the caller explicitly
disables it.

| Count | Directions | Hybrid |
|---|---|---|
| `1` | 1 direction only; name the best-fitting archetype | skip |
| `2` | default: A, D | yes |
| `3` | default: A, D, E | yes |
| `4` | default: A, B, D, E | yes |
| `5` | all five archetypes | yes |

The count-to-archetype pairings are defaults a host card also renders. Replace
a default only with a named justification grounded in the request; never silently
change which seeds a count explores. For count `1`, choose and name the single
best-fitting archetype and spend no hybrid.

## Process

**Step 1 — read the method references before generating:**

| File | Covers | When to read |
|---|---|---|
| `references/interface-context.md` | progressive clarification and when to use | **Before starting** |
| `references/interface-reconstruction.md` | context reconstruction and hidden job extraction | **Before generating** |
| `references/interface-rules.md` | separation rule, work-pattern-first composition, smell audit, state coverage, forced trade-off | **Before generating** |
| `references/archetypes.md` | the five direction seeds and their differences | **During generation** |
| `references/output-format.md` | the eight required sections per direction | **During generation** |
| `references/hybrid-recommendation.md` | composed hybrid rules | **Only after all directions finish** |

**Step 2 — generate each direction independently.** Use parallel fresh workers
via `../../references/cli-tools/subagents.md` when available; otherwise generate
each direction in a fresh reasoning pass without letting one direction bias the
next. Each direction starts from its own archetype seed (A conventional standard,
B interaction paradigm shift, C technology vanguard, D radical simplicity,
E expert/command-first) and must differ in at least two material dimensions, such
as interaction model, navigation structure, information architecture, primary
metaphor, user agency, density strategy, feedback model, or temporal flow.

Each direction MUST contain all eight sections from `references/output-format.md`:
Work Pattern Declaration, Philosophy and Design Guidelines, Breadboarding and
Interaction Guidelines, Main Interface Sketch (ASCII), Interaction Flow (ASCII),
Trade-Off Analysis, Design Smell Audit, and State Coverage Table. Each direction
needs its own fenced wireframe and at least 800 words.

The trade-off section argues when **this** direction wins and what it gives up;
it never ranks sibling proposals, names a winner, or records a pick. Never count
palette, copy, naming, or sibling-implementation variants as different
directions. For counts 2-5, ground layouts in at least one real reference
exemplar from `../../references/cli-tools/ui-design-research.md` when reachable;
if none is reachable, say the direction rests on the archetype library alone and
never invent a reference.

**Step 3 — add the hybrid only after every independent direction is complete.**
When enabled and more than one direction exists, compose a hybrid following
`references/hybrid-recommendation.md`. The hybrid MUST carry its own **composed
wireframe** in a fenced block, name the proposals it composes with their headings,
and state what it borrows, what it sacrifices, and what must not be combined. A
hybrid written only as prose cannot pass a visual review gate and is not a
direction. Never use the hybrid to avoid finishing the independent directions.

**Step 4 — stop at the proposals.** Hand over all directions and the optional
hybrid as a readable document. This skill owns divergence and each proposal's
self-audit and per-proposal trade-off argument; decision-level comparison across
proposals and the human pick belong to `stelow-workflow-interface-contrast` (or
the human). Do not rank proposals against each other, pick a winner, ask a
selection question, or write selected-interface, map, approval, or review
artifacts.

## Output

Write ONE readable Markdown proposals document at the artifact path the caller
supplies (standalone convention: `interfaces-alternatives.md`). A host validates
these minima per proposal, following the caller's breadth:

- all eight required sections per `references/output-format.md`;
- at least 800 words per proposal;
- a fenced wireframe per proposal, plus a composed wireframe for a hybrid when present.

The caller may also request a structured record for its own schema; never invent
a separate workflow tree unless the caller asks. This skill writes no selected
interface, breadboard, approval receipt, or machine verification file.

Completeness contract:

criteria:
  - id: proposal-sections
    kind: count
    text: "All 8 numbered sections per proposal per output-format"
  - id: word-count
    kind: count
    text: "At least 800 words"
  - id: tradeoff-decisiveness
    kind: semantic
    text: "Each Trade-Off section argues when its own direction wins and what it sacrifices, without ranking sibling proposals"

## When to Use and Examples

Use when exploring interface directions before code, or when composing a hybrid
after independent directions exist.

### Example 1: Three onboarding directions

**Input:** "Propose 3 interface directions for team onboarding; no existing design."

**Steps:** generate A, D, and E independently with all eight sections each, then
compose a hybrid with its own wireframe and trade-offs.

**Output:** one proposal document with three independent directions and a hybrid;
no winner or pick.

### Example 2: Existing proposals need more breadth

**Input:** two proposals that both use a single form wizard, counting to 3.

**Steps:** keep both as source context, choose the third archetype that adds a
genuinely different work pattern, and only then compose a hybrid.

**Output:** two retained directions plus one contrasting direction and an optional
hybrid, without ranking them.

Should activate: "3 directions for onboarding UI", "hybrid from these proposals".
Should NOT activate: "pick the winning interface" (contrast), "implement the
chosen direction" (execution).

## Edge Cases

### Breadth allows one proposal only

- Generate exactly one direction and skip the hybrid; nothing else exists to
  combine.

### Input has no UI or spec yet

- Derive state coverage and work pattern from the request alone, state
  assumptions, and mark unmapped states instead of inventing screens.

### A direction collapses into another

- Replace it with a different archetype or material dimension; never pad the
  count with a near-duplicate or a palette variant.

### No design references are reachable

- Say the direction rests on the archetype library alone; never fabricate a
  reference exemplar.

## Related Skills

- **stelow-workflow-interface-contrast**: reaction-first convergence that
  contrasts proposals and records a human pick after divergence.
- **stelow-workflow-architecture-alternatives**: sibling method for construction
  directions once an interaction direction is chosen.

## Environment Adaptation

See `../../references/cli-tools/README.md` when a tool is unavailable and choose
the documented fallback. The method still works without subagents or external
design references; state which fallback was used.
