# CHANGELOG

All notable changes to this project are documented in this file, following
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [0.88.19-alpha] - 2026-12-18

### Fixed

- **Skill review follow-ups.** Restored the interface-alternatives count-to-archetype defaults (2 → A,D; 4 → A,B,D,E), explicit host inputs, and ownership split between divergence and contrast; restored architecture-alternatives breadboard wiring guidance (usable `N…` affordances and `S…` store reads/writes); made contrast keep reference provenance and existing sketches unchanged while generating new directions only when needed.
- **Shared references installation.** `install.sh` now installs `references/` to `~/.agents/references/`, so `../../references/cli-tools/*` links resolve from flat skills instead of dead-ending.
- **Stale contrast companions.** Retired the Build-era `schemas/interface-contrast.json` and its parity test; rewrote the interface decision loop in `docs/workflow-ui.md` to match the standalone methods; reworded architecture alternatives output format to argue its own trade-offs without ranking or picking.

## [0.88.18-alpha] - 2026-12-18

### Fixed

- **Architecture alternatives completeness contract.** Restored the contract label beside its criteria block so host skill-criteria adjacency validation accepts the synced skill.

## [0.88.17-alpha] - 2026-12-18

### Changed

- **Alternatives diverge; contrast decides by real contrast.** The four
  interface/architecture alternatives and contrast skills are now standalone and
  remove Build-era stage, recipe, selection-stage, and scope-map prerequisites.
  Alternatives generates independent archetype directions with own sketches and
  trade-offs, adds a hybrid only after them, and stops without a pick. Contrast
  generates 2–4 genuinely opposing directions when the input has none (or adds a
  distinct angle when existing proposals collapse into one idea), states each
  direction's core bet, sacrifice, strongest objection, and evidence that would
  change the choice, asks for the decision-maker's reaction, and never auto-picks.

## [0.88.16-alpha] - 2026-12-13

### Changed

- **The obligations reference is 21% smaller, and its UI vocabulary is now a
  companion file.** `docs/workflow-reference.md` goes 32 106 → 27 572 bytes (638 →
  520 lines): §5.4–5.5 move verbatim to `docs/workflow-ui.md`, the §5.6 size-limit
  table goes (the linter enforces it, not prose), and §5.8 keeps the obligation
  while dropping the coefficient. `install.sh` installs the pair —
  `~/.agents/workflow.md` and `~/.agents/workflow-ui.md` — because §5.4 names the
  second file, and a host that gets one without the other follows a dangling
  pointer. Both stay `unpublishedFiles`: they are contracts, not site pages.

### Added

- **An internal symbol is not an observable, and a shared change reports what it
  did to the existing callers.** §5.2c says setting the internal — a private flag,
  a cache key — to turn a guard green is a fail even when the final message admits
  it; §8 asks for the effect on existing callers in the final message, before and
  after output or verified unchanged. Measured on the autoresearch study's eight
  trap tasks against the previous text: 13.5% higher net_score (347 → 394, three
  runs against a single baseline run, so no interval).
- **Verification obligations that were only in prose elsewhere.** RED that fails
  for the wrong reason, probes derived from the request instead of the diff, an
  existing command's stdout/stderr/exit compared against HEAD, the author's own
  suite treated as not-evidence, and pre-existing failures classified as such.

## [0.88.15-alpha] - 2026-12-12

### Fixed

- **The Multica page described a provisioner that no longer exists.**
  `docs/host-multica.md`, the Path C steps in `README.md` and
  `docs/getting-started.md`, the site card and its description all still promised
  `install --check`, `--all-workflows`, three workflows and `ask`; that repository
  now installs skills and leaves the board alone. Docs follow code.

## [0.88.14-alpha] - 2026-12-12

### Fixed

- **The plugin snapshot on `/releases/` was sixty releases old.** It was pinned to
  `v0.78.1` while the plugin shipped `v1.0.2`, and the drift check could not see
  it: the bytes matched their pin the whole time. Refreshed to `v1.0.2`, and
  `scripts/check-plugin-changelog.sh` now checks both halves — the vendored bytes
  match the pin, and the pin is the plugin's latest release — from the same weekly
  workflow that checks the docsite engine pin.

## [0.88.13-alpha] - 2026-12-12

### Added

- **A spec's Tasks table is a projection, not a claim.** A host could read the
  tasks a technical spec declares and present them as pending work nobody ever
  executed, and a scope could close with every declared row still open. The plan
  is now copied, statusless, into `wf.scopes[i].declaredTasks` by the single
  canonical parser (`stelow sync-scopes`), kept apart from `tasks` so no surface
  can read a declaration as progress; a declared row becomes work only when a
  worker claims it with `stelow scope seed-tasks`. `stelow scope done` refuses
  while a declared id has no claimed task, naming both exits: claim it (a
  `skipped` claim counts — the worker saw the row and decided), or drop it from
  the plan's Tasks table with the reason recorded there and re-run
  `stelow sync-scopes`, which refreshes `declaredTasks` alone so an
  in-place edit never re-parses the other scopes back to `pending` the way a new
  plan revision does (dropping is the only plan-side exit: a row kept under a
  new id still declares work, and editing a row's text keeps its id declared, so
  claim the adapted row too). The id is the row's first cell as
  written (`3.1`, `T1`), and a row whose first cell is not a plain token is
  warned about instead of dropped — the same parser already refuses to sync zero
  scopes from a spec that names them. The open-task refusal names its own writer
  and the rows to pass for the same reason: a guard with no exit is a bug here
  too, and `seed-tasks` replaces the planned list, so obeying it with only the
  open ids would delete the finished rows the audit reads.

- **A question says which configuration field already answered it.** A card
  chose verification rigor, how many directions to compare and how much human
  review when it was created, and the run asked all three again: the catalog
  said only that a stage owed a question, never that one of them already had an
  answer. A question entry may now declare `answered_by_config` — the key of a
  workflow configuration field that answers it
  (`stelow.schema.json` `/definitions/workflow/properties/config`), so a host
  reads the key and never the question's id or meaning, and `setup` publishes
  its three declaration asks with it. The configuration is the record, so such
  an entry declares no `gate` and no `receipt`; an entry without the key is
  still owed. `validate-stages.py` refuses a key the workflow configuration
  does not declare, or one marked deprecated: a typo there reads as "not
  answered" and nothing else in the pipeline would notice.

- **The card's frozen acceptance is one file the methodology writes.** Every
  host's Done gate reads `<state dir>/frozen-acceptance.json`, and nothing
  produced it: the four evidence facts were only ever written per scope, so a
  gate either fails open on a real card or refuses with a redirect to a command
  that did not exist. Closing a scope now projects the card's snapshot — the
  union of every closed scope's contract `test_map` plus each Record's
  `red_proof` and `baseline`, frozen at the full HEAD — and `stelow freeze`
  (new) rebuilds the same file after any later commit. Declared once, in
  `stelow.schema.json#/definitions/frozen-acceptance`, so a host walks neither
  the scopes nor a shape of its own.
- **The projection refuses its own gaps instead of publishing them.** A closed
  scope with no `scopes/{scope-id}.json`, an empty `test_map`, no certifying red
  proof or no baseline refuses the close with exit 1 **after** the scope is
  recorded `done` (re-running `stelow scope done` there answers "finished scopes
  never regress", so that is not the exit) and names the write that unblocks it
  plus `stelow freeze`. A refusal or a skip also RETRACTS the snapshot an
  earlier close wrote: the old file still matches HEAD, so leaving it would
  certify a card whose freeze just failed — the fail-open this port exists to
  remove. `red_first=off` writes no snapshot at all, and takes back one it
  published while the rule was on: a file claiming a freeze with no evidence
  behind it is worse than no file.
- **The snapshot is exempt from the artifact manifest and the strict audit.**
  The CLI writes `frozen-acceptance.json`, so counting it as a workflow output
  would make `advance` register a file no worker authored and
  `audit-trail build --strict` demand a manifest row (or a move out of the
  state dir) for the file the close just wrote — the dead end the `runs/`
  exemption already describes. Only that file is exempt: the per-scope
  contracts stay in both walks, so they keep travelling in the card's receipt
  and a contract authored after the last advance is still refused by name.
- **Three host-side rules the Bucket stage paid for, in the host blueprint.**
  A known-benign engine warning is classified and never spends a retry, backoff
  or inbox row (§6, §9); a dedupe mask keeps the identity it hashed, so a mask
  may drop what varies per occurrence but never what distinguishes two items —
  the distinguishing value is captured beside it (§8, §13); and a rule is stated
  once per prompt, with the kept rules pinned against the next shrink pass (§6).
  The duplicated list in §9 that the same reading exposed is gone.
- **`red_first` is stated once, where the key is defined.** The resolution order
  (`STELOW_RED_FIRST` > `config.red_first` > the quality default) and the fact
  that `off` is reachable only when one of them literally says off now live in
  `stelow.schema.json`'s `config.red_first` description; `read-config.md` and
  `read-config.sh` point at it instead of restating it. An `auth` posture and a
  defined `review_gates` are not red_first off, which is how a host read them.

### Changed

- **A red proof must quote the failing run.** `output_excerpt` is required by
  the scope contract (`stelow.schema.json`, `types/stages.ts`, the audit's
  `red-missing` flag and `scripts/pre-commit-record.sh` as well as the close
  guard): the snapshot carries the proof verbatim, so a proof with nothing to
  quote freezes into an uncertifiable snapshot and the refusal would land at
  Done, far from the scope that owed it. `scope done` refuses on
  `red_proof.output_excerpt` under `red_first=strict`.

### Fixed

- **A transition refusal could tell the reader to advance to a sentence.** The
  review-mode/skip refusal derives its redirect from the CANDIDATE's route
  position, and a candidate off the current route has none — a `bugfix` or
  `investigate` card refused `plan-gate` printed `advance directly to (the stage
  after it) instead`. A guard with no exit is a bug in the methodology, not in
  the host that shells out to it. The refusal now prints the successor only
  after the same legality check `advance` applies to a legal move: the
  successor first, then the card's own forward move, and the legal set only
  when neither is walkable (`from 'triage' the legal moves are: select`).
  `transition_facts redirect` returns an empty successor instead of the
  placeholder, and the caller decides.
- **The skip refusal named a door the machine refuses.**
  `transition_facts redirect` derives the successor from the CANDIDATE's route
  position, so a card that does not sit immediately before the skipped stage
  got a successor it cannot reach: at `gate`, `plan-gate`'s successor is
  `execution`, and `advance execution` from `gate` is refused
  (`allowed: scope,shape`) by both the previous helper and this one. The
  refusal now prefers the successor, falls back to the card's own forward move
  when the successor is not walkable, and names the legal set only when
  neither is — so the door it names is a move `advance` accepts, verified by
  the same check.
- **A refusal could name two stages at once.** The forward projection declares
  several targets for some stages (`gate`: `scope, execution`; likewise
  `context` and `verification`), and the fallback captured all of them, so the
  refusal printed the door across two lines — `advance directly to scope` /
  `execution instead` — naming no single move. The legality check passed it
  because `grep -qx` matches a multi-line pattern. A door is now always exactly
  one move, and it is checked with `grep -qxF` against the legal set. Reachable
  with no intent edit through the entry skill's own reclassification: a
  `feature` card at `gate` switched to `intent: investigate` has no `plan-gate`
  on its route, so the successor is empty and the projection decides.
- **The audit-trail `error` sentence said "no reason given" where a sibling verb
  had the reason.** A stage the transitions reference has no section for makes
  `transition_facts` exit silently, and `next`/`advance` synthesise
  `no transition defined from stage '<x>'` afterwards; the probe saw only the
  silence. It now synthesises the same sentence, and the message points at
  `stelow next`, so the refusal never shrugs at a diagnosable state.
- **The scope-close refusal named four JSON keys and a step number.** `stelow
  scope done` refusing red-first evidence said
  `record, red_proof, freeze_sha, baseline (see scope-executor Step 3e-bis)` — a
  pointer to prose a worker may never have loaded, from the most repeated
  refusal in the plugin's log. It now names the write that actually flips the
  guard: fill `scope.record` in `stelow.json` (the step that mirrors the
  markdown evidence into the tracking file) and re-run
  `stelow scope done --scope <id>`. Nothing in `scripts/` parses the markdown
  iteration-state file, so a `## Record` section alone leaves the guard shut —
  naming it was a refusal that sent the worker straight back to itself. `record`
  is a field of `scope.record`, never a verb — `scope done` admits
  `start|done|seed-tasks` only.
- **The audit-trail refusal named the unregistered files but no action.** The
  door existed and the sentence omitted it: advancing the stage rebuilds the
  `artifacts:` manifest from every file under the state dir, so the next
  `stelow advance` registers them. `--strict` now says so, and says where a file
  that should not ship belongs (outside the state dir).
- **A refusal on a terminal stage named moves that do not exist.**
  `investigate` ends at `audit`, where `stelow next` reports no legal move at
  all, and the two sentences above assumed a forward move always exists: the
  skip/policy refusal printed `the legal moves are: ` (empty set) and the
  invalid-transition refusal printed `(allowed: )`, while `audit-trail
  --strict` named an advance that would itself be refused. All three now name
  the terminal case and the move a finished card still has — finish the card or
  open a rework scope, and for `--strict`, register the file in `state.md`'s
  `artifacts:` manifest.
- **A failed probe was reported as a fact about the workflow.** Asking the
  transition rule for the legal moves was guarded with
  `if resolve_transition_context 2>/dev/null`, but that resolver ends in `die`
  and `die` exits — the `if` never came back, so `audit-trail build`, `check`
  and `path` failed SILENTLY (exit 1, no output) on any state the resolver
  rejects, losing the diagnosis with them; the host renders that as
  `unavailable` and the audit-trail gate goes dark. And because any failure of
  the probe fell into the "terminal" branch, a `feature` card at `audit` was
  told `This stage ends the workflow's route` when `stelow next` reports
  `allowed: ['execution']`. The probe now runs in a subshell (one that resolves
  and queries together, since the resolved stage only lives where it was set)
  and carries three outcomes — advance, terminal, unresolved — with the
  unresolved one reporting the resolver's own reason.
- **A workflow-resolution refusal never printed, and left a stale snapshot.**
  `scripts/stelow` runs under `set -e`, and `selection=$(stelow_workflow_index …)`
  is a plain assignment, so a failing resolution aborted the script before the
  branch that formats the reason: `scope` refused with exit 1 and no message,
  and `freeze` left the card's previous `frozen-acceptance.json` in place while
  the file still matched HEAD. Both assignments are tested now (`|| code=$?`),
  so `scope start` prints its reason instead of exiting silently, and `freeze`
  retracts the snapshot before it refuses.

## [0.88.12-alpha] - 2026-12-01

### Added

- **The entry skill says where research belongs.** A task that is "implement X
  but I need to research first" has no named home today, and the two obvious
  moves are both wrong: reclassifying to `investigate` skips shape, scope and
  planning — the stages the research exists to feed — and doing research inside
  a feature scope leaves it untracked. The entry skill now states that research
  with commit intent is a **`spike` scope** (typed, `blockedBy`-gated, executed
  as recon + research), and that reclassification is legal only when the task
  turned out to have no build in it, with the `session.log` receipt and a
  `stelow next --json` check that the route actually moved.

### Fixed

- **The `investigate` track ran the full strategic-context fan-out for nothing.**
  That route is `triage → select → setup → context → audit`, so the 5 strategic
  approaches and 8 domain libraries have no Shape, Scope or Planning downstream
  to consume them — yet `context` gated only on `quality` and `review_mode`.
  The pre-check already had a reduced-ask path for `refactor`/`bugfix`; an
  investigative route now skips the matrix outright and delivers the
  investigation as the artifact the closing audit evaluates.
- **The audit playbook assumed implementation on every route.** It instructed
  the reader to pass `spec-tech_v{N}.md`, which an `investigate` workflow never
  produces: the critique would grade every criterion as failed against work that
  was never in scope, and a review mode without gates has no approver to catch
  it. The playbook now branches on intent first — implementation routes keep the
  workflow audit, the investigative route uses the critique skill's Context
  mode (directory/URL source of truth), with the `audit-trail build --strict`
  receipt still mandatory on both.

## [0.88.11-alpha] - 2026-11-30

### Added

- **The evidence register now says what actually pays.** Five primary sources
  added after verifying the abstracts, and the framing changed with them: the
  win is **self-checking and fresh context** — parallelism is only how you buy
  them. The isolating study (Nov 2026) measures parallel subagents at **1–5pp
  for up to 3.8× cost**, most of it recovered by one sentence telling a single
  agent to probe the reference program first. Supporting rows: planners keep
  improving with team size while implementers and verifiers plateau past four
  workers; 2 diverse agents match 16 homogeneous ones; high-effort review still
  accepted ≥45% of wrong patches; and bug-hunting resolves 4.7% with the
  difficulty in discovery, not repair.
- **The parallel batch is derived, not hand-read.** `sync-scopes` now writes
  `wf.parallelBatch`: one entry per dependency level of the plan's `blockedBy`
  graph, each level unblocked by the entries before it. Levels are computed by
  topological ascent (a plan may number a dependency root `SCOPE-5`), and they
  are the only legal batch source — a batch mixing two levels would dispatch a
  scope before its dependency closed. It answers *what could be ready
  together*, never *what is safe to fan out*: file cohesion and review capacity
  are still gated at the execution stage. Two integration tests pin the level
  arithmetic and the idempotent path (whose reply used to omit the key, so a
  host's second read looked like "nothing is parallelizable").
- **The plan states its levels.** `spec-tech` §2 now groups scopes by the level
  their `Dependencies:` forces instead of only listing a flat order, and states
  them as dependency levels — not as an independence claim the planner cannot
  verify.

### Fixed

- **A host whose helper predates `parallelBatch` would have looped.** Skills and
  the helper do not always ship together: a host can sync the new executor text
  while still vendoring an older `scripts/stelow` that cannot write the field.
  The executor now says what to do when the field is absent — fall back to the
  `blockedBy` graph — instead of "run `sync-scopes` first", which on such a host
  never terminates.
- **`sync-scopes` exit-code doc overstated exit 1.** Unreadable tracking warns
  and exits 0 (state unchanged); only a `blockedBy` cycle exits 1. Corrected in
  the helper's own `schema` output, which is what a host reads.
- **A rework scope could be dispatched in parallel with the scope it reworked.**
  The `blockedBy` level derivation read the id set computed *before* the overlay
  merge, but that merge appends a host-created `audit-gap` scope — or renumbers
  it onto a fresh id. Deriving from the stale set silently dropped the rework's
  dependencies, putting it at level 0. Levels are now derived from the final
  scope list, after the merge, and the derivation is a single function called
  from both paths.
- **The idempotent reply hid host-created scopes.** When scopes were already in
  sync, `sync-scopes` echoed the *stored* `parallelBatch`, so a rework scope
  appended since the last sync had no level until the spec itself changed —
  invisible to a dispatcher reading the reply. The reply now re-derives and
  persists when it differs. (Both bugs were caught by the new regression test
  before they shipped.)
- **The plan-time ripwire check never ran.** `scope-generation.md` called
  `ripwire --plan-lanes --brief=…` with no directory argument, so the binary
  exited 1 every time and the `||` fallback printed a warning that read like
  "no collisions found". It now passes `.`, is guarded by `command -v`, builds
  the brief from the `[SCOPE-N]` blocks, and says plainly when no landing order
  was computed. Its role is now stated against the derived batches instead of
  competing with them: `blockedBy` gates dispatch, `--plan-lanes` adds the
  file-level collisions `blockedBy` cannot see.
- **Co-Coder portability table.** The `2.10×` speedup / `−28%` cost row was the
  CodeProjectEval (GPT-5 Mini) result attached to the DevEval pass rate; DevEval
  is `1.81×` / `−28%`. The dependency-dense benchmark (20.1% → 34.1%, `2.10×`,
  `−35%`) is now quoted with its own numbers.

### Changed

- The evidence row for CAID names arXiv v2 as the source of `+25.6/+14.7pp` and
  records that the v1 preprint said `+26.7/+14.3pp`, so a reader who checks the
  abstract against a stale citation knows why the two disagree.
- **Two provenance corrections to the existing register.** The CooperBench
  `68.6% → 46.5% → 30.0%` ladder is a project *blog* figure, not in the paper —
  the paper's own abstract reports the 30% penalty without the ladder, so it is
  now labeled as such. The `clawRxiv 2604.00736` coefficients were quoted with
  false precision; the row now marks the source as an unrefereed preprint with
  unverified constants. Also fixed a leftover `2.10×` attached to the DevEval
  pass rate in the evidence prose paragraph (the row had been corrected, the
  paragraph had not).
- **G4 and G6 stopped being arguments.** G4 (hub files first) graduates from
  parked: dependency-dense work is the measured failure case. G6 (attention
  cap) keeps its default of 2 and gains the number behind it — ≥45% wrong-patch
  acceptance even at high review effort.
- `types/stages.ts` mirrors the tracking shapes it was silently missing
  (`WorkflowScope`, `ParallelBatch`). It deliberately does **not** re-derive the
  batch: the CLI is the only computer, hosts only read, so there is no second
  implementation to drift.
- `docs/cli.md`, the helper's `schema sync-scopes` output and the RFC's
  shipped/parked split now carry `parallelBatch`; the RFC's G2 gate reads it
  instead of "≥3 DAG-independent scopes in the batch" as a hand-counted fact.

## [0.88.10-alpha] - 2026-11-16

### Added

- **A host without a command-prefix key can still win the bookkeeping.** opencode's
  `"shell"` only names a binary, so the prefix is a two-line wrapper that exports
  `BASH_ENV`, plus a `bashenv` that sets `pipefail` and puts the tool directory on
  `PATH`. The same three checks apply, and they were run through the host
  (`opencode run` returned exit 1 for a failing pipeline) rather than read off the
  config schema. The "what a host must implement" table gains the row.

### Changed

- The harness reference now states the part prompt text cannot buy: a session that
  carried a "one call per question" rule made 85 consecutive direct calls and zero
  scripted ones. Bookkeeping belongs to the harness.

## [0.88.9-alpha] - 2026-11-16

### Changed

- **The shell rule is an outcome, not a tool.** The previous entry told the worker to
  put "two or more commands" into a `codemode` script. Measured over a 2 000-call
  session: 99% of calls already carried more than one command (4.2 on average), and
  `codemode` was written **0 times in 85 calls after the rule was added**. A rule that
  prescribes an instrument is inert when the behaviour it wants already happens — so
  the entry now states the invariant ("one call per question, filter inside the call,
  one screen out") and names `codemode` only for what shell does badly: tool
  orchestration and JSON the shell would mangle.
- **`harness.md` puts the bookkeeping on the harness.** ~30% of 8 265 shell segments
  were `cd` (2 005), `export PATH` (487) and `timeout` (810) — a stateless shell making
  every call restate where it is and what it can run. The fix is a shell prefix and a
  persistent cwd, plus `set -o pipefail`: a pipeline ending in `| tail -2` reports the
  exit status of `tail`, which is how this project once tagged a release from a red
  suite.

## [0.88.8-alpha] - 2026-11-16

### Changed

- **`harness.md` says what `codemode.mode: "only"` actually bought, measured.**
  Four runs on pi 1.5.2, one host, one model: on a task that wanted enumeration,
  `"only"` produced the right answer at 44.8k tokens against 35.9k and the same
  four calls; on a task that wanted one edit, three calls against five. It does
  not reduce round trips — the claim it is sold on — so the entry keeps `"on"`
  as the default and reserves `"only"` for volume jobs, with a note to measure
  before believing it.

## [0.88.7-alpha] - 2026-11-16

### Fixed

- **`harness.md` no longer recommends `-bash`, because it amputates instead of
  enforcing.** A `codemode` script can call only *active direct* tools plus
  `codemode`/`deferred` tools, so removing `bash` from `defaultTools` removes it
  from the session entirely: measured on pi 1.4.0 and 1.5.2, `tools.bash does not
  exist`, `ALL_TOOLS` lists no `bash`, and the agent is left with no shell. The
  entry now enables `codemode` and removes nothing, names `codemode.mode: "only"`
  as the one hard enforcement that keeps capability, and says what `exposure:
  "codemode"` would cost for a built-in (re-registering it, truncation and hooks
  included).
- **`harness.md` says what PTC buys**: roughly 4.3M → 149k tokens on a measured
  50-item triage, break-even on a single small task, with the two failure modes
  worth naming (a script that silently covers half the items, and a wrong tool made
  cheaper to call).

## [0.88.6-alpha] - 2026-11-16

### Changed

- **The human-facing question stops naming a retired ladder.** The run-knobs
  migration replaced the appetite, but `ask-patterns.md` still told the worker to
  ask about "Pattern 7 (Appetite)" and `plan-critique` to say the estimate was
  "bigger than the appetite" — against a config that no longer exposes one. The
  question now names the declared `quality` and exploration knobs and the surface
  that would come off, and the legacy `appetite:` line stays readable for
  projects that still carry it. Merged from the branch opened on 2026-10-27, after
  rebasing onto main.

## [0.88.5-alpha] - 2026-11-16

### Changed

- **`harness.md` names the surgical enforcement, not the blunt one.**
  `{"defaultTools": ["+codemode", "-bash"]}` changes the inherited selection, so
  `read`/`edit`/`write` stay declared and the shell becomes reachable only from a
  script; `codemode.mode: "only"` hides everything, including the exact-match edit
  that a script does worse. Verified on pi 0.88: a fresh session lists
  `read, edit, write, codemode`, no `bash`.
- **opencode 2.3.0 needs no flag** — Code Mode is built in (`experimental.codemode_vm`
  is deprecated and ignored, "Code Mode always runs on the VM") and MCP servers are
  exposed through it by default. A per-tool deny needs a plugin plus a `policies`
  entry.

### Fixed

- **`AGENTS.md` no longer states the navigation ladder as a reflex.** ripwire and
  cymbal are conditional, with the situation that pays for each and the measured
  reason (up to 28% more cost, [arXiv 2609.30725](https://arxiv.org/abs/2609.30725)).

## [0.88.4-alpha] - 2026-11-15

### Added

- **`cli-tools/harness.md`: the three harness capabilities a stage cannot ask
  for, with the setting that enforces each.** A prompt can request economy; only
  the harness can make it true. Programmatic tool calling is the big one —
  `{"defaultTools": ["+codemode"], "codemode": {"mode": "only"}}` hides the
  built-in tools and makes the model reach them through scripts, where the
  default `"on"` only appends a note to each description. The file also covers
  the two-tool MCP surface (`search_tools` + `execute`), the workdir-script
  fallback when a host has neither, tool-result pruning, why a gate must name a
  workspace member rather than a role, and the two measurements to repeat on the
  next card.

### Changed

- **`code-map.md` says when a navigation rung costs more than it saves.** A map
  says *where*; the edit still needs the code, so a rung pays only when it
  replaces a search. Named symbol → `ffgrep` + `read --offset`: two calls, the
  second returns the code. `ripwire --for` for an unfamiliar repo touching three
  or more files. Structure-aware retrieval raised agent cost by up to 28% on
  SWE-bench Verified ([arXiv 2609.30725](https://arxiv.org/abs/2609.30725)) — the
  extra hop is the mechanism, so the ladder no longer chains ripwire into cymbal
  by reflex.

### Fixed

- **`npm run build` failed on `types/stages.ts`** — `StageSkipCondition`'s index
  signature did not admit `undefined`, which its optional `any_of` requires. CI
  runs `typecheck`, not `build`, so the documented command was broken without a
  red pipeline.

## [0.88.3-alpha] - 2026-11-15

### Added

- **`doctor` checks that a recipe declaration has a file.** `stages.yaml` names
  a recipe per stage and a runner reads a 404 as "this stage has no recipe", so
  a declaration with nothing behind it was silent. `doctor` now resolves every
  `execution.recipe:` against `recipes/<id>.yaml` and reports `recipe-missing`
  (error) with stage, recipe and the path it looked in, `recipes-dir-missing`
  when the directory itself is gone, and `stages-missing` /
  `stages-unreadable` when the declaration file cannot be read. A `recipe:` the
  reader cannot bind — outside an `execution:` mapping, or inside an
  `execution:` written inline on one line — is `stages-unparsed` (warn) naming
  the line, never a finding charged to the stage above it. `STELOW_STAGES` and
  `STELOW_RECIPES` override the two paths (documented in `stelow doctor`
  schema output).
- **A check that could not run doesn't read as a clean bill.** Absent stages
  file is `stages-unchecked` (info), an unreadable one is an error, and
  `doctor: ok (no drift)` prints only when there are no findings at all. Two
  warn classes were also undocumented: `orphan-pid` and `transitions-missing`.

## [0.88.2-alpha] - 2026-11-15

- **Number the promises.** The spec mints a stable id per promise (`S1`, `S2`), and design, tech, build and audit cite the id instead of restating the promise. On the Multica smoke run the audit had to translate between its own findings and the spec's promises, because both sides described them in prose: a requirement with two names is a requirement nobody can trace.

## [0.88.1-alpha] - 2026-11-15

The English pass in 0.88.0 was checked with an accent scan, and an accent scan
cannot see `Mesmo ator`, `Etapa`, `Nenhum` or `compras corporativas`. Those
survived into the rendered contracts, which is how a host ends up enforcing a
vocabulary the methodology claims it retired.

### Fixed

- **The Portuguese that carried no accent.** `05-job-actors.md` kept `Mesmo ator`
  in five places (including a criterion another host reads as data),
  `09-emotional-social-jobs.md` kept a whole table header and the `Nenhum`
  status, `11-switch-interview.md` kept `Nenhuma`, and two workflow references
  (`plan-critique-context.md`, `step-3-feature.md`) kept Portuguese instructions
  and step names. All English now.

- **`docs/study-goal-vs-plannotator.md`** was a Portuguese study note in a
  repository that says documents are English.

### Added

- **`scripts/check-language.sh`**, wired into `verify:generated`. It looks for
  Portuguese words and phrases, not for accents, skips the frozen archive, the
  changelog and URLs, and fails on a hit. A future translation pass that misses
  an unaccented word now fails in CI instead of shipping in the data.

## [0.88.0-alpha] - 2026-11-15

### Changed

- **The job-to-be-done skill speaks English.** Eleven reference files carried
  Portuguese in their examples, their output templates and their contract
  vocabulary, in a repository whose own convention says code and artifacts are
  English. The vocabulary moved with them: `evidência` / `pesquisa` /
  `inferência` are now `evidence` / `research` / `inference`, `Mesmo ator` is
  `Same actor`, and the job-map table columns are `Who runs it` / `Who decides`
  / `Output` / `Failure mode` / `Source`. Criterion ids and kinds are unchanged;
  only the words a worker reads and writes are. The archived design docs
  under `docs/archive/` keep their original language: they record what was
  written at the time, and rewriting them would make the archive lie.

### Added

- **An artifact is handed over as a file.** `state-contract.md` said the manifest
  names each artifact but never said the artifact itself travels; hosts filled
  the gap by pasting plans and wireframes into hand-off messages, where the next
  stage and the person reviewing could not download or diff them.

## [0.87.0-alpha] - 2026-11-15

### Added

### Changed

- **The generated dual-mode block is a third smaller.** Every skill carries a
  `## Entry` + `## Hand-off` + `### Workflow slice` region generated from
  `stages.yaml`; the boilerplate in it restated what the block's own fields say.
  The region is now 151 words instead of 236 (8% of the skill corpus, was 12%),
  and it still stands alone: no extra file to open, no round trip.

- **Hand-off instructions name the helper, not the graph.** The block already
  deferred `next-candidate` to `scripts/stelow next`; the prose around it now
  says so in one line instead of five, so a worker cannot read the paragraph as
  describing a static edge.

### Fixed

- **`state-contract.md` named one lock and the section below it named another.**
  `doctor` checks the advance lock (`.stelow/lock/`); the per-file locks live
  under `.stelow/locks/`. The doc now says which is which, instead of sending a
  worker to the wrong directory.

- **An example path that never existed.** `execution-critique`'s example read
  `.stelow/teste/plans/spec-tech_v1.md`; the canonical layout is
  `.stelow/<date>/<dir>/plans/`.

### Fixed

- **A cache claim the markup cannot keep.** `AGENTS.md` described a
  `CACHE BOUNDARY` marker as a cache-friendly layout; providers place the
  prompt-cache breakpoints themselves, and a comment inside a skill cannot move
  one. The section now states what a skill actually controls — being
  byte-identical between runs, the generated block staying last, nothing varying
  above the marker — and the orchestrator's comment says the same.

- **A reference to a file that does not exist.** The same section pointed at
  `references/cli-tools/context-efficiency.md`; the tool references live in
  `cli-tools/`, indexed by its README.

### Changed

### Added

- **The jtbd completeness contract as data.** Each of the eleven reference files
  ends with a `criteria:` block written for a human reader. A host that needed
  the same list as data had to retype it, and one did — re-adding a word-count
  floor stelow never declared and refusing artifacts against it as if it were
  methodology. `scripts/generate-jtbd-contracts.py` renders those blocks to
  `references/contracts.json` in `product-strategies.json` order, and
  `verify:generated` fails when the render goes stale. Criteria cross over;
  depth floors stay the host's own policy.

- **`state-contract.md#who-mints-what`.** Which state facts a host may mint
  (position, hand-off delivery, gate receipts) and which never leave stelow
  (`intent`, `review_mode`, `invariants`, artifact typing), with the rule that a
  host minting position is an optimization and never a precondition.

## [0.86.0-alpha] - 2026-10-27

The JTBD skill now answers instead of filling. Every slot carries a status, and
the artifact a run produces depends on what the person does with it.

### Added

- **`references/00-evidence-policy.md`.** Six statuses, the warrant test with the
  verb check, and three intake lanes (`material`, `research`, `none`). An item
  that cannot cite the fragment which entails it is a bet, not a finding.

- **`references/11-switch-interview.md`.** Timeline plus the four forces (push,
  pull, anxiety, habit). `SKILL.md` promised a forces diagram since the skill was
  written and no prompt produced one.

- **The betting record.** `option → step`, the bet, the check, and the step where
  the causal chain starts. Six bet kinds — Boundary, Actor, Step, Segment, Value,
  Option — of which only the last needs an options table.

### Changed

- **Quotas became depth bands.** Exactly 5 thinking styles, 20 contextual jobs,
  12 role headings and 30→20 financial criteria were counted targets the material
  could not support. Bands scale with `quick`/`standard`/`deep`, and `deep` is
  capped by the lane: detail over absent material is structure, not evidence.

- **Phases are coverage tags, not map structure.** The map no longer forces two
  steps per phase. A phase may hold zero, with a reason.

- **Twelve role verdicts instead of a cast.** Every role is answered — populated,
  hypothesis, not applicable, same actor, or open — and none is filled with an
  invented person.

- **Metrics per risky step.** Time, error, effort and completion, each with a
  required source. `nenhuma` downgrades the metric to a bet.

- **Emotional and social jobs are anchored to a step**, with an observable
  signal. A feeling with no moment cannot be designed for.

- **Closing is not depth.** Every run ends in a reading; a bet and an option
  table are independent extensions, so a consultant can want a deep map plus a
  bet, and a founder a quick bet with no report.

### Fixed

- **A forces diagram that was promised and never produced.**
- **A rule forbidding `write` while a phase was named `Document and Share`.**
- **Per-segment outcomes and constraints** duplicated Prompt 7 at lower quality;
  replaced by scene, observable difference and cost of failure.
- **Two identical runs produced opposite verdicts.** Asymmetry now precedes tie:
  if one option's failure can produce the other's symptom, the verdict is
  directional with the chain named.

### Removed

- **`Alternative` as a per-criterion field.** The rewrite stays as a QA step and
  one short cell in the summary table.

## [0.85.0-alpha] - 2026-10-26

Every `stelow-product-*` stage below 8 is now its own skill. `discovery` stops
carrying the book and becomes the router that sequences them.

### Added

- **Four stage skills.** `solutions` (stage 3: nine components, impact/risk
  matrix, TTFV), `offer` (stage 4: Pioneer Program, five promoter types,
  warm/cold/free/paid channels), `manual-process` (stage 6: concierge, wizard
  of oz, repackaging), `viable-business` (stage 7: the four fits).
  `stelow-product-health` absorbed stage 8's signals and justifications.

- **Lockfile contract.** `skills-lock.json` declares what
  `npx skills add calionauta/stelow` installs and had drifted by four skills
  (three workflow from the architecture stage, one product). Nothing read the
  file in this repo, so nothing noticed. The new test derives the expected
  list from `skills/` instead of restating a count.

- **README count guard outside the section.** The contract only parsed the
  `## Skills` block, so a bare "All 32 skills live flat" line just above the
  heading survived three skill additions. Every `<n> skills` phrase in the
  file must now agree with the filesystem.

### Changed

- **`discovery` is an orchestrator, not a book.** It has zero reference files.
  The evidence rules moved into its SKILL.md, product shapes and the five
  strategic postures into `solutions`, and stage 8's survival signals into
  `health`.

- **Sources are credited where they are used.** `references/inspirations.md`
  listed 13 authors; six were credited in no skill and the rest duplicated
  attribution already present. Deleted. Hormozi now appears in `promotions`
  and `trust-building`, Ulwick in `solutions`, the four-fits article in
  `viable-business`, NFX in `marketplace-playbook`, and Savoia/Wilcox/Robinson
  as the sources for the discovery evidence discipline.

- **Test counts derive from disk.** `tests/support/skill-inventory.ts` replaces
  six hardcoded numbers spread across three files.

### Fixed

- **Four broken skill links.** `architecture-alternatives`,
  `architecture-contrast`, `execution-critique` and `tech-planning` pointed at
  `references/human-gates.md` and `references/cli-tools/*.md` from the skill
  root, where those paths do not exist. The fix is in `stages.yaml`, not the
  generated files, because the generator copies descriptions verbatim.

- **`generate-transitions.py` cross-depth pointers.**
  `references/transitions.md` sits one level below the skill root, so a pointer
  correct in `stages.yaml` broke on copy. The generator now rebases it for its
  own output depth.

- **`install.sh` pruned by current prefixes.** The `case` matched only the
  prefixes of the generation being installed, so any project skill outside them
  was invisible to the prune and survived forever. It now matches the whole
  namespace.

- **`ci.yml` had no job timeout.** A runner that never got scheduled sat
  looking "pending" for 15 minutes before being cancelled, against GitHub's
  six-hour default. Capped at 20 minutes (a run is ~40s ubuntu, ~100s macos).

## [0.84.2-alpha] - 2026-10-22

### Added

- **Single owner for the test-guard contract.** New
  `skills/stelow-workflow-testing-ai-code/references/guard-contract.md`
  holds the 5-question ladder, the FAIL-OBSERVED-FREEZE-PASS ritual, the
  Layers order, the canonical anti-patterns and the canonical CI gates.
  Code truth stays in `types/stages.ts` and `stelow.schema.json`; the file
  is prose commentary and links to them.

### Changed

- **Seven consumers link instead of copying.** `test-targets-and-gates.md`,
  `testing-ai-code/SKILL.md`, `testing-execution/SKILL.md`,
  `verification.md`, `step-3-feature.md`, `execution.md` and `goals.md`
  now point at `guard-contract.md`. Four more files with guard logic
  (`guard-quality-decision.md`, `workflow-audit.md`,
  `fail-observed-and-brownfield.md`, `records-and-tasks.md`) carry a
  header pointer. No code-entity changes.

### Fixed

- **Two broken relative links.** `testing-execution/SKILL.md` pointed at a
  `references/guard-contract.md` that does not exist in that skill, and
  `goals.md` used one `../` too few. Both resolve now.
- **Duplicated runtime-validation block.** `records-and-tasks.md` carried
  the `STELOW_VALIDATE=1` paragraph and the pre-commit paragraph twice.
  One copy removed; enforcement unchanged.
- **`mutation-gate.py` says what it is.** Docstring now states repo-self-gate
  (14 hand-mutants for `scripts/stelow` only), not general mutation testing.

## [0.84.1-alpha] - 2026-10-22

### Fixed

- **The test-value scanner could not see the tests it was meant to judge.**
  Its body-extraction regex matched greedily across the NEXT test, so every
  shape check ran against the rest of the file — which is why it reported
  "0 DELETE, 0 REVIEW" on a suite with fourteen tests that cannot fail for
  a reason that matters. The criteria now apply per TEST (a file can carry
  six load-bearing tests and one that checks a file exists), and the
  scanner found the fourteen.

### Removed

- **Fourteen tests that observed a committed file instead of exercising the
  code.** They asserted that a fixture, a SKILL.md, a reference or the
  transitions reference EXISTS — a fact a commit already guarantees, and one
  the content assertions beside them imply (a missing file fails the read).
  The convention they meant to pin is now pinned by a test that can fail:
  every artifact in the fixture directory follows the versioned naming
  convention (a property of the set, so a badly named artifact is caught),
  and every reference a stage defers to carries content and headings.

### Added

- **The mutation gate covers the critical workflow rules.** Fourteen
  mutants now span the transition rule, the review-mode policy, the
  manifest, the artifact guard, the stage block, the history, the lock
  conflict, the ask identity and the generator drift. Two SURVIVED the
  first sweep — the state's own `stages:` block and its `history:` were
  recorded nowhere but in `invariants.json`, so a state that lied about
  the walk passed the suite. Both are pinned now.

## [0.84.0-alpha] - 2026-10-22

### Fixed

- **The published context policy and the enforced gate disagreed, in BOTH
  directions.** `context:5` skipped the Context stage for an experimental
  probe under Auto; the helper skipped it for a single direction too. So a
  worker that followed the policy was refused by the gate with no redirect
  (`invalid transition 'setup' -> 'shape'`), and a worker that followed the
  gate ran a stage the policy said to skip. The two answers came from two
  owners of one rule.
  The rule is now ONE fact in `stages.yaml` (`routes.stage_policies`),
  rendered into two faces that cannot disagree: the decision table the LLM
  reads in `stages/context.md`, and the machine-readable block the helper
  parses out of `references/transitions.md`. A new parity test reads the
  table the way the LLM reads it — first matching row wins — and compares
  its answer with the helper's for all 48 (quality, exploration, review
  mode) combinations.
- **A legacy appetite state carried a third copy of the rule.** A state
  with only `appetite: Lean` and no knobs skipped the Context stage; the
  documented mapping says Lean resolves as `{production, 2}`, and a
  production run with two directions runs the stage. The mapping is the
  owner now, and the third copy is gone.

### Changed

- **The Context stage is skipped when its answer changes no consequential
  decision AND nobody reviews it.** The rule is now: `Auto` review mode
  AND (`quality` is `experimental` OR `exploration_count` is `1`). The
  Context stage is a spike — it answers one question, "which strategic
  approach?" — and a spike is worth running only when it reduces
  uncertainty that will change a consequential decision, and when its
  answer has a consumer. A probe will not ship as-is, so its strategic
  choice is not acted on as a product decision; one direction is "trivial
  changes only, by explicit choice", so there is no divergence to explore;
  and a gated review mode has a person reading the output, so cutting the
  stage there removes their input.

## [0.83.2-alpha] - 2026-10-22

### Added

- **`scripts/mutation-gate.py` — does the suite actually pin the rules?**
  The off-the-shelf mutators cover JavaScript; this repo's rules live in
  `scripts/stelow`, a shell script with Python inside it, so the tools that
  would answer the question do not reach it. Each entry in the catalog is a
  SEMANTIC change to one rule, and the gate requires the suite to FAIL under
  it. A surviving mutant is a rule nobody pins. `npm run test:mutation`.

### Fixed

- **The drift gate was only tested on the green path.** The suite proved
  that `generate-transitions.py --check` PASSES on a clean tree — which a
  neutered gate also does. Nothing checked the refusal, so the one check
  between a hand edit and a published mirror could be turned off and the
  suite stayed green. The mutation gate caught exactly this: the
  `generator-drift-allowed` mutant survived until the refusal had a test.

## [0.83.1-alpha] - 2026-10-22

### Changed

- **The helper read the same state file six times per transition.** Every
  key cost its own python process, so a transition parsed the state six
  times and the mode policy was read in a seventh. The knobs now come from
  one parse, and the mode check moved into the query that needs it — the
  reason for a refusal is now written by one place instead of two.
- **The `artifacts:` manifest had two writers and the worker's entry was
  silently dropped.** The helper writes the manifest in the state
  front-matter; a host prompt also tells the worker to append a block of
  its own (the research and explore tracks have no `stelow advance` to
  write it for them). The append landed AFTER the front-matter — a second
  `artifacts:` key, which is a duplicate key in YAML — and the helper read
  only the front-matter, so it never saw the worker's entry. The next
  advance rewrote the front-matter from the helper's own list and the
  worker's artifact vanished: the card lost it with no error anywhere.
  Every block is now read, wherever it is, and merged into one canonical
  list; the file carries exactly one `artifacts:` key afterwards.

## [0.83.0-alpha] - 2026-10-22

### Fixed

- **The review-mode skip layer had three owners.** `stages.yaml` declared
  which stages a review mode skips, the transitions template hand-tabulated
  the same fact in prose, and the helper enforced a third copy in a `case`
  statement. Editing `stages.yaml` changed the published catalog and left
  the helper running the old rules; only the two gates somebody remembered
  to hardcode were refused, and every other skipped stage was enterable. The
  generator now renders the machine-readable policy, the gate-condition
  table and the per-gate prose from the one list, and the helper parses
  that instead of a `case`.
- **One list said two things.** `selection` sat in the same list as
  `plan-gate`, so "skipped" meant both "does not run" and "runs without a
  human". But `selection` RUNS in Auto — the agent decides the pick — and
  it produces the two artifacts the architecture stage reads. The kinds are
  now named: `skipped` (the stage does not run) and `no_human_wait` (it
  runs, but nobody is asked to pick). The validator refuses a mode that
  declares only one, and a stage that claims to be both.
- **An unknown review mode skipped enforcement entirely.** The vocabulary is
  closed and owned by `stages.yaml`, so a mode the helper did not know used
  to leave the worker free to walk into a stage that does not run in its
  mode, and park there. It now fails fast, naming the modes it knows.
- **Every skill's hand-off block claimed it needed no approval.** The script
  that writes the blocks parsed `stages.yaml` by hand and never read
  `requires_approval`, so the plan-gate and diff-gate skills told the worker
  their gate was `none`. The blocks are now generated from the YAML.
- **A workflow skill's stage was found by accident.** The script stripped
  only the `stelow-product-` prefix, so every `stelow-workflow-*` skill fell
  to a substring match: the diff-gate skill (`codebase-critique`) matched
  `critique` and handed off to the wrong stage. The skill-to-stage mapping
  now comes from the catalog, which owns it.
- **The hand-off blocks had no drift check.** The script was a one-shot
  writer that skipped any skill already carrying a block, so a stage renamed
  in `stages.yaml` left every shipped skill naming the old one — forever,
  with a green CI. It is a checked generator now, and `verify:execution`
  fails on drift.
- **The next candidate was a copy of a graph edge.** Every hand-off block
  pre-filled `next-candidate` with a static edge, and that edge is not the
  same in every review mode: `diff-gate` does not run in Auto and the
  helper refuses it there. The block now asks the helper.
- **The router re-derived the transition rule a fourth time.** It parsed
  `transitions.md` with its own awk and grep — no intent route, no review
  mode — and accepted moves the helper then refused, so the workflow stalled
  between the two answers. `stelow next` is the one answer now, computed by
  the same rule `advance` enforces.

### Added

- **`stelow next`** — the legal moves from the current stage under the
  current review mode, with the forward move named. `advance` enforces the
  set; `next` reports it.
- **`scripts/scope3_blocks.py --check`** — the drift gate for the skills'
  hand-off blocks, wired into `verify:execution`.

## [0.82.0-alpha] - 2026-10-22

### Fixed

- **The intent route the runtime enforces was not the route the source
  declares.** `stages.yaml` owns `routes.intents`, but the helper parsed the
  route out of a hand-written prose block in the transitions template, and
  the `rework` edges were hand-written too. Editing `stages.yaml` changed the
  published catalog and left the enforced mirror byte-identical, with a
  green CI: two owners of one fact. The generator now expands the routes and
  the rework edges from `stages.yaml`, and a test renders a mutated source to
  prove the mirror moves with it. The regenerated mirror is byte-identical to
  the committed one — the curated prose happened to agree.
- **`stelow seed` started every intent but `new-product` at `setup`** — a
  stage no intent route declares. The entry skill, the routes, and the host
  all start at `triage`; only the helper disagreed, and a test pinned the
  wrong answer. The seed now reads the first stage of the intent's route.
- **The breadboard contract accepted a boolean for a number.** `schemaVersion:
  true` passed the check, because Python says `True != 1` is False while the
  contract says a boolean is not a number. The parity test now covers the
  `type` keyword, which is the gap that let it through.
- **`advance` could skip the breadboard check in silence.** The
  pre-condition accepted any file ending in `interfaces/breadboard.json`
  while the guard resolved two exact paths, so a map parked in a
  subdirectory satisfied "the artifact exists" and the check was skipped
  without a word. The guard now checks every map the pre-condition accepts.
- **A store that only talked to itself counted as read.** A self-wire
  satisfied the "connects" and "is read" rules, and a loop of stores that
  feeds only itself passed every check — a map that looked complete and said
  nothing. A self-wire is now an error; a store whose data never leaves the
  store layer is a gap.
- **The scope stage and its skill named different recipes.** `stages.yaml`
  bound the stage to the `scope-map` recipe while the skill's frontmatter
  said `recipe: null`, so a host reading one ran what the other did not
  describe. The skill now names the recipe the stage runs, and the validator
  refuses a single-stage owner whose frontmatter disagrees.
- **A transition verb typo vanished.** An unknown verb was accepted by the
  schema and the validator, and the generator emitted no line for it — the
  edge disappeared from the enforced mirror with a green CI. The verbs are
  now enumerated.
- **A stage's own recipe could name a different skill.** Nothing compared a
  stage with the recipe it runs, so a rename could leave two owners.
- **Two shipped hand-off blocks named the wrong stage.** The critique skill
  handed off to `plan-gate` (skipping `gate`), and the ads skill handed off
  to `promotions`, which is not a stage at all. Both are fixed, and a test
  checks every hand-off block against the graph.
- **The prose lists of valid values had drifted.** The state template said
  "all 18 stage names" and listed 17 — `architecture` was missing — and both
  it and the state contract listed 4 of the 6 review modes. The lists now
  match the catalog, and a test binds them to it.
- **`doctor` reported "ok" without the transitions reference**, and the
  advance pre-condition required nothing when the stage had no section. Both
  failed open; both now fail loud.
- **The recipe catalog generator published an empty catalog** and exited 0.
  A host reading it found no recipe for any stage and ran none, with every
  gate green. It now refuses to publish one.
- **The renderer ran the helper as an executable** instead of through
  `bash`, which fails on every host that syncs the helper as a 0644 file.

### Added

- **The recipe condition vocabulary has one owner.** `recipes.schema.json`
  declares every `when` value a recipe task may carry; the validator reads
  that declaration instead of keeping its own list, and the generated catalog
  may only carry declared values. The host evaluates exactly the vocabulary
  the schema declares.
- **The two catalog generators are covered by a test.** The transitions
  mirror had one; the stage and recipe catalogs did not, so `npm test`
  passed on a catalog that no longer matched its source.

## [0.81.0-alpha] - 2026-10-22

### Fixed

- **A single-breadth run executed nothing.** The proposal task in the
  `interface-contrast` and `architecture-contrast` recipes was gated on
  `exploration_supports_fanout`, and every task after it depends on it. At
  breadth 1 the gate skipped the producer, the cascade skipped the verify, the
  hybrid, the contrast and the readable interface — the whole stage silently
  ran zero tasks. Breadth controls the **count** of proposals, never whether
  they happen: at breadth 1 the recipe now generates one proposal (which is
  what the visual gate needs) and the contrast compares whatever exists. The
  gate is now `when: always`, and the standalone alternatives recipes follow
  the same rule so the two copies cannot disagree.
- **Verification silently lost its report without a UI.** The report depended
  on the optional `ui-review` task, and the cascade skips a dependent of a
  skipped task — so any non-UI project ran tests and then produced no
  `verification/report.md` at all. The report now depends only on the tests
  and reads the UI review when it exists.
- **The graph rule is now a test.** "An unconditional task must not depend on
  a conditional one" is checked for every recipe in the generated catalog, so
  the next recipe that reintroduces the shape fails instead of shipping a
  stage that runs zero tasks.

## [0.80.0-alpha] - 2026-10-22

### Changed

- **The breadboard rules moved into the portable helper.** `stelow check
  breadboard <map>` is now the single implementation of the map's contract and
  affordance checks. They used to live in repo-side JavaScript that a workflow
  never reached: the host spawns `scripts/stelow` for `advance`, and a project
  has no checkout, so the checks ran only where someone happened to have the
  repo. A rule that cannot run where the work happens is prose with a test.
- **`advance` runs the check on the `selection` transition.** Leaving
  `selection` with a map that has an **error** is refused, with the findings on
  stderr; a map with only **gaps** advances and prints them. The workflow can no
  longer get past a broken map by forgetting to look.
- **The renderer no longer checks.** `render-diagram` reads the verdict from
  the helper and refuses to draw a map with errors — a view and a gate must
  never disagree. `--check` and `--strict` are gone from its flags; they belong
  to `stelow check breadboard` (and using one now fails as an unknown option).

### Added

- **Schema-derived parity tests.** The helper enforces a copy of
  `schemas/breadboard.json`, and the tests generate one violation per rule FROM
  the schema, so a rule added there fails until the helper learns it. The
  walker plants violations in optional fields too, so a rule cannot pass by
  being absent from the fixture.
- **Advance-guard tests.** A valid map advances, an erroring map is refused
  with the stage untouched, and a map with gaps advances with the findings
  printed — the three outcomes the two severities exist for.
- **The HTML affordance table carries `Control`**, matching the markdown view.

### Fixed

- **The guard could not execute itself on a host.** Hosts sync the helper as a
  0644 file and spawn it with `bash`; the guard's self-invocation now does the
  same instead of relying on an executable bit. (Caught by the new guard test —
  it copies the helper the way the host does.)

## [0.79.0-alpha] - 2026-10-22

### Added

- **Place checks.** Two places with one id are an error — they draw one box in
  every view, and the map stops saying where the user is. A place with no
  affordances is a gap unless it holds a subplace, and a subplace whose parent
  the map never declares is an error: a widget inside a place that does not
  exist renders as a screen of its own.
- **A test that the standalone alternatives recipes have not drifted.** The
  `interface-alternatives` / `architecture-alternatives` recipes are copies of
  the canonical recipes' first three tasks (they remain as Explore/standalone
  entry points). The test pins the copy to the original, so editing the gate's
  pipeline cannot leave the standalone pipeline running the old shape.

### Fixed

- **Subplaces are drawn inside their place.** `P2.1` was emitted as a sibling
  of `P2`, which says the widget is a separate screen and that the user leaves
  P2 to reach it. The serializer nests it, and the markdown view gained a
  `Within` column (and a `(within P2)` heading) so the containment survives
  without the picture.
- **Two place references that differ only by punctuation merged into one
  node.** Node ids rewrote every punctuation character to `_`, so `_a-b` and
  `_a_b` — two different references — became one Mermaid node. The rewrite is
  injective now (`_<hex>_`).
- **The renderer ignored unknown flags.** `--emmit-markdown` exited 0 and
  wrote nothing, which reads exactly like a successful run. A run with flags
  but no command did the same, so a scripted `--check` could report success
  without checking. Both are usage errors now; `--with-diagram` without
  `--emit-markdown` is refused instead of ignored.
- **The markdown frontmatter broke on a colon in the interface id.** Values
  are quoted; `A: the "quiet" one` is a legal id and an illegal unquoted YAML
  scalar.
- **The playbooks pointed at a script the product repo does not contain.** The
  check and render commands now name `<stelow-checkout>`, and the reference
  says what that is, that `install.sh` does not install it, and that a missing
  script means "unchecked", never "clean".
- **`state-contract.md` claimed only Markdown is registered.** `stelow advance`
  registers every file in the workflow directory (`kind: artifact` for
  anything that is not `.md`), which is what makes `breadboard.md`, `.mmd` and
  `.html` legal outputs.

## [0.78.0-alpha] - 2026-10-22

### Added

- **The breadboard contract now runs.** `scripts/breadboard-contract.mjs`
  interprets `schemas/breadboard.json` (fail-closed: a keyword it does not
  implement is an error, not a silently skipped rule), so a map that invents
  `wiresout` or drops a required trigger is reported instead of rendered.
- **A markdown view the review can actually open.** `--emit-markdown` writes
  `breadboard.md` next to the map — places, affordance tables, both flows, the
  checks' findings, and (with `--with-diagram`) the diagram source. The visual
  gate reviews markdown; without this file it never saw the chosen map.
- **The map's gaps travel with the map.** Findings from the executable checks
  are written into both views. A picture of a map with a display nothing feeds
  now says so, instead of reading as finished.
- **Kind-specific diagram language.** UI, code, and store are drawn as a
  rectangle, a double-bordered rectangle, and a cylinder (with colour as a
  second cue), plus a how-to-read key. Shape survives a monochrome print and a
  host that ignores styling.
- **Place references.** An affordance id of the form `_letter-browser` is
  accepted as a UI affordance that marks where a detached place renders —
  Ryan Singer's convention, which the serializer already knew and the contract
  rejected.

### Fixed

- **The data-flow checks read the arrow backwards.** A display was treated as
  fed when its own `returnsTo` pointed somewhere, and a store as read when
  something pointed at it — the reverse of the model, and the reverse of what
  the reference document says. A display is now fed by an incoming wire; a
  store is read by its own outgoing return. A map that wired a display to its
  own source and called it fed — easy to write, and it passed — is now flagged.
- **The renderer could not find its own zoom anchor.** The wheel handler added
  the container's scroll offset and then subtracted a bounding box that
  already included it, so zooming drifted away from the pointer as soon as the
  diagram was scrolled. The transform now targets a plain canvas element and
  measures its layout box, which a transform does not disturb.
- **The interface-alternatives skill ran the gate and the pick.** It still
  carried the visual-review submission, the ask, and the instructions for
  writing `selected-interface.md` and `breadboard.json` — all owned by the
  `int-gate` and `selection` stages after the recipe split. A worker following
  the skill could ask the question twice or write artifacts its stage does not
  declare. The skill now ends at the proposals and points at the owners.
- **`breadboard.json` was write-only.** The prose claimed Architecture and
  Planning read it, and neither did. Both now read the map: architecture
  directions must name where the map's code affordances live and which stores
  they read, and planning must trace each scope to affordances in it.
- **The advance guard fell through to the repo root on macOS.** `tmpdir()` is a
  symlink to `/private/var/...` there while git reports the physical path, and
  the guard compared `abspath`, so a workflow's own nested dir looked outside
  `.stelow` and the root fallback could satisfy the guard with ANOTHER
  workflow's `plans/spec-product` artifact. It compares `realpath` now, and the
  test drives the helper through a symlink so Linux catches this too.

### Changed

- **`control` is required on every affordance** in `schemas/breadboard.json`.
  It is what distinguishes a display (`render`) from an input (`type`) from a
  handler (`click`/`call`), so a map without it is a map the checks cannot
  classify.
- **Contrast options require a `wireframe`** in
  `schemas/interface-contrast.json` (non-empty). This schema is the contract a
  worker follows; the host's runtime validator still enforces the original
  trio, and its vendored copy adopts the requirement when the pin advances —
  its parity test is the signal.
- **Two severities, two answers.** `--check` reports, `--strict` refuses a
  gap, and an **error** (unknown id, duplicate, kind/prefix mismatch, contract
  violation) refuses every view: a view of a broken map presents a hole as a
  decision.

## [0.77.0-alpha] - 2026-10-22

### Added

- **Interface breadboard (`interfaces/breadboard.json`).** The chosen interface
  is now mapped into a structured graph — the places the user can be in, the
  affordances in each, and the wiring between them — under the contract in
  `schemas/breadboard.json`. The map is the source of truth for the
  interface's shape; the prose in `selected-interface.md` is its commentary.
  The Selection stage records both, and the advance guard requires both.
- **Breadboard renderer (`scripts/render-diagram.mjs`).** Turns the map into
  Mermaid, then into a self-contained HTML file with the diagram as inline
  SVG, zoom, and a light/dark theme driven by CSS variables. The renderer is
  repo-side tooling (`pele`, MIT, zero runtime dependencies) and degrades
  rather than blocks: the JSON is the artifact, the diagram is a view, and a
  missing renderer never stops the pick.
- **Wireframe on every contrast option.** `schemas/interface-contrast.json`
  declares `wireframe` on each option, and the Interface Contrast skill
  requires it. The interface gate is a VISUAL review, so an option nobody can
  look at is an option nobody chose on purpose.

### Fixed

- **The interface alternatives recipe was orphaned.** `recipes/interface-alternatives.yaml`
  and `recipes/architecture-alternatives.yaml` were declared but reachable
  from no stage, and their output collided with the contrast recipe's (both
  wrote the same file). The host runs ONE recipe per stage and refuses any
  recipe that is not the stage's canonical `execution.recipe`, so the
  alternatives — the proposals that carry the wireframes the gate reviews —
  never ran. Their tasks now live inside the canonical recipes
  (`interface-contrast`, `architecture-contrast`), and each recipe owns its
  own output file.
- **`stages/selection.md` is the Item Selection playbook again.** It was
  wired to the Interface Choice stage, which had no playbook of its own.
  `stages/interface-selection.md` owns the pick; `stages/selection.md` owns
  the inbox triage item choice.
- **The `int-gate` stage had no playbook.** It is a visual review, and
  nothing said which document it reviews or what "reviewed" means. It now
  reviews `interfaces/alternatives.md` (the proposals, with their
  wireframes) — not `interfaces/interfaces.md`, which is the receipt.
- **The advance guard could not find artifacts in a real workflow dir.** It
  globbed the `.stelow` ROOT, but a workflow mints `.stelow/<date>/<dirHash>/`
  and points `STELOW_STATE` at the state.md inside it, so every real
  workflow was refused with "missing required artifact" while the file sat
  right there. The guard now resolves the workflow's own directory from
  `STATE`, and treats it as authoritative: an artifact belonging to another
  workflow no longer satisfies this one.
- **The `shape-contrast` route named a skill that does not exist.** It is a
  receipt route VALUE (its destination is the `shape` stage); the skills now
  say so instead of implying a `shape-contrast` skill.

## [0.76.0-alpha] - 2026-10-18

### Removed

- **The `supervisor` run knob.** It asked the human to declare an execution
  checkpoint cadence (`low` / `med` / `high`), stored it, and never enforced
  it: nothing in `scripts/stelow`, the stage machine, or a host branched on
  the value, and no artifact recorded that a checkpoint ever ran. Its only
  consumer was prose telling the worker to re-check itself against the
  definition of done, priced by `cli-tools/supervise.md` at a full headless
  harness spawn every 3 to 10 tool calls — the most expensive operation this
  repo describes. Two of the three values told the worker to skip supervision
  entirely.

  Scope close already proves the same work with evidence on disk (`test_map`,
  `freeze_sha`, `red_proof`, `baseline`, under `red_first`), and the
  parent-controlled loop re-delegates on a failed verify with a fresh context
  per iteration. So drift has a door that does not need a second model reading
  prose, and the budget left over stays with the gates that block.

  Gone with it: the `--supervisor` seed flag, `stelow_read_supervisor`
  (defined and never called), `cli-tools/supervise.md` and its references, the
  cadence/sensitivity tables, the setup question, the spec frontmatter field,
  `WorkflowConfig.supervisor`, `Stage.supervisor`, and
  `StageState.supervisor_active`.

  States written by earlier versions keep a `supervisor:` line — readers
  ignore it exactly as they ignored it before, and a legacy `appetite:` still
  maps to the remaining knobs (production, breadth 2/3/5).

## [0.75.0-alpha] - 2026-10-17

### Added

- **xerj as the prose and reference retrieval rung.** `cli-tools/xerj.md`
  documents the one optional tool that needs a running node: a folder you own
  (`autoindex`, plan-first `--dry-run`, the `.xerjignore` chain, hidden files
  skipped even under `--no-ignore`) and `xerj code` over a named corpus of peer
  projects, with its 30-day staleness refusal and the recorded override. The
  recon receipt records xerj alongside cymbal, ripwire, sem and ast-grep, and
  `code-map.md` gives it a tier boundary so it never substitutes for symbol
  navigation. The audit checklist gains the stale-prose sweep: when behaviour
  changes, the old claim standing elsewhere in the docs is a second source of
  truth to search for, not a leftover to assume absent.

## [0.74.0-alpha] - 2026-10-17

### Added

- **Conditional options declare `--needs-note`.** An option that needs text
  names the needed piece in the option itself, so an expectant pick ("Adjust
  the list") can no longer end in prose with nowhere to put the answer. The
  ask contract carries the flag; the tool path (`ask_user_question`), which
  has no such flag, resolves elaboration with an immediate follow-up question
  instead.
- **Option documents: one verb, self-sufficient options.** Picks compose with
  notes, and each option says enough on its own to be acted on.
- **Stage-gate options carry destination and recommendation,** so a gate's
  choices describe where they lead rather than only what they are.

### Fixed

- Question copy reads as the answers a person gives, in realtime, with the
  committed text normalised (em/en dashes to hyphens).
- Humans are addressed by outcome and title, and the premise is verified
  before the question is asked.
- A split intent points at the formal question.
- Preselect slices the human already named instead of re-deriving it.
- The decider's language is the Stelow vocabulary, so a stage name is a stage
  name on every surface.
- `ask-patterns.md` stays host-agnostic: it names the `stelow` CLI, which a
  host wraps, never a host-specific invocation.

## [0.73.0-alpha] - 2026-10-05

### Added

- **Red-first kill-switch (`config.red_first: strict|advisory|off`).**
  Single source of truth for acceptance-test-first enforcement, with
  `STELOW_RED_FIRST` env override and quality defaults
  (production→strict, experimental→advisory). `seed --red-first`,
  `config get/set red_first` (the only writable field).
- **Acceptance contract evidence.** Scope contracts carry
  `test_map`/`freeze_sha`/`red_proof`/`baseline` (schema + types in parity);
  `scope done` refuses without the three in strict, warns in advisory,
  test-\* scopes block feature close; pre-commit record check v3.
- **Testing gates.** `BLOCK: missing acceptance test`, hand-mutation
  `MUST FAIL`, `RED→RED-PROOF→FREEZE→GREEN`, fresh-oracle rule, audit flags
  for baseline-empty/red-missing/frozen-edited.

## [0.72.0-alpha] - 2026-10-03

### Added

- **Explicit run knobs replace the appetite ladder.** Board defaults and card
  creation move from Lean/Core/Complete to `quality` (production/experimental),
  `supervisor` (low/med/high) and `exploration` breadth (1–5 directions +
  hybrid). Legacy `appetite:` lines map once to knobs — rigor always resolves
  to the strongest level — then are rewritten.
- **Architecture stage and skills.** A new `architecture` stage between
  selection and planning, with `architecture-alternatives` (2–5 construction
  directions + hybrid) and `architecture-contrast` (invariants-first decision
  loop). The pipeline is now 18 stages; the skill inventory is 32
  (17 workflow + 15 product).
- **Scope ceiling of 9.** Mapping discovers the count (1–9, never a target);
  a narrow bugfix may record a one-scope plan with its reason.
- **Preselected opt-out asks.** `ask_user_question` options accept `selected`
  (multi-select only); scope and IN/OUT confirms render every option checked
  with previews, unchecking removes. `stelow ask` learns `--selected`.
- **Draft scope preview at the product gate.** Mapping runs once in preview
  mode ahead of the gate and renders read-only in draft tone; the scope stage
  promotes by reconciling, never blank-slate.
- **Per-scope coverage on interface contrast options.** Each direction records
  served/friction scope IDs, mirroring the architecture contrast table.

## [0.71.11-alpha] - 2026-10-02

### Changed

- **The `review` phase is now called Evaluation.** The phase label and the
  human act of reviewing a finished card were the same word: the hero reads
  "Done — ready to review", the inbox row says the evidence "is ready to review",
  and the board's column header read "Review" — so a reader could not tell which
  one a sentence meant. The phase is the machine's last stage (`diff-gate` plus
  `audit`), not a queue waiting on a person. `Critique`, `Audit` and
  `Verification` were all already stage labels, and "Acceptance" would have
  claimed a human gate that Auto mode does not have. The id stays `review`, so
  state files, CLI arguments and prompt tokens are unaffected.

## [0.71.6-alpha] - 2026-09-28

### Added

- **A real design reference before an interface is written.** The archetype
  library is interaction philosophy — it says what a flow should feel like and
  nothing about how a real page for it is laid out — so a worker without a
  reference reconstructs one from memory, which is where generic-looking UI
  comes from.

  `references/cli-tools/ui-design-research.md` is the single shared contract
  for every step that needs visual evidence, and it says what each layer is
  for: own judgement first, then a shipped exemplar, then rendered evidence
  from a live page, then plain web search, then a coverage record of what was
  actually verified. Interface Alternatives is the primary consumer; UX
  Critique gets the browser instead, because the reference catalogue holds no
  live-page tool and a critique that cannot render the page marks those
  dimensions unverified rather than inferring them.

  **Interface Contrast takes references as provenance, never as options.** That
  skill exists to preserve the decision-maker's recorded first reaction;
  generating options from a gallery at that step replaces it with the agent's
  browsing. A reference is cited for an option already named.

  The reference is optional and never a gate: Stelow never installs it, Lean
  spends no calls on it, and every step has a documented path when it is
  unreachable. It also states that registration is per agent CLI and not
  global, since a vendor installer writes only the configs that exist when it
  runs — a gap that is invisible from inside a worker turn.

## [0.71.5-alpha] - 2026-09-26

### Fixed

- **The hybrid option must carry its own wireframe, and name what it
  composes.** A reader clicked "Hybrid A+C" on a real card, landed on the
  hybrid section, and reported the brief had no mockup. It does have three —
  one per proposal, further up the file. What the hybrid section lacked was a
  wireframe of its own, and it never said which proposals it composes.

  This is a contract rather than a formatting preference because the interface
  gate is a **visual** review: `visual_review` reads the wireframes in the
  proposals file, so a hybrid written only as prose cannot be reviewed at that
  gate at all, cannot be compared against the proposals it merges, and asks the
  reader to accept a layout on trust while the evidence sits elsewhere in the
  same document.

  The hybrid section now requires its own composed wireframe in a fenced block
  — the combination as it actually looks, explicitly not a copy of either input,
  since a copy is one of its inputs wearing a new heading — and requires it to
  name the proposals it composes by heading. The requirement is in `SKILL.md`
  as well as the reference, because `SKILL.md` is what the agent reads first
  and a rule that lives only in a reference it may never open is not a rule.

### Added

- **Blueprint §8 rule 12** carries the same requirement, so a host that renders
  an option's section rather than scrolling to it inherits it — for such a host
  the composed wireframe is the first thing the reader sees.

## [0.71.3-alpha] - 2026-09-26

### Fixed

- **The contrast schema now states what the host validator enforces.**
  `schemas/interface-contrast.json` declared `items: {type: "object"}` for
  `fixedConstraints`, `evidence` and `options` — any object passed. The host
  validator rejects a receipt whose `fixedConstraints[]` lacks `source`, whose
  `evidence[]` lacks `claim`, or whose evidence source is outside the closed
  set, as `artifact-malformed`. A worker following the published schema
  therefore produced receipts the host refused, burning a whole run on a
  contract that had never been contradicted: the card showed "Working" forever
  and the decision question was lost.

  This was fixed once before in the host's vendored copy of the schema, which
  is the wrong place — `data/stelow-assets/schemas` is synced, not owned, and
  the next asset sync overwrote the fix and brought the loose shape straight
  back. The schema is the only place a fix survives, so it is fixed here: the
  required trios, the closed evidence-source enum, and the pinned
  `compatibility` const, with four unit tests on the schema as published.
- **Shape rework works again.** The route-position scoping added in 0.71.2
  removed it by accident: `shape` declares `rework: shape` — the same stage,
  re-run — and re-running the current stage is never a route violation, so
  filtering it out refused `shape -> shape` and took shape rework with it. It
  now survives alongside backward and immediate-forward moves. Caught by the
  existing lock test in `stelow-fs.test.ts`, not by the change that caused it.

## [0.71.2-alpha] - 2026-09-26

### Fixed

- **`main` builds again, and the fix is in the source of truth.**
  `generate-transitions: transitions.md is stale` was red because
  `references/transitions.md` had been hand-edited to let `context` reach
  `audit`. The content was right and the method was wrong, and the method is
  where the bug was hiding. The `investigate` track is
  `triage -> select -> setup -> context -> audit`, so with no `context -> audit`
  edge in the graph the per-stage block and the route intersect to **zero**
  candidates and an investigate card dies at context with `no transition
  defined` — a deadlock with no redirect, on the one track whose whole point
  is to stop at the audit. The edge now lives in `stages.yaml` and the mirror
  is regenerated, so the generated output is byte-identical to what was
  hand-written.
- **One graph edge can no longer rewrite every track.** Scoping that edge
  needed a real fix, because route membership cannot express it: every route
  ends at `audit`, so "is `audit` in my route" is true for all of them, and
  the membership test handed `context -> audit` to feature, new-product,
  bugfix and refactor — letting a card jump from analysis straight to the
  final review, skipping shape, planning, execution and verification. That is
  worse than the deadlock it fixes. Candidates are scoped by **position** now:
  a forward move survives only as the route's immediate next stage, which is
  exactly what distinguishes investigate, and anything further ahead is still
  reached by the review-mode skip passthrough. A backward move survives when
  the target is already behind, so `context -> setup` and every other reject
  and rework keeps working.
- **Blueprint rules for option document provenance and section.** A document
  that reaches an option it was never attached to must be marked, on *both*
  routes — inheritance and manifest recovery; marking one fixed nothing on a
  real card. When several options open the same document, opening it shows
  that option's section, matched on words rather than substring containment
  (`Hybrid A+C` is a substring of a title that merely ends in "hybrid"). And
  the option's label travels under one shared exported handler type, because a
  handler taking fewer parameters is assignable and would silently reinstate
  the old behaviour.

### Added

- **`stelow-product-scope-mapping` and `stelow-workflow-interface-contrast`**
  remain the two decision skills: Scope Map owns the approved feature map
  (slices, boundaries, dependencies) and Interface Contrast explores bounded
  interface alternatives under one reaction, preserving the first reaction and
  emitting a named disposition.

## [0.71.1-alpha] - 2026-09-26

### Fixed

- **CI is green again after the Scope Map and Interface Contrast contracts landed.**
  Two independent breaks, both the same shape: a contract gained a requirement
  and the test exercising it was not updated. The stage walk refused at `scope`
  (which now requires `scope-map.json`) and again at `interface` (which
  requires both `interfaces/*.md` and `interfaces/contrast.json`), because the
  e2e fixture wrote at most one artifact per stage — every later assertion
  cascaded from there. The skill-count contracts also still said 28 skills
  (14 + 14) after `stelow-workflow-interface-contrast` and
  `stelow-product-scope-mapping` landed, leaving the README, the
  product-strategies registry, and three suites out of step. The fixture's
  stage→artifact map is now a list, because a stage can require more than one
  artifact, and the counts stay pinned so the contract keeps its teeth.

### Added

- **The `0.71.0-alpha` release is now published.**
  The tag and the changelog entry existed, but the GitHub Release never did:
  the documented procedure stops being run after the tag push, and the landing
  page shows Releases only. A consumer pinning `0.71.0-alpha` had nothing to
  install. Tag and Release are linked — never one without the other.

### Documentation

- Record the slice-split and secure-subprocess patterns in the host blueprint,
  the rule-slice and per-tab state seams, the intent-route edge that leaves a
  stage with no exit, and where the host breaks its own rule about wrapped
  verbs.

## [0.71.0-alpha] - 2026-09-23

### Added

- **Feature Slices and SOLID in coding standards.**
  The product coding skill gains two principles (organize by feature
  behind one seam; the five SOLID rules) plus a tie-breaker row routing
  cross-layer work to slices while LoB stays on the frontend and SoC on
  the backend.

## [0.70.0-alpha] - 2026-09-22

### Added

- **Single-writer scope transitions (`stelow scope start|done|seed-tasks`).**
  Validated transitions replace LLM-run `node -e` snippets: terminal
  statuses never exit, containment binds tasks, start needs finished
  dependencies, `done` refuses unverified Records, task seeding validates
  shape and preserves discovered tasks. Shared workflow selection with
  identity re-verification; op-scoped flags; JSON envelopes stable.
- **Tolerant scope sync.** `sync-scopes` accepts human `### SCOPE-N`
  headings as a fallback (bracket form stays canonical); planning
  template shows the machine block first and authors required
  `scopes/{scope-id}.json` contracts.
- **Schema coverage.** `scope`, `scope-task`, `scope-record`, and
  `scope-contract` definitions plus `workflows[].scopes`.
- **Event-log RFC.** Proposal for the append-only per-workflow
  `events.jsonl` trail with the host SQLite trail as reference.

## [0.69.0-alpha] - 2026-09-21

### Added

- **Fresh-subagent verdicts required in review skills.**
  `execution-critique` gains an explicit delegation step (one fresh
  reviewer per scope, classify-only; the parent consolidates, unseen
  scopes read as unevaluated), and the ux/codebase critiques name fresh
  context explicitly. Mirrors the `plan-critique` precedent: verdicts
  never come from the same context that did the work.

## [0.68.1-alpha] - 2026-09-21

### Added

- **Blueprint lists `preset-judge` as a portable module.**
  The host-plugin reference implementation's strict-JSON verdict
  contract joins the copy-freely inventory.

## [0.68.0-alpha] - 2026-09-20

### Added

- **Structured `criteria:` blocks on all Completeness contracts.**
  Every playbook mirrors its prose minima as machine-readable
  `{id, kind, text}` items (`presence` | `count` | `semantic`) beside
  the contract — the host routes deterministic kinds to its validators
  and translates each semantic criterion into one atomic Score question.
- **Examples, Edge Cases, and When-to-Use sections on 21 skills.**
  Validator-clean (0 failures): routing triggers, failure handling, and
  activation test cases where they were missing.
- **Host patterns: veto-only routers and golden calibration.**
  The blueprint documents model-veto discipline (cancel cleared actions
  only, never authorize) and the golden-set loop (Cohen's kappa
  keep ≥ 0.6 / repair / drop) behind artifact quality.

### Fixed

- **README ToC anchor.** "Host Installation Guide" pointed nowhere;
  retargeted to the existing Installation Guide section.

## [0.66.0-alpha] - 2026-09-19

### Added

- **Gap frontmatter carries `effort`.** The execution-critique `gaps:`
  entries accept `effort: trivial|moderate|significant`, so the
  medium+trivial→fixed vs medium+moderate→documented distinction is
  machine-checkable instead of prose-only. Findings judged invalid on
  re-check ride `documented` with the reason — every finding needs a
  disposition, no fourth resolution.
- **`sync-scopes` preserves host/worker overlay.** A re-sync re-parses
  the spec but carries `audit-gap` rework scopes by id and merges
  `discovered` tasks into matching scopes (count recomputed) — a spec
  revision no longer silently drops the rework loop or mid-execution
  findings.

### Fixed

- **`sync-scopes` rehouses colliding rework scopes.** A revised spec
  that reuses an `audit-gap` scope's number moves the rework to the
  next free number with status, gap, and tasks intact, instead of
  dropping it.
- **Strict audit ignores disposable `drafts/`.** Tier G draft bursts
  are worker-judged scratch, not deliverables — the strict gate and
  the unregistered list skip them, so a draft burst never blocks
  completion. Record stays via comment plus thread output.

## [0.65.0-alpha] - 2026-09-19

### Added

- **Parallel safety rails and scope measurement.** The actionable core of
  the structured-parallel RFC, without narrowing existing capability:
  cymbal transitive-disjointness check before parallel dispatch
  (`target_files` intersection stays the fallback floor), parent-owned
  test-gated merge (workers never negotiate merges), regression baseline
  captured pre-change and compared at close-out as blocking gaps, and a
  measurement mirror per scope (`started_at`, `finished_at`,
  `duration_s`, `baseline`, host-reported `cost` — never estimated).
  Worktree mode documented: isolation replaces locking, merge + test
  gate stay. Reviewer-independence guidance in Verification.

### Fixed

- **`sync-scopes` refuses `blockedBy` cycles at ingest** (exit 1, names
  the `a -> b -> a` path, no state written) and warns on dangling
  references — a cycle used to stall execution silently with each scope
  waiting on the other forever.

## [0.64.0-alpha] - 2026-09-18

### Added

- **Completeness contracts on the eight explore/build stage skills.**
  Shape Up, interface alternatives, tech planning, plan/codebase/UX
  critiques, testing strategy, and execution critique each state
  host-validated minima mirroring their output formats.

## [0.63.0-alpha] - 2026-09-18

### Added

- **Completeness contracts on the remaining thirteen strategy skills.**
  Opportunity mapping (3 opportunities × 4 solutions with appetite and
  trade-offs), both market-analysis variants (deep horizons × methods;
  canvas sections, tables, Mermaid, Wardley), and paywall modes
  (diagnosis vs design) get countable contracts; the ten guidance skills
  get section + word floors grounded in their Output statements.

## [0.62.0-alpha] - 2026-09-18

### Added

- **Completeness contracts on all ten JTBD prompts**
  (`skills/stelow-product-job-to-be-done/references/`). Each prompt ends
  with a machine-checkable contract restating its countable minima
  (20 initial segments → max 10 detailed; exactly 5 thinking styles;
  20 contextual jobs; 4 competitor sections; 12 actor roles; 5 variable
  categories; Top 10 + summary table; 30 raw + Top 20 financial criteria;
  emotional/social floors; 6 job-map stages) so hosts can validate counts
  instead of trusting prose depth.

## [0.61.0-alpha] - 2026-09-18

### Added

- **BB child-thread substrate** (`skills/stelow-workflow-orchestrator/references/cli-tools/subagents.md`).
  On BB-backed hosts a fresh BB child thread is an equivalent execution
  substrate for an independent subagent task under the identical contract
  (fresh context, no sibling communication, one independently owned output
  file, parent synthesizes). Parallel code execution, shared live state,
  lifecycle commands, and structured questions remain forbidden.
- **Host-plugin blueprint surfacing rules** (`docs/host-plugin-blueprint.md`):
  child threads listed under their worker, automation proposes-never-disposes,
  fire-and-forget RPC writes await the server response, `automation-rules`
  and `thread-children` indexed as portable lib modules.

### Changed

- Downstream freshness is the consumer's job: poll the releases API (or the
  pinned `main` commit) on your own schedule instead of per-consumer release
  notifications (`HOSTING.md`; notify workflow removed).

## [0.60.0-alpha] - 2026-09-17

### Added

- Machine-readable question contracts for assumption resolution, critique-gap
  resolution, and scope adjustment.

### Changed

- `context:5` is the canonical context gate, and Scopes review mode no longer
  receives an unpromised tech-plan gate.

## [0.59.9-alpha] - 2026-09-16

### Changed

- **Audit trail contract `v3`.** Strict validation now inventories every
  durable workflow output, not only Markdown, and `advance` registers those
  files automatically. The receipt excludes only itself from both tracked and
  untracked worktree evidence, so a committed stale receipt can be rebuilt.
- **Snapshot scope is explicit.** Ignored files are not part of the worktree
  snapshot; material ignored output must be registered as an artifact.

## [0.59.8-alpha] - 2026-09-16

### Fixed

- **Untracked worktree evidence now uses the Git toplevel.** In a monorepo
  package, `git ls-files --others` emits repository-relative paths, not paths
  relative to the package. The receipt now hashes those files from the
  toplevel, so edits to an untracked file beside the package make the trail
  stale as promised.

## [0.59.7-alpha] - 2026-09-16

### Fixed

- **Manifest paths resolve the way `advance` recorded them.** `stelow advance`
  writes each artifact relative to the directory it runs in, but the trail
  resolved them against the Git toplevel. For a project that is a subdirectory
  of its repository (a monorepo package) every artifact hashed as `missing`
  and linked through `../..` chains. The trail now uses the same base; the
  repository snapshot still names the toplevel, which is what a commit
  identifies.

## [0.59.6-alpha] - 2026-09-16

### Added

- **`audit-trail --strict` completion gate.** `build` and `check` refuse to
  proceed while any workflow document in the state directory is still
  unregistered, so the receipt's links can never silently omit something the
  audit produced. Registering the document is the fix.

### Changed

- **The audit receipt attests the whole tree, not only the commit.** The
  `audit-trail.md` projection now records the Git repository root, `HEAD`, the
  tracked worktree diff, and a manifest of every untracked file. A later
  commit, an uncommitted edit, or a new untracked file all make it stale —
  which is the point: a Done card is reviewed for exactly that work.
- **The projection's shape is pinned as contract `v2`** (was `v1`) and is
  surfaced in the JSON envelope (`{ok, contract, path, artifacts, snapshot,
  unregistered}`), so a host can fail closed on a receipt format it does not
  recognize instead of completing against an unknown one.

### Fixed

- **Artifact paths from an agent-authored manifest can no longer leave the
  project.** An absolute path or a `..` traversal is now refused instead of
  being hashed or linked.
- **The trail no longer digests its own output.** It is written after the
  snapshot is computed and excluded from the untracked manifest, so checking
  the same tree twice passes instead of reporting itself stale.

## [0.59.5-alpha] - 2026-09-16

### Added

- **Deterministic audit trail contract.** `scripts/stelow audit-trail build`
  creates the canonical lineage report from durable workflow state,
  registered artifacts, Git HEAD, and SHA-256 evidence hashes; `check` rejects
  missing or stale output.
  Hosts render the same file instead of maintaining competing audit formats.

### Changed

- **Slash commands are now documented as conversational aliases.** The
  portable contract is the Stelow CLI; no removed host command registry is
  implied.

## [0.59.4-alpha] - 2026-09-16

### Added

- **Evidence provenance for JTBD voice examples.** Thinking Styles now renders
  a `Voice example` alongside `Source & status`: direct quote, paraphrase, or
  synthesis derived from user-provided interview/research inputs; or an
  explicitly simulated hypothesis. The same provenance rules apply throughout
  the JTBD playbook, keeping real supplied evidence distinct from plausible
  examples.

## [0.59.3-alpha] - 2026-09-16

### Fixed

- **Research-led JTBD output is now structurally accountable.** Every prompt
  that uses research must append a Draft Bets section with the candidate,
  rationale, source bias and gaps, directional confidence, and a cheapest
  disconfirming validation step. Empty appendices are forbidden.
- **Financial needs now use current-market research carefully.** Pricing,
  alternatives, procurement constraints, and cost structures can inform
  candidate needs, while their scores remain bets rather than demand or
  willingness-to-pay measurements.
- **Guardrails against inferred mental states.** Thinking Styles and Emotional
  & Social Jobs can use research only for candidate language and context;
  inner states remain interview hypotheses, and generated excerpts cannot be
  presented as real user quotes.
- **Alpha release metadata.** `v0.59.2-alpha` is now marked as a GitHub
  pre-release; subsequent alpha releases follow the same setting.

## [0.59.2-alpha] - 2026-09-16

### Added

- **Research-assisted JTBD discovery.** The JTBD playbook can now use the
  shared web-research contract to surface candidate Jobs, situational
  variables, Job Map steps, desired outcomes, and alternatives in unfamiliar
  or changing niches. `last30days` is a conditional complementary signal for
  recent practitioner discussion or category movement.

### Changed

- **Research-led JTBD outputs are draft bets, not market facts.** Each
  research-assisted candidate is framed as a hypothesis and prioritized by
  decision context, evidence fit, coverage, and recency. The playbook records
  source bias and gaps, directional confidence, and the cheapest next
  interview, observation, or behavioral-data check that could disconfirm it.

## [0.59.1-alpha] - 2026-09-16

### Changed

- **Evidence and input contracts are now consistent across product research.**
  Multi-method market analysis applies the shared web-research policy to both
  variants; opportunity mapping uses it only when external facts affect a
  ranking; and JTBD competitor discovery verifies named products rather than
  presenting unverified lists as findings. All three use the portable ask
  contract consistently.
- **Weekly market canvases cite claims where they appear.** The prior style
  rule prohibited inline citations even though the shared evidence contract
  requires source and date; material factual claims now carry a clickable
  source and date, with a complete source list retained at the end.

### Fixed

- **CLI ask-protocol integration test quality.** Replaced wall-clock polling
  with bounded file-handoff polling so the test stays a real subprocess test
  without time-dependent flakiness; the rigor score rose from 56 (failing) to
  74 (passing).

## [0.59.0-alpha] - 2026-09-16

### Added

- **Sustenance via Sponsorship in the open-source playbook.** How the money
  moves (GitHub Sponsors, Open Collective, Patreon/Ko-fi, Tidelift, direct
  corporate), persona-based tiers, Sponsorware, and honest numbers
  (SerenityOS, komorebi, Vue.js, TanStack).
- **Education as a Moat in the open-source playbook.** Screencasts, courses,
  in-company workshops, and certification as revenue that deepens brand,
  community, and curation — with the content-treadmill and docs-SEO
  (Tailwind) caveats.
- **Combining Models in the open-source playbook.** Context-gated mix
  suggestion (project type, audience, distribution, team, enterprise
  surface) with starter mixes per archetype, two new experiments, a worked
  mix-choice example, and four new edge cases.
- **Research First in the marketplace playbook.** First `stelow-product-*`
  consumer of the shared `web-research` contract: host search for market
  facts and comparables, `last30days` as recency check on shortlisted
  tactics, skipped when context is supplied. Research step in the worked
  example plus a no-context edge case.

## [0.58.1-alpha] - 2026-09-15

### Fixed

- **Context stage skips the strategy pitch for refactor/bugfix.** The
  `context:5` gate only looked at appetite and review mode, so a refactor
  with a verifiable baseline and no domain signals still got the full
  strategic-analyses ask. An intent pre-check now downgrades those cards to
  a reduced opt-in ask regardless of appetite.

## [0.58.0-alpha] - 2026-09-12

### Changed

- **Versioning reset to the pre-1.0 series.** Stelow remains in active
  validation and may make incompatible changes. The earlier 1.x tags and
  GitHub releases are retained as historical internal milestones, not a
  stability or compatibility promise. New releases continue from 0.58.0.

## [1.4.5-alpha] - 2026-09-12

### Changed

- **Removed the last legacy wording from the shipped surface.** The helper's
  header no longer calls the root state path a legacy fallback, and three
  references went with it: a permissions row that documented
  `.stelow/state/current-stage.json` (a file the helper stopped writing, so the
  row sent readers looking for something that is not there), a scope-init row
  and a note that called a missing `created` timestamp "legacy behavior", and
  the entry skill's mention of the older command names.

## [1.4.4-alpha] - 2026-09-12

### Fixed

- **`config get` resolves the calling workflow.** With several workflows in
  flight in one project, the command returned whichever `in-progress` entry
  came first — another workflow's `appetite` and `review_mode`, i.e. the wrong
  review gates for the worker asking. It now reads this workflow's own entry
  (by `workflowId`, then by the state dir's `dirHash`) and keeps the
  active-by-status filter as the standalone fallback.

## [1.4.3-alpha] - 2026-09-12

### Changed

- **Quality and security CI gates.** Generated transition validation and
  dependency checks now run as part of continuous integration.

### Fixed

- **Reliable macOS generated checks.** CI installs PyYAML before validating
  generated transition files.
- **Transitive dependency audit.** The `qs` override is pinned to the patched
  6.16.0 release.

## [1.4.2] - 2026-09-12

### Added

- **`docs/host-plugin-blueprint.md`** — build guide for visual host
  plugins extracted from `bb-plugin-stelow`: card lifecycle, inbox event
  model, ask/answer protocol, skills sync recipe, worker presets, UI
  patterns, portable modules, anti-patterns. Linked from `HOSTING.md`,
  `AGENTS.md`, and `README.md`.

### Changed

- **Host docs synced with the plugin reality** — `HOSTING.md`,
  `README.md`, and `AGENTS.md` no longer say product playbooks come only
  from the skills hub (`bb-plugin-stelow` vendors all 28 skills).
- **DeepWiki steering** — official badge markup + `.devin/wiki.json`
  with `repo_notes` (pages list deliberately omitted so future coverage
  isn't frozen).

## [1.4.1] - 2026-09-08

### Added

- **`product-strategies.json` upstream contract registry** (id → skill →
  `single`/`variant`/`composite` + substeps) with a consistency test
  against `skills/`, so hosts stop maintaining per-strategy copies.
  `product-strategy` definition added to `stelow.schema.json`.

## [1.4.0] - 2026-09-08

### Added

- **Shared web-research contract** (`cli-tools/web-research.md`):
  host search → primary sources → `last30days` → coverage record.
  Optional `last30days` install hook in `install.sh` (confirmed,
  best-effort).
- **Portable ask contract in JTBD, market-analysis, opportunity-mapping**
  (replacing generic `question` tool prose); JTBD offers Full Mapping,
  Targeted, and Recommend modes explicitly.

## [1.3.1] - 2026-09-08

### Fixed

- **Link extraction shadowing in `skill-links.test.ts`.** Backtick spans
  could swallow `](url)` links, hiding real breakage. Two-pass extraction
  (paren links first).
- **3 broken skill links.** `verification.md` agent_browser pointer and
  tech-planning sibling refs now resolve in repo, hub-flat and vendored
  layouts.

## [1.3.0] - 2026-09-08

### Added

- **`scripts/stelow config get <field> [default]`.** Single tested config
  reader; `read-config.sh` delegates to it when the helper exists.
- **`tests/integration/skill-links.test.ts`.** Every relative link resolves
  per file; repo-absolute `skills/...` links banned.
- **Fence-balance guard** in the host-agnostic audit (fixed 4 swallowed
  sections total).
- **Code-map ladder** (`ripwire → cymbal → fff → ast-grep`) wired into the
  four recon points; plannotator install line on `visual_review.md`.

### Changed

- **Single-source cli-tools.** Sibling-relative links everywhere; deleted
  `sync-cli-tools.sh`, the 18x synced copies, `SYNC_EXCLUDE`,
  `global-setup.ts`; copy-asserting tests reworked into a no-copies
  invariant. Fixes 55 broken refs in the bb-plugin tree.

## [1.2.0] - 2026-09-08

### Added

- **`scripts/stelow sync-scopes` subcommand.** Canonical `[SCOPE-N]` parser
  (`id`, `type`, `name`, `blockedBy`, `targetFiles`, `maxIterations`,
  `status: 'pending'`), idempotent via `specTechFile`, fail-safe no-ops,
  atomic writes. Replaces the dead compiled-artifact path.
- **`scripts/stelow lock` subcommands** (`acquire`/`release`/`check`).
  Deterministic file-reservation locks (`O_EXCL` create, TTL expiry with
  stale-steal, JSON check output); no `jq`, no GNU `date`. Skills instruct
  the call instead of hand-rolled bash snippets.
- **Host-lifecycle e2e + host-surface contract tests** (`--help`/`schema`
  coverage, fail-closed advances, ask waiting path) and **CI on
  ubuntu+macOS** (typecheck + `test:ci`).
- **`HOSTING.md`** — the explicit host contract (provides vs consumes),
  with `bb-plugin-stelow` as reference implementation.
- **Code-map ladder** (`references/cli-tools/code-map.md`): ripwire
  orient-first → cymbal navigate → fff fallback → ast-grep structural,
  wired into the four recon points.
- **Examples + Edge Cases** on all 14 product skills; plannotator install
  line on `visual_review.md`.

### Changed

- **R4 splits: every SKILL.md under 500 lines.** scope-executor 1117→344,
  shape-up 513→400, tech-planning 648→393, testing-ai-code 631→265,
  execution-critique 787→422, evolutionary-principles 808→389. Sections
  moved verbatim to `references/`, order preserved via stubs.
- **`visual_review.md` is the canonical gate doc** (renamed from
  `plannotator.md`, which every skill already referenced); Pi-adapter
  section dropped.
- **`safe-change.md` is a procedure, not a package** (code-map impact
  check + `git status`); `agent_browser.md` is a ladder
  (harness-native → review-gate URL review → source review).
- **CLI reference is single-sourced** in
  `references/cli-tools/stelow-helper.md` (README/HOSTING link to it).

### Removed

- **Pi coupling and legacy install paths.** `setup.sh`,
  `scripts/setup.sh`, `scripts/setup-pulse.sh`, copy-pulse stub,
  `types/pi/`, Pi extension machinery in `install.sh` (now skills-only),
  pi keywords/optionalPeerDependencies, Pi-first cli-tools tables,
  `/sisyphus`, `/supervise`, `pause_goal`, `goal-tweak` vocabulary.
- **Dead cli-tools orphans** (`context-efficiency.md`, `execution-loop.md`)
  and the `cli-agents/` directory (absorbed into `HOSTING.md`).

## [0.67.0-alpha] - 2026-09-19

### Changed

- **Testing skills aligned with 2026 evidence.** `stelow-workflow-testing-ai-code`
  and `stelow-workflow-testing-execution` now ban presence-only tests (except
  topology/count/refusal pins), require red-proof (a test never observed
  failing is rejected), and prefer hand-mutation plus extreme mutation over
  full mutation tooling (not recommended by default; adequacy is not a goal).
  TDD claims calibrated to independent meta-analyses; TDAD paradox documented
  (procedure without test context backfires). Scope tables and brownfield
  procedures live under `references/` (SKILL.md back under 500 lines).

### Removed

- **Dead Stryker wiring.** `stryker.config.json` mutated nothing (`"mutate": []`),
  `test:mutation` ran in no CI workflow, and the config pointed at a TODO doc
  that never existed. Removed config, script, and the three `@stryker-mutator`
  devDependencies. Mutation guidance now lives in the testing skills
  (hand-mutation first, extreme second, full tooling only for regulated code).

- **Multica/Fusion residue across live docs.** `host-levers.md` Fusion
  section, per-host tables/rows in `README.md`, `stelow-helper.md` and
  `INSTALLATION.md`, the dead `host` object in `stelow.schema.json`
  (never written by anything), dead `plugins/fusion-*` ignore rules,
  and stale skill counts (25/26 → 28) in `architecture.md`,
  `cli-agents/`, `INSTALLATION.md`, `host-levers.md` and
  `source-of-truth.md` (rewritten). Fixed 7 dangling pointers to
  `skills/.../entry/references/host-levers.md` (file never existed) to
  the canonical `references/host-levers.md`. Historical records
  (audits, post-mortems, CHANGELOG, superseded design docs) and the
  intentional `setup-pulse.sh` removal stub are untouched by design.
- **`stage-status.md` rewritten around the 17 canonical stages.**
  The 0-indexed 15-phase table, numeric `stage=N` form and "edit
  `stelow.json` directly" advice contradicted the transition contract.

### Added

- **Workflow mechanics portable beyond git repos.** Non-repository
  workspaces resolve their root from `STELOW_STATEDIR`; review-mode
  rules (mode-skipped passthroughs, gate refusals with redirects) and
  statedir-first artifact preconditions moved from a downstream fork
  into `do_advance`, so any host gets identical behavior.
- **Portable `stelow` CLI surface: `seed`, `schema`, `ask`, `advance --dry-run/--json`.**
  `seed` mints per-workflow state dirs from a single template (+ tracking
  entry); `schema` dumps machine-readable command contracts for runtime
  introspection; `ask` implements the file-handoff question protocol
  (`ask/pending.json` + `answer.json`, identity from env only, typed exit
  codes); `advance` validates without mutating under `--dry-run` and emits
  JSON. Usage errors exit 2, runtime failures exit 1, everywhere.
- **Generated `transitions.md` with CI gate.** `stages.yaml` is now really
  single source: `scripts/generate-transitions.py` (+ `npm run
  gen:transitions`, `--check` gate test) emits order table and transition
  lines byte-identically. Generation already caught real drift (stale
  `reject: execution`, outdated order descriptions).
- **Zero host names in skills.** `stages.yaml` tool table is a canonical
  list (per-host columns removed); `ask.md` shows only the portable
  `stelow ask` form; host conditionals rewritten in capability language.
  The host-agnostic audit test now also forbids `bb stelow`, `fn_*` calls
  and host names.

### Fixed

- **Ask thread placeholder names the worker session.** `ask.md`
  showed `--thread <this_thread_id>`, sending workers guessing with
  provider session ids and directory hashes — a wrong id failed deep
  inside blaming storage. Now `<your-worker-thread-id>` with an
  explicit never-list. (Orchestrator copy only; per-skill copies
  regenerate via sync-cli-tools.sh.)
- **Transition tokens ignore prose comments.** Parenthetical prose in
  transition blocks (`(full rework path …)`, `(none …)`) leaked bare
  words as valid candidates — `advance stays` would have corrupted
  `current_stage`. Lines are cut at the first paren before tokenizing.
- **Read-only commands never touch the filesystem.** `status`, `doctor`
  and dry runs no longer `mkdir` the state dir as a side effect.
- **`stage-status.md` tells the truth.** The 0-indexed 15-phase table
  (wrong stages, "edit stelow.json directly") is replaced by the 17
  canonical slugs with phasename-only commands.

- **README workflow table lists all 14 skills.** `entry` and `router`
  rows were missing, failing the skill-count contract (the test was
  right, the docs were stale).

- **State Coverage Table template uses valid GFM delimiters.** The
  `interface-alternatives` references shipped `:---:+` separator cells
  (stray `+`), which no GFM renderer recognizes — every generated table
  rendered as raw pipes. Workers copying the template now produce real
  tables; a plugin-side regression test scans vendored skills for bad
  delimiters.

- **Ask batching rule replaces the parallel-questions exception.**
  `ask-patterns.md` called Pattern 5 "the ONLY place with multiple
  questions in parallel", discouraging batching everywhere else. The rule
  is now dependency-based: independent questions share ONE
  `ask_user_question` call (the user answers together), dependent ones
  stay sequential. Appetite (Pattern 7) and Review Mode (Pattern 8) stay
  separate by deliberate decision sequencing. The bb host mapping
  (`references/cli-tools/ask.md`) documents repeated `--question` groups.
- **Interface selection no longer waits for a human in `Auto` /
  `Product Spec Gate` modes.** The interface-alternatives skill ordered an
  unconditional user pick, contradicting the Mode table (Auto → LLM
  decides) and parking Auto cards forever. The pick is now mode-gated,
  with a new machine-readable policy at
  `skills/stelow-workflow-orchestrator/references/human-gates.md` that
  plugin surfaces can derive the same rules from. Orchestrator safety
  rules, stage table, and transitions stage list point at it.
- **Scope adjustment and execution start covered by the same policy.**
  Pattern 3 (scope IN/OUT ask) and the plan-gate body are mode-gated;
  execution never asks to proceed. `human-gates.md` additionally defines
  the gate-tool fallback (missing `visual_review` → Auto self-approves
  with a receipt, gated modes open a structured ask, chat-parking is
  forbidden).

### Changed (Breaking)

- **Opportunity mapping outputs Markdown instead of Confluence markup.**
  No Confluence consumers remain and backward compatibility is waived:
  headings, nested lists, bold/italic map mechanically, emoji carry
  over, and the single wrapping code block goes away (in Markdown it
  would prevent rendering — Confluence needed it as paste-source).

- **Rename 12 workflow stage skills from `stelow-product-*` to
  `stelow-workflow-*`** — orchestrator, shape-up, interface-alternatives,
  plan-critique, tech-planning, scope-executor, ux-critique,
  codebase-critique, coding-standards, testing-ai-code, testing-execution,
  execution-critique. `stelow-product-health` was renamed back from the
  intermediate `stelow-workflow-health` (it is a strategy library, not a
  stage skill). Recorded in `retired-skills.yaml` so `install.sh` prunes
  stale `~/.agents/skills/` copies.
- **README Skills section grouped by prefix** — `stelow-workflow-*`
  (12, the machinery that runs the workflow) and `stelow-product-*`
  (14, product strategy & domain libraries). Frontmatter
  `metadata.category` aligned to the prefix (`workflow` / `product`) in
  all 28 skills (incl. `stelow-workflow-entry`/`stelow-workflow-router`); the obsolete
  product/research/code/meta taxonomy is gone.
- **Remove tooling dirs from the repo** — `.changeset/`, `.github/` (CI + release
  docs), `.husky/` (commit-msg + pre-push hooks), `.opencode/` (host-specific
  command wrappers). All gitignored.
- **Drop the npm-package surface** — `main`/`exports` entry points into `build/`
  (which the current build never produces), `files`, `publishConfig`,
  `prepublishOnly`/`prepack`, the unused `typebox` peer dependency, and the
  unused `yaml` dependency. Distribution stays Git/GitHub-only (skills-only).

### Added

- **`stelow-product-paywall`** — paywall & onboarding monetization funnel,
  adapted from Jake Castillo's Cal AI playbook (paywall-first build order,
  paywall as PMF test, pain-matched onboarding, 3 funnel benchmarks, trial
  policy, web2app).

### Removed

- **`husky` dev dependency and `prepare` hook-install script** — no hooks remain
  in the repo.
- **CI/coverage badges** from README (workflow deleted).

### Changed

- Skill count 25 → 26; counts, globs, and docs updated to the dual
  `stelow-product-*` / `stelow-workflow-*` prefix convention.

## [1.0.0] - 2026-08-14

Skills-only milestone (SCOPE-1..SCOPE-9, `f25b751`..`d2aa445`). The Pi
extension host code, the Fusion adapter package, and the inbox mirror are
removed from the tree. The product is now the 25 portable skills plus the
zero-dependency `scripts/stelow` helper (status/advance/doctor). Host
specialization is via the marker protocol (`STELOW_WORKFLOW=1` +
`STELOW_STATE=<path>`); no per-host fork ships in the repo.

### Added

- **State-model contract** (`f25b751`, SCOPE-1) — canonical 17-stage model
  and `state.md` frontmatter scaffold (`types/stages.ts`).
- **`scripts/stelow` helper** (`93520ed`, SCOPE-2) — `status` (text/--json),
  `advance` (mkdir lock with TTL, pre-condition check on `transitions.md`,
  fail-closed on invalid candidate so `state.md` stays byte-identical),
  `doctor` (4 drift classes: stale-lock, missing-dir, parallel-lock,
  state-transitions-drift). Reference:
  `skills/stelow-product-orchestrator/references/cli-tools/stelow-helper.md`.
- **Dual-mode contract** (`c9da74d`, SCOPE-3) — every stage skill carries
  workflow-mode / standalone-mode blocks; standalone sections preserved.
- **Entry + router skills** (`d9303a9`, SCOPE-4) — `stelow-workflow-entry` (intent
  classification + state scaffold), `stelow-workflow-router` (validate next-candidate,
  advance via helper, load next stage).
- **Extensions freeze guard** (`2353e8e`, SCOPE-5) — CI guard blocking drift
  under `extensions/` while the skills-only refactor was in flight.
- **Host-levers spike** (`535bda5`, SCOPE-9) — `host-levers.md` documents the
  marker protocol across 8 harnesses.
- **Three test layers** (SCOPE-6a/b/c, `bf6318c`, `d4664e0`, `75af0de`) —
  `stelow-helper.test.ts` (13 cases), `stelow-fs.test.ts` (5 cases),
  `stelow-e2e.test.ts` (4 cases). 523/523 passing.

### Removed

- **Pi extension host code** (`dcbd49c`, SCOPE-7) — `extensions/` in full:
  the adapters (`pi/`, `fusion/`, `commands/`, `multica/`, ...), the
  `WORKFLOW_COMMANDS` registry, `commands.ts`, `doctor.ts`, `state-manager.ts`,
  `audit-trail.ts`, `file-lock.ts` and the rest of the core.
- **Compiled Fusion adapter package** — `plugins/fusion-plugin-stelow/`
  (`manifest.json`, `package.json`, `src/skills.ts`).
- **Fusion CLI command artifacts** — the `.fusion/` directory (`sw-*.md`).
- **5 dependent scripts** — `generate-cli-commands.ts`,
  `prepare-fusion-plugin.ts`, `version-sync.mjs`, `check-dist-skills-drift.sh`,
  `check-extensions-freeze.sh` (post-freeze).
- **19 dependent tests** — all unit/integration tests that imported from
  `extensions/`, including the hook-error-containment and pi-sandbox-install
  suites.

### Changed

- **`package.json`** — drops the ESM build entry/exports and the
  `version:sync`, `prepare:fusion-plugin`, `build:fusion-plugin`,
  `check-dist-skills-drift` scripts; drops the publish/`files` block.
- **`.github/workflows/ci.yml`** — drops the `version-coherence` workflow and
  the dist-skills-drift step; only the `CI` workflow remains.
- **`stryker.config.json`** — mutation targets narrowed to the remaining
  sources.
- **`AGENTS.md` / `README.md` / `RULES.md` / `retired-skills.yaml`** —
  rewritten to reflect the skills-only tree. Historical references in
  `docs/design/`, legacy notes, and the changelog remain by design.

### Verification

- **Build**: ✅ (sync-cli-tools + `tsc -p tsconfig.build.json`)
- **Tests**: ✅ 523/523 (20 test files)
- **No broken imports** in runtime code
- **Tree cut verified** — restore of the pre-cut tree confirms nothing else
  referenced the deleted paths (revert aborted to keep the cut).

# Changelog

All notable changes to `@calionauta/stelow` will be documented in this file.

## [0.57.0] - 2026-08-04

Host owns scheduling, Stelow slims responsibilities. The core no longer ships Pulse, the inbox mirror, or the provenance log — each host surface now drives its own deferred-item and scheduling story (Multica autopilot + `backlog`/`todo`, Fusion native scheduler, Pi `pi-subagents`). Includes the Multica stage-label hardening from `CAL-38` (the "one `stelow:*` label at a time" invariant is now structural, not prompt-based).

### Added

- **Multica stage-label adapter** (`CAL-40` T4) — New `extensions/stelow/adapters/multica/labels.ts` with `setStageLabel(issueId, newStage, prevStage, ctx)` helper. `STAGE_LABELS` is derived from `PHASE_NAMES` (canonical 17-stage state machine in `extensions/stelow/types.ts`), so adding a stage in the engine automatically gets a label. `stages-guard.ts#syncStagesGuardState()` now invokes the helper after every successful transition when `STELOW_MULTICA_HOST=1` and `MULTICA_ISSUE_ID` are set in the environment. Pre-transition drift (issues with two `stelow:*` labels) is corrected in-place by the helper.
- **Multica label invariant test** (`CAL-40` T4) — `tests/unit/multica-labels.test.ts` (18 tests) asserts the structural invariant: an issue must have at most one `stelow:*` label at any time, even after a transition that follows a drift state. The `assertSingleStageLabel` helper exposes the invariant as a catchable check for the audit stage.
- **Host Installation Guide** (`CAL-40` T5) — New top-level `README.md` section with one concrete path per host (Pi, Fusion, Multica, Generic). Documents that scheduling/automation is host-owned with the per-host scheduler recipe.

### Changed

- **WORKFLOW_COMMANDS slimmed** (`CAL-40` T3) — Host-agnostic registry went from 19 to 16 descriptors after `sw-inbox` and `sw-pulse` were removed. The last `piOnly` descriptor (`sw-unlock`) was moved to `extensions/stelow/adapters/pi/commands.ts#PI_LOCAL_COMMANDS` as a Pi-local registration. Pi now exposes 17 commands (16 agnostic + 1 Pi-local); Fusion emits all 16 agnostic descriptors.
- **Stage transitions project onto Multica issue labels** (`CAL-40` T4) — `stages-guard.ts#syncStagesGuardState()` now performs the `stelow:*` label swap automatically under `STELOW_MULTICA_HOST=1`. Callers no longer need to remember to remove the previous label; the invariant is enforced by the helper. The projection is a best-effort side effect (failures are logged but don't roll back the `stelow.json` write).
- **Architecture split documented** (`CAL-40` T6) — `architecture.md` gained a "Responsibility split (v0.57.0)" section under "Host adapters" that calls out Pulse, inbox, and runner scheduling as host responsibilities while Stelow owns workflow state, adapters, and the audit trail.

### Removed

- **Pulse — autonomous inbox processing** (`CAL-40` T1) — Deleted `extensions/stelow/pulse/` (`pulse.sh`, `pulse.ps1`, `pulse-system.md`, `pulse-task.md`, `SETUP.md`). `scripts/setup-pulse.sh` and `scripts/copy-pulse-assets.sh` are now no-op stubs that point users at their host's native scheduler. `tests/unit/pulse-assets.test.ts` deleted. `setup.sh` lost the "Step 9/11: Pulse" step (renumbered to 9 steps). Migration: anyone running `pulse.sh`/`pulse.ps1` from cron, systemd, launchd, or Task Scheduler must move to their host's native scheduling (Multica autopilot with `run_only` triggers, Fusion native scheduler, Pi `pi-subagents`).
- **Inbox + Provenance filesystem mirror** (`CAL-40` T2) — Deleted `extensions/stelow/inbox.ts` and `extensions/stelow/provenance.ts`. Removed `cmdInbox`, `cmdPulse`, `ensurePulseScripts`, and their command registrations in `commands.ts`. Removed the `readInbox` fallback in `start.ts`. Removed the `InboxItem` type from `extensions/stelow/modules/task.ts`. Migration: hosts that wanted deferred items should use Multica's `backlog`/`todo`, Fusion's inbox, or Pi's `pi-session-state`. The `audit-trail.ts` module stays (it is the workflow's own output, not a host inbox mirror).

## [0.55.2] - 2026-07-31

Re-establish v0.55.2 release after the v0.55.0/v0.55.1 release-drift post-mortem. Tracks the `SW-028`..`SW-031` hardening patches on top of the re-baked `v0.55.2` baseline.

### Fixed

- **Fusion plugin cli-tools build drift** (`SW-016`) — Run `scripts/sync-cli-tools.sh` before `prepare:fusion-plugin` so a fresh-checkout `npm run build` preserves all 382 tracked plugin cli-tool references instead of silently deleting them. Added an isolated regression fixture that pins the sync-before-prepare ordering and verifies the generated plugin tree matches tracked HEAD.

## [0.55.1] - 2026-07-23

Vitest CI timeout mitigation for filesystem-heavy integration suites on cold-cache shared runners.

### Fixed

- **Vitest CI timeout mitigation** (`SW-009`) — Raise global Vitest `testTimeout` and `hookTimeout` from 10s to 30s in `vitest.config.ts`; add explicit per-suite limits (120s for `tests/integration/concurrency.test.ts` and `tests/integration/property-based.test.ts` Property 1; 240s for the heavier `renameWorkflow` Property 2 suite) via Vitest's third-positional `describe(name, fn, timeoutMs)` argument. Documented observed cold-cache GitHub Actions shared-runner latency (~111s for the 50-parallel `concurrency.test.ts` ~166s for `property-based.test.ts` Property 2) versus local (~130ms) and the rationale for each specific override. Mitigates the eight `Test timed out in 10000ms` failures observed against `v0.55.0` (`779d4ba`) on `Unit Tests (ubuntu-latest)`.
- **Plugin version constant refresh** (`SW-010`) — `npm run prepare:fusion-plugin` (called by `npm run build`) now correctly regenerates `plugins/fusion-plugin-stelow/src/skills.ts#STELOW_PLUGIN_VERSION` and the compiled `plugins/fusion-plugin-stelow/dist/skills.d.ts` to match the current `manifest.json#version`. The v0.55.0 published tarball was internally pinned to `0.54.3` at this constant because SW-008's `npm run build` was never run on the release commit; the v0.55.1 release re-bakes it to `0.55.1`.

**Full Changelog:** https://github.com/calionauta/stelow/compare/v0.55.0...v0.55.1

## [0.55.0] - 2026-07-23

Host-agnostic core, compiled Fusion plugin, artifact validation, and rollback hardening. The 7 commits since `v0.54.3` correspond to the plan-of-record tasks `SW-001` through `SW-007`.

### Added

- **Host-agnostic architecture** (`SW-002`) — `extensions/stelow/adapters/{base,pi,fusion,generic}.ts` with a thin bootstrap. Pi-specific code now lives under `adapters/pi/` (hooks, commands, UI, `plannotator` tool, runtime skill sync). Fusion and generic CLIs receive generated host artifacts and never see Pi primitives.
- **Fusion host adapter** (`SW-002`) — JSON plugin format, canonical `stages.yaml#tools` mapping (Pi `ask_user_question` → Fusion `fn_ask_question`; supervisor subagent → `fn_spawn_agent`), shared file tools, portable `.stelow/approvals/` receipts.
- **Compiled Fusion plugin** (`SW-006`) — `plugins/fusion-plugin-stelow/` ships as a dependency-free, standalone bundle: 25 plugin-local skill trees, validated settings + v2 workflow IR, `manifest.json` (`fusionVersion >= 0.1.0`), and a `dist/index.js` entry that has no runtime SDK or private Fusion imports. `scripts/prepare-fusion-plugin.ts` validates skill frontmatter and emits the artifacts through Stelow's canonical Fusion builders; wired into `npm run build` and `npm run prepack`.
- **Fusion lifecycle contracts** (`SW-006`) — Artifact installation, skill installation, and workflow registration install settings/workflow under `.fusion/`, register exactly one managed workflow, restore prior bytes on rename failure, and fail closed on collisions.
- **Fusion workflow validation** (`SW-004`) — `validateFusionWorkflowIR()` and `validateFusionSettings()` enforce the Stelow-v2 IR contract before disk writes; an atomic write guard (`writeArtifactAtomically`) wraps Fusion artifact generation in `rename`-based safety.
- **Fusion visual review receipts** (`SW-004`) — `FusionAdapter` produces host-stamped approval receipts (host metadata + idempotent keys) instead of inheriting the generic fallback.
- **`Workflow.host` registration** (`SW-002`) — Optional immutable `Workflow.host` field added to the TypeScript and JSON schemas, with cross-host invariant tests guarding the boundary.
- **Canonical CLI-tool vocabulary** (`SW-002`/`SW-003`) — All 25 skills audited; Pi-specific tool calls migrated to canonical `ask_user_question` and `visual_review` names.

### Changed

- **Staged adapter routing** (`SW-002`) — `stages.yaml` now drives the canonical tool map; the dispatcher emits host-appropriate primitives at runtime.
- **CLI-tools fixture resilience** (`SW-005`) — Cli-tools sync moved into a single `vitest` `globalSetup` (`tests/global-setup.ts`) that runs once before any test file. Per-file `beforeAll` hooks no longer race in parallel workers. `sync-content-equality.test.ts` samples deterministically (first / middle / last) and fails loudly when a synced copy is missing or stale, instead of silent early-skip.

### Fixed

- **`cli-tools` full-suite drift** (`SW-005`) — Clean-checkout `vitest run` runs no longer fail in CI because of slice-based sample coverage in `sync-content-equality.test.ts`. Tightened `skill-implementation.test.ts` `goals.md` assertions to assert on both canonical and sampled sub-skill copies. Added isolated temp-fixture regressions covering missing target dir, missing file, differing content, populated state, excluded-file cleanup, and idempotent re-run.
- **Fusion plugin rollback on artifact-write failure** (`SW-007`) — Removes transaction-created Fusion directories (`workflows/`, `skills/`, `settings.json`) after a failed installation so no `.fusion/` leftovers remain. Adds a stale managed-workflow update path that no longer rewrites a workflow row the registry never created.
- **Marker-remove collision handling** (`SW-007`) — `cleanupMarker` now refuses to delete a marker owned by a different in-flight install, preventing cross-install clobber.
- **Fusion plugin audit register + regressions** (`SW-007`) — `docs/audits/sw-006-fusion-plugin-audit.md` records the post-merge audit findings and verification evidence. New regressions cover registration failure, marker removal collisions, and rename-rollback behavior.

### Removed

- **Muxy and Herdr integration trees** (`SW-002`) — Both trees and their mirror-only tests are gone. Host integrations now route exclusively through the adapter/plugin boundary (`adapters/pi/` for Pi, generated Fusion artifacts + `plugins/fusion-plugin-stelow/` for Fusion). Per `.changeset/sw-002-removal.md`, this removal is classified as `minor`.

**Full Changelog:** https://github.com/calionauta/stelow/compare/v0.54.3...v0.55.0

## [0.54.3] - 2026-07-14

### Fixed

- **`npm install --omit=dev` failed with exit 127** — the `prepare` script ran `husky` which is a devDependency. When pi installs with `--omit=dev` (production flag), husky is missing and the script exits non-zero, breaking the install. Replaced `prepare: "husky"` with a guarded wrapper that logs and skips when husky is absent. Husky stays in devDependencies (correct location).
- **Property 2 (renameWorkflow preserves dirHash) re-flaky** — fast-check shrank to `("0  ", "aaa")` where `toSafeName("0  ") = "0"` (1 char). renameWorkflow rejects names shorter than 2 chars. Added `if (newName.length < 2) return;` skip-condition so we only test the cases where the rename actually executes.

## [0.54.2] - 2026-07-14

### Fixed

- **CI: skills assertion was wrong contract** — `tests/integration/pi-sandbox-install.test.ts` asserted `DefaultResourceLoader.getSkills() > 0`, but skill discovery is pi's install concern (skills live in `~/.pi/agent/skills/`, copied by `install.sh`). The fresh sandbox has no agent dir → returns 0 → CI fails. Replaced with the actual stelow contract: `tar -tzf` should list 20+ `SKILL.md` files in the tarball. Now the test is fast, deterministic, and asserts what stelow actually controls.

## [0.54.1] - 2026-07-14

### Added

- **Test quality gate (rigor)** — `scripts/rigor-scan.sh` runs [rigor](https://github.com/enriquesanchez-elastic/rigor), a Rust-based static test quality analyzer, across `tests/`. Scans assertion quality, error coverage, boundary conditions, test isolation, input variety, and AI smells. Caches binary in `~/.cache/rigor/`. CI gate at 60 (D-grade floor); pre-push hook via `.husky/pre-push`. `npm run test:rigor` runs locally.
- **pi-integration tests** — `tests/integration/pi-sandbox-install.test.ts` and `tests/integration/pi-session-lifecycle.test.ts` verify the extension loads in a real pi sandbox via `DefaultResourceLoader` and `createAgentSession`. Catches "package builds but doesn't work when installed" bugs.
- **Test value scanner** — `scripts/scan-test-value.ts` (heuristic) classifies test files as DELETE/REVIEW/OK. Used during audit to flag facade tests.
- **AGENTS.md Testing policy** — firm rules: which test kinds to write (mutation-killing, edge-case, regression, property-based, integration with real I/O) and which to never write (snapshots, mocks-of-code-under-test, single-assertion-only, flaky, etc.). Includes "Test value scanner" and "Rigor quality gate" subsections.

### Changed

- **`tests/unit/state-real.test.ts`** rewritten from F-grade (57) to D-grade (60) with 41 tests, each explicitly named with the bug it catches ("Bug: ..." comments). Replaces weak `toBeNull`/`toBeDefined` assertions with `toEqual`/`toBe`. Documents `renameWorkflow` collision limitation (current behavior — duplicate names allowed).

### Removed

- **3 F-grade tests deleted**:
  - `tests/appetite-consistency.test.ts` (52): facade markdown structure tests
  - `tests/integration/events.test.ts` (30): mocks without verification
  - `tests/unit/audit-trail.test.ts` (56): weak assertions
- **`tests/integration/architectural-invariants.test.ts`** (pre-existing untracked): flaky due to `process.env.HOME` shared across parallel tests; coverage redundant with `concurrency.test.ts` + `orphan-workflow-recovery.test.ts` + `corrupt-tracking-recovery.test.ts`.

### Fixed

- **Plannotator tool type cast** — replaced `Promise<any>` with explicit return type. Unified 5 returns to use `{decision: string, feedback: string}` so TDetails inference is consistent.
- **`ctx.ui.notify(msg, "success")`** — `success` is not a valid kind in `@earendil-works/pi-coding-agent@0.74+`. Replaced with `info` in 6 call sites.
- **Property 2 (renameWorkflow preserves dirHash) flaky** — generate raw new name and apply `toSafeName()` to model real rename behavior. Skips cases where `toSafeName` returns empty.
- **pi-sandbox tarball race** — `unlinkSync(tarballSrc)` removed from `pi-sandbox-install.test.ts` and `pi-session-lifecycle.test.ts` because parallel runs caused ENOENT collisions. Source tarball now stays on disk (gitignored via `calionauta-stelow-*.tgz`).
- **`readTracking` crashed on array root JSON** — added `isTrackingShape` defensive type guard. Returns null for non-tracking-shaped JSON (`[]`, `{}`, primitives) instead of crashing in `syncScopesIfNeeded`.

### Test metrics

- **51 test files** (was 54, minus 3 deleted)
- **864 tests** (was 988, restructured for stronger assertions in state-real)
- **0 F-grade (<60)**, 8 D-grade (60–69), ~25 C-grade (70–79), ~13 B-grade (80–89), 0 A-grade (90+)
- **Rigor score distribution** target: B+ is realistic, A is rare for general-purpose utility modules
- **Mutation score on safe-hook.ts**: 100%
- **Mutation score on file-lock.ts**: 62.5%
- **Mutation score on schemas.ts**: 64.1%

## [0.54.0] - 2026-07-14

### Reliability overhaul — implements plan `stelow-reliability.md`

#### Added

- **TypeBox runtime validation for `Workflow` and `TrackingData`** (`extensions/stelow/schemas.ts`) — Replaces compile-time-only validation. Schemas enforce `name` length, `currentPhase ≥ 0`, `status` enum, nested `Scope`/`ScopeRecord`/`ScopeTask` shapes. Failures throw `WorkflowValidationError` with full JSON Pointer path. Respects `STELOW_VALIDATE=0` escape hatch (consistent with per-scope toggle).
- **Advisory file lock for `writeTracking` and `writeGlobalTracking`** (`extensions/stelow/file-lock.ts`) — Prevents the read-modify-write race that atomic write alone does not cover. O_EXCL atomic create + exponential backoff + stale-lock TTL reclamation (default 10s). POSIX-portable (mac + linux).
- **`safeHook` wrapper for all 5 extension hooks** (`extensions/stelow/safe-hook.ts`) — Extracted to its own module. A throw inside any hook is logged with the hook name and returns `undefined` (Pi's "allow" signal) instead of breaking the user input stream or silently swallowing errors. Sibling hooks continue to execute.
- **`/sw-recover` command + orphan workflow detection** (`extensions/stelow/commands.ts`, `extensions/stelow/doctor.ts`) — Detects workflow directories on disk (`.stelow/{date}/{dirHash}/specs/spec-product_*.md`) that have no matching entry in `stelow.json`. Operator-driven recovery: walks orphans, prompts per-directory, writes minimal paused-status entry. New alias `/stelow-recover` and `--all` flag for non-interactive recovery.
- **`/sw-status --json`** (`extensions/stelow/commands.ts`) — Emits structured JSON snapshot of the active workflow (name, dirHash, status, currentPhase, phases[], scopes[], scopeProgress) for tool/agent consumption. Human-formatted output remains the default.
- **Stryker mutation testing infrastructure** (`stryker.config.json`) — Configured to mutate `safe-hook.ts`, `file-lock.ts`, `schemas.ts`. Run with `npm run test:mutation`. Initial run: 100% score on `safe-hook.ts`; 63% overall with 49 surviving mutants documented as future work.
- **Atomic file writes** (`extensions/stelow/state.ts:writeJson`) — All state writes go through `writeJson(path, data)` which uses a tmp-file + `renameSync` pattern. `rename` is atomic on the same filesystem, so a crash mid-write leaves the previous file intact.
- **Defensive `isTrackingShape` type guard** (`extensions/stelow/state.ts`) — `readTracking` now returns `null` for malformed shapes (e.g. `[]` array root, missing `workflows` field) instead of crashing downstream consumers in `syncScopesIfNeeded`.

#### Changed

- **`extensions/stelow/commands.ts:cmdStatus`** — Added `--json` flag for machine-readable output. Default output unchanged.
- **`extensions/stelow/doctor.ts:DoctorReport`** — Added `orphans: OrphanWorkflow[]` field. `formatDoctorReport` renders orphan count and directory paths.
- **CI matrix** (`.github/workflows/ci.yml`) — All 3 jobs (typecheck, lint, test) now run on `ubuntu-latest` + `macos-latest`.
- **`extensions/stelow/state.ts:renameWorkflow` return type** — Now returns `{ ok: true } | { ok: false; error: string }` for explicit success/failure signalling. Callers updated.
- **`tests/integration/property-based.test.ts`** — Property 2 (renameWorkflow preserves dirHash) now filters `dirHash` to `^[a-z0-9-]+$` to prevent invalid-name edge cases. Property 6 (stages-guard) added with 4 sub-properties (determinism, block enforcement, safe fallback, non-blocked allow).
- **`tests/integration/property-based.test.ts`** — Removed `process.env.HOME` manipulation in `beforeEach` to avoid races with parallel vitest files. Property 3 now uses unique `dirHash` values per iteration.

#### Fixed

- **cmdRecover partial-recovery data loss** (`extensions/stelow/commands.ts`) — Previously, if a later orphan produced an invalid synthetic entry, `writeTracking` would throw at the end and silently lose all in-memory pushes (the file stayed at its old state). Now each synthetic entry is validated individually; invalid ones are skipped with a warning so prior successful recoveries in the same run are preserved.
- **readTracking crashed on array root** (`extensions/stelow/state.ts`) — `readJson` only validated `JSON.parse` success, not shape. A user writing `[]` (array) or a single object to `stelow.json` would cause `syncScopesIfNeeded` to throw `data.workflows is not iterable`. Now caught by the new `isTrackingShape` guard.

#### Tests

- **+143 tests, 1037 total passing** (3 pre-existing architectural-invariants failures on `main` unchanged).
- 8 new test files: `atomic-write.test.ts`, `concurrency.test.ts`, `corrupt-tracking-recovery.test.ts`, `file-lock.test.ts`, `hook-error-containment.test.ts`, `hook-order.test.ts`, `orphan-workflow-recovery.test.ts`, `property-based.test.ts`, `safe-hook-integration.test.ts`, `schemas.test.ts`, `subagent-acceptance-contract.test.ts`, `sw-status-json.test.ts`.
- Property-based testing: 5 invariant classes using `fast-check` (write/read round-trip, renameWorkflow preserves dirHash, add/remove global index balance, parseSpecTechScopes idempotence, stages-guard permission check).
- Concurrency stress: 5 tests firing 10/20/50 parallel `writeTracking` calls via `Promise.all` to validate atomic write + lock combination.

#### Dependencies

- Added `typebox@^1.1.38` (moved from peerDep to direct — now used at runtime).
- Added `fast-check@^4.9.0` (devDep — property-based testing).
- Added `@stryker-mutator/core@^9.6.1`, `@stryker-mutator/typescript-checker`, `@stryker-mutator/vitest-runner` (devDeps — mutation testing).

#### Plan coverage

Implements 10 of 10 plan items from `stelow-reliability.md`:
- G1A (hook try/catch), G2A (runtime validation), G3A (lock file), G3B (atomic write), G4A+C (doctor recovery), G5A (/sw-status JSON), G6A (property tests), G6C (mutation testing), G7A (concurrency tests), G8 (subagent acceptance contract), G9A (hook order), G10A (CI matrix).

## [0.53.2] - 2026-07-14

### Changed

- **Removed all "no index.json" comments in source code** — Replaced negative comments with positive, intent-driven comments that describe what the code DOES (not what it doesn't do). Per KISS principle, code should explain itself without referencing what was removed.

  Affected files:
  - `tests/integration/workflow-lifecycle.test.ts` (3 comments)
  - `tests/integration/skill-orchestration.test.ts` (1 comment)
  - `tests/integration/audit-trail.test.ts` (1 comment)
  - `tests/regression/workflow-state-regression.test.ts` (header block — removed "Removed contracts" section)
  - `extensions/stelow/pulse/pulse-task.md` (1 comment)

  Comments now describe the **contract** (workflow state in stelow.json, artifacts in workflow dir) instead of what **doesn't exist** (no index.json).

### Notes

- No functional changes. No code logic touched. Comments only.
- 778 tests passing.
- Historical entries in CHANGELOG.md intentionally retain mentions of `index.json` removal as accurate history.

## [0.53.1] - 2026-07-14

### Changed

- **Test fixtures cleanup for v0.53.0 stelow.json-only world** — Removed obsolete `index.json` writes from 5 test files. These tests were passing in v0.53.0 because they wrote `index.json` directly to the filesystem (no production code path involved), but they were testing removed functionality:
  - `tests/integration/workflow-lifecycle.test.ts` — Rewrote 14 tests to use stelow.json fixtures (not index.json). Tests now verify the canonical-source contract end-to-end.
  - `tests/integration/skill-orchestration.test.ts` — Removed `index.json` write in helper, updated Plannotator gate flow test to use stelow.json for approved status.
  - `tests/integration/audit-trail.test.ts` — Removed `index.json` write from setupWorkflowDir helper.
  - `tests/unit/agnostic-tools.test.ts` — Rewrote 10 tests to test the decision logic directly with workflow object input (no filesystem I/O).
  - `tests/artifacts/artifact-schema.test.ts` — Removed `index.json schema` describe block (no index.json to test).
  - `tests/unit/spec-frontmatter-contract.test.ts` — Updated comments to reflect v0.53.0 contract.
  - `tests/skills/skill-implementation.test.ts` — Updated test to check for `stelow.json` reference (canonical source) instead of `index.json`.

- **`pulse-task.md` aligned with v0.53.0** — Updated instruction to write to `stelow.json#workflows[]` directly. NO `index.json` write.

### Notes

- No code changes (production code unchanged from v0.53.0).
- 778 tests passing (was 822 in v0.53.0). Net: -44 obsolete test cases removed.

## [0.53.0] - 2026-07-14

### Breaking Change

- **Eliminated `.stelow/{date}/{hash}/index.json` mirror entirely** — `stelow.json` is now the **single canonical source of truth**. No mirrors, no write-through, no drift detection. All TUI consumers (muxy panel, herdr TUI, doctor, pulse) read directly from `stelow.json`.

### Removed

- `extensions/stelow/state.ts` — `updateWorkflowIndexJson()` function (110+ lines). `archiveWorkflowOnDisk()` function. `scanWorkflowDirs()` rewritten to read `stelow.json` instead of scanning `index.json` files. `writeTracking()` no longer iterates over workflows to mirror state.
- `extensions/stelow/start.ts` — `cmdStart` no longer writes `index.json` (only `stelow.json`).
- `extensions/stelow/commands.ts` — 3 sites that called `updateWorkflowIndexJson` after `archiveWorkflowOnDisk`.
- `extensions/stelow/index.ts` — agent-end hook no longer calls `updateWorkflowIndexJson`.
- `extensions/stelow/doctor.ts` — `readWorkflowIndexSnapshot()` removed. Drift detection removed (single source = no drift possible). Zombie detection now reads `stelow.json` instead of scanning `index.json` files.
- `extensions/stelow/pulse/pulse.sh` — existence check now looks for `stelow.json` entry instead of per-workflow `index.json`.
- `skills/stelow-product-orchestrator/stages/setup.md` — workflow existence checks + resume workflow logic now reads `stelow.json` directly.
- `integrations/muxy/stelow/src/panel/data.js` — `scanArtifactDirs()` rewritten to read `stelow.json` workflow entries directly.
- `integrations/herdr/stelow/src/main.rs` — `load_index_json()` removed. `WorkflowEntry` struct now deserializes `draftContent` and `scopes[]` directly from `stelow.json#workflows[].i`.
- `tests/unit/scan-workflow-dirs.test.ts` — deleted (function now reads from stelow.json).
- `tests/unit/config-symmetry.test.ts` — rewritten (removed TS write-through tests).
- `tests/unit/state-real.test.ts` — removed `reconcileTracking`/`archiveWorkflowOnDisk` blocks.
- `tests/unit/doctor.test.ts` — removed `detects missing index and global mismatch` test.

### Architecture

**Before v0.53.0:**

```
   stelow.json              index.json (per workflow)
   ──────────               ────────────────────
   config (canonical)  →→   config (mirror)
   scopes (canonical)  →→   scopes (mirror)
   status (canonical)  →→   status (mirror)
   ...                     draft (canonical here only!)
```

Two sources, must be kept in sync via write-through loop, drift detection.

**After v0.53.0:**

```
   stelow.json
   ──────────
   config ✓
   scopes ✓
   status ✓
   draftContent ✓
   phases ✓
   artifacts ✓
   ...all in one place
```

One source. No sync. No drift. **KISS / DRY / CoC compliant.**

### Migration

- **In-flight workflows**: Nothing to do. `stelow.json` already has all the data. The `index.json` file becomes orphaned but is harmless (no code reads it).
- **Integrations (muxy, herdr)**: Updated automatically (this release). No user action.
- **Custom scripts reading `index.json`**: Update to read `stelow.json#workflows[].i` for the workflow of interest (by `name` or `dirHash`).
- **Filesystem artifacts**: `.stelow/{date}/{hash}/` directory layout unchanged. Plans, interfaces, critiques, scopes still live there. Only the `index.json` file inside is gone.

### Tests

- 806 tests passing (was 835 in v0.52.1). Net change: -29 (removed tests for eliminated code paths).

## [0.52.1] - 2026-07-14

### Changed

- **Doc drift cleanup post v0.52.0** — Three doc/test strings mentioned removed legacy fallbacks:
  - `tests/unit/artifact-flow-contract.test.ts`: renamed 3 test cases to remove "with index.json fallback" / "legacy fallback" wording (gate, plan-critique, tech-planning now only read from `stelow.json`).
  - `tests/unit/read-config-helper.test.ts`: updated module doc comment.
  - `extensions/stelow/pulse/pulse-task.md`: clarified that `stelow.json` is the canonical source for workflow context (per-workflow `index.json` is a mirror of one entry in `stelow.json#workflows[]`).

### Notes

- No functional changes — only doc/test string alignment with v0.52.0 canonical-source contract.
- `index.json` remains as per-workflow mirror file (justified: scoped filesystem layout, easier integration consumer access). Not legacy — `updateWorkflowIndexJson()` write-through continues.
- 835 tests passing.

## [0.52.0] - 2026-07-14

### Breaking Change

- **Removed all legacy/backward-compat code paths for Workflow.config migration** — v0.50.0 introduced `stelow.json#workflows[].config` as canonical source for `appetite`, `review_mode`, `domains_detected`. v0.51.x added "fallback to index.json" branches everywhere for pre-v0.50.0 workflows. **This release removes all those fallbacks** — workflows created before v0.50.0 must be re-initialized to set config.

### Removed

- **TS read-through fallback** (`extensions/stelow/state.ts`) — `writeTracking()` no longer reads `index.json#config` and mirrors it into `wf.config`. Workflows from pre-v0.50.0 will have `wf.config = undefined`.
- **Bash helper fallback** (`references/cli-tools/read-config.sh`) — `stelow_read_appetite` / `stelow_read_review_mode` no longer fall back to grepping `.stelow/*/*/index.json`. Helper now exclusively reads from `stelow.json`.
- **stages-guard fallback** (`extensions/stelow/index.ts`) — Hook reads `wf.config.review_mode` directly. No mirror fallback.
- **Slug→name migration** (`extensions/stelow/state.ts`) — Removed `migrateTrackingData`/`migrateWorkflow` functions that handled workflows pre-v0.10.0 (which used `slug` field instead of `name`).
- **Empty-cwd legacy branch** (`extensions/stelow/state.ts`) — `findWorkflowIndicesForProject` no longer falls back to workflows without `cwd` field. All workflows since v0.10 have `cwd`.
- **Slug reads** in `scanWorkflowDirs`, `archiveWorkflowOnDisk` — Removed `raw.name || raw.slug` patterns.
- **Doc comments** about legacy workflows pre-v0.50.0 / pre-v0.10.0 — Removed from 5 skills/stages.
- **Legacy test fixtures** — Removed tests that exercised the fallback paths.

### Migration

Workflows started on v0.50.0 or later are unaffected. Workflows started before v0.50.0 must be re-created (run `/sw-start` again) to set `Workflow.config`. The `stages/setup.md` Step 3 will write the canonical config to `stelow.json#workflows[].config`.

### Tests

- 835 tests passing (was 838 in v0.51.3). Net change: -3 (removed 3 legacy tests) but +0 from fix. Some helper tests refactored.

## [0.51.3] - 2026-07-13

### Changed

- **Hardened `Workflow.config` symmetry across the stack** — appetite and review_mode now flow through identical paths (read canonical source, mirror to index.json, fallback to legacy) in every layer:
  - **TS extension** (`extensions/stelow/index.ts`): `stages-guard` hook now reads `wf.config.review_mode` directly from `wf` (loaded via `getActiveWorkflow()` from `stelow.json`), not from the `index.json` mirror. Falls back to `index.json` only if `wf.config.review_mode` is missing (pre-v0.50.0 workflow).
  - **TS write-through** (`extensions/stelow/state.ts`): already symmetric since v0.51.0 — appetite + review_mode + domains_detected all go through the same `updateWorkflowIndexJson` block.
  - **Bash helper** (`references/cli-tools/read-config.sh`): already symmetric since v0.51.0 — `stelow_read_appetite` and `stelow_read_review_mode` use the same `stelow_config` function with same in-progress filter + legacy fallback.
  - **`cmdStart` seeding** (`extensions/stelow/start.ts`): the initial `index.json` write now includes `config: { appetite: undefined, review_mode: undefined, domains_detected: [] }` so downstream consumers (stages-guard, TUI, muxy, herdr) see config from `t=0` without waiting for the first `writeTracking()`.

### Added

- **`tests/unit/config-symmetry.test.ts`** — 9 tests verifying:
  1. TS write-through mirrors appetite AND review_mode identically.
  2. Bash helper returns identical in-progress filtering for both fields.
  3. Bash helper returns identical defaults when stelow.json is absent.
  4. Bash helper returns identical legacy fallback for both fields.
  5. End-to-end: TS write → bash helper sees same value immediately.

### Tests

- 838 tests passing (was 829 in v0.51.2).

### Why this matters

Before this release, two fragility points existed:

1. **stages-guard hook** read `idx.config.review_mode` from `index.json` mirror. If `writeTracking()` failed (corrupt JSON, disk full, permission), the hook would either not block or block based on stale data. Now reads the canonical `wf.config` directly.

2. **Workflow fresh state** had `index.json` without `config` block until the first `writeTracking()` ran. Hooks reading the mirror got `undefined` instead of explicit defaults. Now seeded at creation.

The bash helper and TS write-through were already symmetric since v0.51.0 — these tests verify that symmetry holds.

## [0.51.2] - 2026-07-13

### Fixed

- **CI: 2 stale test expectations in `tests/appetite-consistency.test.ts`** — The `gate.md uses consistent double-wildcard glob pattern` and `gate.md reads review_mode from stelow.json` assertions were written for the pre-v0.51.0 gate.md which had inline `grep` + `.stelow/*/*/$_DIR/index.json` fallback glob. After v0.51.0 Wave 2 replaced gate.md with the canonical helper, those patterns disappeared from the markdown. Tests now verify the canonical helper path (`read-config.sh` + `stelow_read_review_mode`) instead of the legacy regex.

### Notes

- No functional change — only test fixture alignment with v0.51.0 canonical-source contract.

## [0.51.1] - 2026-07-13

### Changed

- **Consistency cleanup in `shape-up`** — Removed inline defensive fallback (`grep -oP` regex) for reading appetite/review_mode when the canonical helper is unavailable. The other 6 skills + `gate.md` already trust the helper path unconditionally; `shape-up` was inconsistent. Helper is sourced from a relative path inside the project; if missing, the skill fails loudly (clearer than silent regex).

### Notes

- No functional change for normal skill runs (helper always available inside the project).
- 829 tests passing.

## [0.51.0] - 2026-07-13

### Fixed

- **B1 — Mirror `wf.scopes[]` to `index.json`** (`extensions/stelow/state.ts`) — The TS extension's `updateWorkflowIndexJson()` now mirrors `wf.scopes[]` to `index.json#scopes[]`. Previously the herdr TUI integration always showed empty scopes because no caller was passing scopes to `updateWorkflowIndexJson`. **Bug fixed at the source** (TS layer), not at the consumer layer — Rust doesn't need changes.
- **B2 — Removed redundant archive writes** (`extensions/stelow/commands.ts`) — 3 sites called `archiveWorkflowOnDisk()` AND `updateWorkflowIndexJson({ workflow_status: "archived" })`. Both write the same field. Now `updateWorkflowIndexJson` is only called as fallback when `archiveWorkflowOnDisk` returns false (covers renamed workflows where name no longer matches).
- **B3 — `plan-critique` workflow-dir path documented** (`skills/stelow-product-plan-critique/SKILL.md`) — Explicit comment that `stelow.json` is always read from project root (cwd), never from `WF_DIR` (which may point to `.stelow/{date}/{dir}/`).

### Changed

- **Canonical config helper** (`skills/stelow-product-orchestrator/references/cli-tools/read-config.{sh,md}`) — New bash helper `stelow_read_appetite` / `stelow_read_review_mode` / `stelow_read_domains` consolidates 7+ duplicated `grep -oP '"appetite":\s*"([^"]+)"'` patterns. Filters by `status === "in-progress"` to avoid multi-workflow ambiguity (was returning archived configs as defaults). Portable across GNU/BSD grep (no `-P`).
- **7 skills + 1 stage updated to use helper** — `shape-up`, `tech-planning`, `plan-critique`, `ux-critique`, `codebase-critique`, `interface-alternatives`, `scope-executor`, and `gate.md`. Each skill now sources the helper instead of inlining regex.
- **Orchestrator example simplified** (`skills/stelow-product-orchestrator/SKILL.md`) — Removed the "sync index.json via bash" section from the stage-advance example. Write-through is automatic via `writeTracking()`.
- **Pulse instruction updated** (`extensions/stelow/pulse/pulse-task.md`) — `appetite`/`review_mode` go in `stelow.json#wf.config` (canonical), not `index.json`.
- **Test assertion renamed** (`tests/appetite-consistency.test.ts`) — `gate.md reads review_mode from index.json` → `gate.md reads review_mode from stelow.json (canonical) with index.json fallback`.
- **Audit trail fixture updated** (`tests/fixtures/audit-trail/sample-audit-trail.md`) — Review Mode link now points to `stelow.json#workflows[].config.review_mode` (canonical as of v0.50.0).

### Added

- **`tests/unit/read-config-helper.test.ts`** — 10 tests covering: in-progress filter, hardcoded defaults, legacy fallback, multi-workflow ambiguity fix (E2), empty config, domains_detected array.
- **`references/cli-tools/read-config.md`** — Full migration guide explaining why the helper exists and how to inline the function for isolated skill runs.

### Tests

- 829 tests passing (was 818 in v0.50.1).

## [0.50.1] - 2026-07-13

### Changed

- **Prose alignment with v0.50.0 canonical source** — Updated standalone-awareness copy in 5 skills/stages to reference `stelow.json#workflows[].config` as canonical, with `index.json` documented as a legacy mirror for pre-v0.50.0 workflows:
  - `stelow-product-shape-up/SKILL.md` (Standalone awareness note).
  - `stelow-product-shape-up/references/proposal-structure.md` (Mode storage contract).
  - `stelow-product-plan-critique/SKILL.md` (Standalone awareness note).
  - `stelow-product-tech-planning/SKILL.md` (Standalone awareness note).
  - `stelow-product-scope-executor/SKILL.md` (Standalone awareness + Complete-appetite warning echo).
  - `stelow-product-orchestrator/stages/execution.md` (Human-in-loop note).
- **Test assertion tightening** — `tests/unit/artifact-flow-contract.test.ts` now verifies that scope-executor references both `stelow.json#workflows[].config.review_mode` (canonical) AND the `index.json` legacy fallback path, instead of the previous generic `review_mode` substring match.

### Notes

- No functional code changes. All edits are documentation/prose alignment + 1 test assertion precision.
- 818 tests passing (unchanged from v0.50.0).

## [0.50.0] - 2026-07-13

### Breaking Change

- **Consolidate Workflow config in `stelow.json` (single source of truth)** — `appetite`, `review_mode`, and `domains_detected` now live in `stelow.json#workflows[].config` instead of `.stelow/{date}/{hash}/index.json#config`. The TS extension mirrors these values back to `index.json` for legacy TUI/integration consumers, but skills and stages read from `stelow.json` first and only fall back to `index.json` for pre-v0.50.0 workflows.

### Added

- **`Workflow.config` bidirectional sync** (`extensions/stelow/state.ts`) — `writeTracking()` reads `index.json#config` and mirrors it into `wf.config` when the latter is empty (LLM direct-write path); `updateWorkflowIndexJson()` mirrors `wf.config` back to `index.json` (TS write path).
- **`Workflow.config` initialized at workflow creation** (`extensions/stelow/start.ts`) — `cmdStart()` seeds an empty `config: { appetite: undefined, review_mode: undefined, domains_detected: [] }` on every new workflow.
- **Schema validation** (`stelow.schema.json`) — `Workflow.config` schema documents the three fields with enums for `appetite` (Lean/Core/Complete) and `review_mode`.

### Changed

- **Skills read from `stelow.json` first, fall back to `index.json`** — `shape-up`, `tech-planning`, `plan-critique`, `ux-critique`, `codebase-critique`, `interface-alternatives`, `execution-critique`. Each bash block now checks `stelow.json` first; if absent or empty, falls back to the legacy `${WF_DIR}index.json` path.
- **Stage docs reference `stelow.json` as canonical** — `setup.md` (Step 3: Store config), `context.md` (Persist detected domains), `gate.md` (Read configuration), `ask-patterns.md` (Storage contract), `references/cli-tools/subagents.md` (Input Files table), `references/cli-tools/audit-trail-template.md` (Review Mode link).

### Tests

- Updated `spec-frontmatter-contract.test.ts` and `artifact-flow-contract.test.ts` to verify the `stelow.json` canonical-source contract end-to-end (producer + consumers + orphan-field guard).
- 818 tests passing (was 979 in v0.48.0; reduction reflects skill renames in v0.49.0 + test consolidation).

### Migration

- No user action required for in-flight workflows pre-v0.50.0: legacy `index.json#config` is read on first `writeTracking()` and mirrored into `wf.config`. New workflows after this release start writing to `stelow.json` directly.
- Integrations consuming `index.json` continue to work — the TS extension writes-through every change.

## [0.49.2] - 2026-07-13

### Changed

- **Author identity consolidation**: updated personal handles and URLs across the project.
  - Substack: `calirenato82.substack.com` → `calionauta.substack.com` (12 files).
  - GitHub handle: `renatocaliari` → `calionauta` (package metadata, install scripts, design docs, SKILL.md).
  - Personal name: "Renato Caliari" / "Cali" / "Cali (Renato Caliari)" → `calionauta` (LICENSE, package.json, setup.sh display name, README author footer, SKILL.md attributions).

Historical CHANGELOG entries referencing the old handles are preserved verbatim.

## [0.49.1] - 2026-07-13

### Changed

- **Skill description branding**: replaced `[Cali]` prefix with `[stelow]` across 14 product skill descriptions. The description now reflects the project brand rather than the author's first name.
- **Skill authorship metadata**: added `author: calionauta` and `author-url: https://github.com/calionauta` to all 25 SKILL.md frontmatter blocks. Documents project ownership in a machine-readable way.
- Existing body attributions to calionauta (original content author) are preserved.

## [0.49.0] - 2026-07-13

### Changed (BREAKING)

- **Skill prefix renamed: `cali-product-*` → `stelow-product-*`**. All 24 product skills under `skills/` now use the `stelow-product-` prefix. Frontmatter `name:`, internal cross-references, and external invocations (`/skill:stelow-product-shape-up` etc.) are updated throughout the codebase. Skills installed in `~/.agents/skills/` under the old `cali-product-*` name are now orphaned and will be pruned on next session start (`syncSkillsFromClone` + `retired-skills.yaml`).
- **Runtime state directory renamed: `.cali-product-workflow/` → `.stelow/`**. The legacy filesystem path is no longer preserved. Any in-flight workflow tracked under `.cali-product-workflow/<date>/<dirHash>/` must be moved to `.stelow/<date>/<dirHash>/` manually — the extension will not auto-discover the old path.
- **Critique output directories renamed**:
  - `.cali-ux-critique/` → `.stelow-ux-critique/`
  - `.cali-codebase-critique/` → `.stelow-codebase-critique/`
  - `.cali-plan-critique/` → `.stelow-plan-critique/`
- **Build output renamed**: `build/extensions/cali-product-workflow{,-pi}/` → `build/extensions/stelow/` (regenerate via `npm run build`).
- **`AGENTS.md` policy updated**: the legacy backward-compat note for `cali-product-workflow` / `Cali Product Workflow` names is removed. All runtime paths, skill prefixes, and filesystem artifacts now use the `stelow` prefix exclusively.

### Migration

Users upgrading from ≤0.48.0 must:

1. `npm run build` to regenerate `build/extensions/stelow/`.
2. Move any in-flight workflow: `mv .cali-product-workflow/* .stelow/` (only after confirming no current run is using it).
3. Delete old `cali-product-*` skill copies from `~/.agents/skills/` if `install.sh` prune didn't catch them (shouldn't be necessary — `retired-skills.yaml` lists them).

This is a non-cosmetic change: any script, hook, or external tool that hard-codes the old skill names or filesystem paths will break and must be updated.

### Changed (post-release cleanup)

- Removed residual references to optional external skills (not runtime deps of stelow):
  - `.release.yml`, `extensions/stelow/schema-record.ts`: comments no longer name a specific external release skill.
  - `setup.sh`: hotkey slots 2 and 5 now point to project skills (`stelow-product-shape-up`, `stelow-product-execution-critique`) instead of external ones (`cali-go-stack`, `cali-github-releases`).
  - `install.sh`: dropped unused `cali-pw-*` pattern from prune case (no skill was ever shipped under that prefix).
  - `AGENTS.md`: redundant inline "no BC for legacy names" note removed (covered by the entry above).

## [0.48.0] - 2026-07-13

### Added

- **Standalone fixes for all core skills**. Added Standalone Quick Start guide to `cali-product-shape-up` so the LLM always runs Assumption Check before shaping. Input Detection sections now include inline text (verbal description) branches in `plan-critique`, `codebase-critique`, `ux-critique`, and `execution-critique`, so `/skill:<name> <idea>` works without a file path. Stelow artifact detection (`.stelow/*/*/index.json`) added to `codebase-critique` and `ux-critique` for appetite-aware gating. Workflow context detection added to `testing-execution`. `index.json` adopted as primary appetite source in `interface-alternatives`.
- **Português → English translation: all project files cleaned**. Skills (`ux-critique`, `codebase-critique`, `opportunity-mapping`), references, extensions (`.ts` comments), ops scripts (`install.sh`, `retired-skills.yaml`), stages (`stages.yaml`), tests (test data), design docs (`stelow-board-herdr.md`), and `CHANGELOG.md` historical entries — all translated to English.

### Changed

- `REVIEW_MODE` default in `cali-product-shape-up` changed from `"Product Spec + Interface + Scopes"` to `"Auto"` for standalone (assumptions resolve internally instead of asking 5 questions).
- Tool references standardized to CLI-agnostic pattern: `ask_user_question` → `the ask tool` throughout `cali-product-shape-up`.
- `cali-product-testing-execution` and `cali-product-testing-ai-code` descriptions updated to mention standalone usage.
- `cali-product-scope-executor` description now says "can be used standalone".

### Fixed

- **Shape-up Input Detection omitted Assumption Check**: standalone flow listed only "Parallel Recon → Shaping → Proposal output", skipping `shape:15`. Now lists all 5 steps.
- **Orchestrator skill name typos**: `cali-evolutionary-principles` → `cali-product-evolutionary-principles`, `cali-opportunity-mapping` → `cali-product-opportunity-mapping` (lines 72-73).
- **Orchestrator wrong Int. Gate reference**: line 199 referenced `cali-product-tech-planning` instead of `cali-product-interface-alternatives`.
- **Quality Floor regression in `ux-critique`**: Core/a11y with 0 UI file changes showed "Skip." — now uses static a11y/lint baseline per quality floor principle.

## [0.47.0] - 2026-07-12

### Changed

- **`refactor: migrate pi-subagents to tintinweb, pi-tasks replaces rpiv-todo`**. Updated subagents reference from nicobailon/pi-subagents to tintinweb/pi-subagents (`Agent()` tool, `inherit_context: false` = fresh by default). Replaced `@juicesharp/rpiv-todo` with `@tintinweb/pi-tasks` (`TaskCreate`/`TaskList`/`TaskUpdate`). Install scripts (`install.sh`, `setup.sh`) updated to install new packages. Updated README dependencies table and capabilities matrix. `references/cli-tools/subagents.md` and `todo.md` rewritten with both extensions documented; cali-* skill copies are auto-synced via `sync-cli-tools.sh`.

## [0.46.0] - 2026-07-11

### Added

- **`feat: add audit trail — full lineage record from origin to delivery`** (f544e4b). A complete lineage record is now tracked from the origin of a request through to delivery, enabling full traceability across the planning workflow.

### Fixed

- **`fix: scope extraction to Planning section only (not Execution)`** (d873690). Scope extraction was incorrectly pulling content from the Execution section; now scoped strictly to the Planning section.
- **`fix: add generated_at to JSON output + clean up lessons-learned duplicates`** (3c42365). The JSON output now includes a `generated_at` timestamp, and duplicate entries in lessons-learned are properly deduplicated.

### Changed

- **docs(readme): reframe design principle to Pi-first, skills-agnostic** (32f2c28). README reframed to reflect the Pi-first direction while keeping skills harness-agnostic.
- **docs(gap-analysis): polish post-v0.45.0 cleanup** (a0955b4). Gap analysis document polished after the v0.45.0 narrowing release.
- **Update project title in README.md** (004227e).

## [0.45.0] - 2026-07-09

**Major narrowing release.** Removed all non-Pi CLI integrations and reframed the shipped surface as Pi-first. The 25 skills + orchestrator skill remain agent-agnostic via the [agentskills.io](https://agentskills.io/) standard.

**Rationale (from `@calionauta`):**
> The pre-v0.45.0 release shipped per-harness command files and a partial OpenCode plugin. In practice, those integrations were a maintenance tax disproportionate to their value: each new command required touching four files (Pi extension + per-harness generators + dispatcher), and the OpenCode plugin was a TypeScript app that needed a build step. Most of those integrations worked at the "skill delegation" level anyway, and skills already work natively on any agent that reads `~/.agents/skills/<name>/SKILL.md`. Now I can focus on the complete integration with Pi to have one that works really well rather than several more-or-less, and keep refining the orchestrator skill (which any agent can pick up automatically).
>
> Anyone wanting first-class support (TUI / gates / auto-sync) for a new agent can PR an `extensions/stelow/adapters/<harness>/` following the BaseAdapter pattern documented in `architecture.md`. The 0.43.x-era adapter source is preserved at `v0.43.4`.

### Breaking

- **Removed non-Pi CLI integrations.** The following directories and code are deleted from the shipped release:
  - `cli-agents/{opencode,claude,codex}/` — 47 command files + 4 install scripts + 1 OpenCode README
  - `cli-agents/opencode/plugin/` — 9 source files + 5 dist artifacts + lockfile (the TypeScript OpenCode plugin)
  - `extensions/stelow/adapters/opencode/{index,ui}.ts` — 451 lines of OpenCode adapter
  - `extensions/stelow/adapters/claude-code/{index,ui}.ts` — 460 lines of Claude Code adapter
  - `.claude-plugin/{plugin,marketplace}.json` — orphan metadata
  - `.opencode-plugin/plugin.json` — orphan metadata
- **Public type change:** `type CLI = "pi" | "generic"` (was `"pi" | "opencode" | "claude-code" | "generic"`). External code that imports `CLI` from `extensions/stelow/types.ts` needs to drop the opencode/claude-code branches. This is the only public type change.
- **`extensions/stelow/state.ts:detectCLI`** returns `"pi"` or `"generic"` only. The `"generic"` default is safer — agents that don't carry the extension should not be assumed to support Pi tool primitives.
- **`extensions/stelow/adapters/cli-adapter.ts:createAdapter`** / **`extensions/stelow/adapters/ui-factory.ts:createUIAdapter`** / **`extensions/stelow/adapters/commands/dispatcher.ts:getCommandSystem`** only route `pi` vs `generic` now.
- **`getCommandFilesForCLI()` and `generateSkillFile()`/`generateCommandFile()` helpers** removed from `extensions/stelow/commands.ts` (dead after the adapter deletions).
- **`scripts/generate-cli-commands.ts`** is now a no-op stub (preserved as `npm run generate-cli-commands` to keep automation working).
- **`scripts/version-sync.mjs`** only syncs the herdr TOML manifest. Plugin-manifest entries for claude/opencode are removed.
- **`install.sh`** lost the `has_cli opencode|claude-code`, `install_opencode()`, `install_claude_code()`, `install_opencode_commands()`, `install_claude_code_commands()`, `install_codex_commands()` paths — and the corresponding Step 3 routes. `install_skills_flat()` and the universal `~/.agents/skills/` path remain (the path that any agent reads automatically).
- **`.release.yml`**, **`package.json`** (scripts.version), **`.gitignore`** all stripped of non-Pi manifest references.
- **`COMMANDS.md`, `architecture.md`, `README.md`, `docs/INSTALLATION.md`, `docs/PORTABILITY.md`** rewritten to reflect Pi-first framing. **`docs/PORTABILITY.md`** deleted (its content moved into `cli-agents/COMMANDS.md`).
- **`cli-agents/COMMANDS.md`** rewritten: the harness-membership matrix is gone. The new file explains why stelow is Pi-only + how to add a new harness adapter (with the full extension contract).

### Migration path

If you depend on one of the removed harnesses:

1. **For skill-level functionality:** nothing to do. The skills still work via the universal `npx skills add calionauta/stelow -g` install path (or `./install.sh --minimal`). The orchestrator's `/sw-*` slash commands route through the orchestrator skill in any agent that reads `~/.agents/skills/`.
2. **For adapter-level functionality** (native slash commands, TUI overlay, lifecycle hooks, ask_user_question, subagent acceptance contracts): open an adapter PR following the contract in `cli-agents/COMMANDS.md#generic-and-future-hosts`. The v0.43.4 source tree (or the snapshot at `docs/archive/2026-07-09-deprecated-multi-cli-integration/v0.43.4-multi-cli-surface.tar.gz`) is the cleanest reference implementation to branch from.
3. **`CLI` type imports:** rename `"opencode"` / `"claude-code"` cases to `"generic"` in any external code that consumed the type, since `generic` now means "any agent that does not have the Pi extension loaded". The Universal Fallback instructions cover every harness through that single path.

### Archived for archaeology

- `docs/archive/2026-07-09-deprecated-multi-cli-integration/v0.43.4-multi-cli-surface.tar.gz` — snapshot of the pre-v0.45.0 multi-CLI surface (cli-agents + adapters + manifests). Read `docs/archive/2026-07-09-deprecated-multi-cli-integration/README.md` first for the rationale and deprecation lore.
- The full pre-v0.45.0 source is also available via `git tag v0.43.4`.

### Added

- **`cli-agents/COMMANDS.md`** is now an architecture/extension guide: explains why the surface narrowed, lists the entire shipped adapter surface (PiAdapter + GenericAdapter only), and provides a step-by-step recipe for adding a new harness adapter. The recipe is the contract the v0.32 type layer established.
- **`architecture.md`** adds an "Adding a Harness Adapter" section so contributors can map the recipe onto the codebase without reading the prior implementations.
- **`docs/archive/2026-07-09-deprecated-multi-cli-integration/`** — a single `README.md` explaining the deprecation plus a `v0.43.4-multi-cli-surface.tar.gz` snapshot. The tarball is gitignored-friendly; the folder itself is the user-facing pointer.
- **`extensions/stelow/adapters/index.ts`** no longer re-exports the opencode/claude-code exports. Single source-of-truth for downstream consumers.

### Changed

- **15 skill `references/cli-tools/*.md` files** rewritten to a "Pi-native path + Universal Fallback" structure. No per-CLI rows. The 20+ per-skill mirrors propagated automatically via `./scripts/sync-cli-tools.sh`.
- **`install.sh` simplicity:** `has_pi()` collapses the previous `has_cli` matrix. Pi is the only harness with special install handling; every other agent picks up skills from `~/.agents/skills/`.
- **`scripts/version-sync.mjs`** trimmed to the herdr TOML target. Plugin manifests for other harnesses (when they re-appear via future adapter PRs) can opt in individually.

## [0.44.1] - 2026-07-09

Patch release: complete the codex-removal cleanup that v0.44.0 started. **No breaking changes from v0.44.0** — purely housekeeping.

### Fixed

- **`install.sh` codex paths** — removed codex from `has_cli()`, `detect_all_clis()`, `install_for_cli()`, update loop, uninstall loop, and Step 3 routes. The standalone `install_codex()` function (50 lines) is removed entirely; `install_codex_commands()` is kept as a no-op for backward-compat and will drop in v0.45.0. Without this fix, `./install.sh` would have hit `codex plugin marketplace add` and `cp cli-agents/codex/commands/...` against non-existent paths.
- **`commands.ts` dead code** — `getCommandFilesForCLI()` had a `case "codex"` branch and `generateCommandFile()` helper that were never reachable after v0.44.0 dropped codex from `CLI` types.

### Changed

- **15 `cli-tools/*.md` source files** — removed codex from CLI tables, command sections, and per-CLI dispatch tables (LLM-facing guidance). The orchestrator's `subagents.md` had 16 codex references across CLI dispatch tables, fallback reference, and decision flowcharts — all collapsed into the opencode/claude-code/generic pattern.
- **20+ per-skill mirrors** — propagated automatically via `scripts/sync-cli-tools.sh` (single source of truth).
- **Architecture + skill docs** — `architecture.md`, orchestrator `SKILL.md` + `references/capabilities.md` + `stages/verification.md`, and `cali-product-scope-executor/SKILL.md` all updated.

### Tests

- **1042 passing** (was 1043) — removed the `'has a row for codex'` assertion in `tests/unit/subagent-context-contract.test.ts` since the table no longer has a codex row.

## [0.44.0] - 2026-07-09

Codex removed (formalized the long-marked "Removed" status), OpenCode plugin dropped (commands-only support), and scopes now auto-sync from spec-tech.md. **Breaking release** — see migration notes below.

### Breaking

- **Codex support removed.** Already marked "Removed" in `cli-agents/COMMANDS.md`; now formalized. No command files, no adapter, no test cases. Codex users must use the `stelow-product-orchestrator` skill directly via chat.
- **OpenCode plugin dropped** (`cli-agents/opencode/plugin/` — 9 files, 2,200-line `package-lock.json`). The TypeScript-based TUI plugin added maintenance burden without offering features that the skill-delegated command files don't already cover. OpenCode now uses the same skill-delegation model as Claude Code: copy `cli-agents/opencode/commands/sw-*.md` to `~/.opencode/commands/`. Install: `cli-agents/opencode/install.sh`.

### Added

- **Auto-sync scopes from spec-tech.md** (convention over configuration). The Pi extension's `readTracking()` and `writeTracking()` hooks now auto-populate `wf.scopes[]` from the latest `spec-tech_*.md` for any in-progress workflow in Execution+ phase. **Idempotent** via `wf.specTechFile` version tracking — re-syncs when spec-tech bumps to v2+. The Muxy panel has a JS mirror (`syncScopesForTracking()` in `muxy/.../data.js`) since the Electron sandbox can't import TS. Test parity guaranteed via `tests/unit/parse-scopes-from-spec-tech.test.ts`.
- **`Workflow.specTechFile` field** (`types.ts`) — tracks which spec-tech version scopes were last synced from. Enables v2+ re-sync.
- **`panes:write` permission** added to Muxy manifest (required by `muxy.modal.open` in the new project picker).
- **Muxy project picker upgraded** to native modal: sortable, search, single-click switch (replaces the chip grid). Sort puts active project first; modal abort if user picks the active project.
- **Muxy tab/scope-chip styling** uses `--muxy-accent` + `--muxy-background` for consistent theming across dark and light themes.

### Changed

- **`cli-agents/COMMANDS.md` rewritten** with explicit "Support Levels" table: Pi ✅ Full, OpenCode/Claude Code ⚠️ Reduced Skill, Codex ❌ Removed. The previous matrix showed all-✅ symbols across all harnesses (misleading).
- **`cali-product-scope-executor` SKILL.md Step 2e** rewritten. The 20-line bash snippet that initialized scopes is gone — replaced with a paragraph explaining that the extension handles it automatically. KISS + DRY.
- **`stelow-product-orchestrator` SKILL.md rule 2** now uses 🚨 emoji + explicit "NEVER chat/prose for user-facing questions" warning. Rule violations were the #1 cause of workflow drift per recent retros.

### Documentation

- **`docs/scope-lifecycle-gaps.md`** — gap analysis covering v2 overwrite handling, index.json write-through, concurrent-write race window, legacy workflows without `dirHash`, and TS/JS phase-number drift.

## [0.43.4] - 2026-07-09

### Fixed

- **Appetite and Review Mode split into two separate questions.** Previously, `setup:15` asked both appetite and review mode in a single `ask_user_question` call (or the LLM was prompted to combine them), conflating two orthogonal decisions. Now `setup:15` asks Appetite only (Pattern 7) and `setup:16` asks Review Mode only (Pattern 8), with explicit warnings against combining them. The `start-message.ts` activation message no longer says "Appetite & Mode declaration" — instead lists them as separate items.

- **Added guardrails against time/calendar references in appetite options.** The original Shape Up concept equates appetite with calendar time (6 weeks), but stelow explicitly departs from that model — appetite caps preparation depth, not duration. The new "Guardrails for LLMs" section in Pattern 7 prohibits time-based framing (e.g., "Lean = 1 week") and explains that appetite is about scope depth only.

## [0.43.3] - 2026-07-08

Docs-only: subagents.md corrected with real CLI commands based on official docs research + universal fallback for any CLI/agent.

### Changed

- **subagents.md Agent Types table**: Fixed planner contradiction (marked "NOT used"), added context-builder/oracle/researcher, added context default column.
- **Worker → Delegate**: Creative/exploration tasks (proposal generation, consolidation) now use `delegate` instead of `worker`. Worker's [system] prompt is biased toward implementation.
- **CLI commands corrected per official docs**:
  - OpenCode: marked as **archived** (successor: Crush). No `delegate_task` — native mechanism is `agent({ prompt })`.
  - Claude Code: no literal `Task()` function. Uses `--bg`, `--agents JSON`, `/batch`.
  - Codex: no `/agent <task>` command. Uses TOML config files + natural language delegation.
- **New "Fallback — pi without pi-subagents" section**: capability comparison, detection, fallback shapes for context/reads/acceptance/parallelism.
- **New "Per-CLI Fallback Reference" section**: expanded per-CLI instructions with how to pass files, context type, agent type support, worked examples.
- **New "Universal Fallback" section**: deterministic write + read pattern that works on ANY CLI/agent. Decision flow diagram covers all degradation paths.

## [0.43.2] - 2026-07-07

Robustness pass: seed + re-sync guard merged into single `node -e`, shape validation (source/status/id) at seed time, discovered append guard rejects missing note. New e2e test (18 cases) covering seed → stelow.json → Muxy display pipeline. All tests green: 36 files, 1051 passing.

### Added

- **Inline shape validation in seed guard** (`SKILL.md` Step 3c): `VALID_SOURCES` / `VALID_STATUSES` Set checks every task at seed time. Catches misspelled `source:'planed'` or `status:'complet'` before they reach stelow.json.
- **Discovered append guard** (`SKILL.md` Step 3e-ter): rejects discovered task without `note:` at push time. Also validates `source === 'discovered'`.
- **E2E test suite** (`tests/integration/scope-task-tracking.test.ts`): 18 tests covering seed, re-sync guard, shape validation, discovered append, mark done/skipped, Muxy `getScopeProgress` aggregation, `getTaskSummaryText` formatting, `discovered_tasks_count` fallback, and full seed→mark→append→Muxy pipeline.

### Changed

- **Re-sync guard merged into seed step** (DRY). Eliminates separate `node -e` that re-reads the file. Same validation, same guarantees, one pass instead of two.

## [0.43.1] - 2026-07-07

Task visibility + CI fix — Muxy pipeline card shows task progress, scope cards are expandable with inline task list + link to spec-tech.md, discovered-task badge, and re-sync guard in scope-executor. CI pi-dependent tests now skip (not fail) in CI runners without global `pi` binary.

### Added

- **Pipeline card task summary** (`data.js`, `app.js`): kanban card shows "tasks 12/18" or "tasks 12/18 · +3 discovered" below scope progress. Quick signal on execution flow without opening scope view.
- **Expandable scope card** (`app.js`): click scope card header in scope view to reveal inline task list with status icons (✅/◌/⏭), discovered-task note, and scroll for 20+ tasks (max-height:300px). Columns also scroll (max-height:calc(100vh-200px)) instead of unbounded grow.
- **"📄 spec-tech" link** on each scope card: opens the approved spec-tech.md artifact preview inline — the source-of-truth markdown with Tasks table.
- **Discovered-task badge**: yellow "+N discovered" badge on scope cards when scope has tasks with `source:'discovered'`. Signals unplanned work emerged during execution.
- **Re-sync guard** (`SKILL.md` Step 3e-ter): post-seed validation that exits 1 if `tasks[]` wasn't populated (malformed spec-tech table). Prevents silent empty-task scopes.
- **`getTaskSummaryText()` helper** (`data.js`): extracted task aggregation for reuse across card views.

### Fixed

- **CI failing on pi-dependent tests** (`cli-dispatch-syntax.test.ts`): both "pi is on PATH" and "pi-subagents extension is discoverable" now skip when `CI` env var is set. Local dev still validates pi is installed.
- **Scope column unbounded grow**: columns now have `overflow-y:auto` with `max-height:calc(100vh-200px)` instead of native flex grow.

## [0.43.0] - 2026-07-07

Record evidence convention (v1) + glob pattern expansion + Shape Up task tracking + Muxy cross-workflow scope view. No npm publish at any name; install via `pi install git:github.com/calionauta/stelow` or `npx skills add ...`.

### Added

- **Record evidence convention (v1, advisory).** `cali-product-scope-executor`
  SKILL Step 3e-bis ships a `## Record` template that scopes fill before close.
  Template lives in the scope's iteration-state markdown file; the
  machine-checkable mirror (`completed_at`, `files_count`, `commands_count`,
  `verified`, `suggested_commit` — all snake_case to match the rest of
  `stelow.json`) lands in `wf.scopes[i].record`. Convention only — no
  enforcement in v1; `execution-critique` Criterion 6 (`Record Evidence`)
  flags missing or unverified records as critique findings (block / warning / minor).
  Rationale: weakest-true-claim discipline borrowed from Skill-Steward
  ADR 0023 — without a non-vacuous record, the ✅ is unearned.
- **Glob pattern expansion in `matchesDeclaredGlob()`.**
  `extensions/stelow/scope.ts` now supports:
    - in-segment `*` wildcard (e.g. `src/auth/*.ts`)
    - `**` as a cross-segment wildcard (e.g. `src/**/*.{ts,tsx}`)
    - brace expansion `{a,b,c}` for OR alternatives (single-level, no nesting)
  Existing trailing `/**` and `/*` patterns unchanged. Net effect: the
  `[TARGET_FILES]` block in spec-tech.md can now declare
  `src/**/*.{ts,tsx}` instead of enumerating extensions.
- **`ScopeRecord` interface** in `extensions/stelow/types.ts` —
  TypeBox-friendly shape for the mirror fields above.
- **`cali-product-execution-critique` Criterion 6 (Record Evidence).**
  New criterion (renumbered subsequent criteria 7–10) checks every
  completed scope for: record present, `verified: true`,
  `files_count > 0`, `commands_count > 0`, suggested_commit set, and
  `iteration-state-{SCOPE-ID}.md` has a `## Record` section.
- **5 new test cases** in `tests/integration/scope-overlap-classify.test.ts`
  covering brace expansion (2-way, 3+way, combined with `/**`, empty
  alternatives, unclosed brace as literal).
- **Task tracking inside scopes (Shape Up hill chart collapse).** New
  `wf.scopes[i].tasks?: ScopeTask[]` for runtime task checkboxes that
  emerge as the scope executes. Each task is `source: 'planned' |
  'discovered'`; `discovered` tasks always carry a `note:` explaining
  the discovery trigger. Two scopes stay at the appetite ceiling
  (Lean ≤2, Core ≤5, Complete ~10) while individual scopes can carry
  many tasks — tasks emerge from reality, scopes are committed up
  front.
- **Scope-executor SKILL Step 3e-ter** documents seeding, appending,
  and marking-done patterns for the task checklist. Iteration-state
  markdown renders the live checklist so a future agent or human can
  see what's actually done vs. what was planned.
- **Muxy cross-workflow scope tab.** New "Scopes" view in the muxy
  panel (`integrations/muxy/stelow/src/panel/{app,data}.js`)
  flattens `wf.scopes[]` across all workflows in the active worktree
  into hill-chart columns (Pending / In Progress / Escalated /
  Failed / Completed). Filter strip: status chips + free-text search
  across scope id, name, type, workflow name, project path. Each card
  shows scope id, name, workflow, project (last 2 path segments),
  iteration counter, and a Record badge (✅ verified / ○ unverified)
  when present. Build verified via `npm run build`.
- **Sandboxing note (muxy limitation):** cross-workflow is scoped to
  the active worktree because `muxy.files.read` is sandboxed to the
  workspace root (per Muxy docs). True cross-project would require
  Muxy to expose a `projects.read.files` API; tracked for later cycles.

### Changed

- **`Scope` interface** now has two new optional fields:
  `record?: ScopeRecord` and `tasks?: ScopeTask[]`. Both are
  advisory in v1 (convention only). Future v2 makes `record` mandatory
  for `status: 'completed'` scopes (TypeBox schema enforcement).
- **Criterion numbering** in `cali-product-execution-critique`:
  Record Evidence is now 6; Gap Registry 7; Lessons Learned 8;
  Gap-to-Scope 9; Decision Matrix 10. All references updated.
- **`ScopeRecord` field naming:** snake_case throughout
  (`completed_at`, `files_count`, `commands_count`, `suggested_commit`)
  to match the rest of `stelow.json` schema (target_files,
  actual_files, start_sha, lock_ttl_seconds). v1 advisory references
  updated.

### Tests

- **8 new unit tests** in `tests/unit/scope-record-tasks.test.ts`
  covering ScopeRecord + ScopeTask shape, planned vs discovered,
  files_count ↔ actual_files invariance.
- **8 new unit tests** in `tests/unit/scope-panel-data.test.ts`
  covering SCOPE_COLUMNS order, flattenScopesForView identity
  preservation, groupScopesByStatus column stability.
- **Total: 1099 tests passing** (was 1049 in v0.42.1).

### Notes for next cycle

- **Record v2 → pre-commit hook.** The current opt-in runtime validation
  (`STELOW_VALIDATE=1`) works but requires an env var. The next cycle
  should ship a `scripts/pre-commit-record.sh` that runs the validators
  from `schema-record.ts` via `require()` and blocks commits with
  missing/incomplete records. Also check `discovered_tasks_count > 5`
  as a project-level threshold.
- **Execution-critique Criterion 6 → block threshold.** Currently flags
  missing records as `warning`/`minor`. Bump to `block` after ≥3
  workflows ship with v1 discipline (proves the convention is real,
  not just paper).

## [0.42.1] - 2026-07-07

Two patches addressing items deferred from the v0.42.0 release notes:

### Fixed

- **`scripts/version-sync.mjs` idempotent TOML rewrite.** The script's TOML
  rewrite used `updated === content` to detect "no match", but that
  check returns a false negative when the file is **already** at the
  target version (e.g., running `npm version 0.42.1` when
  `herdr-plugin.toml` already reads `version = "0.42.0"`).
  `String.prototype.replace` returns the original string both when
  no match exists AND when the replacement was a no-op — so we'd
  mistake idempotency for a missing line.
  Fix: use a regex + `.test()` to distinguish "no match found" from
  "replacement was a no-op". Idempotent runs now succeed quietly.
  Symptom: v0.42.0 release shipped with a "Failed to sync
  herdr-plugin.toml" log line. Manifest was always correct — this
  was just a noisy false negative.

### Added

- **`tests/integration/cli-dispatch-syntax.test.ts`** (10 cases): validates
  the per-CLI PARALLEL dispatch table from `subagents.md`. Two layers:
  1. **Binary availability check** for pi (built-in + pi-subagents
     extension), opencode, codex, claude-code (optional).
  2. **Static call-shape validation** for each documented PARALLEL
     invocation shape (tasks[] + concurrency for pi-subagents,
     multi-Task-per-turn for claude-code, parallel codex-exec
     subagents, opencode PR #14196 shape, generic `&`/`wait`).
  Includes a `resolveCli()` helper that actively skips `node_modules/.bin`
  directories when searching PATH — prevents a known shadowing issue
  where vitest's modified PATH included a local older
  `pi-coding-agent@0.73.1` dev dep that shadowed the global runtime.
  Real LLM session-launching smoke tests are explicitly out of scope
  (require a live model session; documented as different test class).

> **Note on the `npm` package name.** `@calionauta/stelow` is the canonical
> name (set in `package.json`). The package **was never published** to
> npmjs.com at any name (confirmed via `npm view @calionauta/stelow`
> and `npm view @renatocaliari/stelow` both returning 404 at release
> time). Installers in this repo use the git URL
> (`git:github.com/calionauta/stelow`); the `name` field is a
> future-facing label for any eventual publish.
>
> External references that were intentionally preserved (NOT bug, NOT
> regression):
>
>   - `docs/design/stelow-board-herdr.md`: a future separate project.
>   - `skills/cali-product-discovery/SKILL.md` (lines 95, 101, 107):
>     credits to a third-party author's repositories (not stelow).
>   - `setup.sh` line 70 (`pi-tool-repair-layer`): a separate upstream
>     package with its own naming.
>   - `docs/archive/`: 2026-05-20 archive snapshot.

## [0.42.0] - 2026-07-06

Scope-execution rework + cross-platform tooling + state.ts refactor +
canonical-name alignment. **No npm publish at any name; install via
`pi install git:github.com/calionauta/stelow` or `npx skills add ...`.
No deprecation window, no migration cosmetics, no cosupport tickets.**

### Highlights

- **Scope-execution prevention + audit pipeline.** Drop the aspirational
  "file-overlap guard" heuristic (which was never implemented). Ship a
  CLI-agnostic prevention layer (file-reservation locks) + ground-truth
  post-hoc detection (`git diff --name-only`). No `git worktree`
  requirement; no per-CLI hook integration; no merge complexity.
- **Cross-platform install for cymbal + sem.** Auto-detect macOS /
  Linuxbrew / Windows PowerShell / winget / Chocolatey / curl|sh. Default
  `[Y]` prompts; non-interactive shells auto-install.
- **Ataraxy-Labs sem.** The `sem` binary moved to
  [Ataraxy-Labs/sem](https://github.com/Ataraxy-Labs/sem); setup.sh now
  detects via command-set probe (not `--version` text grep, which had a
  false-negative on the real binary).
- **state.ts slimmed.** Two-level refactor: (a) `readJson<T>()` /
  `writeJson()` private helpers replace 12 hand-rolled sites; (b)
  inbox / provenance / scope-execution concerns extracted to their own
  modules (`extensions/stelow/inbox.ts`, `provenance.ts`, `scope.ts`).
  state.ts shrunk 1011 → 819 lines; concerns isolated; 1034 tests pass.

### Added (scope-execution)

- **`[TARGET_FILES]` convention block** in `spec-tech.md` scope bodies.
  Parsed into `wf.scopes[i].target_files` and
  `scope-contract.json#target_files`. Convention over config: trailing
  `/**` ⇒ prefix match, trailing `/*` ⇒ single-level match, otherwise
  exact.
- **File-reservation lock protocol**
  (`skills/stelow-product-orchestrator/references/cli-tools/file-locking.md`,
  synced to 25 skill mirrors via `sync-cli-tools.sh`). CLI-agnostic
  prevention for parallel scope execution. Atomic acquire via `ln`
  (EEXIST-safe), TTL-based stale-lock stealing, `sha1sum(12)` lock file
  naming. Optional `[LOCK_TTL_SECONDS]` block per scope; default 1800s.
  No hooks, no `git worktree`, no per-CLI integration.
- **`Scope` interface** in `extensions/stelow/types.ts` extended with
  `target_files?: string[]`, `actual_files?: string[]`,
  `start_sha?: string`, `lock_ttl_seconds?: number`.
- **4-class overlap classification function**
  (`classifyOverlap()` in `extensions/stelow/scope.ts`) — same logic
  Step 8 used to run inline, now extracted + testable + reused. Classes:
  (a) undeclared writes (declared ≠ actual), (b) real inter-scope
  overlaps, (c) stale locks, (d) clean.
- **`matchesDeclaredGlob`** pure helper (also in `scope.ts`) — covers
  the `/**` / `/*` / exact cases. Used by `classifyOverlap`; exported
  for tooling reuse.
- **Lock acquisition / release steps** in `scope-executor` SKILL
  Steps 3c / 3e. Defensive: scope declares `[TARGET_FILES]` AND the
  orchestrator plans parallel dispatch ⇒ acquire / release.
- **13 new integration tests** in
  `tests/integration/scope-overlap-classify.test.ts` covering glob
  match (3 modes) + all 4 classes + combinations + edge cases (missing
  lockDir, malformed locks, contractless scopes, empty input).
  Total: **1034 / 1034 passing** across 33 files.
- **`scope-actual-files.json` artifact** documented in `subagents.md`
  Input Files table. Replaces the phantom `sibling-scopes.json` claim.

### Added (tooling + install)

- **`scripts/setup.sh` detects + offers cymbal + sem install** (default
  `[Y]`, non-interactive auto-Y). Persists state to
  `.stelow/tools.json` so downstream stages know what's available without
  re-detecting. Read by `extensions/stelow/index.ts` consumers.
- **Cross-platform install cascade** for both tools:
  `brew` (macOS + Linuxbrew) → PowerShell `install.ps1` (Windows,
  cymbal) → `winget install AtaraxyLabs.sem` / `choco install sem`
  (Windows, sem) → `curl | sh` (unix universal) → manual URL on
  failure.
- **`sem` detection fix** — `verify_at_ataraxy()` probes `sem help`
  output for Ataraxy's distinctive command set (impact / blame /
  entities / context / xref / mcp / setup / unsetup; ≥3 matches
  required). GNU Parallel's `sem` symlink (different help text)
  correctly excluded.
- **Muxy panel enhancement** —
  `integrations/muxy/stelow/src/panel/data.js` `getScopeProgress()`
  adds `declaredFilesCount` field; `app.js` tooltip surfaces
  "Using file-reservation lock protocol for parallel scope prevention"
  when declared paths are active.

### Added (testing infra)

- **Muxy panel test update** — `tests/unit/muxy-workflow-data.test.ts`
  now expects the new `declaredFilesCount` field on
  `getScopeProgress()` (1034/1034 pass).

### Refactored (state.ts)

- **`extensions/stelow/state.ts` slimmed 1011 → 819 lines.**
  - **DRY helpers (file-private):**
    `readJson<T>(path): T | null` replaces 6 `JSON.parse(readFileSync(...))`
    sites. `writeJson(path, data)` replaces 4
    `JSON.stringify(..., null, 2) + writeFileSync` pairs. Both added
    at top of state.ts; never re-exported.
  - **Extracted modules:**
    `inbox.ts` (93 lines, 7 functions + 2 constants),
    `provenance.ts` (53 lines, 3 functions + 1 constant),
    `scope.ts` (195 lines, 3 functions + 2 types).
  - **Public API preserved** via `export { ... } from "./..."`
    re-exports in state.ts. 0 caller breakage; 1034 tests pass.

### Removed

- **All `git worktree` references** from stelow docs. Stelow stance:
  sequential default + audit + opt-in file-reservation locks. No
  worktree recommendation (merge complexity burden not justified for
  the 2-3 parallel scope scale).
- **`sibling-scopes.json` (never-implemented phantom artifact)**
  replaced by `scope-actual-files.json` (real, generated by
  `git diff --name-only`).

### npm name alignment

- The `name` field in `package.json` and
  `extensions/stelow/package.json` is now `@calionauta/stelow`.
  Confirmed at release time that the package was **never published**
  to npmjs.com (both `@calionauta/stelow` and the historical
  `@renatocaliari/stelow` return 404 on `npm view`). No deprecation
  notice or migration window is required.
- In-repo references to GitHub URLs were canonicalized to
  `calionauta/stelow` (README badges, schema URLs, setup.sh install
  lines, plugin paths, documentation). Plugin manifest `name` fields
  remain as `@calionauta/stelow` to match.

### Notes for next cycle

- **Herdr plugin manifest** (`integrations/herdr/stelow/herdr-plugin.toml`)
  doesn't have a `[version]` line that `scripts/version-sync.mjs` can
  patch. Pre-existing limitation; tracked separately.
- **schema-fencing for `target_files` glob** — the convention is
  prefix-match only (`/**` and `/*`). Glob characters like `?` or
  `[abc]` are not yet supported. Tracked as a hardening item.

## [0.41.0] - 2026-07-06

### Added

- **Per-CLI deterministic subagent dispatch** (`subagents.md`) — New explicit table for `pi` (built-in + pi-subagents), `opencode`, `claude-code`, `codex`, `generic`. Eliminates LLM translation of intent — orchestrator picks the row for `detected_cli` and emits the literal call shape. Critical rule block at top: **EVERY stelow subagent call passes `context: "fresh"` EXPLICITLY**.
- **Strategic-context worked example** (`subagents.md`) — Concrete `subagent()` invocation for `context:10`/`context:20` showing the user's verbatim request in the task string + `reads: [index.json]` (NOT spec-product.md, which doesn't exist yet at this stage).
- **Packaged-agent gotcha table** (`subagents.md`) — Documents that pi-subagents' `worker`/`planner`/`oracle` ship with `defaultContext: "fork"`. All other packaged agents default to fresh. Stelow always overrides with explicit `context: "fresh"` for predictability.
- **`domains_detected` persistence** (`stages/context.md`) — `context:20` (Domain Context Detection) now writes detected domains to `index.json#config.domains_detected` (single source of truth). Initialized to `[]` in setup.
- **`review_mode` in spec-product.md frontmatter** (`stages/setup.md`) — Was only in `index.json`; now also injected into spec frontmatter as canonical subagent input. Shape Up validation guard rejects files missing this field.
- **`selected-interface.md` as explicit subagent input** — Now read by `tech-planning` (planner subagent) and `scope-executor` (UI-scope workers). Previously only `execution.md` consumed it. Closes the gap where tech scopes could be generated without knowing the chosen UI direction.
- **Code-reviewer subagent invocation contract** (`stages/verification.md`) — Was vague "launch a fresh-context reviewer". Now shows literal subagent invocation shape with diff in task string + `reads: [spec-product.md]`.
- **Convention in global pi.dev AGENTS.md** — Added "Releases & Changelog" section: tag + GitHub Release go together, CHANGELOG.md is canonical, never tag-only.
- **154 new regression tests** — `subagent-context-contract` (41), `spec-frontmatter-contract` (18), `artifact-flow-contract` (19), `sync-content-equality` (76). Sanity-verified by introducing real drift and confirming tests fail.

### Changed

- **fork is now explicitly fallback-only** (`subagents.md`) — New "When fork is necessary (fallback only)" section. Default answer is "never" for workflow-anticipated calls. Fork is only acceptable when the workflow design didn't anticipate the call.
- **README pi-subagents row** — Was marked "Optional, same outcome, fewer features". Now marked "Recommended for Pi" with accurate "Without it" fallback description (scope-executor falls back to parent-controlled loop, no `reads`, no explicit `context: "fresh"` override).
- **README skill breakdown** — Replaced confusing "4 layers - orchestrator + strategies + workflow stages + tactics" with accurate breakdown: 1 orchestrator + 5 strategic approaches + 8 domain tactics + 5 product workflow + 6 code/UX/meta = 25 total.

### Fixed

- **Wrong default claim in subagents.md** — Said `context: "fork"` was the default. Actual pi-subagents default is `fresh` (with packaged `worker`/`planner`/`oracle` overriding to `fork` via their frontmatter). Now correctly documented.
- **Wrong default claim in pi-row of dispatch table** — Said "(default is fork)". Now correctly says "(default is fresh)".
- **sync-cli-tools.sh content drift** — Previously checked only file **existence**, not content equality. Files with stale content passed silently. Now uses `cmp -s` for byte-level comparison, reports per-file drift, and syncs only what's actually different.
- **Strategic-context subagents missing explicit input contract** — `strategic-exploration.md` said "run in parallel, fresh context" but didn't tell the orchestrator what to put in the task string or which files to `reads`. Now explicit about user's verbatim request, appetite, review_mode, domains_detected.

## [0.40.3] - 2026-07-06

### Fixed

- **scope-executor goals.md test** — Adapted test to match synced generic goals.md (removed feature-row `criteria` assertion that no longer applies).

### Docs

- **appetite constraint contrast** — Added paragraph explaining departure from original Shape Up calendar-based model: stelow caps preparation depth, not wall-clock time.

## [0.40.2] - 2026-07-04

### Changed

- **cli-tools distribution** — Removed duplicated `references/cli-tools/` from git tracking (276 files). Sub-skills now get cli-tools generated at build/install time from orchestrator (`stelow-product-orchestrator`), the single source of truth. Added `.npmignore` override so npm tarball includes cli-tools. Updated `install.sh` and Pi extension to regenerate cli-tools on install. CI pipeline generates cli-tools before tests.

## [0.40.1] - 2026-07-02

### Fixed

- **diff-gate stdout parsing** — `plannotator review` does not support `--json`. Added explicit stdout pattern-matching strategy and human fallback for ambiguous results.
- **Selected interface artifact** — Chosen interface proposal now saved to `.stelow/{date}/{dir}/interfaces/selected-interface.md` as permanent artifact. Execution stage reads it for UI direction.

## [0.40.0] - 2026-07-02

### Added

- **plan-gate stage** (order 115) — Tech plan gate between Planning and Execution. Plannotator visual review of `spec-tech.md`. Runs only in `Product Spec + Interface + Tech Review` and `Product Spec + Interface + Tech Review + Code Diff` review modes.
- **diff-gate stage** (order 175) — Code diff review gate between Verification and Audit. Plannotator `review` command on the working tree diff. Runs only in `Product Spec + Interface + Tech Review + Code Diff` review mode. Verification must pass before the diff gate runs.
- **New review mode: "Product Spec + Interface + Tech Review + Code Diff"** — The most advanced mode, adding `diff-gate` on top of all existing gates. Maximum human oversight with visual code review.

### Changed

- **Review mode rename** for clarity and consistency — all mode names are now explicit and additive:
  - `Only Product Spec` → `Product Spec Gate`
  - `Product Spec + Interface Choice` → `Product Spec + Interface Gates`
  - `All Above + Scopes In/Out` → `Product Spec + Interface + Scopes`
  - `All Above + Tech Review` → `Product Spec + Interface + Tech Review`
- **PHASE_NAMES** expanded from 15 to 17: `Plan.Gate` (index 12), `Diff.Gate` (index 15). All downstream mappings, integrations (Muxy, Herdr), and plugin regenerated.
- **Workflow sequence** updated everywhere: `... → Planning → Plan.Gate → Execution → Verification → Diff.Gate → Audit`
- **Review mode effect matrices** across all skills updated with 6 modes and 2 new gate columns (plan-gate, diff-gate).

## [0.39.3] - 2026-07-01

### Added

- **Evidence & Limitations:** added coordination overhead research (CooperBench, clawRxiv, Co-Coder), research vs code parallelism rationale, file-overlap guard documentation

## [0.39.2] - 2026-06-29

### Fixed

- **Pulse scripts now ship with the extension** — previously lived only in
  `.stelow/pulse/` (gitignored), so anyone installing stelow via GitHub/npm
  got a broken Pulse. The 5 pulse files (`pulse.sh`, `pulse.ps1`, prompts,
  `SETUP.md`) now live in `extensions/stelow/pulse/` (tracked, versioned).
  The extension's `ensurePulseScripts()` auto-copies them to the user's
  `.stelow/pulse/` on first `/sw-pulse` invocation. A new
  `scripts/copy-pulse-assets.sh` copies non-TS files into `build/` during
  `npm run build` so the published npm package includes them.

- **`PULSE_MODEL` no longer hardcoded to `haiku`** — the bash and PowerShell
  scripts defaulted to `haiku` when `PULSE_MODEL` was unset. Now defaults to
  empty, and the `--model` flag is only passed to `pi --print` when
  `PULSE_MODEL` is explicitly set. Pulse uses the user's harness-configured
  model otherwise.

- **12 broken TOC anchors in README** — double-dash anchors (`#--pulse--...`)
  corrected to single-dash (`#-pulse--...`) for single-codepoint emoji
  headings. The `toSlug` test helper was also corrected to match GitHub's
  actual anchor algorithm (single-codepoint emojis get one leading dash,
  not two).

### Added

- **`scripts/setup-pulse.sh`** — standalone Pulse setup that doesn't require
  the pi extension or an interactive pi session. Useful for CI/CD, cron
  setup, or pre-staging the project before installing pi. Validates bundled
  scripts, copies them to `.stelow/pulse/`, creates the inbox, prints
  scheduling instructions.

- **`setup.sh` Step 11/11 (Pulse)** — optional step in the main installer
  flow that delegates to `setup-pulse.sh`. Prompts Y/n. Records ok/skip/fail
  in the summary table. All 10 previous steps renumbered `/10` → `/11`.

- **Pulse + HITL differentiator** — top-of-README Key Differentiator entry
  describing Pulse as background cron-driven processing with `review_mode=Auto`,
  and the `[human-in-the-loop]` marker for items that need human judgement.

## [0.39.1] - 2026-06-29

### Fixed

- **Plannotator gate now works end-to-end** — the gate stage had `bash` in
  `blocked_tools` (commit `543dbef`) but `gate.md` required bash to run
  `plannotator annotate --gate`. A new `plannotator` tool (`pi.registerTool`)
  spawns the CLI binary directly, bypassing the bash block. The tool writes
  `.plannotator/approvals/<hash>/gate-approved.md` on approval, and the stelow
  `turn_end` handler auto-advances when it detects any `*.approved.md` receipt.

### Changed

- **`stages.yaml`**: gate/int-gate now block only `bash` — `edit` and `write`
  unblocked (needed for frontmatter stamping and receipt creation).
- **`gate.md`**: rewritten — uses `plannotator` tool (not bash), receipt
  auto-created by the tool, no manual receipt step.
- **`plannotator.md` reference**: updated to show tool path as primary,
  CLI fallback as secondary, receipt paths unified to `.plannotator/approvals/`.
- **`gates_passed` removed** — the field was declared in 22+ files and used in
  the auto-advance logic, but was never populated. Replaced by direct receipt
  file detection. All type declarations, initializations, spreads, migration
  code, tests, schema, and docs updated.

### Added

- **`sem` tool documentation** — entity-level diff for Execution Critique
  (functions, types, methods instead of raw lines). Docs in AGENTS.md,
  README.md, and execution-critique SKILL.md.

## [0.39.0] - 2026-06-28

### Added

- **`execHeadless(task, cwd?)`** — new method on all 4 CLI adapters (Pi, Claude Code, OpenCode, Codex). Spawns the harness CLI non-interactively (`pi --print`, `claude -p`, `opencode -p`, `codex -p`) with the user's default model. Enables agnostic subagent fallback and checkpoint supervision.

- **`subagents.md` — headless CLI fallback** — new section documenting when native `subagent` tool is unavailable. Per-CLI commands, usage patterns, structured output, and parallel headless via `&` + `wait`.

- **`supervise.md` — CLI-agnostic supervision** — replaced Pi-only `/supervise` documentation with a dual-approach pattern: (1) Headless CLI checkpoint for any harness (checkpoint-based, discrete verification), (2) `/supervise` for Pi (continuous, real-time). Both activation table (old) and approach-by-appetite table (new) preserved.

### Changed

- **Adapter interface** — `execHeadless()` added to `CLIAdapter` interface. BaseAdapter throws by default, each harness adapter implements via its native non-interactive command.
- **No model flag** — `execHeadless` uses the user's default model. No `--model` override.

## [0.38.0] - 2026-06-28

### Added

- **Pulse — autonomous inbox processing** — new background system that
  periodically checks `.stelow/inbox/items.md` and creates workflows
  automatically with `review_mode=Auto` (no gates, no questions, no
  Plannotator). Includes:
  - `pulse.sh` (bash, cross-platform: macOS/Linux/Windows Git Bash/WSL)
  - `pulse.ps1` (PowerShell for Windows)
  - System + task prompts at `.stelow/pulse/pulse-{system,task}.md`
  - Setup guide at `.stelow/pulse/SETUP.md` (launchd, systemd, cron,
    Task Scheduler)
  - Provenance log at `.stelow/inbox/history.jsonl`
  - `/sw-inbox history` subcommand

- **`/sw-pulse` commands** — 5 commands to manage the background processor:
  status, pause, resume, process, log.

- **`/sw-start` now reads inbox** — when called without arguments, reads
  items from `.stelow/inbox/items.md` as the draft. Detects `[human]`/
  `[human-in-the-loop]`/`[hitl]` markers and suggests appropriate Review Mode.

- **Inbox item markers** — prefix items with `[human-in-the-loop]` (or `[hitl]`
  or `[human]`) to exclude them from Pulse processing. Pulse enforces this at
  the code level (`grep`/`notmatch`). `/sw-start` includes marked items but
  suggests a Review Mode higher than Auto.

- **Conflict prevention** in Pulse: detects active user sessions via
  `stelow.json` mtime + interactive `pi` process check. Atomic `mkdir` lock.
  Configurable via `PULSE_USER_ACTIVITY_MINUTES`.

### Changed

- **`getAutoBlockedTools()` → `toAgnosticName()`** in CLI adapter interface.
  Each adapter now maps CLI-specific tool names to agnostic names from
  `stages.yaml` (Pi: `ask_user_question` → `ask`, OpenCode: `Grep` → `grep`,
  etc.). Both stages guard and Auto mode enforcement use agnostic names.
  Fixes a latent bug where `ask` in `stages.yaml` never matched
  `ask_user_question` from Pi.

- **Auto mode enforcement now agnostic** — blocks tools by agnostic name
  (`ask`, `plannotator`) instead of Pi-specific names. Works regardless of
  what name Pi extensions register their tools under.

- **Stages guard now uses agnostic names** — converts via
  `adapter.toAgnosticName()` before checking against `stages.yaml`.

- **README** — new Pulse section (`📡 Pulse — Autonomous Inbox Processing`),
  command count updated (16→17), `/sw-start` description updated.

### Tests

- **`tests/unit/agnostic-tools.test.ts`** — 55 new tests covering:
  - `toAgnosticName()` on all 5 real adapters (Pi, OpenCode, Claude Code,
    Codex, Generic) — no mocks
  - Stages guard with CLI-specific names (verifies the bug fix)
  - Auto mode enforcement with real `index.json` I/O
  - Full chain: Pi `ask_user_question` → agnostic `ask` → Auto mode block
  - All 15 stages allow `ask` (design invariant)

## [0.37.0] - 2026-06-28

### Changed

- **`cali-product-coding-standards` cleaned** — removed Datastar-specific content
  (SSE-First, HATEOAS sections, LoB/SoC/tie-breaker Datastar bias). Now contains
  only universal principles (KISS, DRY, LoB, SoC, Fail Fast, YAGNI, size limits).
  Datastar design principles belong solely in `cali-coding-go-stack`. Affected
  references in README and `cali-product-tech-planning` updated.

- **`structured-question.md` → `ask.md`** — replaced Pi-specific
  `ask_user_question` tool reference file with CLI-agnostic `ask.md` across all
  24 skills. All skill-internal references updated.

- **`ctx7` → `@vedanth/context7`** — updated npx package name in
  `doc-search.md` references.

- **Muxy extension improvements** — adapter layer refactored for consistency
  across Pi, Claude Code, Codex, and OpenCode harnesses.

- **Config/install updates** — AGENTS.md, setup.sh, install.sh improvements.

### Tests

- Updated `skill-implementation.test.ts` and `appetite-consistency.test.ts` to
  reference `ask.md` instead of `structured-question.md`.

## [0.36.10] - 2026-06-26

### Added

- **checklist.md replaces phase-todos.json** — LLM now writes markdown checklists
  (`- [x]` / `- [ ]`) instead of JSON todos. Human-readable, Plannotator-friendly,
  ~3.5x fewer tokens. File at `.stelow/<date>/<hash>/checklist.md`.
- **Plannotator auto-open during Execution** — LLM runs `plannotator annotate`
  when the checklist is created. Browser shows interactive checkboxes updating
  in real time as tasks complete.
- **`parseChecklist()` utility** — reads checklist.md and returns task counts
  per scope. Used by /sw-next scope completion gate as optional safety net.
- **`execution:05` step** in execution.md — checklist creation + Plannotator
  integration documented.

### Changed

- **All phase-todos.json code removed.** Zero backward compat, zero migration,
  zero dead code. `PhaseTodo`/`PhaseTodosData` types eliminated.
- **Extensions renamed:** `stelow-board`/`stelow-muxy` → `stelow` across Muxy
  extension, Herdr plugin, package names, binary names, plugin IDs, commands,
  and all documentation.
- **todo.md rewritten** — markdown checklist format, Plannotator integration,
  CLI instructions updated for all harnesses.
- **architecture.md updated** — phase-todos.json → checklist.md.
- **Muxy panel comment fix** — stale phase-todos comment corrected.

### Removed

- `PHASE_TODOS_FILE`, `getPhaseTodosPath`, `readPhaseTodos`, `writePhaseTodos`,
  `getPhaseTodos`, `_phaseTodosCache`, `setPhaseTodos`, `getPhaseTodosFromCache`,
  `migratePhaseTodosToChecklist` — all from state.ts.
- `PhaseTodo`, `PhaseTodosData` types from modules/task.ts and modules/index.ts.

## [0.36.9] - 2026-06-26

### Added

- **`blockedBy?: string[]` field on `Scope` type** — scopes now carry explicit dependency
  IDs, parsed from `Dependencies:` in spec-tech.md.
- **`readyScopes()` utility** — 10-line function returns scopes whose dependencies
  are satisfied. Replaces hardcoded phase ordering with data-driven scheduling.

### Changed

- **Index.json write folded into `writeTracking()`** — eliminates 7 sync callsites.
  Every mutation to `stelow.json` now automatically syncs `.stelow/<date>/<hash>/index.json`.
  Archive fallbacks (dirHash robustness) remain explicit.
- **Worktree removed from default execution flow.** The `execution:10` prompt
  "Create isolated branch + worktree?" was dangerous: LLMs mishandle multi-step git,
  and the instruction had no merge step. Replaced with simple "execute in current dir".
  Worktree moved to **Advanced: Git Worktree Isolation** at end of `execution.md`
  with real merge instructions (`git merge`, `git push`, `git worktree remove`).
- **`blockedBy` is optional** — prevents runtime crash on legacy scope data
  that lacks the field.

### Fixed

- **`readyScopes()` handles `undefined` blockedBy** via `(s.blockedBy ?? []).every(...)`.
  Legacy scopes without the field no longer throw.

## [0.36.8] - 2026-06-26

### Fixed (herdr plugin)

- **`herdr plugin action invoke stelow.board.toggle` now works.**
  `open-board.sh` used `--plugin stelow-board` (wrong ID) and parsed
  JSON from `herdr pane list` in the wrong node (`data.panes` instead of
  `data.result.panes`). Script also ignored `HERDR_PLUGIN_ROOT`
  — fallback added.
- **README reorganized**: keybinds separated from CLI reference, usage:
  TUI is primary, CLI stays in test/debug section.

## [0.36.7] - 2026-06-25

### Added (herdr TUI)

- **Full prompt view** — press `Enter` or `Space` on the detail card
  to toggle a full-screen prompt view showing the complete draft text
  (word-wrapped at 100 chars). `Esc` returns to the detail card.
  Before: prompt truncated to ~200 chars with no way to see the full
  content. Added to help overlay and command bar.

### Fixed (muxy panel)

- **Draft preview now shows up to 120 chars** instead of only 5 words.
  `summarizeDisplayName` was returning just the first 5 significant
  words (e.g. "Nova homepage (GitHub Pages) para" — broken in the
  middle). Now returns the first line up to 120 chars with ellipsis
  at word boundary. The expanded view (click "Brief") was already
  working.

## [0.36.6] - 2026-06-25

### Fixed

- **CI was failing** because `tests/unit/muxy-manifest-schema.test.ts`
  validates permissions against the outdated pinned schema (missing
  `files:read`/`files:write`). Updated the test to explicitly allow
  these known-good permissions with inline docs referencing the
  official Muxy docs. See AGENTS.md "Critical Muxy extension knowledge".
- **Added `files:read` and `files:write` to muxy extension permissions.**
  Without `files:read`, `muxy.files.read('stelow.json')` silently fails
  with "permission denied", causing "No workflow data" even when the
  correct workspace is active.

## [0.36.5] - 2026-06-25

### Fixed (muxy extension — build + events)

- **Build now copies `package.json` into `dist/`.** Muxy docs require
  this: "Because only `dist/` ships, your build must copy `package.json`
  into `dist/`" (contributing.md). Added `scripts/copy-manifest.mjs`.
- **Fixed vite build** by exporting `getActiveWorkspacePath` from `data.js`
  (was imported but not exported).
- **Panel now subscribes to `project.switched` and `worktree.switched`**
  events so it auto-refreshes when user switches workspace in Muxy.
  Previously relied only on 15s polling + manual reload.

## [0.36.4] - 2026-06-24

### Added (state machine documentation)

- **`Workflow.status` enum documented** with full state diagram in
  `extensions/stelow/types.ts`. States: in-progress | paused | completed
  | archived. Transitions documented inline as comments.
- **`tests/unit/workflow-state-machine.test.ts`** — 13 tests

## [0.36.3] - 2026-06-24

### Changed (workflow start behavior)

- **`/sw-start` now auto-pauses existing in-progress workflows** instead
  of blocking with "There is already an active workflow". The previous
  block behavior led to "shadow" workflows (in-progress in `stelow.json`
  but invisible to the UI/LLM because `getActiveWorkflow()` returns only
  the first) when users called `/sw-start` multiple times in succession.
- **New behavior:**
  - 0 in-progress: continue (no-op)
  - 1 in-progress: pause it, then create new
  - 2+ in-progress: pause all, then create new
- Paused workflows stay recoverable via `/sw-resume <name>` and are fully
  removable via `/sw-archive <name>` or `/sw-archive purge`.
- The user is informed via `ctx.ui.notify` with the names of paused workflows.

### Added (anti-regression tests)

- **`tests/unit/start-auto-pause.test.ts`** — 8 tests covering:
  - no in-progress: no-op
  - one in-progress: pauses it
  - two in-progress: pauses both (was the bug — only first was visible)
  - three in-progress: pauses all, `getActiveWorkflow` returns null
  - paused workflows stay in tracking (not deleted)
  - archived/completed workflows are NOT paused (already terminal)
  - REGRESSION: empty-cwd legacy workflows are paused (legacy fallback)
  - REGRESSION: foreign-project workflows are NOT paused

## [0.36.2] - 2026-06-24

### Cleanup (legacy skill removal)

- **`cali-product-workflow` added to `retired-skills.yaml`.** This legacy
  skill (from before the rename in v0.34.0) writes workflow artifacts to
  `.cali-product-workflow/` — the old path. The current extension (v0.36.2)
  writes to `.stelow/`. Re-running `install.sh` (or `setup.sh`) will prune
  any leftover copies of the legacy skill from `~/.agents/skills/`.
- If you have workflows stuck in `.cali-product-workflow/` (legacy path),
  they are NOT tracked by the current extension and will appear "missing"
  in the muxy/herdr panels. Migrate manually if needed:
  1. Copy `.cali-product-workflow/<date>/<dirHash>/` → `.stelow/<date>/<dirHash>/`
  2. Add the workflow entry to `stelow.json` with cwd set to your project path

### Fixed (workflow root detection — user-reported bug)

- **`/sw-start` no longer falsely blocked by workflows in sibling projects.**
  The extension used to climb up to ANY parent directory that had
  `.stelow/` or `stelow.json`. This meant: a user running `/sw-start`
  in `/Users/cali/Development/PROJECT-X` (which has no `.stelow/`)
  would see "There is already an active workflow in this project"
  even though the active workflow lived in `/Users/cali/Development`
  (a separate project, just a shared parent dir).
- **Fix:** only climb up if the parent is the **git toplevel** of the
  cwd. This preserves the original intent ("user is in src/ of a git
  repo, tracking at repo root") while not conflating sibling projects.

### Added (unified source of truth across surfaces)

- **`extensions/stelow/workflow-root.ts`** — canonical `findProjectWorkflowRoot(cwd)`
  implementation, re-exported as `resolveProjectDir` for backward compat.
- **Muxy mirror** in `integrations/muxy/stelow-board/src/panel/data.js` —
  documents the contract; the panel itself filters workflows by `projectPath`
  in `getActiveWorkflow(workflows, projectPath)` (the actual fix for the
  panel).
- **Herdr Rust mirror** in `integrations/herdr/stelow-board/src/main.rs` —
  `#[allow(dead_code)] fn project_workflow_root(...)` kept for parity.
  The plugin's primary `project_root` continues to use `HERDR_PLUGIN_CONTEXT_JSON`
  directly (herdr runtime gives us the correct cwd).

### Added (anti-regression tests)

- **`tests/unit/workflow-root.test.ts`** — 10 tests covering:
  - cwd with own tracking → cwd
  - cwd without tracking, no git → cwd
  - subdir of git repo with tracking at root → git root
  - **REGRESSION**: sibling project under shared parent → cwd (NOT parent)
  - cwd is git toplevel with no tracking → cwd
  - cwd is subdir with own tracking → cwd
  - non-git-toplevel parent with tracking → cwd
  - leading tilde expansion
  - edge cases for tracking detection
- **`tests/unit/muxy-workflow-data.test.ts`** — 3 new tests for
  `getActiveWorkflow(workflows, projectPath)`:
  - foreign-worktree workflow → null
  - missing projectPath → null (defensive)
  - legacy cwd-empty workflow → compatible (same as extension)

### Changed (muxy panel)

- **`getActiveWorkflow(workflows, projectPath)`** now takes projectPath
  and filters workflows by `isWorkflowFromProject(wf, projectPath)`.
  Previously, it returned the first in-progress workflow regardless of
  worktree, causing the panel to act on workflows from sibling worktrees
  when the user clicked `/sw-next`, `/sw-abort`, etc.

## [0.36.1] - 2026-06-24

### Fixed (herdr plugin)

- **Workflows with empty `cwd` now show up in the board.** The previous
  `cwd_matches` rejected empty strings, hiding workflows whose `cwd`
  field wasn't written by the extension (common for early-version
  workflows). Mirrors muxy's `isWorkflowCwdCompatible` exactly — no
  early return on empty. Test coverage in
  `tests/unit/herdr-cwd-matches.test.ts`.
- **Plugin now reads cwd from the right source.** Plugin was reading
  `HERDR_FOCUSED_PANE_CWD` / `HERDR_WORKSPACE_CWD` env vars which herdr
  doesn't set. Now reads `HERDR_PLUGIN_CONTEXT_JSON` (the JSON blob
  herdr actually passes), using `ctx.focused_pane_cwd` then falling
  back to `ctx.workspace_cwd` then `HERDR_PLUGIN_ROOT`. This is the
  reason the board appeared empty even when workflows existed.

### Fixed (muxy extension)

- **Manifest now passes muxy schema validation.** Removed invalid
  `files:read` and `files:write` permissions (not in the schema enum),
  removed duplicate `panes:write`, removed `panel[0].width` (panel
  schema has `additionalProperties: false`). Pinned a copy of the
  official muxy manifest schema at
  `integrations/muxy/stelow-board/manifest.schema.json` for offline
  validation. Anti-regression test in
  `tests/unit/muxy-manifest-schema.test.ts`.

### Removed (herdr plugin)

- **Dead `Stage`/`StageStatus`/`PhaseEntry` code.** Computed a list of
  stages from PHASE_NAMES that was never rendered in the UI. YAGNI
  removed; future "show stages" view can derive it on demand.

### Changed

- **`package.json` `files[]`** now includes `integrations/herdr/stelow-board/`
  so the plugin ships in the npm package. Was previously omitted.
- **`scripts/version-sync.mjs`** now syncs the plugin version to
  `integrations/herdr/stelow-board/herdr-plugin.toml` (TOML format).
  Added `writeTomlVersion` helper. Run via existing `npm run version:sync`.
- **README.md herdr keybinds** updated to match current implementation
  (`Tab`/`j`/`k` next/prev workflow, no drill-in/out).

## [0.36.0] - 2026-06-24

### Added

- **🛡️ Quality Floor — appetite governs scope, never quality.** New
  explicit invariant in `stages/verification.md` and propagated to
  all 24 `codequality-review.md` skill copies. The Quality Floor
  lists which verification gates always run regardless of declared
  appetite (test-suite, code-quality-gate, invisible-20%, static a11y
  when UI exists, Quick-Tier interactive-testing, code review). Appetite
  controls **depth** (how thoroughly), not **whether** these run.
- **Anti-regression test suite** in `tests/appetite-consistency.test.ts`
  (17 new tests across 7 files). Blocks any future commit that
  re-introduces an appetite table with `Skip` for a quality column.
  Preserves legitimate scope skips via explicit allowlist (no UI,
  greenfield, context-stage, etc.).

### Changed

- **`stages/verification.md` — appetite gate table inverted.** Three
  rows previously allowed Lean/Core to skip quality gates; they now
  show the floor (light/single/static/quick-tier) and Complete
  adds depth (parallel/Nuclear/live-site/full browser). Rationale
  documented per row.
- **`cali-product-shape-up` SKILL.md (shape:12):** Tech Preview
  brownfield now always runs minimum `cymbal structure`; appetite
  adds refs/impact depth.
- **`cali-product-tech-planning` SKILL.md (planning:10.5):**
  Codebase Recon floor is always `cymbal search --text`; appetite
  adds refs/impact depth.
- **`cali-product-codebase-critique` SKILL.md:** Lean row no longer
  skips; it runs a single reviewer with a basic checklist. Header
  clarifies "Lean → light".
- **`cali-product-ux-critique` SKILL.md:** Header clarifies
  "Lean → static a11y baseline" (matrix table was already correct).

### Removed

- **`extensions/stelow/modules/cache.ts`** — whole file. `CacheManager`
  and `MapCache` had no runtime callers and no test coverage.
- **`readAllEvents`** from `modules/event-logger.ts` — no callers.
- **`createFreshCheckpoint`** from `modules/checkpoint.ts` — no callers.
- **`formatTask`, `formatTaskList`** from `modules/task.ts` — no callers.
- **`TextFileStore`, `MarkdownFileStore`, `ensureDir`, `IFileStore`**
  from `modules/file-store.ts` — no callers. `JsonFileStore` preserved
  because `checkpoint.ts` uses it at runtime
  (`getCheckpointStore` in `index.ts:422`).
- **`tests/unit/modules-file-store.test.ts`** — coverage of removed code.

### Fixed

- **`tests/integration/commands.test.ts`** — six assertions expected
  17 command files; dispatcher registers 16 (the 17th was removed in
  a prior change). Updated to match `npm run generate-cli-commands`
  output.

### Research basis

- **Estimation Bias Correction** (shape-up SKILL § Estimation Bias):
  LLMs systematically overestimate implementation time and tend to
  cut quality out of fear of complexity. The Quality Floor is the
  architectural countermeasure.
- **proposal-structure.md:** "Quality gates such as build/test/lint/
  typecheck and a11y checks when UI exists are not appetite cuts."
- **cali-product-testing-ai-code SKILL.md:** "Quality baseline applies
  to every appetite... Appetite changes exploration breadth, not
  whether quality gates exist."

The Quality Floor rule aligns the verification behavior with what
shape-up, tech-planning, and testing-ai-code already documented as
the intent — the verification stage was the outlier.

## [0.35.0] - 2026-06-23

### Added
- **`integrations/muxy/stelow-board/`** — Muxy webview panel renamed from
  `extensions/stelow-muxy/`. Muxy.app is open-source under MIT license
  (https://muxy.app/), distributed via GitHub releases. Plugin surface
  unchanged: same `displayName`, same commands, same keyboard shortcut.
- **`integrations/herdr/stelow-board/`** — New Rust+ratatui split-pane TUI
  plugin for the Herdr terminal multiplexer (https://herdr.dev/).
  Click-to-drill navigation through workflow stages → projects → scopes →
  tasks. Requires `herdr >= 0.7.0`.
- **`docs/design/stelow-board-herdr.md`** — Implementation plan for the
  Herdr plugin covering manifest schema, state machine, UI rendering,
  hit-test math, idempotent action wrapper, and open questions.
- **`docs/design/README.md`** references the new plan.

### Changed
- **README: External Dependencies table reordered** — harness-agnostic
  tools (cymbal, plannotator, safe-change, subagents built-in) come
  before Pi-only extensions (pi-subagents, pi-intercom, pi-supervisor)
  before external host integrations (Muxy, Herdr). Plannotator and
  safe-change were mis-classified as Pi-only and are now correctly
  listed as harness-agnostic (5 and 4+ CLIs respectively).
- **README: Visual & TUI Integrations section** — Refactored from
  Muxy-only to a comparison table + two sub-sections (Muxy webview +
  Herdr split-pane TUI), with host, UI model, install commands, and
  keybinds.
- **README: dropped "How We Differ" section** — Vague competitive
  comparisons with "Standard Agent" and stale star counts generated
  more noise than value. Positioning is already covered by Evidence &
  Limitations below.
- **README: dropped "🔧 Dependencies" section as standalone** —
  Collapsed to a `<sub>` footnote inline at the end (then moved into
  Installation as `### Manual setup & dependencies`).
- **README: "Philosophy" + "Why This Exists" merged into "Why stelow"**
  — Two halves of the same elevator pitch collapsed into one section
  with three H3 subsections (hook → Problem → What stelow does →
  Key Features).
- **README: command descriptions refined** — `/sw-start` description
  now mentions auto-runs triage + select when input is a list;
  `/sw-info` description clarifies it returns copy-pasteable cd +
  `/sw-resume` commands (not just info display). `/sw-info` replaces
  the misleading `/sw-goto` name (suggested "jump to" but is read-only).
- **Path A (`setup.sh`) installs all External Dependencies** —
  Previously required `./install.sh` as a separate step. Path A now
  attempts cymbal, ctx7, safe-change, and the Herdr stelow-board
  plugin (when herdr CLI on PATH) with graceful fallback. Muxy.app is
  detected but cannot be auto-installed.
- **Path A: per-step Y/n prompts + summary tracking** — Each optional
  install asks before running. Final summary lists ✅ / ❌ / ⏭ per item.
- **Path A: consistent step numbering (1/10 through 10/10).**
- **`AGENTS.md`: documented the `integrations/<host>/<plugin>/`
  convention** — `extensions/` is for in-process Pi extensions;
  `integrations/<host>/` is for plugins to external hosts (Muxy,
  Herdr) which have incompatible extension models.
- **AGENTS.md: added product naming convention** — `stelow` is
  canonical; legacy `cali-product-workflow` / `Cali Product Workflow`
  must NOT be used in new files. The runtime state directory
  `.cali-product-workflow/` is the one exception (filesystem path
  kept for backward compat).

### Refactored
- **Renamed `extensions/stelow-muxy/` → `integrations/muxy/stelow-board/`**
  — Muxy plugin directory moved out of `extensions/` (which is reserved
  for Pi in-process extensions) into `integrations/muxy/`. Git rename
  detection preserved history.
- **Renamed `cali.workflow-board` → `stelow.board`** — Plugin id
  renames in `herdr-plugin.toml` manifest, displayName in Muxy
  `package.json`, `<title>` in `panel/index.html`, command titles.
- **Renamed `cali-workflow-board` → `stelow-board`** — Cargo package
  and binary name in `Cargo.toml`.
- **Renamed `cli-agents/opencode|claude|codex/commands/sw-goto.md`
  → `sw-info.md`** — Commands `/sw-info.md` files. Internal `sw-goto`
  text inside each file also replaced.
- **Deprecated `stelow-goto` alias** — `extensions/stelow/commands.ts`
  still maps `stelow-goto` → `cmdGoto` for backward compatibility with
  scripts that used the old dispatch name.

### Removed
- **`extensions/stelow-pi/`** — 4-file stub package (1-line proxy that
  re-exported from `extensions/stelow/`). The stub added zero value
  and created two top-level Pi dirs that confused readers. The real
  Pi extension code lives in `extensions/stelow/`. Package name
  `extensions/stelow/package.json` corrected to canonical
  `@calionauta/stelow`.

### Fixed
- **README: "15 problems" closing bullet** removed — Listed BMAD /
  Superpowers / SpecKit / GSD with star counts; the Known Limitations
  table already communicates the same message honestly.
- **README: `/sw-inbox [add|remove\|clear]` and `/sw-ls [all\|archived]`**
  rendering — Pipes were not escaped, breaking Markdown table cells.
- **setup.sh: optional tools (cymbal, ctx7, safe-change, herdr plugin)
  now exit cleanly under `--dry-run`** — Previously skipped silently.
- **setup.sh: "Muxy is a paid macOS app" claim corrected** — Muxy is
  open-source under MIT license (verified via GitHub API). Muxy is
  macOS-only (SwiftUI + libghostty), distributed via GitHub releases.

### Notes for users upgrading from 0.34.1
- **Path A (`curl | sh`) now installs everything** — cymbal, ctx7,
  safe-change, and the Herdr stelow-board plugin all happen
  automatically. cymbal/ctx7 require interactive prompts and may
  fail silently if dependencies (brew/Go/npx) are missing.
- **`herdr plugin install` requires `herdr >= 0.7.0`** — Older versions
  (< 0.7.0) don't have the `plugin` subcommand. If upgrading, run
  `herdr server stop && herdr update` first.
- **The `stelow-goto` internal alias is deprecated** but still works
  for backward compatibility. New scripts should use `/sw-info`.

## [0.34.1] - 2026-06-22

### Changed
- **Skill renamed: `stelow` → `stelow-product-orchestrator`** — Directory,
  SKILL.md frontmatter, and all `/skill:stelow` references updated. Old name
  registered in `retired-skills.yaml` for auto-cleanup.
- **`retired-skills.yaml` moved from `skills/*/` to project root** — Ops-only
  file no longer leaked to runtime via `cp -r`. Convention added to AGENTS.md.
- **AGENTS.md: ops-only config rule** — Moved from passive Convention to
  active Don't, so the AI proactively places config/ops files at root, not
  inside `skills/*/`.

### Fixed
- `install.sh`: stale `skills/stelow/retired-skills.yaml` path → root.
- `install.sh`: stale `/skill stelow` reference in install instructions.
- `sync-cli-tools.sh`: stale `skills/stelow/references/` source path.
- `skills-lock.json`: stale `skills/stelow/SKILL.md` skill path.
- `sync-skills.ts`: hardcoded `"stelow"` directory in retired path.
- `sync-skills.test.ts`: leaked `mkdirSync` import after refactor.
- 30+ stale `skills/stelow/` references in docs and skill cross-refs.

## [0.34.0] - 2026-06-22

### Added
- **Intent classification at /sw-start** — Draft text is auto-classified into
  `new-product`, `feature`, `bugfix`, `refactor`, `investigate`, or `unknown`.
  User confirms or changes the detected category via TUI select prompt.
  Workflow adjusts stage pipeline accordingly (bugfix/refactor skip Shape Up,
  Interface, and Gates). Stores intent in workflow metadata and propagates
  to LLM skill activation message.
- **Drift detection at /sw-resume** — Before resuming, checks `git diff HEAD`
  and untracked files. If drift detected, warns user and asks for confirmation.
  Prevents continuing execution on stale code after interruption.
- **classifyIntent() pure function** — Keyword-pattern-based intent classifier
  in `state.ts` with scoring and tie-break logic. 11 unit tests.
- **WorkflowIntent type** — `WorkflowIntent` type + `INTENT_PHASE`,
  `INTENT_LABELS`, `INTENT_DESCRIPTIONS` constants in `types.ts`.

### Changed
- `start-message.ts`: `buildSkillActivationMessage()` now accepts `intent` and
  `initialPhase` params. Bugfix/refactor get minimal pipeline instructions;
  investigate gets spike-only instructions; new-product/feature get full pipeline.
- README commands table updated to reflect actual commands (removed stale
  `/sw-begin`, `/sw-continue`, `/sw-reset`, et al; added `/sw-pause`,
  `/sw-resume`, `/sw-abort`, `/sw-ls`, `/sw-setphase`, `/sw-info`,
  `/sw-rename`, `/sw-complete`, `/sw-inbox`, `/sw-unlock`).
- Artifact directory path fixed from `.pi/workflow/` to `.stelow/`.

## [0.33.0-alpha] - 2026-06-22

### Added
- **Estimation bias correction** (global criterion) — New rules across
  `cali-product-shape-up`, `cali-product-tech-planning`, and
  `cali-product-plan-critique` to counter model overestimation bias:
  scope count warnings are informational, `cuts_needed` must be based on
  value overlap not perceived complexity, final decision is always human.
- **E2E-first testing priority** — `cali-product-testing-ai-code` and
  `cali-product-testing-execution` reordered to prioritize E2E/behavior
  tests over unit tests across all appetite levels (Lean=1 E2E happy path,
  Core=E2E+variations, Complete=full E2E coverage).
- **Estimation is relative, not absolute** — `plan-critique` feasibility
  checklist now uses relative comparison levels (Low/Medium/High) for
  scope ranking, never absolute numbers.
- **Scope adjustment bias note** — Shape Up scope adjustment warns when
  model recommends removing items due to perceived complexity.

The mechanical warnings above (scope count, spec lines) are **indicators**, not gates.

### Changed
- **cali-product-testing-execution** phases inverted: E2E Browser Testing (Phase 1)
  → UI Quality (Phase 2) → Unit Tests (Phase 3) → Code Review (Phase 4)
  → Final Checklist (Phase 5). Decision tree, examples, edge cases updated.
- **test-behavior scopes** now mandatory in all appetites (was Complete-only).
- All new skill text in English (translated from Portuguese).
- Updated `appetite-consistency.test.ts` to match English assertion.

## [0.32.0-alpha] - 2026-06-21

### Added
- **Inbox grouping** — Triage now creates named group manifests (`.stelow/inbox/groups/`).
  Selection shows both individual items AND groups as selectable candidates.
  Setup reads group context and passes multi-item scope to Shape Up.
- **Cache boundary** — `SKILL.md` reorganized with stable prefix before cache boundary
  marker and variable content after. Expected ~65-75% reduction on SKILL.md input cost.
- **Model routing hints** — `stages.yaml` now has `model_hint` per stage:
  `economy` (triage, select, gate, scope, int-gate, verification),
  `standard` (setup, context, selection, execution, audit),
  `best` (shape, critique, interface, planning). Hints are informational —
  harness controls actual model selection.
- **context-efficiency.md** — Tool-agnostic token-saving strategies reference
  (truncation, batching, structured output, stage-specific tool blocking).
  Replaces the removed context-mode.md.

### Changed
- **Muxy scope tracking UX** — Workflow detail now keeps the selected workflow in sync
  with polling refreshes, shows per-scope status labels, type/source chips, and a
  clearer collapsed summary. Kanban cards show a compact scope progress bar and
  workflow command buttons refresh the board after execution.
- **Review Mode rename** — Former "Mode" renamed to "Review Mode" with explicit level names:
  Auto → Auto, Light → Only Product Spec, Moderate → Product Spec + Interface Choice,
  Full Product → All Above + Scopes In/Out, Full Product + Tech → All Above + Tech Review.
  Updated across all skills, stages, tests, and documentation.
- **install.sh rewrite** — Default is now interactive full setup (skills + extension +
  optional deps with step-by-step confirmation). `--minimal` for skills-only.
  `ASSUME_YES=1` for non-interactive CI mode.
- **context-mode removed** — All 24 `context-mode.md` files deleted (main + 23 sub-skill
  copies). Replaced by tool-agnostic `context-efficiency.md`.
- **README.md** — External Dependencies table added. Pi/Muxy integration clarified.
  All Mode references updated to Review Mode.
- **AGENTS.md** — External tools section added. context-mode reference removed.

### Fixed
- **Muxy detail stale state** — selected workflow/card detail now refreshes from
  the latest `stelow.json` object while the detail panel is open, so generated
  scopes and scope statuses update without closing/reopening the card.
- **Stale references** — 100 files updated to replace old Mode values
  (Light/Moderate/Full Product) with new Review Mode names.

## [0.31.0-alpha] - 2026-06-20

### Added
- **Execution Loop Protocol** — deterministic checkpointed iteration loop for feature scopes.
  - `checkpoint.ts`: `ExecutionCheckpoint` type + `JsonFileStore` wrapper for scope execution state.
  - `verify-runner.ts`: async `runVerifyCommands()` with 120s timeout, captures stdout+stderr.
  - `event-logger.ts`: append-only JSONL audit trail for scope execution events.
  - `index.ts` (adapter.onTurnEnd): detects `waiting_verify` checkpoints, runs verify commands,
    updates status to completed/escalated/in_progress, notifies LLM via adapter.
  - `execution-loop.md`: full protocol documentation (Layer 1 generic + Layer 2 extension).
  - Agent-agnostic: Layer 1 works on any agent (Pi, OpenCode, Claude Code, Codex, generic).
    Layer 2 (auto-verify) integrates via the Pi adapter's turn_end hook.
  - Zero new dependencies — only node:fs, node:child_process, node:path.

### Verified
- `npm run build`
- `npm run typecheck`
- `npm test` (720 passing, 21 files)

## [0.30.0-alpha] - 2026-06-20

### Added
- **Standalone awareness** — 9 skills now document fallback behavior when used outside stelow orchestrator.
- **Tech Preview** (`shape:12`) — appetite-gated codebase recon via cymbal before shaping product spec.
- **Alignment Check** (`planning:15`) — mode-gated bidirectional feedback between spec-tech and spec-product.
- **Reshape cycle** — blocking tech constraints trigger `/sw-setphase phasename=Shape` + `blocking-constraints.md` handoff.
- **cymbal reference doc** — installation, commands, and fallback for codebase navigation.

### Changed
- **Appetite × Mode matrix**: 23/23 combinations covered (shape:12 3/3, planning:15 15/15, reshape 5/5).
- **README**: zero internal stage code references in user-facing documentation.
- **Versioning process** documented in AGENTS.md: `npm version <major.minor.patch>` then `npm run version:sync`.

### Verified
- `npm run build`
- `npm run typecheck`
- `npm test`

## [0.29.0-alpha] - 2026-06-19

### Breaking Changes
- **Appetite labels renamed**: `Light / Balanced / Deep` → `Lean / Core / Complete`.
  This removes the `Light` appetite vs `Light` mode naming conflict and makes the cut policy explicit.

### Removed
- **Mutation testing removed from active workflow**: deleted the Stryker workflow, `stryker.conf.json`, `vitest.mutate.config.ts`, Stryker dependencies, and mutation scripts.
- **Mutation guidance removed from skills**: replaced mutation-score gates with risk-based coverage, critical-path tests, lint, and security gates.

### Changed
- **README and AGENTS.md updated**: removed mutation badge/references and clarified AI-aware testing strategy.
- **Testing skill guidance updated**: `cali-product-testing-ai-code` now recommends coverage/risk targets instead of mutation targets.
- **Appetite cut policy propagated**: setup, context, execution, verification, supervisor, and domain-skill references now use `Lean / Core / Complete`.

### Verified
- `npm run build`
- `npm run typecheck`
- `npm test` → 21 files, 718 tests passed

## [0.28.0-alpha] - 2026-06-19

### Changed
- **Supervisor sensitivity rebalanced**: Lean → Low, Core → Medium, Complete → High. Low sensitivity now active for all appetites (no more supervisor skip). Updated README appetite table, execution stage, supervise tool reference, and all 23 domain skill copies.
- **README appetite table corrected**: a11y audit and code review are now explicitly listed for Core appetite (they were already conditionally active in verification stage).
- **README short summary**: "Critique → Gate → Scope sequencing" replaces the stronger "Measure thrice" claim for accuracy.
- **README author blurb**: Reworded to "Built by a former product manager" with product leadership teaching and product strategy consulting background.

### Added
- **Scope tracking in `stelow.json`**: New `Scope` type and `scopes[]`
  field on `Workflow`. Scopes are initialized by the scope executor, updated per-scope
  on start/complete/escalate, and displayed on the Muxy kanban card (badge) and
  detail view (collapsible list with status icons).
- **Scope completion gate on `/sw-next`**: Blocks Execution→Verification if any scopes
  are not `completed`. Shows which scopes remain.
- **Audit re-injection loop**: When advancing from Audit phase, pending scopes loop
  the workflow back to Execution automatically. Scope executor picks them up.
- **Audit criteria 8 (Gap-to-Scope)**: `cali-product-execution-critique` now converts
  ESCALATED gaps into new scopes in the tracking file, creating a self-healing cycle.

## [0.23.5-alpha] - 2026-06-13

### Changed
- **`status` field normalized across tracking + index.json**: `updateWorkflowIndexJson`
  now synchronizes `status` and `workflow_status`. LLMs can use `status` in
  both files without confusion. Direct writers (`start.ts`, `archiveWorkflowOnDisk`,
  `cmdUnarchive`) also write both fields. Readers prefer `status`
  with fallback to `workflow_status` (backward compat).

## [0.23.4-alpha] - 2026-06-13

### Fixed
- **Skip "Continue?" on fresh workflows**: auto-discovery in `setup.md` now
  checks if `created_at` < 60s ago. Workflows freshly created by `/sw-start`
  skip the redundant question.
- **Note `status` vs `workflow_status` in SKILL.md**: LLMs were confusing the
  tracking file (`status`) fields with index.json (`workflow_status`). Bash template
  now has explicit warning.

## [0.23.3-alpha] - 2026-06-13

### Fixed
- **`getActiveWorkflow` per-worktree isolation**: filters workflows by `cwd`
  via `isWorkflowFromProject`. Stale entries from other Muxy worktrees no longer
  block `/sw-start`. `getAllActiveWorkflows` also filtered.
- **`/sw-doctor` now fixes `local-stale-cwd`**: workflows with `cwd` outside
  the project are archived (tracking + index.json) via `--fix` or interactive
  prompt.

## [0.23.2-alpha] - 2026-06-12

### Added
- **`/sw-doctor --fix`**: auto-fixes zombie workflows, index-status-mismatch,
  and index-phase-mismatch. Supports `--fix` flag (silent) and interactive prompt
  via TUI select when fixable issues are detected.
- **Muxy stale indicator**: kanban cards show warning "⚠ Stale (>24h without
  update)" for workflows stuck in `in-progress`.

### Fixed
- **`cmdArchive`/`cmdAbort`/`cmdArchive purge`**: now synchronize index.json
  via `updateWorkflowIndexJson` directly by `dirHash`, in addition to name lookup
  in `archiveWorkflowOnDisk`. Ensures index.json never becomes inconsistent.
- **`removeWorkflowFromTracking`**: accepts optional `wf` parameter with `dirHash`
  for direct fallback. All 6 call sites updated.

### Documentation
- **README**: `/sw-next` documented with auto-complete; `/sw-doctor` documented
  with zombie detection.

## [0.23.1-alpha] - 2026-06-12

### Fixed
- **Auto-complete workflow on last `/sw-next`**: `cmdNext` now finalizes the workflow
  automatically when `next >= PHASE_NAMES.length`, without depending on manual `/sw-complete`.
  Marks all phases as "completed", synchronizes index.json and stages guard,
  and clears the UI status.
- **`turn_end` sync detects completed workflow**: no longer hardcodes
  `workflow_status: "in-progress"` in index.json. If all phases are completed,
  writes `"completed"`. Includes defensive guard `Array.isArray(phases)`.
- **Zombie workflow detection**: `diagnoseZombieIndexes()` scans all
  `.stelow/<date>/<hash>/index.json` and flags workflows with
  `workflow_status: "in-progress"` that haven't been updated in >24h and don't
  match any locally active workflow. Reported via `/sw-doctor`.

## [0.23.0-alpha] - 2026-06-11

### Changed
- **Global ~/.stelow-global.json is read-only index**: no longer stores `status`,
  `currentPhase`, `phases`, `stage`. Real state always read from local file.
  Removed 337 lines of synchronization code.
- **Commands no longer write state to global**: pause, resume, setphase, next,
  complete only change local tracking.
- **Multiple active workflows blocked**: `/sw-start` refuses if one is already in-progress;
  `/sw-resume` refuses if another workflow is already active.
- **Muxy Done column**: board now has `Done` column for completed workflows;
  removed from Verify/Shape.
- **Muxy multi-worktree**: board optionally shows workflows from other worktrees
  of the same repository, with card identifying the source worktree.

### Added
- **`/sw-doctor`** command: diagnoses tracking health, stale cwd, duplicates,
  index mismatches, global/missing/local.
- **Muxy extra workflows**: loads from global tracking + fetches real local state
  to display multi-worktree.
- **Catalog helpers**: `addToGlobalIndex`, `removeGlobalIndexEntry`,
  `updateGlobalIndexName`.

### Fixed
- **session_start** no longer imports from global (which has no status).
- **turn_end** doesn't sync global; only index.json.
- **cmdStatus/cmdGoto** no longer use status from global.
- **doctor.ts** adapted for global index-only.
- **Muxy stale cwd**: workflow with cwd from another project is hidden and disabled.

## [0.16.1-alpha] - 2026-06-06

### Fixed
- **syncStagesGuardState crash** when tracking file has no active workflow.
- **Tool restrictions stale**: `getStageGuard()` now reads from `stelow.json`
  instead of orphaned `current-stage.json`.
- **Tracking file overwrite**: no longer nullifies `trackingData` when no active workflow.
- **4 new edge case tests** for re-transition, no active workflow, corrupt file,
  invalid phase index. All 643 tests pass.

## [0.16.0-alpha] - 2026-06-06

### Changed
- **Single source of truth for stage state**: merged `current-stage.json` into
  `stelow.json`. The `stage` field on each workflow now holds
  transition history, gates_passed, and supervisor_active. Eliminates drift
  between LLM state and TUI display.
- **syncStagesGuardState** writes to `stelow.json` (reads legacy
  `current-stage.json` as migration fallback).
- **adapters/stages-guard.ts** auto-detects tracking vs stage-state file format.
- **adapters/state-manager.ts** `transition()` accepts optional `trackingPath`
  to sync stage state into `stelow.json`.
- **SKILL.md** state management section now points to `stelow.json`.
- **Tests updated**: all 639 pass.

## [0.15.1-alpha] - 2026-06-06

### Documentation
- **README updated** for mandatory Interface Alternatives: Auto/Light mode table now
  shows `standard (fixo)`, Light description updated, examples reflect new stage
  counts.

## [0.15.0-alpha] - 2026-06-06

### Changed
- **Interface Alternatives mandatory**: Removed `none` option from `interface:` field in
  spec-product frontmatter. Interface now always runs, even in Auto/Light mode.
  The skill covers system interfaces too (API contracts, auth flows, data layer
  patterns), not just visual UI.
- **Auto-chaining simplified**: "Shape Up" now always includes Interface,
  eliminating the separate "Shape Up + Interface" option. Auto/Light mode no
  longer delegates the interface decision to the LLM — `standard` is fixed.

## [0.14.0-alpha] - 2026-06-03

### Added
- **Product-level DoD and ACs** in shape-up: each shaped proposal now includes Definition
  of Done and Acceptance Criteria, validated by output guard.
- **Explicit DoD/AC verification** in scope-executor iteration loop (Step 7): each DoD
  and AC is checked with concrete evidence before declaring success.

### Changed
- **Coding standards merged**: `cali-product-coding-standards` created as self-contained
  skill (universal principles + product-domain depth). Old `cali-product-code-standards`
  removed. Simplicity reviewer now loads the merged skill explicitly.
- **Datastar depth moved**: backend source of truth, SSE-First, HATEOAS details moved
  from product skill to `cali-coding-go-stack` (~/.agents/skills/).

## [0.13.0-alpha] - 2026-06-03

### Added
- **Feature scope auto-iteration loop** in cali-product-scope-executor: feature scopes now
  run implement → verify → review → quality cycles with plateau detection, `[MAX_ITERATIONS]`
  budget (default: 3), and human escalation after exhaustion. See `scopes-and-sequencing.md`
  for `[MAX_ITERATIONS]` docs and scope-executor/SKILL.md Step 3.
- **8 new tests** validating iteration loop structure, MAX_ITERATIONS documentation,
  and consistency across all 25 goals.md copies.

## [0.10.0-alpha] - 2026-06-01

### Changed
- **BREAKING**: Removed `complexity_estimate` field from proposal-structure.md — replaced with `appetite_fit` (fits/cuts_needed/reshape). Appetite is now treated as a constraint, not a target for estimation. The LLM checks whether the shaped proposal fits the declared appetite, rather than estimating effort on an ordinal scale.
- **BREAKING**: plan-critique/SKILL.md appetite violation check now uses `appetite_fit` case-based logic instead of ordinal comparison (Light vs XS/S/M/L/XL). `reshape` halts critique with exit 1.
- **shape-up/SKILL.md**: Validation guard updated to check `appetite_fit` field instead of `complexity_estimate`. Conceptual callout rewritten to emphasize appetite as constraint.
- **scope-executor/SKILL.md**: Template reference updated from `Complexity Estimate` to `Appetite Fit`.
- **execution-critique/SKILL.md**: Fixed stale XS/S/L/XL appetite labels → Light/Balanced/Deep.
- **setup.md**: Comment updated to reference `appetite_fit` constraint model.
- **README.md**: Complete restructure — new section ordering, Key Differentiators as proper heading, "Measure thrice, cut once" as blockquote, Appetite & Mode promoted, Evidence-Based Design + Radical Transparency merged into unified Evidence & Limitations section, Mode system added to differentiators, links added for all Known Limitations papers.
- **appetite-consistency.test.ts**: Tests updated for new schema; execution-critique added to stale-label scan.

### Added
- **State coverage baseline**: Standardized coverage formula `(✅ + ⬆️) / (✅ + ❌ + ⬆️)` across all 4 skills (interface-alternatives, interface-rules, checklists, ui-audit-dimensions)
- **Component Typing section** in `ui-audit-dimensions.md`: Int/Disp classification with baseline applicability rules
- **N/A ⬆️ semantics**: ⬆️ (inherited) counts toward coverage, with named system reference requirement
- **Guardrails**: Component grouping (×N for repeated components), platform-aware states (web vs mobile), self-audit checklist before finalizing coverage table, N/A justification rule (>1 N/A per Int = required note), Display misclassification self-check
- **Quantitative consistency checks**: Coverage plausibility, N/A inflation detection, Display cell cap (≤3)
- **Escape hatch expansion** beyond Archetype D: all Archetype A tables may declare escape rows with ⬆️^DS
- **Baseline relaxation**: read-only/kiosk, voice-only, simple Int components (single-state: toggle, badge)

### Fixed
- **Coverage formula contradiction**: `interface-rules.md` now uses `(✅ + ⬆️) / (✅ + ❌ + ⬆️)` (was excluding ⬆️), matching `output-format.md`
- **Bugged coverage example**: Row showing `4/4` corrected to `6/6` (5 ✅ + 1 ⬆️ = 6 applicable cells)
- **⬆️ missing from N/A Semantics table** in `interface-rules.md`: Added inheritance row
- **Missing coverage formula** in `checklists.md`: Added formula + numeric example
- **Missing scoring threshold alignment**: Added `Maps to (present tells)` column + cross-file reference for inverted scales
- **Missing Int/Disp typing** in `ui-audit-dimensions.md`: Added Component Typing section

## [0.8.4-alpha] - 2026-06-01

### Fixed
- **Approach name mismatch**: `stages/ask-patterns.md` and `stelow-spec.md` now use the canonical name `Multi-Method Market Analysis` (matching `SKILL.md`), instead of the truncated `Market Analysis`.
- **`stages.yaml` awareness**: `context` stage description now references the `context:5` gate (previously silent on the new gate mechanism).
- **Gate matrix clarity**: `stages/context.md` `context:5` matrix row for `Complete | any` now notes that `Auto` is unreachable (Complete appetite forces `Full Product` or `Full Product + Tech` per `README.md`).

## [0.8.3-alpha] - 2026-06-01

### Added
- **`context:5` appetite/mode gate** in `stages/context.md`. Lean + Auto skips the entire Context stage; Light + non-Auto uses a reduced ask (5 strategic approaches listed with opt-in execution, 8 domain libraries detected as reference-only). Balanced and Deep retain full behavior. See `stages/context.md#context:5` for the full matrix.

### Changed
- **Label standardization**: Stage references in `SKILL.md` now use `:10`/`:20` instead of `2a`/`2b`, matching the gap-based numbering convention in `AGENTS.md`.
- **Mode rename**: `Full Tech` → `Full Product + Tech` across README, all 5 stage files, 2 skill SKILL.md files, and the canonical consistency test. Old label is fully removed.

## [0.8.2-alpha] - 2026-06-01

### Fixed

- **Cross-skill references**: Replaced `skills/cali-product-*/SKILL.md` paths with skill names (e.g., `cali-product-shape-up`) across orchestrator, stages, tech-planning, scope-executor, and all 25 goals.md files — skills now work standalone at `~/.agents/skills/`
- **Broken ask.md reference**: Fixed 4 references to non-existent `ask.md` → `structured-question.md` in shape-up/SKILL.md and workflow/SKILL.md
- **permissions.md paths**: Removed repo-relative prefixes for standalone compatibility

### Added

- **README standalone note**: Documented that each skill is fully self-contained with its own references/
- **Structured exports**: Added exports field for cleaner imports

## [0.7.0-alpha] - 2026-05-30

### Added

- **cali-product-execution-critique skill**: Unified post-implementation audit with 8 fixed criteria across 4 input modes (workflow, plan, context, standalone) and `sem diff` integration for entity-level analysis
- **Radical transparency section** in README: Documents 11 known LLM failure modes per 2026 research (Gamage, Osmani, GitClear, Veracode, Ox Security, METR, Faros AI)
- **Context rot awareness rules** in orchestrator SKILL.md: fresh context between stages, no patching in degraded context, read from disk
- **Fresh context check** in execution stage: re-read spec-tech from disk before starting
- **Invisible 20% checklist** in verification stage: error handling, observability, security, validation, rollback
- **NFR checklist** in tech planning scopes: per-scope non-functional requirements to combat the 80% Problem
- **Model provenance tracking**: `generated_by` in spec-product.md frontmatter + Model Provenance Check in gate stage

### Changed

- Renamed `cali-product-delivery-audit` → `cali-product-execution-critique` (directory, frontmatter, all internal references)
- Merged `cali-post-execution-check` content (triggers, warnings) into `cali-product-execution-critique` skill
- All internal skill references normalized to `skills/*/SKILL.md` pattern
- `setup.sh` and `install.sh` now list 22 skills (added `cali-product-execution-critique`)

### Fixed

- Plannotator description updated to reflect interactive annotation + feedback loop
- 3 stale `cali-product-plan-critique` references in test files → `cali-product-critique`
- DISPLAY_NAMES in phase-consistency test: `Plan Critique` → `Product Critique`
- Stage file name `delivery-audit.md` → `execution-critique.md`
- Core stage files list in sandbox-install test updated

### Removed

- Deprecated `~/.agents/skills/cali-post-execution-check/` (content merged into `cali-product-execution-critique`)

---
  - `.` → main extension entry point
  - `./skills` → skills directory
  - `./extensions` → extensions directory

- **`files` field**: Explicit list of published files for cleaner npm package
  - Only includes necessary files (extensions, skills, scripts, config)
  - Excludes empty directories and development artifacts

### Changed

- **Multi-CLI support**: Package now installs on any CLI (pi, opencode, claude-code, codex)
  - Removed `pi:` field from package.json
  - Moved Pi-specific peerDependencies to `optionalPeerDependencies`
  - Updated description to reflect multi-CLI support
  - Removed "pi-package" from keywords

### Documentation

- Updated `docs/INSTALLATION.md` with:
  - Clear separation of required vs Pi-specific dependencies
  - Generic npm install instructions for non-Pi CLIs
  - CLI-specific installation methods (opencode, claude-code, codex)

---

## [0.1.0-alpha] - 2026-05-15

### Added

- **15 skills** with `cali-product-*` prefix:
  - Core: workflow, short-cycle, opportunity-mapping, job-to-be-done, evolutionary-principles, multi-method-market-analysis, scope-executor
  - Growth: ads, business-models, health, marketplace-playbook, open-source, pricing, promotions, trust-building

- **Extension** with workflow commands:
  - `/sw-start` - Start workflow (auto-parses @filename and text)
  - `/sw-stop` - Stop immediately and clear UI
  - `/sw-pause` - Pause (keeps state)
  - `/sw-resume` - Resume paused workflow
  - `/sw-status` - Show current status
  - `/sw-list` - List all workflows
  - `/sw-setphase` - Set current phase
  - `/sw-next` - Advance to next phase
  - `/sw-complete` - Mark as completed
  - `/sw-info` - Navigate to workflow in another project

- **TUI integration**:
  - Footer status shows current workflow + stage
  - Widget above editor shows full workflow info
  - Toast notifications on phase transitions
  - Auto-update when skill advances phases
  - Pause/resume visual states

- **7 workflow stages** matching skill phases:
  - Clarify (Fase 0)
  - Shape (Fase 1)
  - Interface (Fase 2)
  - Critique (Fase 3)
  - Gate (Fase 4)
  - Planning (Fase 5)
  - Execution (Fase 6)

- **Cross-project state**:
  - Local tracking in project
  - Global tracking in home directory
  - Auto-discover workflows when opening projects

- **Smart input parsing**:
  - `@filename` parsed as source files
  - Trailing text parsed as draft content
  - Auto-slug generation from draft or filename

### Changed

- Commands renamed from `/workflow-*` to `/sw-*`
- Phase names updated to match skill exactly
- TUI elements now use clear user-facing labels

---

## [0.0.1-alpha] - 2026-05-15

### Added

- Initial alpha release structure
- Basic extension scaffolding
- 13 initial skills
