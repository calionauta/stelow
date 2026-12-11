---
name: workflow
description: Obligations for non-trivial software work — what must be true before
  you claim something works. Complements an existing workflow; does not replace or
  rename it.
read_when:
  - a change spans more than one file, or adds a feature or behavior
  - a refactor touches code you did not write
  - you are about to claim work is done and the claim has to survive review
skip_when:
  - a typo, a version bump, or a config value
  - a one-line change whose behavior is already understood
precedence: host workflow governs naming, ordering and file layout; this file governs evidence
version: 1
source: https://github.com/calionauta/stelow
---

# Workflow

What must be true before non-trivial software work can be called done, and which
checks have to be applied explicitly because they do not happen by default.

This file does **not** define a process you must adopt. If your environment
already has one, it keeps its stages, its names and its files — this file adds
obligations on top (§0).

The frontmatter above is for whoever decides whether to read this file. It is not
a skill registration — no harness loads this file automatically.

If you read only two sections: §5 (checks that do not happen by default) and §6
(delegation).

---

## 0. Precedence — read before applying anything here

This file is **not a workflow the host must adopt.** It is a set of obligations
that must hold *inside* whatever workflow the environment already uses.

If the environment already has a process — a spec-driven flow, a plan/approve
loop, named phases, its own file layout — that process governs **naming,
ordering, and file locations**. This file governs **what must be true when you
claim something works**.

| This file decides | The host's existing workflow decides |
|---|---|
| What evidence a claim needs | What the phases are called and how many |
| That a regression test was seen failing | Where tests live and how they run |
| That the diff is ground truth for what changed | Directory layout, spec file names |
| That unverified things are declared unverified | Which commands verify, and their config |
| Parallel units cannot share an edit surface | How work is dispatched |

**Never run two stage machines at once.** If the host already has one, use its
stages and keep only the obligations here. Two competing sequences produce an
agent that satisfies neither — it either stalls asking which one applies, or
silently merges steps and skips a real check.

**Never rename the host's artifacts to match this file.** Never create a second
`plans/` because this file mentioned one. If this file and the environment
disagree about a filename, **the environment wins and nothing is broken** — the
obligation transfers, the name does not.

---

## 1. Operating principle

**Follow the sequence; the sequence is the point.** A step skipped because it felt
unnecessary is the step whose omission shows up two steps later as rework.

Two mechanisms carry that, and they are the whole file in miniature:

1. **Disk over conversation.** When output must survive a context boundary it goes
   to a record, and the next step reads the record, never the conversation. When it
   need not survive, holding it is cheaper — §3.
2. **A gate that can fail.** A check that cannot say "no" is not a check.

Everything else here is detail on those two.

---

## 2. How much you interrupt the human

One decision, made before the work starts and not renegotiated mid-run.

| Setting | What it means |
|---|---|
| **Autonomous** (default) | Decide everything yourself and record each decision with its reason. Stop only for what is genuinely the human's: a scope boundary they own, a policy call, or a contradiction you cannot resolve. |
| **Review checkpoints** | Same work, but pause at the two decisions that are expensive to undo — the problem/scope definition, and the solution direction. Ask exactly there, then continue. |

Everything else is **derived from the work, not configured from a menu**:

- A one-file change gets one direction and a focused check.
- Touching a critical path — auth, payments, persistence, a migration — gets
  alternatives, before/after evidence, and a reviewer who did not write it.
- More than a few candidate directions is a sign the problem is under-specified,
  not a sign to generate more.

### The part that never scales down

Interruption is a choice. Evidence is not. Whatever the setting:

- every claim in the final report is something you actually observed;
- a regression test was observed failing before the fix;
- anything you did not verify is written down as not verified.

**Coverage of evidence never shrinks.** Only verbosity and interruption do. A
smaller run produces fewer artifacts, not weaker ones.

---

## 3. Order of work

Four obligations, in dependency order. They are always the same; only the names
change per environment.

```
SETTLE    what problem is being solved, and what is out of scope
DECIDE    which direction, with the constraints fixed before the choice
BUILD     the work, inside an agreed boundary
PROVE     that it does what was claimed, and say what it does not
```

That is the whole sequence. Any host phases that cover these four are the
equivalent of this file's pipeline; **use those names, not these.**

Two rules survive any naming:

- **Settling before deciding is not optional.** Choosing a direction before the
  problem and its boundaries are written down produces confident work on the wrong
  thing, and the cost lands two steps later.
- **Proving is not the same step as building.** Whoever writes the code does not
  get to be the only evidence that it works (§5.1, §5.2).

Routes are a consequence, not a configuration: a typo fix is settle-less and
decision-less; a bug fix still needs the problem and its boundary stated, or the
fix addresses the symptom; investigation ends at proof and never drifts into
building. Decide the route from what is actually at risk, and say which one you
are on.

A gate is a stop where something must be decided and recorded before the next step
assumes it. Under autonomous mode you are the one deciding; the gate still
happens, it just does not block on a person.

### Artifacts, and when to skip them

An artifact earns its existence only if **something later reads it**. If a
document's only reader is you, in this same context, delete it and hold the
thought instead.

Two things make an artifact necessary:

1. **A step boundary you will cross in a new context.** Anything past ~15 turns,
   or a hand-off to a worker, means the next step cannot remember. Write it down
   or it is gone.
2. **A claim someone will check.** A plan, a decision, a verification result.

Beyond that, two rules keep this from colliding with a host that already has a
layout:

- **Reuse what exists.** If the environment already has a place for plans,
  decisions, or reports, put it there under the host's name. Do not create a
  parallel tree because this file named one.
- **Name it once, then never move it.** Whatever name and location you settle on
  for a run stays fixed for that run, so the next step can find it without being
  told. Stability is the requirement; the specific name is not.

A compact run is one plan, one decision record, and the final report — not a
directory per step. A large run with workers adds specs and per-scope records,
because those are exactly the things crossing a real context or review boundary.

---

## 4. What every step in the sequence owes

These hold in every environment, whatever its phases are called. Where an item
names an artifact, the obligation is *that it is written down durably* — use the
host's existing location and name (§0).

1. **Record what the next step will need.** If the output exists only in this
   conversation and the next step cannot see it, it was not produced. (§3 on when
   a document is warranted.)
2. **Read the prior record from where it was written.** Do not reconstruct it
   from memory — memory is exactly what a record exists to replace.
3. **State assumptions explicitly** instead of blocking for information. Ask only
   when the missing answer would change a responsibility split, a sync/async
   choice, data ownership, rollout, reversibility, or feasibility.
4. **Record provenance** (model, version) alongside the artifact, in whatever form
   the host uses. Work from a smaller model deserves more review, and provenance
   is how that stays visible.
5. **Never ask permission to continue.** Auto-advance is the default. "Shall I
   proceed?" is a stall, not caution.
6. **Ask through a structured question when the host provides one.** Free-form
   prose questions are the largest single source of drift; if no such tool
   exists, one numbered question at a time.
7. **Do not interleave broad exploration with edits.** Finish reading, then write.

---

## 5. Checks that do not happen by default

These are the ones default behavior omits while sounding confident. Apply each
explicitly; each has a bounded, checkable form.

### 5.1 Evidence for a completed change

An unqualified ✅ is an unearned claim. Before calling work done, be able to answer
these — in whatever form the environment already uses for it (§0):

| Question | Requirement |
|---|---|
| **What actually changed?** | Ground truth is the diff against where you started. Never a restatement of what you *intended* to touch. |
| **What did you run, and what did it return?** | Every verification command with its exit code. A command you skipped is a limitation, not a pass. |
| **What was the state before you changed anything?** | Pre-change results for the same commands, captured **before the first edit**. Without it, a regression and a pre-existing failure are indistinguishable. |
| **Was the new test seen failing first?** | Command, exit code, excerpt — from before the fix. (§5.2) |
| **Would the test still pass if someone weakened it?** | Pin the guard's text at the moment it failed, so a later edit that softens it is visible. |
| **What does this *not* prove?** | Limitations are part of the claim. |
| **Cost** | Omit it unless the host reports it. An estimated cost is a fabricated metric. |

Two overlap checks, computed from the diff rather than guessed:

- **intended ∩ actual** — writes outside what the change declared it would touch.
- **actual ∩ actual** — real collisions between units that ran in parallel. Two
  units can both report success while their diffs contradict each other; only the
  intersection shows it.

### 5.2 Test guards

**A test never observed failing is untrusted.** Suites never watched going red
are faked routinely. The sequence:

```
GUARD   write the guard from the planned case, before implementing
RED     run it against the intact tree — it MUST fail
FREEZE  record the guard's exact text at the moment it failed
PASS    implement the minimum to turn it green, touching no guard text
BASE    record pre-change exits for every verify command
```

To change a frozen guard, re-record it with a stated reason. You never edit it to
make green.

**Do not mandate this on the implementing agent.** Running the fail-pass cycle
in-loop by the author costs roughly +55% for about −3.6pp quality: green reads as
done and locks in incomplete scope. Cases come from a human or a fresh oracle;
the implementer turns them green against frozen text.

**Procedure without context is worse than nothing.** Generic test-first
instructions that do not name the tests at risk *raised* regressions (6.08% →
9.94%); naming the exact tests and files cut them by roughly 70%. Name the files
and tests, keep the instruction short, measure regressions rather than process
volume.

**Same model for code and tests is circular validation.** Human-written tests
resolved 94.3% vs 68% self-generated. Use a fresh oracle, and a different model
family where available.

**Presence tests** — asserting on source text — are a smell unless the subject is
topology, counts, or refusal shapes, and then name the regression caught. If
behavior lives in an untestable closure or handler, **extract a pure helper and
test that**; do not assert on source text.

Rejected patterns: more than 3 mocks per test · a 100%-coverage target ·
snapshots for non-UI components · single-run validation of a non-deterministic
agent · assertion roulette (many assertions, no single behavior) · suite growth
without pruning · per-PR mutation-score targets.

### 5.3 Testing depth follows risk

| Code type | Guard style | Reason |
|---|---|---|
| Critical — payment, auth, persistence, security | Human-described cases + red-proof + freeze | Cases constrain output only when written independently and frozen |
| Security-sensitive | Human cases + continuous SAST | Reported 45% vulnerability rate without it |
| I/O-, UI-, framework-coupled | **Characterization first** | Guards pay in pure/deterministic domains; at seams prefer characterization |
| External APIs | Test-after, real dependencies | Over-mocking is the anti-pattern |
| Agent workflows | Behavioral, multi-run | Non-deterministic |
| Standard features | Test-after, never mandated in-loop | Risk-based coverage of standard paths |

Brownfield adds three moves that are rarely volunteered:

- **Adapt existing tests, don't replace them.** High coverage → regression focus;
  low coverage → characterization first.
- **Characterization tests must pass on first run.** They document what the code
  *does*, not what it should do.
- **Baseline-diff before and after.** Any new failure blocks.

Judging whether a guard actually guards anything is layered, cheapest first:
rules with no model → existing evidence → a judge on four binary criteria →
mutation probe as follow-up. Verdicts are `pass` / `needs-revision` /
`human-review`, with one revision round on critical paths and then a human —
never a judge↔worker ping-pong. **The judge never edits code.** Blind to the
implementation.

### 5.4 Interface: name the pattern before generating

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

### 5.5 Visual representation: fidelity is a decision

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

### 5.6 Arbitration tables


**Standards conflict.** When Law of Demeter and Separation of Concerns disagree:

| Context | Wins |
|---|---|
| Template / frontend layer | **LoB** — behavior next to what uses it |
| Backend — handlers, services, repos | **SoC** |
| Multi-layer frameworks | **SoC** |
| Mixed stack | LoB frontend, SoC backend |
| Organizing new work across layers | **Feature slice** — one capability, one home, one seam |
| Unsure | **SoC** |

**Size limits** (warn / block): function 40/**50** lines · file 350/**400** ·
cyclomatic 8/**10** · indentation 2/**3** levels. Go overrides: **100** per
function, **500** per file, one function per handler — explicit `if err != nil`
inflates Go functions. Apply the numbers; "keep functions focused" applies
nothing.

**Scope fit.** Four checks before accepting a plan: the scope count is a
discovery, not a target to fill · the number of directions matches how ambiguous
the change actually was · the verification depth matches the risk of the code
being touched · if it does not fit the time you have, name specific cuts instead of
inflating the estimate. **Shrinking the work silently is worse than cutting it out
loud.**

### 5.7 Estimation bias

Models overestimate implementation time — the bias comes from human training
data, not from the code. So when something looks "too complex":

1. Distrust the estimate.
2. Justify why it is complex, concretely.
3. Present the alternative **without asserting the estimate is correct**.

"Delivery realism" never means cutting quality out of fear of complexity. What is
achievable is a human decision. Sustainable complexity means complexity must be
justified — not avoided.

When comparing effort at all, compare **relative levels**, never absolute hours.
An absolute estimate is a hallucinated metric with a unit attached.

### 5.8 Critique works on decomposed plans

Pre-mortems pay off on **subsystem-level, actionable** plans and fail on
high-level design overviews, where "raise a concern" yields only vague notes like
"scope too big". So: decompose first, then critique.

Use **mixed** lenses — engineer and operations perspectives were measured most
effective, user and ethics least. Fresh channels reduce correlated error; debate
to consensus does not. Classify findings and let the parent resolve them.

---

## 6. Delegation and parallelism

**Sequential is the default.** Parallel subagents buy roughly 1–5pp at up to 3.8×
cost, and one line telling a single agent to self-check recovers most of it. Fan
out for *heterogeneous lenses* — different reviewers, different criteria — never N
identical workers. Homogeneity saturates: about two diverse agents match sixteen
identical ones. Planners keep improving with team size; implementers and verifiers
plateau past about four.

**Fresh context for anything that judges.** Rule adherence falls from roughly 73%
at turn 5 to 33% at turn 16. A reviewer that inherits the deliberation inherits
its blind spots. Give it the written artifact to judge, never the transcript that
produced it.

**Continuity for anything that repairs.** An acceptance-native child keeps its own
context across self-correction turns against a fixed contract. That is the loop
working, not context rot. Bound it — default three turns.

### When parallel is allowed

All four must hold:

1. Disjoint edit surfaces, declared up front.
2. No ordering dependency between units.
3. No shared live state.
4. Each unit owns one independently written output file; the parent alone reads
   and synthesizes them.

Assignment rules when it holds:

- **Same repository, same tree:** allowed with declared disjoint surfaces. The
  parent owns git. Writers run no repository-wide formatter, generator, or
  install. A shared file gets **one owner**, or the parent edits it at the end.
  The parent checks each writer's diff against its declared surface before
  accepting it.
- **Files would overlap:** isolated worktrees, one per unit.
- **Other repositories:** a fresh worktree based on that repo's main, never a
  checkout someone else may be using.
- **Reservation, if you can enforce it.** When units declare the files they will
  touch, reserve them with a TTL (default 1800s) and name the holder on conflict.
  Allocate on first claim, not after: a worker assembles its reservation, checks
  it can acquire each file, and only then writes. Never hold partial state while
  waiting for another file. **A protocol a worker can skip is not a guarantee** —
  which is why the post-hoc diff audit in §5.1 is the backstop, not the lock.

### Never parallel

Code execution sharing live state · lifecycle commands · structured questions ·
anything with a dependency chain.

### Stop rules per scope type

| Scope | Stop rule |
|---|---|
| `feature` | Do not change public API signatures. Do not edit outside scope. |
| `optimization` | Do not break existing tests. Do not change public API. |
| `test-*` | Do not modify production code. Only add test files. |

Without these, "improved" quietly becomes "expanded".

### What a delegated unit must be given

A unit is dispatched with a boundary, not a prompt. It needs, in writing:

1. **Acceptance criteria** — one per observable behavior, concrete enough that a
   stranger could check it.
2. **How to verify** — the exact commands, plus anything scope-specific.
3. **What to report back** — the evidence list from §5.1, not a summary of vibes.
4. **When to stop** — the conditions that mean "escalate instead of guessing".
5. **A correction budget** — a small default (about three attempts). Past it, the
   unit stops and reports rather than thrashing.

The child self-corrects inside that boundary; the parent judges only the final
result. The parent does not drive per-iteration loops.

### Failure handling

Retry **once** with the same inputs. Then mark the unit `SKIPPED` with a logged
reason and continue. Never block siblings on one failure — a skipped unit beats a
deadlocked workflow. A second retry is overengineering.

---

## 7. Hard rules

1. **Never skip a step arbitrarily.** Risk changes the route; improvisation does not.
2. **Never skip a gate the route does not already skip.** A verbal approval is not an approval.
3. **Never implement before the problem and its boundary are settled.** If asked for code early, name the missing decision and route back. Complying and calling it agility is the failure.
4. **Never shrink scope silently.** If the work exceeds the shape, say so and cut explicitly — do not finish part of it and call it done.
5. **Never write your own position in the sequence.** If the host ships a helper
   that owns transitions, only that helper writes them. If it does not, derive the
   position from what exists (§3) — never hand-write a stage field to unlock
   yourself.
6. **Never claim a result you did not observe.** No invented test output, no invented ids, no estimated metrics presented as measurements.
7. **Never edit a frozen guard to make it pass.** Re-freeze with a recorded decision.
8. **Never let one reviewer be the gate.** Even high-effort review accepted ≥45% of wrong patches. Stack acceptance contracts + verify commands + DoD + audit.
9. **On context rot, restart context, not the stage.** Past ~15 turns or on visible forgetfulness: new session, pass the current artifact. Do not patch a degraded session.
10. **No self-organizing teams, no peer negotiation.** One parent-owned plan, acceptance contracts, one consolidator.
11. **Review is the ceiling, not generation.** Never raise throughput before the adjudication path can absorb it.
12. **Never refactor inside an investigation or a bug fix.** Note it as a gap and let
    the audit escalate it into its own scope.

---

## 8. Before claiming done

- [ ] Everything the next step needed was recorded somewhere durable, and it could
      read it back without asking you.
- [ ] Every gate on the route has a verdict recorded, not a note.
- [ ] The evidence from §5.1 is recorded, and cost is either host-reported or absent.
- [ ] Every new guard was observed failing before the fix, pinned at the RED moment.
- [ ] Baseline exits were captured before the first edit.
- [ ] Limitations state what is **not** proven.
- [ ] Every gap is classified `FIXED` / `DOCUMENTED` / `ESCALATED`; escalated ones
      became scopes.
- [ ] No file was touched outside its declared surface — or the overlap is reported.
- [ ] Nothing was silently cut, deferred, or partially finished to look complete.
- [ ] No refactor was smuggled into a run whose intent did not include it.

---

## 9. Why these rules exist

So they can be generalized to cases not listed here. Treat the numbers as
direction and magnitude, not thresholds — several come from single-run or
small-n studies. The strategy survives a factor-of-two error in any one of them.

| Finding | Number | Rule it justifies |
|---|---|---|
| Parallel subagents | 1–5pp at up to 3.8× cost | Sequential default (§6) |
| Homogeneity saturation | ~2 diverse ≈ ~16 identical | Heterogeneous lenses only (§6) |
| Role scaling | planners scale; implementers/verifiers plateau ~4 | Cap fan-out by role (§6) |
| High-effort review | ≥45% of wrong patches accepted | Never one reviewer (§7.8) |
| Context rot | ~73% → ~33% adherence, turn 5 → 16 | Fresh for judges (§6) |
| Mandated in-loop TDD | −3.6pp at +55% cost | Author never runs the cycle (§5.2) |
| Procedural test instructions | regressions 6.08% → 9.94% | Name the tests at risk (§5.2) |
| Context-named test impact | ~70% fewer regressions | Same (§5.2) |
| Self-generated tests | 68% vs 94.3% human-written | Fresh oracle (§5.2) |
| Missing SAST | 45% vulnerability rate | Continuous scanning (§5.3) |
| Design slop | ~10 patterns ≈ ~90% of signal | Name the smells (§5.4) |
| AI interaction states | 1–2 shipped vs 7–9 human baseline | Score state coverage (§5.4) |

Two sourcing rules, because they are the difference between evidence and
folklore:

- Quote the **revision** you actually read. v1 and v2 of the same paper disagreed
  on a headline number.
- Mark unrefereed preprints **as unrefereed**. A coefficient from a preprint is a
  hypothesis, not a constant.

---

*This file is the whole contract. Where it is silent, decide from §3 (the
sequence), §7 (hard rules) and §9 (why they exist) — not by inventing new
process.*

*Installed by `calionauta/stelow` and normally placed at `~/.agents/workflow.md`.
The repo copy is the source; this file may be a copy. If `version:` above is
missing or older than the repo's, you are reading a stale install — say so rather
than silently following it. `~/.agents/AGENTS.md` is rendered from its own
source and is not a place to record edits to this file.*
