---
name: stelow-workflow-architecture-contrast
description: >
  [stelow] Invariants-first Architecture Contrast decision method. Use when a
  person must choose among construction directions or stress-test an existing
  architecture proposal. Generates genuinely contrasting directions when the
  input has none, preserves fixed invariants and the decision-maker's first
  reaction, and records a human pick without hiding technical authority in an
  LLM preference. Works standalone or in a host.
metadata:
  frequency: weekly
  category: workflow
  execution:
    mode: orchestrated
    recipe: architecture-contrast
    capabilities: [pipeline, structured-output]
    write_policy: artifact
    permission_profile: inherit
  context-cost: medium
  author: calionauta
  author-url: https://github.com/calionauta
---

# Architecture Contrast

Use this skill to turn a construction idea or set of near-identical architecture
proposals into a hard decision worth a human's attention. Divergence creates
construction directions; this skill contrasts them against invariants and records
a pick. It does not create a workflow stage, own card state, or approve a product
commitment.

## Method

0. **Read the evidence you actually have.** Read the request, optional briefs,
   scopes, chosen interaction direction, interface map, codebase evidence, and
   construction constraints. Never invent scope, feasibility, provenance, or
   approval. A reference architecture cited here is provenance for a direction
   already named — never a source of new directions. If `selected-interface.md` or
   a breadboard map exists, the construction must serve the chosen interaction,
   never reinterpret it.
1. **Frame the decision and invariants.** Write one decision question, fixed
   constraints, invariants that must hold regardless of direction, evaluation
   criteria, known missing evidence, and baseline assumptions. Record versions
   only for documents that actually exist.
2. **Preserve the decision-maker's first reaction.** Before showing generated
   directions, ask for the decision-maker's first reaction to the current
   architecture or approach (see `../../references/cli-tools/ask.md`) and record
   it verbatim. If the caller supplies one, keep it unchanged; if none is
   available, record it as missing. Do not feed it to generation or fabricate it.
3. **Have genuinely different construction directions to contrast.** This is
   contrast, not a decoration pass over naming, framework choice, or
   sibling-implementation variants of one structure.
   - If the input already carries proposals, keep them. When they collapse into
     variants of a single structure, add at least one deliberately different
     angle that keeps every invariant.
   - If the input carries no proposals, generate 2 to 4 contrasting directions
     yourself. Include a practical baseline plus a deliberately different or
     opposite structure when constraints allow one; an "edge" direction earns
     its place by exposing what the baseline trades away.
   - Each direction carries its own structural or component sketch (ASCII by
     default), primary value, trade-offs, reversibility, compatibility with
     existing scopes, core bet, explicit sacrifice, strongest objection, and the
     evidence or observation that would change the choice. When a direction comes
     from an existing proposal, carry its approved sketches and flow diagrams
     unchanged; only a generated direction draws new ones.
4. **Ground scope honestly.** If an approved scope map or interface map exists,
   record compatibility against its version and name which scopes each direction
   serves or strains. When none exists, say so and name unmapped boundaries
   instead of inventing coverage.
5. **Show the real contrast.** Present trade-offs, reversibility, accepted
   sacrifice, provenance, evidence, missing evidence, and where directions
   genuinely disagree. A recommendation may say which direction best fits the
   invariants and evidence; it may not approve the choice or turn its own
   preference into technical authority.
6. **Ask, never auto-pick.** When the choice changes technical authority or
   cannot be made from current evidence, ask one focused structured question
   with the directions and sketches as previews (see
   `../../references/cli-tools/ask.md`). Asking for more evidence, declining the
   options, or choosing none is a valid answer. An agent may record an explicit
   disposition only when the caller delegated that authority.
7. **Record the pick durably.** After a current answer or explicit delegated
   disposition, record selected direction, rejected directions, accepted
   sacrifice, constraints, invariants, first reaction, and whether the pick
   agrees with that reaction. If it departs, record the reason. A settled pick
   is overturned only by a written challenge naming the reason, never quietly
   rewritten in place.

## Artifact

Write ONE readable Markdown decision document at the artifact path the caller
supplies (standalone convention: `architecture-contrast.md`). Structured JSON is
optional only when a host asks for its own schema; the readable document is not
reduced to a second hidden decision state.

Keep these exact section headings so a reader and validator can find them:

- `## Fixed constraints`
- `## Evidence`
- `## Next action`
- at least two option headings using a readable stem such as
  `## Option A — <name>` or `## Direction A — <name>`

Each direction carries its own fenced structural sketch. A direction written only
as prose cannot be reviewed or compared structurally. `Next action` names the
live question or the recorded pick and its evidence; before an answer, it names
exactly what the decision-maker must decide instead of inventing a pick.

## Authority

The agent may classify, generate contrasting directions, and recommend one that
fits the invariants and evidence. It may not fabricate decision-maker evidence,
measurements, first reactions, or technical approval. If the construction choice
changes product commitment, budget, or an approval actor, stop and hand the
question to that decision-maker.

## Decision boundaries

- A product commitment or new approval actor goes to the owner of that decision;
  this skill names the required human answer instead of making it.
- Insufficient evidence is named before asking for a pick, with the evidence that
  would change the choice.
- A new scope boundary, dependency, or construction invariant is a named challenge
  to the existing map or decision, never a silent edit.
- An already accepted architecture with no real alternative needs no comparison;
  say why and return without generating filler directions.

## Quality checks

Before returning:

- every direction has an ID, primary value, trade-offs, reversibility, scope
  compatibility, core bet, explicit sacrifice, strongest objection, and a
  fenced structural sketch;
- contrasting directions differ in structure, responsibility split, data
  ownership, flow, or another material angle, not merely naming;
- every evidence item has provenance and missing evidence is explicit;
- fixed constraints, invariants, and accepted sacrifice are explicit;
- scope/interface compatibility names its map version, or explicitly says no map
  exists;
- first reaction is recorded verbatim or marked missing;
- no pick is invented: `Next action` names the live question, or the pick carries
  a current answer or explicit delegated disposition;
- no missing input is silently invented.

## Examples

### Example 1: A sync pipeline with no proposals yet

**Input:** "We need offline edits to sync across devices with conflict handling;
which construction should we use?" with invariants requiring no data loss.

**Steps:** frame constraints and invariants, ask for the first reaction, generate
three contrasting directions (synchronous server authority, local-first event
log, queue-based reconciliation), sketch each, state reversibility and sacrifices,
then ask the human to pick or request evidence.

**Output:** a decision brief with three sketched directions and one live question;
no pick until answered.

### Example 2: Existing proposals are near-identical

**Input:** three proposals that all use one modular monolith with different folder
names.

**Steps:** retain them as variants, add one genuinely different direction that
keeps the invariants, contrast its trade-offs against the baseline, and ask which
sacrifice the decision-maker accepts.

**Output:** options that expose a real construction choice, not renamed copies.

## Edge Cases

### No first reaction available

- Record `missing`, do not infer it from the current design or generated options,
  and ask for it when the decision needs it.

### Evidence cannot settle the choice

- Present the directions with missing evidence named in `Next action`;
  `Need more evidence` is a valid outcome and never becomes a fake approval.

### Approved interaction direction constrains construction

- Treat the chosen interface/map as an invariant to serve; conflict belongs to its
  owner, not to a silent reinterpretation in a construction sketch.

### Input already names an accepted architecture

- State that no comparison is needed, name the accepted invariants, and return
  without generating filler directions.

## Related Skills

- **stelow-workflow-architecture-alternatives**: divergence-only generation of
  construction directions before this contrast step.
- **stelow-workflow-interface-contrast**: interaction decision that construction
  serves, never reinterprets.
