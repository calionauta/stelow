# stelow — Architecture

**Skills-only, host-agnostic.** The product is 34 portable agentskills-compatible
skills plus one optional obligations reference. There is **no extension host code,
no compiled plugin, no state machine, and no per-host adapter** in the repo.

Every skill is a Markdown file that any agent able to read
`~/.agents/skills/<name>/SKILL.md` (the agentskills.io standard) can use. There
is no entry point, no orchestrator, and nothing that runs another skill. The
skills share vocabulary and artifact conventions; they do not share a control
plane.

## Top-level layout

| Path | Purpose |
|------|---------|
| `skills/` | The library: one directory per skill, each self-contained. `SKILL.md` + `references/` + optional `schemas/`-referenced artifacts. |
| `skills/stelow-workflow-<method>/` | 13 methods for doing a piece of work: shaping, critiquing, comparing alternatives, planning, execution, audit. |
| `skills/stelow-product-<area>/` | 21 product strategy playbooks + domain tactics (reference-only). |
| `references/cli-tools/` | Single source for shared tool references. Skills link it by relative path — no copies, no sync step. |
| `docs/workflow-reference.md` | The portable obligations file. Installed to `~/.agents/workflow.md`, with its UI vocabulary `workflow-ui.md` beside it. Names no phases and runs nothing. |
| `install.sh` | Installer. Flattens `skills/*` into `~/.agents/skills/`, copies `references/` to `~/.agents/references/`, prunes retired/orphaned skills, offers optional tooling (cymbal, sem, ctx7), copies the obligations file. |
| `schemas/` | Json schemas for artifacts a skill can produce (breadboard, scope batch, critique, verification). Published contracts, not runtime state. |
| `scripts/` | Repo-side tooling only: rendering, checks, site build. Not part of the installed surface. |
| `tests/` | Vitest suite (`unit/`, `integration/`, `skills/`, `artifacts/`) — skill content quality, artifact schemas, repo contracts. |
| `docs/agents-md-refs/` | Agent reference notes that describe how a host wires the skills. |
| `references/` | Canonical shared docs: `host-levers.md` (per-harness recipes). Host integration contract: `HOSTING.md` (root). |

## How the skills relate

There is no stage model. Artifacts are the only thing that connects one skill's
output to another's input, and you decide when to carry one across:

- **Shape** produces a proposal with IN/OUT boundaries.
- **Critique** skills read a proposal, plan, interface, or diff and name gaps.
- **Alternative** skills compare directions and record a disposition.
- **Planning** turns a decision into typed delivery scopes under `.stelow/`.
- **Execution and audit** skills check what shipped against acceptance criteria.

A skill that needs another skill's output says so in its own body: an artifact
path, and what it expects to find there. Nothing enforces the order — a skill
that receives nothing useful says so and asks for the missing artifact.

### Artifacts

`.stelow/{date}/{dir}/` is a place to put artifacts, not a state machine. A
skill writes what it produces there (`specs/`, `interfaces/`, `plans/`,
`critiques/`, `execution/`, `verification/`) and reads what it needs from
somewhere already on disk. There is no index file and no `status` command:
`ls` is the index.

### The interface map

`interfaces/breadboard.json` is the structured form of a chosen interface:
places (`P1`), UI affordances (`U1`), code affordances (`N1`), data stores
(`S1`), and the wiring between them — `wiresOut` for control flow, `returnsTo`
for data flow. The contract is `schemas/breadboard.json`; the writing rules are
in the interface skills' references.

It is the source of truth for the interface's shape, and the prose in
`selected-interface.md` is its commentary — the map is the truth, the text
explains it.

`scripts/render-diagram.mjs` projects the map into Mermaid and then into views:
a self-contained HTML file (inline SVG, zoom, CSS-variable theme, no external
request) and a markdown reading view. It reads its verdict from
`scripts/check-breadboard.py` — never a second opinion — and refuses to draw a
map with errors, because a view of a broken map presents a hole as a decision.

Both are repo-side tooling, not part of the installed skill surface: a host
without them loses the diagram, and the map still stands.

## Portability rules

- Zero npm-dependency runtime: skills are Markdown. No compile step at install
  time.
- Skills never call host-native tool names directly without a documented
  fallback; `references/cli-tools/*.md` document the canonical shapes and the
  universal fallback — hosts wrap them or the agent falls back.
- Distribution is Git/GitHub only (no `npm publish`). Version lives in
  `package.json` and is pinned by the SW-034 trailer contract, enforced by
  `scripts/check-version-coherence.sh`.
- No skill depends on another skill's *existence at a path* for correctness;
  it depends on artifacts a person or an agent produced.

## How to extend

- **New skill** → add `skills/stelow-workflow-<name>/SKILL.md` (a method) or
  `skills/stelow-product-<name>/SKILL.md` (product strategy / domain library)
  with `metadata.category` matching the prefix (`workflow` / `product`). Keep
  the README and `skills-lock.json` counts consistent — the contract tests pin
  them to disk.
- **New artifact shape** → add a schema under `schemas/` and have the skill
  reference the path.
- **New host** → no code required. Ensure the host can read agentskills.io
  skill directories. Host levers are documented in `references/host-levers.md`.
