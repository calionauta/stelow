---
name: workflow-ui
description: Interface vocabulary extracted from workflow.md — work patterns, smells,
  interaction states, archetypes and representation fidelity.
read_when:
  - the work is an interface: a screen, a flow, a component, a layout
  - a proposal has to justify its structure instead of describing it
source: extracted verbatim from agent-harness-blueprint@5116a56 stack/agents-md/workflow.md §5.4–§5.5
version: 2
---

# Interface vocabulary

The obligation stays in `workflow.md` §5.4: every proposal names its pattern and
self-audits the smells it avoids. This file carries the vocabularies, because they
decay faster than the evidence rules and are the least useful part of the
contract for backend and ops work. It is loaded on demand and changes nothing
about the evidence rules.

## Interface: name the pattern before generating

> A designer who can name 10 smells can see them. A model that cannot name them
> will keep generating them.

Naming anti-patterns changes output *before* any token is generated. Three
vocabularies carry most of the work.

**7 Work Patterns.** Collapses open-ended layout choice into seven families that
imply composition:

| Pattern | Composition |
|---|---|
| `Monitor` | Scan density, information radiators, priority via position and color |
| `Operate` | Direct manipulation, minimal chrome, maximum work area |
| `Compare` | Side-by-side or scroll-synced, consistent columns, deltas highlighted |
| `Configure` | Progressive disclosure, preview beside controls, clear commit point |
| `Learn` | Reading rhythm (65–75ch measure), narrative hierarchy, progressive reveal |
| `Decide` | One dominant action, proof elements as supporting cast |
| `Explore` | Facets, forgiving filters (OR over AND), reversible actions |

Every proposal opens by declaring its pattern and the composition that implies. A
layout contradicting its declared pattern is a **compositional gap** — a Monitor
surface as a centered hero, a Decide surface as a dense table. Multi-pattern
surfaces declare a primary pattern; secondary zones are subordinate in weight,
position, or size.

**10 Design Smells.** Tech gradient · generic indigo "because software" · feature
tile grid · accent rail · unearned blur · stat monument · icon topper · bounce
everywhere · default type · center stack. Roughly ten patterns account for most
of the "looks AI-generated" signal. Post-generation audit adds gradient text,
nested cards, gray-on-color, redundant microcopy.

**Every proposal self-audits which smells it avoids** — the audit is a section
of the proposal, not a review note. The forcing rules that keep a set of
proposals from collapsing into one idea restated live in §5.5.

**Nine interaction states per interactive component** — idle, hover,
active/pressed, focus, disabled, loading, empty, error, overflow. The human
baseline is 7–9 per component; AI-generated work typically ships 1–2 (idle, maybe
hover). Target ≥6 applicable states, scored only on interactive components;
display-only components are excluded. This is the most quantitative proxy for UI
quality available, and the omitted states are almost always the unglamorous ones.

**Reaction-first, invariants-first.** Capture the first reaction *before*
comparing alternatives, so the comparison cannot rewrite the instinct that
prompted it. Fix constraints *before* ranking directions, so the winner cannot be
the option that quietly dropped an invariant.

## Visual representation: fidelity is a decision

A picture at the wrong fidelity is worse than no picture. Too much detail commits
decisions nobody made; too little hides the one that matters. Pick the
representation for the question being answered, and let the medium enforce the
level — a fat marker sketch cannot acquire detail, and a structured map cannot
pretend to be a picture.

**Explore along named archetypes, not "three options".** Five philosophies, each
optimizing for something different, so the set cannot collapse into variations of
the same idea:

| | Philosophy | Optimizes for | Gives up |
|---|---|---|---|
| A | Conventional | Familiarity, short learning curve, low usability risk | Distinctiveness |
| B | Paradigm shift | Reframing the mental model — form→conversation, search→discovery | Familiarity, onboarding |
| C | Technological vanguard | Leverage from capability — prediction, automation, natural language | Predictability, simpler failure modes |
| D | Radical simplicity | Subtraction: the smallest interaction that still solves it | Power, density, edge cases |
| E | Expert / command-first | Throughput, fluency, keyboard speed, control | Discoverability, guidance |

**D and E are not the same answer.** D removes complexity so anyone can use it; E
removes guidance so an expert is fast. D optimizes clarity, E fluency. A proposal
claiming both has chosen neither.

Two forcing rules, because an unconstrained set converges on one idea restated:

- Any two proposals differ in **at least two** of: interaction model, navigation
  structure, information architecture, primary metaphor, user agency, density
  strategy, feedback model, temporal flow.
- Every proposal **gives something up**. "Best of all worlds" is rejected on
  sight.

**A hybrid is a layout, not a summary.** It gets its own composed sketch — drawn
as the combination actually looks, never "combine A and C" and never a copy of
either. It names what it borrows, what it sacrifices to stay coherent, and what
must **not** be combined. Name the proposals it merges so a reader can reach them
without scrolling.

**Four representations, four different questions:**

| Representation | Answers | Must not contain |
|---|---|---|
| Fat marker sketch | "What is the shape of this?" — coarse regions, only the labels that carry the idea | Type, color, spacing, icons, real copy |
| Wireframe | "What exists, and where does it sit?" — hierarchy, regions, placement | Visual design, states |
| Flow | "What happens, in what order?" — navigation, transitions, responses | Layout |
| Breadboard | "What can the user do, and what is wired to what?" — places, affordances, control and data flow | Visual design, entirely |

**When each appears.** At the *shape/proposal* moment: a fat marker sketch or
wireframe per proposal — enough to argue about, not enough to commit. At
*selection*: the chosen direction becomes **one** breadboard, never one per
option. Before *handoff*: the breadboard plus interaction-state coverage (§5.4) —
the two things an implementer cannot infer from prose.

**The breadboard's blocking test** decides structure, and it is the part that is
easy to get wrong:

> Can the user interact with what is behind this thing?

**No** → a separate *place* (a modal, a full-screen mode, another screen).
**Yes** → the same place with local state (a dropdown, a tooltip, a checkbox that
reveals fields).

Three consequences follow, and each is a common error:

- **Navigation wires to the place, not to a widget inside it.** Wiring to the
  button in the destination hides that the whole screen changed.
- **A store lives where it is read, not where it is written.** Trace the readers;
  writes from elsewhere are reaching into someone else's place.
- **A name you cannot point at is not a name.** `database`, `api`, `service`,
  `helper`, `data` are not affordances; `userRepo.save()` is.
- Not affordances, despite looking like them: visual containers, internal
  transforms, and navigation mechanisms.

**Render with whatever the environment has; never mandate a renderer.** A diagram
is a projection of a structured source — a map, a table, an ordered list — never
hand-written markup. If the environment renders, render; if it cannot, the fenced
text stands on its own and is still the artifact. Two rules:

- **Never let a picture claim more than the source.** A diagram of an unchecked
  map presents a hole as a decision.
- **Never require a specific tool.** A workflow that only works with one renderer
  has made the renderer part of the contract.

## Interface decision loop — the 80/20

The operation skills (`stelow-workflow-interface-alternatives` for divergence,
`stelow-workflow-interface-contrast` for convergence) carry the full pipeline. A
host that only needs the decision worth a human's attention runs these six steps:

1. **Frame the decision.** One decision question, the fixed constraints, the
   evaluation criteria and the known missing evidence. Read the approved Scope
   Map when one exists and record its version.
2. **Preserve the first reaction.** Ask the decision-maker's first reaction to
   the current interface or approach BEFORE showing any generated option, and
   record it verbatim. Do not feed it to the generators — options anchored to it
   are not alternatives.
3. **Generate 1–5 proposals along distinct archetypes** (default 3: A, D, E; one
   fresh worker per archetype, plus a hybrid when more than one exists). Each
   proposal names its work pattern, self-audits the 10 smells, covers its
   applicable interaction states, gives something up, and differs from every
   other proposal in at least two dimensions (interaction model, navigation
   structure, information architecture, primary metaphor, user agency, density
   strategy, feedback model, temporal flow). A hybrid
   gets its own composed sketch, names what it borrows and sacrifices, and says
   what must not be combined.
4. **Contrast, do not decorate.** Present at most 3–5 options: accepted
   sacrifice, which delivery slices each serves or creates friction for, the
   trade-off and the missing evidence. An agent may recommend; it never approves.
   The pick is the decision-maker's.
5. **Record a selection receipt.** Selected option, rejected options, accepted
   sacrifice, covered scope ids and map version, constraints, first reaction, and
   whether the pick agrees with that reaction (if it departs, the reason). A
   settled pick is overturned only by a written challenge — never edited in place.
6. **Route, do not steamroll.** A decision that changes the product commitment or
   scope goes back to shape; a scope boundary nobody mapped is a scope-map
   challenge, never a silent map edit; missing evidence is named before asking
   for a pick; an existing accepted interface needs no comparison.

### Diagrams that earn a decision

Screen layout is ASCII (a fat-marker sketch or wireframe, kept in a monospace
block). A flow or structure is a small Mermaid diagram — one per option, short
labels, rendered by whatever the host has. If the syntax is in doubt, fall back
to ASCII rather than ship a broken diagram.

| Mermaid kind | Answers | Use when |
|---|---|---|
| `flowchart LR` | What places exist, and what leads to what? | breadboard, navigation, IA links; places as `subgraph`, affordances as nodes, control flow solid, data flow dashed |
| `flowchart TB` | What happens in what order? | ordered waves, step sequence |
| `mindmap` | How is the information organised? | information architecture, menu/sitemap hierarchy |
| `swimlane-beta LR` | Who does what across actors/roles? | multi-actor handoff, user ↔ system ↔ admin flows |
| `sequenceDiagram` | What is exchanged, in what order? | async actions, request/feedback, error paths |
| `stateDiagram-v2` | Which states and transitions exist? | component/flow lifecycle, loading/empty/error/disabled coverage |
| `journey` | Where does the experience dip? | onboarding/multi-step flow trade-offs (scores are judgment) |
| `quadrantChart` | Which option wins on two axes? | contrasting options (e.g. familiarity × distinctiveness, effort × impact) |
| `radar-beta` | Which option wins across several criteria? | contrasting options against three or more criteria |

Never fabricate numeric positions for `quadrantChart`, `radar-beta` or `journey`
to make a picture look more certain than the evidence: scores come from the
recorded criteria and are labelled as judgment; prefer a table when they cannot
be grounded. The structured source is the artifact; the diagram is a projection
of it and never claims more than the source.

