# On Multica (stelow's skills on a tracker)

[Multica](https://multica.ai) is an issue tracker with agents attached to status
columns: a card moves, an agent runs, the card keeps the artifact and the
timeline. Stelow reaches it as **skills**: the method is a set of `SKILL.md`
references, and an agent that has them can be pointed at a card.

The installer is a separate repository,
[`calionauta/stelow-host-multica`](https://github.com/calionauta/stelow-host-multica).
It ships no runtime and no UI: every write is a `multica` CLI call, and
`plan` prints them before anything happens.

## What it installs, and what it does not

| it does | it does not |
|---|---|
| imports the skills at a pinned commit, idempotently | choose your columns or write your board |
| creates the agents and gives each the skills its config names | run an agent, or a card |
| reports drift: `verify` exits 1 and names what changed | keep a copy of the methodology |

It used to build the board too — three workflows, a column per stage, gates and
hand-offs. That was a copy of a state machine that this repository deleted, and a
copy is what breaks when upstream moves. A board is your team's; a skill is what
Stelow actually guarantees.

## Install

```bash
git clone https://github.com/calionauta/stelow-host-multica.git
cd stelow-host-multica
cp config/host.json config/host.local.json   # gitignored: your workspace ids
python3 bin/stelow-host plan                 # what would change; no writes
python3 bin/stelow-host apply                # converge
python3 bin/stelow-host verify               # exit 1 on drift
```

Two agents arrive by default, each carrying one family of skills — the 21
`stelow-product-*` ones and the 14 `stelow-workflow-*` ones. Which agent carries
which is `config/install.json`, and an agent carrying a skill that is no longer
named there loses it on the next `apply`.

Prerequisites, exit codes and the pin rule are in that repository's `AGENTS.md`.

## What a tracker forces that a plugin never had to answer

- **A status key cannot carry a menu.** Whether a column's agent knows which skill
  applies is a property of the agent's instructions, not of the column, so the
  skills have to be installed rather than pointed at.
- **A card that waits with nothing saying so is the failure mode.** A parked card
  and a healthy one look identical from the outside; the answer is a timeline
  entry every time, which is why the installer leaves the board to you.

## Limits

The gates are still a person's: a tracker does not move a card by itself, and the
agents it runs are yours to configure. An agent with the skills and no instructions
will improvise — that is why `config/install.json` names an instructions file per
agent, and why `verify` treats a dropped skill as drift.
