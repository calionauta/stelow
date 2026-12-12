# Hosting stelow

stelow is **skills + one CLI**. There is no host adapter code in this repo —
any host that meets the contract below can run it, wrap it, or build a visual
layer on top (like [bb-plugin-stelow](https://github.com/calionauta/bb-plugin-stelow)).

## What a host provides

| Capability | Required? | Notes |
|---|---|---|
| Skill directories (`~/.agents/skills/<name>/SKILL.md`, agentskills.io) | ✅ | How workers load the 34 skills |
| Delegate/subagent capability (any tier: acceptance-native, isolated, headless, generic — see `references/cli-tools/subagents.md`) | ✅ | At minimum the generic tier (same-session + files) |
| Skill discovery (nothing is auto-loaded; the agent chooses) | ✅ | Per-harness notes: `references/host-levers.md` |
| Scheduler / inbox surface | ❌ optional | Host-owned (background tasks, cron, autopilot). The bb plugin is the reference implementation |
| Native review UI for `visual_review` | ❌ optional | Fallback is portable approval receipts under `.stelow/approvals/` |
| **Waiting marker + nudge** | ✅ if work can wait on a person | A waiting card must be distinguishable from a dead one *without reading it*, and must come back on its own. Status, label, field — whatever the host has |
| **Board reader** | ✅ | Enumerate cards, their statuses, what is running, and what happened: the input to stall detection, back-edge counting and artifact counting |
| **Zero-cost checkup** | ✅ if the host is a tracker | A timer that reads state and starts no work, so noticing costs no model calls. Rotate its log; count failures |
| **Container cardinality** | ✅ to know | How many flows can one container hold? One binds one flow (per-repo project), some allow per-card flows, some have no container. See blueprint §16 |

## What a host consumes (the contract)

1. **Skills content** — 13 `stelow-workflow-*` (methods) + 21
   `stelow-product-*` (reference playbooks). Vendor them, sync them from this
   repo's `main`, or install via `npx skills add calionauta/stelow -g`.
   Per-strategy output contracts live in `product-strategies.json`
   (id → skill → `single`/`variant`/`composite` + substeps); translate the
   presentation (labels, icons, picker copy) to your host, never fork the
   contracts.
2. **Approval receipts** — `.stelow/approvals/{dirHash}/<name>-approved.md`.
   A receipt is evidence of an approval the human gave, never a state
   transition and never something a host may manufacture.
3. **Artifacts** — `.stelow/{date}/{dir}/` holds what skills produce
   (`specs/`, `interfaces/`, `plans/`, `critiques/`, `execution/`,
   `verification/`). There is no index file to keep in sync: a host reads the
   directory, and `ls` is the index.
4. **Tool vocabulary** — `ask_user_question`, `visual_review`, `subagent`,
   `read`, `write`, `edit`, `bash`, `grep`, `ls`, `agent_browser`. Skills never
   name host-native tools directly in prose; each tool's canonical shape and
   universal fallback live in `references/cli-tools/<tool>.md`.
5. **Nothing to advance.** A host may run one skill at a time and let its own
   scheduler decide what comes next. There is no `status`, no `advance`, no
   stage to poll, and no state file a host must own.

## Vocabulary: artifact shapes are normative, presentation is mapped

Artifact shapes and field names belong to the core and are **normative**.
Visible strings belong to the host and **may differ per surface** (board,
CLI, chat prompts) — but every host publishes the 1:1 mapping, and what
gets written to an artifact always uses the canonical spelling.

| Concept | Artifact field (canonical) | Meaning (do not reframe) | bb label (reference mapping) |
|---|---|---|---|
| **Scope budget** | `scope_fit: fits\|cuts_needed\|reshape` | Whether the shaped proposal fits the declared boundaries — **never a time/effort estimate** | Planning depth |

Rules for hosts:

1. Artifact values use canonical spellings. A surface that shows anything else
   maps back on write.
2. Never present a scope budget as an estimate of time or effort — in any
   language, on any surface. It is a constraint declared before shaping.

## Adding a new host

No code is required in this repo. An agent that reads agentskills.io skill
directories can use the skills today; a visual host wraps the contract
above (board/inbox/CLI) the way `bb-plugin-stelow` does.

Downstream freshness is the consumer's job: poll `GET
/repos/calionauta/stelow/releases` (or the pinned `main` commit) on your
own schedule — daily is plenty, methodology changes gradually — and open
your own sync PR when the pin moves. This repo sends no per-consumer
notifications and holds no downstream secrets: push-model fan-out needs
one secret and one workflow file per consumer and does not scale past
the first one.

## Reference implementations

Two, from opposite ends of the spectrum — read the one shaped like your host.

**`bb-plugin-stelow`** is the visual one: a board, an inbox, worker threads and a
card per idea, on top of the host's own agent runtime. It vendors all 34 skills and
auto-syncs them from this repo (see
[host-plugin-blueprint](docs/host-plugin-blueprint.md), the build guide extracted
from it: lifecycle, explicit completion, inbox, ask/answer protocol, host-served
playbook, sync recipe, UI patterns). Its `workflow-contracts` test pins the shared
surface (skill inventory, board order) — the executable version of this contract.

**`stelow-host-multica`** is the tracker one: an installer, not a plugin, for
[Multica](https://multica.ai). It imports the skills at a pinned commit, creates
two agents — one carrying the 21 product skills, one carrying the 14 workflow
skills — and reports drift with `verify`. It deliberately leaves the board alone:
columns, gates and hand-offs belong to the team that works them, and a copy of
them in a provisioning script is what breaks when Stelow changes. Worth reading
for what a tracker forces that a plugin never had to answer: whether an agent
knows which skill applies is a property of its instructions, not of the column it
sits on.
