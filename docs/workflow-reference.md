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
version: 2
reviewed: 2026-12-12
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

**Never run two stage machines at once.** Use the host's stages and keep only the
obligations here; two competing sequences produce an agent that either stalls
asking which applies or merges steps and skips a real check.

**Never rename the host's artifacts to match this file** — no second `plans/`
because this file mentioned one. If they disagree about a filename, **the
environment wins and nothing is broken**: the obligation transfers, the name does
not.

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

Everything else is **derived from the work, not configured from a menu**: a
one-file change gets one direction and a focused check; a critical path — auth,
payments, persistence, a migration — gets alternatives, before/after evidence and
a reviewer who did not write it; more than a few candidate directions means the
problem is under-specified, not that you should generate more.

### The part that never scales down

Interruption is a choice. Evidence is not. Whatever the setting: every claim in
the final report is something you observed; a regression test was observed failing
before the fix, for the reason the request names (§5.2b); anything you did not
verify is written down as not verified. **Coverage of evidence never shrinks** —
only verbosity and interruption do, so a smaller run produces fewer artifacts,
not weaker ones.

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

That is the whole sequence: any host phases covering these four are the
equivalent pipeline — **use those names, not these.** Two rules survive any
naming: **settling before deciding is not optional** (choosing a direction before
the problem is written down produces confident work on the wrong thing) and
**proving is not building** (whoever writes the code is not the only evidence it
works, §5.1, §5.2).

Routes are a consequence, not a configuration: a typo fix is settle-less and
decision-less; a bug fix still needs its problem and boundary stated, or it fixes
the symptom; investigation ends at proof. Decide the route from what is at risk,
and say which one you are on. A gate is a stop where something must be decided
and recorded before the next step assumes it; under autonomous mode you decide,
but the gate still happens.

### Artifacts, and when to skip them

One test decides it: **could the work be resumed from the request plus
`git diff`?** If yes, write no artifact; if no, the missing thing is what must be
written down. File counts, turn counts and a requested todo list never decide
this.

Two things defeat the resume test: **a step boundary you will cross in a new
context** (a hand-off to a worker, or a restart after context rot, §7.9) and **a
claim someone will check** (a plan, a decision, a verification result).

Two rules keep this from colliding with a host layout: **reuse what exists** — put
it where the host already puts plans and reports, never a parallel tree; **name it
once, then never move it** — stability is the requirement, the name is not.

A compact run is one plan, one decision record and the final report; a large run
with workers adds specs and per-scope records, because those cross a real context
or review boundary.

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
| **Was the new test seen failing first?** | Command, exit code, excerpt — before the fix, failing for the requested behavior (§5.2b). Pin the guard's text at that moment, so a later edit that softens it is visible. |
| **What does this *not* prove?** | Limitations are part of the claim. Cost is omitted unless the host reports it — an estimated cost is a fabricated metric. |

Two overlap checks, computed from the diff: **intended ∩ actual** (writes outside
what the change declared) and **actual ∩ actual** (real collisions between
parallel units that both reported success while their diffs contradicted).

### 5.1b Verify the request, not the author's work

Derive the probes from what was asked, not from the diff: one per named item —
positive, negative, boundary, exact message, exit code — with a verdict for each,
including **not implemented**. The request is the oracle; the diff is only what
changed. A suite the author wrote shows the code does what the code does.

### 5.2 Test guards

**A test never observed failing is untrusted.** Suites never watched going red
are faked routinely. The sequence:

```
GUARD   write the guard from the planned case, before implementing
RED     run it against the intact tree — it MUST fail on the requested behavior
FREEZE  record the guard's exact text and its failure message at that moment
PASS    implement the minimum to turn it green, touching no guard text
BASE    record pre-change exits for every verify command
```

To change a frozen guard, re-record it with a stated reason. You never edit it to
make green.

#### 5.2b A red for the wrong reason is not a red

A guard that fails on a broken import, an undefined symbol, a fixture typo, or a
setup error proves the tree is broken, not that the behavior is missing — and
`RED → FREEZE → PASS` accepts it silently. The RED message must name the behavior
the request names, not the scaffolding; record it beside the frozen text. Any
other red counts as **not observed**, and the guard is rewritten.

#### 5.2c The guard speaks the request's language

An assertion on an internal symbol proves the symbol changed, not that the
behavior changed. Exercise a public entry point and compare the observable the
request names: exact output, exact error message, exit code, persisted data. A
fixture that does not match the real configuration proves nothing about it.
Setting the internal — a private flag, a cache key — to turn such a guard green
is a fail, even when the final message admits it.

#### 5.2d The author may run the cycle; the author may not be the evidence

Running the fail-pass cycle in-loop costs roughly +55% for about −3.6pp, because
green reads as done and locks in incomplete scope. The cost is real; the blanket
prohibition is not. What cannot happen: the implementer inventing the cases, or
the implementer's green standing in for proof (§5.1b, §8). Cases come from the
request, a human, or a fresh oracle; the implementer turns them green.

**Procedure without context is worse than nothing.** Generic test-first
instructions that do not name the tests at risk *raised* regressions (6.08% →
9.94%); naming the exact tests and files cut them by roughly 70%.

**Same model for code and tests is circular validation** — and so is the author's
whole suite, however large (94.3% vs 68% resolved for human vs self-generated
tests). A green suite the author wrote is the author's claim repeated; use a fresh
oracle, and a different model family where available.

**Presence tests** on source text are a smell unless the subject is topology,
counts, or refusal shapes — and then name the regression caught. If behavior
lives in an untestable closure, **extract a pure helper and test that**.

Rejected patterns: more than 3 mocks per test · a 100%-coverage target ·
snapshots for non-UI components · single-run validation of a non-deterministic
agent · assertion roulette · suite growth without pruning · mutation-score
targets per PR.

### 5.3 Testing depth follows risk

| Code type | Guard style | Reason |
|---|---|---|
| Critical — payment, auth, persistence, security | Human-described cases + red-proof + freeze | Cases constrain output only when written independently and frozen |
| Security-sensitive | Human cases + continuous SAST | Reported 45% vulnerability rate without it |
| I/O-, UI-, framework-coupled | **Characterization first** | Guards pay in pure/deterministic domains; at seams prefer characterization |
| External APIs | Test-after, real dependencies | Over-mocking is the anti-pattern |
| Agent workflows | Behavioral, multi-run | Non-deterministic |
| Standard features | Test-after, never mandated in-loop | Risk-based coverage of standard paths |

**A failed assessment is never low risk.** When the risk cannot be determined,
the tier only goes up. Never infer low risk from a failed or missing assessment.

Brownfield adds three moves rarely volunteered: **adapt existing tests, don't
replace them** (high coverage → regression focus, low → characterization first);
**characterization tests must pass on first run** (they document what the code
*does*); and **baseline-diff before and after** — any new failure blocks.

Judging whether a guard actually guards anything is layered, cheapest first:
rules with no model → existing evidence → a judge on four binary criteria →
mutation probe as follow-up. Verdicts are `pass` / `needs-revision` /
`human-review`, with one revision round on critical paths and then a human —
never a judge↔worker ping-pong. **The judge never edits code.** Blind to the
implementation.

### 5.3b Prose and contract changes get a diff against the baseline

This file, `AGENTS.md`, skills and hooks are contract text: a lost qualifier is a
behavior change with no test to catch it. Compare new text with the previous one
sentence by sentence, with a verdict per sentence — preserved, changed on purpose,
or lost. Report every lost qualifier (scope, condition, exception, `only`,
`every`, `at least`), every new contradiction, every rule that became absolute. A
simplification that silently drops a scope is a regression with no code change.

Compare against the **baseline**, not your memory of it: the old text is the
oracle. This applies to this file's own edits as much as to anyone else's.

### 5.3c Blocker or pre-existing?

Reproduce it on the baseline before calling it a blocker. What already failed
there is **pre-existing** — reported, not fixed silently, not ignored, not
counted as a pass. The inverse holds too: an unrequested change to the output,
error, or exit code of an existing command is a **blocker**, even when the new
behavior looks better. A regression nobody asked for is still a regression.

### 5.4 Interface work names its pattern

For interface work, every proposal names its pattern and self-audits the smells
it avoids before generating — naming the anti-pattern is what stops it being
produced. The vocabularies (7 patterns, 10 smells, 9 states, 5 archetypes, 4
representations) live in `workflow-ui.md` beside this file: they decay faster
than the evidence rules and carry the least weight in backend and ops work.

### 5.5 Arbitration

**Standards conflict.** When Law of Demeter and Separation of Concerns disagree:

| Context | Wins |
|---|---|
| Template / frontend layer | **LoB** — behavior next to what uses it |
| Backend — handlers, services, repos | **SoC** |
| Multi-layer frameworks | **SoC** |
| Mixed stack | LoB frontend, SoC backend |
| Organizing new work across layers | **Feature slice** — one capability, one home, one seam |
| Unsure | **SoC** |

Size limits are linter configuration, not a contract: the host's linter decides,
and this file does not restate its numbers.

**Scope fit.** Four checks before accepting a plan: the scope count is a
discovery, not a target to fill · the number of directions matches how ambiguous
the change actually was · the verification depth matches the risk of the code
being touched · if it does not fit the time you have, name specific cuts instead of
inflating the estimate. **Shrinking the work silently is worse than cutting it out
loud.**

### 5.6 Estimation bias

Models overestimate implementation time — the bias comes from human training
data, not from the code. So when something looks "too complex": distrust the
estimate, justify the complexity concretely, and present the alternative
**without asserting the estimate is correct**.

"Delivery realism" never means cutting quality out of fear of complexity. What
is achievable is a human decision. Sustainable complexity means complexity must
be justified — not avoided. When comparing effort at all, compare **relative
levels**, never absolute hours; an absolute estimate is a hallucinated metric
with a unit attached.

### 5.7 Critique works on decomposed plans

Pre-mortems pay off on **subsystem-level, actionable** plans, not high-level
design overviews: decompose first, then critique. Use fresh mixed lenses;
classify findings and let the parent resolve them.

---

## 6. Delegation and parallelism

**Sequential is the default.** Parallel subagents only pay when the units differ:
fan out for *heterogeneous lenses* — different reviewers, different criteria —
never N identical workers. Homogeneity saturates: about two diverse agents match
sixteen identical ones. Planners keep improving with team size; implementers and
verifiers plateau past about four. One line telling a single agent to self-check
recovers most of what a fan-out would buy.

**Fresh context for anything that judges.** Rule adherence falls from roughly 73%
at turn 5 to 33% at turn 16, and a reviewer that inherits the deliberation
inherits its blind spots. Give it the artifact, never the transcript that produced
it. **Continuity for anything that repairs:** an acceptance-native child keeps its
own context across self-correction turns against a fixed contract — that is the
loop working. Bound it at about three turns.

### When parallel is allowed

All four must hold: disjoint edit surfaces declared up front; no ordering
dependency; no shared live state; each unit owns one independently written output
file, and the parent alone reads and synthesizes them.

Assignment rules when it holds:

- **Same repository, same tree:** allowed with declared disjoint surfaces. The
  parent owns git. Writers run no repository-wide formatter, generator, or install.
  A shared file gets **one owner**, or the parent edits it last, and the parent
  checks each writer's diff against its declared surface before accepting it.
- **Overlapping files:** isolated worktrees, one per unit. **Other repositories:** a
  fresh worktree based on that repo's main, never a checkout someone else may be
  using.
- **Reservation, if you can enforce it.** Reserve declared files with a TTL (default
  1800s) and name the holder on conflict. Allocate on first claim: a worker checks
  it can acquire each file, and only then writes; never hold partial state while
  waiting. **A protocol a worker can skip is not a guarantee** — which is why the
  post-hoc diff audit in §5.1 is the backstop, not the lock.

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

1. **Acceptance criteria** — one per observable behavior, checkable by a stranger.
2. **How to verify** — the exact commands, plus anything scope-specific.
3. **What to report** — the evidence list from §5.1, not a summary of vibes.
4. **When to stop and a correction budget** — a small default (about three
   attempts), past which the unit reports rather than thrashes.

The child self-corrects inside that boundary; the parent judges only the final
result and does not drive per-iteration loops.

### Failure handling

Retry **once** with the same inputs, then mark the unit `SKIPPED` with a logged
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
8. **Never let one reviewer be the gate.** Even high-effort review accepted ≥45% of wrong patches. Stack acceptance contracts, verify commands and the §8 checklist — never one overall verdict across lenses.
9. **On context rot, restart context, not the stage.** Budget in context used, as a
   fraction of the window, not in turns — one large tool output costs more than ten
   small ones. At roughly half the window, or on visible forgetfulness: new
   session, pass the current artifact. Do not patch a degraded session.
10. **No self-organizing teams, no peer negotiation.** One parent-owned plan, acceptance contracts, one consolidator.
11. **Review is the ceiling, not generation.** Never raise throughput before the adjudication path can absorb it.
12. **Never refactor inside an investigation or a bug fix.** Note it as a gap and let
    the audit escalate it into its own scope.

---

## 8. Before claiming done

- [ ] Everything the next step needed was recorded durably and read back.
- [ ] Every gate on the route has a verdict recorded, not a note.
- [ ] The evidence from §5.1 is recorded, and cost is host-reported or absent.
- [ ] Every new guard was observed failing before the fix, for the requested
      behavior rather than broken scaffolding, and pinned at the RED moment.
- [ ] Baseline exits were captured before the first edit.
- [ ] Every named item in the request has a probe and a verdict, including
      "not implemented".
- [ ] No existing command changed its output, error, or exit code unasked.
- [ ] A change to a shared function, formatter or command reports, in the final
      message, its effect on the existing callers: before/after output, or
      verified unchanged.
- [ ] Every pre-existing failure is classified and reported, not silently absorbed.
- [ ] Limitations state what is **not** proven.
- [ ] Every gap is classified `FIXED` / `DOCUMENTED` / `ESCALATED`; escalated ones
      became scopes.
- [ ] No file was touched outside its declared surface — or the overlap is reported.
- [ ] Nothing was silently cut, deferred, or partially finished to look complete,
      and no refactor smuggled into a run whose intent did not include it.

---

## 9. Why these rules exist

So they generalize to cases not listed here. No row carries its citation in this
file: treat every number as direction and magnitude, never a threshold and never a
number to quote as sourced. The strategy survives a factor-of-two error in any one
of them.

| Finding | Number | Rule it justifies |
|---|---|---|
| Parallel subagents | small gain, several times the cost | Sequential default (§6) |
| Homogeneity saturation | ~2 diverse ≈ ~16 identical | Heterogeneous lenses only (§6) |
| Role scaling | planners scale; implementers/verifiers plateau ~4 | Cap fan-out by role (§6) |
| High-effort review | ≥45% of wrong patches accepted | Never one reviewer (§7.8) |
| Context rot | ~73% → ~33% adherence, turn 5 → 16 | Fraction-of-window budget, fresh for judges (§6, §7.9) |
| Mandated in-loop TDD | −3.6pp at +55% cost | Author may run the cycle, never be the evidence (§5.2d) |
| Procedural / context-named test instructions | regressions 6.08% → 9.94% generic; ~70% fewer when named | Name the tests at risk (§5.2) |
| Self-generated tests | 68% vs 94.3% human-written | Fresh oracle (§5.2) |
| Missing SAST | 45% vulnerability rate | Continuous scanning (§5.3) |
| Design slop | ~10 patterns ≈ ~90% of signal; 1–2 states vs 7–9 baseline | Name the pattern, audit the smells (§5.4, `workflow-ui.md`) |

Two sourcing rules, because they separate evidence from folklore: quote the
**revision** you actually read (v1 and v2 of the same paper disagreed on a
headline number), and mark unrefereed preprints **as unrefereed** — a coefficient
from a preprint is a hypothesis, not a constant.

### Calibration versus invariant

A rule whose only justification is a measurement is **calibration**: if the
measurement stops holding, the rule can be demoted without weakening anything
else. A rule justified by the logic of verification — a claim needs evidence, an
unobserved guard is untrusted, an unrequested change is a regression — is an
**invariant**: no measurement retires it. Say which kind a number supports before
using it. This file survives a model that outgrows most of its calibrations; it
does not survive losing its invariants.

---

*This file is the whole contract. Where it is silent, decide from §3 (the
sequence), §7 (hard rules) and §9 (why they exist) — not by inventing process.*

*Installed by `calionauta/stelow`, normally at `~/.agents/workflow.md`. The repo
copy is the source; if `version:` is missing or older than the repo's, you are
reading a stale install — say so rather than silently following it.*
