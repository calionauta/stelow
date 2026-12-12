# Getting started

Pick one path. Both run the same workflow; they differ only in surface.

## Path A — bb desktop + plugin (recommended)

Requirements: bb desktop ≥ 0.43, a coding-agent CLI installed and
authenticated (bb drives the CLI you already have — it does not replace it),
and a normal bb project backed by a local workspace source. The plugin
vendors all 32 skills, so there is no separate skills install step.

```bash
curl -fsSL https://calionauta.github.io/stelow/install.sh | bash
```

Or from a shell:

```bash
bb plugin install stelow
```

Or in bb: Extensions → Plugins → marketplace, install Stelow. Full
instructions: [plugin/install-bb.md](plugin/install-bb.md).

Then:

1. Open **Stelow** in bb's left navigation and select a project with Stelow
   state.
2. Choose **run knobs** (quality, exploration) and **Review mode** (default Auto) —
   labeled *Quality*, *Exploration* and *Pause for my review* on the board —
   enter a product request in the composer, and submit. The card is created
   in Triage and the agent begins there.
3. When the agent needs a decision, a structured question appears — answer
   in the form, in the thread, or from the card. The agent waits instead of
   guessing.
4. Approve each gate only after review; the plugin records the portable
   receipt.

## Path B — skills-only (any Agent Skills-compatible host)

Install the skills into `~/.agents/skills/` — either:

```bash
git clone https://github.com/calionauta/stelow.git
cd stelow
./install.sh
```

```bash
npx skills add calionauta/stelow -g
```

`./install.sh` variants: `--minimal` (skills only, no optional tooling),
`update` (re-copy + prune retired), `remove`, `--help`. Non-interactive CI:
`ASSUME_YES=1 ./install.sh`. The installer never modifies your
`AGENTS.md` / `CLAUDE.md`.

Then, in any compatible agent, point it at one skill:

```text
Read ~/.agents/skills/stelow-workflow-shape-up/SKILL.md and shape this idea.
```

There is no entry command, no status to poll, and no workflow to start. Swap the
skill name for whatever the work calls for — `docs/skills.md` lists all 34.

Advanced installer options (`--minimal`, `update`, `remove`,
non-interactive CI, third-party skill registry, why Git-based
distribution): [INSTALLATION.md](INSTALLATION.md).

Every skill works on every compatible host — there is no host command registry
and nothing to install beyond the files. When a skill needs a decision from you
it asks explicitly; a review step without a native review UI falls back to a
portable approval receipt under `.stelow/approvals/`.

## Path C — Multica workspace (the flow on a real board)

A tracker gives you what a chat cannot: a durable timeline per idea and agents
attached to columns. Install stelow's skills onto a
[Multica](https://multica.ai) workspace with
[`stelow-host-multica`](https://github.com/calionauta/stelow-host-multica):

```bash
git clone https://github.com/calionauta/stelow-host-multica.git
cd stelow-host-multica
cp config/host.json config/host.local.json   # gitignored: your workspace ids
python3 bin/stelow-host plan                 # what would change; no writes
python3 bin/stelow-host apply                # converge
python3 bin/stelow-host verify               # exit 1 on drift
```

What lands there is two agents, each carrying one family of skills — the 21
`stelow-product-*` ones and the 14 `stelow-workflow-*` ones — plus the skills
themselves, imported at a pinned commit. `config/install.json` says which agent
carries what, and `verify` treats a skill the config no longer names as drift.

The board is yours. The installer deliberately does not write columns, gates or
hand-offs: those are your team's, and a copy of them in a provisioning script is
what breaks when Stelow changes. Prerequisites, exit codes and the pin rule are in
that repository's `AGENTS.md`.

## Check it worked

```bash
ls ~/.agents/skills/stelow-*            # Path B: the 34 skills are installed
ls .stelow/                             # artifacts produced so far, if any
bb stelow status --project <id>         # Path A equivalent
python3 bin/stelow-host verify          # Path C: skills + agents still match the pin
```

Nothing reports a stage, because nothing tracks one. If `.stelow/` is empty, no
skill has written an artifact yet.

## Common problems

| Symptom | Likely cause |
|---|---|
| Skills not picked up after install | Agent reads another skills directory, not `~/.agents/skills/` (agentskills.io standard) |
| Worker asks the same question twice | A previous ask timed out before persisting; answer once, the worker re-asks per protocol |
| Optional tooling missing (cymbal, sem, ctx7) | All optional with documented fallbacks; every skill runs without them |
