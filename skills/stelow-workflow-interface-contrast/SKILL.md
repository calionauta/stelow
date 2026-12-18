---
name: stelow-workflow-interface-contrast
description: >
  [stelow] Reaction-first Interface Contrast decision method. Use when a person
  must choose between interaction directions or stress-test an interaction
  proposal. Generates genuinely contrasting directions when the input has none,
  preserves the decision-maker's first reaction, and records a human pick instead
  of hiding product authority in an LLM preference. Works standalone or in a host.
metadata:
  frequency: weekly
  category: workflow
  execution:
    mode: orchestrated
    recipe: interface-contrast
    capabilities: [pipeline, structured-output]
    write_policy: artifact
    permission_profile: inherit
  context-cost: medium
  author: calionauta
  author-url: https://github.com/calionauta
---

# Interface Contrast

Use this skill to turn an interaction idea or a pile of near-identical proposals
into a hard decision worth a human's attention. Divergence creates options;
this skill contrasts them and records a pick. It does not create a workflow
stage, own card state, or approve a product commitment.

## Method

0. **Read the evidence you actually have.** Read the request, optional scope or
   proposal documents, and relevant code or design constraints when present.
   Never invent missing scope, approval, or measurements. A real design reference
   is provenance for an option already named or an illustration of its direction —
   never a source of new options and never a substitute for the decision-maker's
   constraints or first reaction.
1. **Frame the decision.** Write one decision question, the fixed constraints,
   evaluation criteria, known missing evidence, and baseline assumptions. Record
   versions only for documents that actually exist.
2. **Preserve the first reaction.** Before showing generated directions, ask for
   the decision-maker's first reaction to the current interface or idea (see
   `../../references/cli-tools/ask.md`) and record it verbatim. If the caller
   supplies a reaction, keep it unchanged; if none is available, record it as
   missing. Do not feed it to direction generation or fabricate it.
3. **Have genuinely different directions to contrast.** This is contrast, not a
   decoration pass over palette, copy, naming, or sibling-implementation variants
   of one idea.
   - If the input already carries proposals, keep them. When they collapse into
     variants of a single approach, add at least one deliberately different
     angle that satisfies the same fixed constraints.
   - If the input carries no proposals, generate 2 to 4 contrasting directions
     yourself. Include a practical baseline plus a deliberately different or
     opposite approach when the constraints allow one; an "edge" direction earns
     its place by exposing what the baseline trades away.
   - Each direction carries its own readable wireframe (ASCII by default),
     primary value, related dimensions, compatibility, core bet, explicit
     sacrifice, strongest argument against it, and the evidence or observation
     that would change the choice. When a direction comes from an existing
     proposal, reproduce that proposal's wireframe verbatim in its option;
     never redraw or summarize it. Only a generated direction draws a new sketch.
4. **Ground scope honestly.** If a scope map or other approved bound exists,
   record which scopes each direction serves or strains against its version.
   When none exists, say so and name unmapped boundaries instead of inventing
   coverage.
5. **Show the real contrast.** Present trade-offs, accepted sacrifice,
   provenance, evidence, missing evidence, and where the options genuinely
   disagree. A recommendation may say which option best fits the evidence and
   constraints; it may not approve the choice or present fake consensus.
6. **Ask, never auto-pick.** When the choice belongs to a human, ask one focused
   structured question with the directions and their wireframes as previews (see
   `../../references/cli-tools/ask.md`). Asking for more evidence, declining the
   current options, or choosing none is a valid answer. An agent may record an
   explicit agent disposition only when the caller delegated that authority.
7. **Record the pick durably.** After a current answer or explicit delegated
   disposition, record selected option, rejected options, accepted sacrifice,
   constraints, first reaction, and whether the pick agrees with that reaction.
   If it departs, record the reason. A settled pick is overturned only by a
   written challenge naming the reason, never quietly rewritten in place.

## Artifact

Write ONE readable Markdown decision document at the artifact path the caller
supplies (standalone convention: `interfaces-contrast.md`). Structured JSON is
optional only when a host asks for its own schema; the readable document is
never reduced to a second hidden decision state.

Keep these exact section headings so a reader and validator can find them:

- `## Fixed constraints`
- `## Evidence`
- `## Next action`
- at least two option headings using a readable stem such as
  `## Option A — <name>` or `## Proposal A — <name>`

Each option heading carries its own fenced wireframe. Prose without a sketch is
not reviewable by a visual gate and does not count as a direction. `Next action`
names the live question or the recorded pick and its evidence; before an answer,
it names exactly what the decision-maker must decide rather than inventing a pick.

## Authority

The agent may classify, generate contrasting directions, and recommend one that
fits the evidence. It may not fabricate decision-maker evidence, first reactions,
or approval. If the choice changes product commitment, budget, or an approval
actor, stop and hand the question to that decision-maker.

## Decision boundaries

- A product commitment or new approval actor goes to the owner of that decision;
  this skill names the required human answer instead of making it.
- Insufficient evidence is named before asking for a pick, with the evidence that
  would change the choice.
- A new scope boundary or dependency is a named challenge to the existing map,
  never a silent edit.
- An already accepted interface with no real alternative needs no comparison;
  say why and return without spending a round.

## Quality checks

Before returning:

- every option has an ID, primary value, related dimensions, compatibility, core
  bet, explicit sacrifice, strongest objection, and a fenced wireframe;
- contrasting directions differ in work pattern, interaction model, or another
  material angle, not merely visual styling;
- every evidence item has provenance and missing evidence is explicit;
- fixed constraints, invariants, and accepted sacrifice are explicit;
- scope coverage names its map version, or explicitly says no map exists;
- first reaction is recorded verbatim or marked missing;
- no pick is invented: `Next action` names the live question, or the pick carries
  a current answer or explicit delegated disposition;
- no missing input is silently invented.

## Examples

### Example 1: An idea with no proposals yet

**Input:** "A team needs to review a 40-line config file before applying it; which
interaction model should I build?" with no existing design.

**Steps:** write constraints and evidence, ask for the first reaction, generate
three contrasting directions (for example inline diff review, staged checklist,
simulation preview), sketch each, name what each sacrifices, then ask the human
to choose or request more evidence.

**Output:** a decision brief with three sketched directions and one live question;
no pick until answered.

### Example 2: Existing proposals collapse into one idea

**Input:** three proposal files that all use a modal wizard with different colors
and button labels.

**Steps:** preserve them as variants, add one genuinely different direction that
satisfies the constraints, contrast the added angle against the original approach,
and ask which trade-off the decision-maker accepts.

**Output:** options that expose a real choice instead of duplicates.

## Edge Cases

### No first reaction available

- Record `missing`, do not infer it from the current design or generated options,
  and ask for it when the decision needs it.

### User wants only a recommendation

- Give the evidence-based recommendation and its strongest counterargument, then
  name the choice still owned by the decision-maker; do not fabricate an approval.

### More evidence is needed before a pick

- Present the directions with the exact missing evidence named in `Next action`.
  `Need more evidence` is a valid decision outcome.

### Input already names an accepted direction

- State that no comparison is needed, name the accepted constraints, and return
  without generating filler options.

## Related Skills

- **stelow-workflow-interface-alternatives**: divergence-only generation of
  interface directions before this contrast step.
- **stelow-workflow-architecture-contrast**: invariants-first construction
  decisions that serve the chosen interaction direction.
