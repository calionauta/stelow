# stelow

**Transform product ideas into approved, testable plans — systematically.**

## Project Overview

**Type:** Skills-only, host-agnostic product workflow library. The product is
30 portable agentskills-compatible skills (`skills/stelow-product-*` + `skills/stelow-workflow-*`) plus a
zero-dependency shell helper (`scripts/stelow`). There is **no extension code,
no compiled plugin, and no per-host adapter** in the repo.
**Stack:** bash + python3 (runtime), Node 20+, TypeScript strict (tooling/tests).
**Hosts:** any agent that reads `~/.agents/skills/<name>/SKILL.md` (the
agentskills.io standard) — Claude Code, Codex, Cursor, OpenCode, Gemini CLI,
Goose, and other Agent Skills-compatible hosts.

## Architecture

See [architecture.md](architecture.md) for module layout, data flow, and how to
extend. The 18-stage state machine is defined in
`skills/stelow-workflow-orchestrator/stages.yaml` (single source of truth);
`skills/stelow-workflow-orchestrator/references/transitions.md` is the
data-only mirror that `scripts/stelow advance` and the router validate against
(regenerate from `stages.yaml` — do not edit by hand). Visual review gates
(`gate`, `int-gate`, `plan-gate`, `diff-gate`) are conditional by review mode —
see `stages.yaml`.

Building a visual host plugin (board/inbox/workers)? Read
[docs/host-plugin-blueprint.md](docs/host-plugin-blueprint.md) first — the
extracted lifecycle, inbox, ask/answer, sync, and UI rules with the
`bb-plugin-stelow` file mapping.

### Top-level layout

| Directory | Purpose |
|---|---|
| `skills/stelow-workflow-entry/` | Entry point: intent classification, `state.md` scaffold, first-stage selection (loaded when `STELOW_WORKFLOW=1`). |
| `skills/stelow-workflow-router/` | Router: validate next candidate, `advance` via helper, load next stage, append hand-off audit. |
| `skills/stelow-workflow-orchestrator/` | Orchestrator + `stages.yaml` + `stages/*.md` + `references/transitions.md`. |
| `skills/stelow-product-*/` + `skills/stelow-workflow-*/` | The other 27 self-contained skills (12 stage/execution workflow + 15 product). |
| `scripts/stelow` | Portable CLI: `status`, `advance`, `doctor`, `seed`, `schema`, `check`, `ask` (lock + TTL, invariants). The breadboard rules live here so every environment that runs the workflow can run them. |
| `scripts/render-diagram.mjs` + `scripts/breadboard-mermaid.mjs` + `scripts/breadboard-markdown.mjs` | Breadboard map → Mermaid → SVG/HTML/markdown views. Repo-side tooling (not installed by `install.sh`); the map JSON is the artifact, the views are projections. Validation is `stelow check breadboard`, not this. |
| `types/stages.ts` | Stage-model TS interfaces mirroring `stages.yaml`. |
| `stelow.schema.json` / `stelow.json` | Workflow tracking schema + per-project runtime state. |
| `tests/` | Vitest: `unit/` + `integration/` + `skills/` contract tests. |
| `docs/design/`, `docs/agents-md-refs/` | Historical design docs + agent reference notes. |

## Commands

| Command | Description |
|---------|-------------|
| `/sw-start` | Begin planning (entry skill; legacy name — primary trigger is `STELOW_WORKFLOW=1` + `state.md`) |
| `/sw-status` | Show workflow status (`scripts/stelow status`; legacy name) |

`/sw-*` are skill-provided commands routed by `stelow-workflow-entry`/`stelow-workflow-router` on
**every** agentskills-compatible host — there is no host command registry.

## Source of Truth (do not guess)

Stage/skill/command counts are pinned to the canonical sources by regression
tests — not from this file:

- **Skills (38)**: `find skills -maxdepth 2 -name SKILL.md \( -path '*/stelow-product-*' -o -path '*/stelow-workflow-*' \) | wc -l` (17 workflow + 21 product). Pinned against the README `## 📋 Skills` section by `tests/integration/skill-count-readme-contract.test.ts`.
- **Stages (18)**: `skills/stelow-workflow-orchestrator/stages.yaml` + its mirror `references/transitions.md` (the `triage`..`audit` chain).
- **Stage transitions and conditional gates**: `skills/stelow-workflow-orchestrator/stages.yaml`.
- **JTBD completeness contract**: `skills/stelow-product-job-to-be-done/references/contracts.json` renders from the `criteria:` block that ends each reference file, in `product-strategies.json` order (`python3 scripts/generate-jtbd-contracts.py`; `--check` for the freshness test `verify:generated` runs). A host reads the criteria; any depth floor it adds on top is its own policy, not stelow's.
- **Recipe wiring**: one recipe runs per stage — the host refuses any recipe that is not the stage's canonical `execution.recipe`. `supporting_recipes` is metadata only; tasks that must run in a stage live inside that stage's recipe.
- **Interface map**: `schemas/breadboard.json` is the published contract for the interface's places/affordances/wiring; `skills/stelow-workflow-orchestrator/references/breadboard.md` holds the writing rules. `stelow check breadboard` enforces them, and `advance` runs it on the `selection` transition (errors refuse, gaps are reported). The map is the source of truth; the prose is its commentary. The helper carries its own copy of the contract because it must stay one portable file a host can run with `bash`; `tests/integration/breadboard-check.test.ts` derives its cases from the schema, so a rule the two do not share fails the suite.
- **Recipe conditions**: `recipes.schema.json` (`$defs.condition`) declares every `when` value a recipe task may carry. `scripts/validate-stages.py` reads that declaration instead of listing the vocabulary, and the host evaluates exactly the vocabulary the schema declares.
- **Helper mechanics**: `scripts/stelow` (status/advance/doctor/check), pinned by `tests/unit/stelow-helper.test.ts`, `tests/integration/stelow-fs.test.ts`, `tests/integration/stelow-e2e.test.ts`, `tests/integration/breadboard-check.test.ts`.
- **Product strategies**: `product-strategies.json` (id → skill → contract + substeps) is the canonical contract hosts consume. Any change to `skills/stelow-product-*` (add, remove, rename, new substeps) MUST update the registry in the same commit — enforced by the host-surface contract test.

```bash
npm run build            # Compile TypeScript + skill-sync sanity
npm test                 # Run all tests
npm run test:unit        # Unit tests only
npm run test:integration # Integration tests only
npm run test:skills      # Skill structure tests
npm run typecheck        # Type check
```

## Testing policy

> **Count is not quality. 1000 trivial tests is worse than 50 focused tests.**
> **Every test must catch a real bug. If you can't name the bug it catches, delete it.**

### Always write tests of these kinds

1. **Mutation-killing tests.** A test that exercises the contract so that mutating the code breaks it. The bug it catches: "I refactored and broke behavior X." If your test passes against a no-op stub of the function, it's worthless.

2. **Edge case tests.** Null, empty, boundary, concurrent, malformed input. These catch the bugs that only manifest in production.

3. **Regression tests for known bugs.** Label them with the bug/issue. If a bug took time to diagnose, write a test that fails when the bug regresses.

4. **Property-based tests.** When the contract is "for any valid input, property P holds" — use fast-check. Catches input combinations your hand-picked cases miss.

5. **Integration tests for real I/O paths.** Anything that touches the filesystem, network, or subprocess must be tested against the real thing — not a mock. Mock the **boundaries** (network ports, time, randomness), not the internals.

### Never write tests of these kinds

1. **Snapshot tests that capture everything.** A snapshot of "whatever the code happens to produce" is a blank check. Snapshots are only useful for stable, intentional outputs (serialized data formats).

2. **Tests that mock the code under test.** If `vi.mock()` mocks the function you're testing, you're testing the mock. Delete the test.

3. **Tests with 0 or 1 assertion that just check "doesn't throw".** `expect(() => fn()).not.toThrow()` proves nothing — it would pass against `function fn() {}`. A test must assert on a specific value.

4. **Tests that duplicate another test's coverage with different inputs.** If test A covers "writes valid JSON" and test B covers "writes valid JSON with extra field", B adds noise, not coverage. Combine or delete.

5. **Tests that depend on `process.env`, global state, or test execution order.** These are flaky. If a test must touch global state, isolate it via temp dirs + `beforeEach` reset, OR delete it.

6. **Tests for behavior that the type system already guarantees.** Don't write `expect(add(1, 2)).toBe(3)` for a function whose return type is `3`. The TS compiler is the test.

### Maintenance rules

- **Run `npx tsx scripts/scan-test-value.ts` before adding a PR with new tests.** If your new test shows up as DELETE or REVIEW, fix it before merging.
- **Any test that fails in parallel CI (but passes in isolation) is broken. Delete or fix immediately.** Flaky tests teach the team to ignore failures.
- **Untracked test files (`git status` shows `??`) are WIP. Commit or delete within the same PR that created them.** Stale untracked tests are a code smell.
- **When deleting a test, state why in the commit message.** The reasoning must be auditable.

### Test value scanner

`scripts/scan-test-value.ts` classifies test files as:

- **DELETE** — likely safe to remove (zero asserts, trivial single-line expects, etc.)
- **REVIEW** — multiple weak signals; needs manual decision (low assert density + no edge cases, untracked + flaky, etc.)
- **OK** — high signal: covers mutations, edges, or real I/O

Run before releases. A test file moving from OK to REVIEW over time signals rot.

### Rigor quality gate

`npm run test:rigor` runs [rigor](https://github.com/enriquesanchez-elastic/rigor), a Rust-based static analyzer that scores test files 0–100 across 6 categories: Assertion Quality, Error Coverage, Boundary Conditions, Test Isolation, Input Variety, AI Smells.

**Score → Grade scale:**

| Grade | Score | Action |
|-------|-------|--------|
| A | 90–100 | Excellent — keep as reference |
| B | 80–89 | Good — solid baseline for new tests |
| C | 70–79 | Fair — improvable; fix when touching the file |
| D | 60–69 | Poor — flagged; CI warns |
| F | 0–59 | Failing — must delete or rewrite |

**Thresholds:**

- **CI**: not wired — CI runs `quality:report` and the test suite; `rigor` is a local signal
- **Local pre-push**: 60 (same) — the `.husky/pre-push` hook was removed with the tooling-dirs cleanup; run `npm run test:rigor` locally to enforce
- **Release target**: all test files should be B+ (80+)

**Practical reality check:** A-grade (90+) is rare in practice. Most well-written tests will be B (80–89). B is the realistic "good" target. C is acceptable for low-stakes coverage. Anything below C is façade.

**Why A-grade is hard:** Rigor caps each of 6 categories at 25 points. To hit 90+, you need to cover: every throw site (Error Coverage), numeric boundaries (Boundary Conditions), diverse inputs (Input Variety), AND no weak assertions. For general-purpose utility modules, this is structurally hard because not every function throws or has numeric boundaries. **Aim for B+, accept C for utility modules, demand A only for security/correctness-critical code.**

## Conventions

- **Commits:** conventional (`feat:`, `fix:`, `chore:`, `refactor:`, `test:`, `docs:`). Squash merge to main.
- **Files:** `lowercase-kebab-case` (e.g. `spec-product.md`, not `SpecProduct.md`).
- **Stage headings:** must use `slug:major.minor` format — see [docs/agents-md-refs/stage-numbering.md](docs/agents-md-refs/stage-numbering.md) for the gap-based numbering rules.
- **Tool calls in stage files:** never call `ask_user_question` or `subagent` directly. Use the CLI-agnostic reference in `skills/stelow-workflow-orchestrator/references/cli-tools/{tool}.md` — see [docs/agents-md-refs/tool-reference-pattern.md](docs/agents-md-refs/tool-reference-pattern.md).
- **Product name:** `stelow` (canonical). All runtime paths, skill prefixes, and filesystem artifacts use the `stelow` prefix.
- **Skill validator scope:** `SKILL.md` stays under 500 lines (move bodies to `references/`, never delete instructions). `Examples`/`Edge Cases` sections are required on `stelow-product-*` (standalone-invoked); pipeline stage skills (`entry`/`router`/stage executors) are exempt — they are only invoked via entry/router with full context, and stage behavior is covered by e2e, not by per-skill activation examples.
- **Docs stay truthful:** `README.md` feature bullets and `architecture.md` behavior sections describe the current product only — no shipped-removed surfaces (Pi extensions, TUI, pre-rename skill names live in `docs/archive/`). Any behavioral commit updates them alongside the code; counts are test-pinned (skill-count contract), prose is reviewer-pinned (say what changed in the release notes).
- **Single working clone:** on the deploy host, `~/repos/stelow` is the **only** clone where methodology/skill work happens. Never edit skills in a throwaway `/tmp` clone — if you did, re-do or rebase the work onto `~/repos/stelow`. **Run `git pull --ff-only` here FIRST** before starting any edit, so work advances from `origin/main` and the auto-sync below propagates it. Push is the trigger: a local-only commit is invisible to consumers.
- **Propagation is scheduled polling, not push:** `bb-plugin-stelow` pulls from this repo on its daily 05:41 UTC cron (`repository_dispatch` or manual `workflow_dispatch` otherwise) — there is no per-push notification from this repo and no skill rescan at plugin boot, so allow ~24h lag before diagnosing sync drift as breakage. The product playbooks (`stelow-product-*`) additionally reach the agent skills hub on the daily 03:00 `npx skills update -g`. A local-only commit is invisible to consumers either way.

## Versioning

- **Pre-1.0 policy:** Stelow is in active product and market validation. Keep
  public releases in the `0.x` line until explicit human approval to declare
  stable `1.0.0`; incompatible changes are allowed during this period. The
  historical `1.x` tags/releases are retained milestones, not a compatibility
  or stability promise. New releases continue from `0.58.0`.
- **Single source:** `package.json#version`. There is no plugin/artifact sync step — the repo distributes via Git/GitHub only.
- **Distribution:** Stelow ships **via Git/GitHub only** — there is no `npm publish` step. Release agents must not run `npm publish`.
- **Tag and Release are linked — never create one without the other.** A git tag alone does not create a GitHub Release; the landing page shows only Releases, not tags.

### What merits a release (behavioral vs editorial `.md`)

`skills/**`, `scripts/stelow`, `product-strategies.json`, and
`stages.yaml`/`transitions.md` are executable methodology — an LLM reads
them as behavior, not prose. Any change that alters what a worker does
(new substrate, flag, gate, contract, default, guard) ships as `feat:` /
`fix:` and merits a release, even when the diff is only Markdown.
Reserve `docs:` for editorial changes that alter no behavior (typos,
formatting, `docs/`, `HOSTING.md`, `README.md`). Mislabeling a behavioral
change as `docs:` silently skips the release it deserves.

### Commit-message trailer contract

Any commit that edits `package.json#version` **must** carry exactly one of the
following two trailers:

- `Release-Bump: v<X.Y.Z>` — a legitimate forward version bump. Regex: `^Release-Bump: v[0-9]+\.[0-9]+\.[0-9]+$`.
- `Rollback: v<X.Y.Z> → v<A.B.C> — <reason>` — a deliberate rollback. Regex:
  `^Rollback: v[0-9]+\.[0-9]+\.[0-9]+ → v[0-9]+\.[0-9]+\.[0-9]+ — [^[:space:]].*`.
  The `— <reason>` segment is **mandatory**: a `Rollback:` trailer without a
  non-empty reason is rejected by the guard.

The contract exists to make every version change explicit and reviewable,
including an intentional rollback.

Enforcement:

- `scripts/check-version-coherence.sh` is the canonical implementation. It
  runs in two modes:
  - `--mode=ci` — fails the run with a `::error::` annotation when
    `package.json#version` diverges from the latest annotated tag on
    `origin/main` and the HEAD commit body lacks one of the trailers above.
  - `--hook=commit-msg <msg-file>` — rejects any local commit whose staged
    `package.json` change lacks one of the trailers above (the `.husky/commit-msg`
    hook was removed with the tooling-dirs cleanup; run this mode manually or
    re-add the hook). (Bypass with `git commit --no-verify`.)
- Annotated-tag-only tag resolution scoped to the active `v0.x` line
  (`git for-each-ref` + `cat-file -t` filter; frozen `1.x` milestones
  ignored, `-alpha` tags count as releases). Lightweight tags and
  `v<X.Y.Z>-rc.N` pre-release tags are ignored. Enforced in CI via
  `--mode=ci`.
- The canonical trailer contract is documented in this section and enforced by
  `scripts/check-version-coherence.sh`. (The old `.changeset/sw-034-version-coherence-guard.md`
  template was removed with the `.changeset/` cleanup; release notes are composed
  directly from `CHANGELOG.md`.)

### Full release workflow (do NOT skip steps)
  1. `npm version <major.minor.patch> --no-git-tag-version` — bump `package.json`
  2. Update `CHANGELOG.md` — add entry with changes
  3. `git add -A && git commit -m "chore: bump to v<version>" -m "Release-Bump: v<version>"`
  4. `git tag -a v$(node -p "require('./package.json').version") -m "v<version>: <summary>"`
  5. `git push origin main --tags`
  6. **`gh release create v$(node -p "require('./package.json').version") --title "v<version>" --notes-file <changelog-section>`** — required for GitHub landing page visibility. Publish `-alpha` tags as full releases (default flags, never `--prerelease`): prereleases never take the `Latest` badge from a full release, so an alpha shipped as prerelease is invisible on the landing page.
- **Never guess the version** — always read `package.json` first.

## Don'ts

- **Do NOT put ops-only config inside `skills/*/`.** Files consumed by tooling/scripts
  (`scripts/`, `install.sh` — never by the LLM at runtime) go at project root, not
  inside a skill directory. Example: `retired-skills.yaml`.
- Do NOT use `npm install` in CI — use `npm ci` with committed `package-lock.json`
- Do NOT edit generated files in `build/`
- Do NOT use `require()` — this is ESM (`"type": "module"`)
- Do NOT add dependencies without asking
- Do NOT put secrets in AGENTS.md

## External Tools (Optional)

- **ripwire** — repo map, *conditional, never a reflex*: `ripwire . --for="<task>"` when the target is unfamiliar and the change touches ≥3 files, `--edit-check=SYM` before a rename, `--situ` after a diff. A named symbol is `grep` + `read`, which returns the code in the same two calls. **cymbal** only when "who calls X" is genuinely ambiguous (dynamic dispatch, DI, names built at runtime). Structure-aware retrieval can cost up to 28% more ([arXiv 2609.30725](https://arxiv.org/abs/2609.30725)) because a map says where and the edit still needs the code; the rungs and when each pays live in `skills/stelow-workflow-orchestrator/references/cli-tools/code-map.md`. Cross-platform install: `brew install 1broseidon/tap/cymbal` (macOS / Linuxbrew), `irm https://raw.githubusercontent.com/1broseidon/cymbal/main/install.ps1 | iex` (Windows PowerShell). Fallback: find/git.
- **ctx7** — live library docs during execution setup. Use: `npx @vedanth/context7`. Fallback: skip.
- **sem** ([Ataraxy-Labs/sem](https://github.com/Ataraxy-Labs/sem)) — entity-level diff for Execution Critique (functions, types, methods instead of raw lines). Cross-platform install: `curl -fsSL https://raw.githubusercontent.com/Ataraxy-Labs/sem/main/install.sh | sh` (macOS / Linux), `winget install AtaraxyLabs.sem` (Windows), `brew install sem-cli` (macOS / Linuxbrew). Fallback: `git diff` — raw line-level only.
- **agent-reach** ([Panniantong/agent-reach](https://github.com/Panniantong/agent-reach)) — fetch router for web research (13 platforms incl. Bilibili/Xiaohongshu; `agent-reach doctor` picks the backend). Complements `last30days` (recency synthesis, not fetch) — both optional, confirmed, best-effort; see `skills/stelow-workflow-orchestrator/references/cli-tools/web-research.md`. Fallback: host search.

All optional — workflow runs without them. `./install.sh` offers install (default Y).

## Token Efficiency

See `skills/stelow-workflow-orchestrator/references/cli-tools/README.md` for the
per-tool references:
- Batch multi-symbol cymbal lookups (`show X Y Z`)
- Batch agent_browser extractions (`snapshot` + batch `get text`)
- Output truncation with `offset/limit` instead of full `read`

Skills are cache-friendly by construction, not by markup. The provider places the
prompt-cache breakpoints; a skill's contribution is being **byte-identical**
between runs. Two rules follow: the generated block stays last in every
`SKILL.md`, so a `stages.yaml` change never shifts the text above it, and nothing
that varies per run (dates, sha, ids) goes above the `CACHE BOUNDARY` line in the
orchestrator. That comment is a note for whoever edits the file — it does not
control caching, and no other skill needs one.

## Detailed references

- [docs/agents-md-refs/differentiators.md](docs/agents-md-refs/differentiators.md) — what makes this workflow different; key principles. Read when the user asks "why this approach?" or when designing a new stage.
- [architecture.md](architecture.md) — module layout, data flow, state model. Read when extending the repo or adding a skill.
- [docs/agents-md-refs/source-of-truth.md](docs/agents-md-refs/source-of-truth.md) — skills and distribution model. Read when adding a skill or discussing packaging.
- [docs/agents-md-refs/workflow-integration.md](docs/agents-md-refs/workflow-integration.md) — how to trigger the workflow, repo/license metadata. Read on first user interaction in a fresh project.
- [docs/workflow-reference.md](docs/workflow-reference.md) — the host-agnostic obligations file install.sh copies to `~/.agents/workflow.md`. Read before changing it: it carries a `version:` and is installed by copy, so edits here are what users receive.
