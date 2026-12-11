# Host Levers

How a host activates and supports the stelow skills. Nothing is auto-triggered:
a skill is used when the agent decides it applies, the same way any other
Agent Skills skill is used.

## What a host needs to provide

| Lever | What the host does |
|---|---|
| Skill discovery | Puts `skills/stelow-*` where its agent looks for skills (see `docs/INSTALLATION.md`). Description matching does the rest. |
| Explicit invocation | Where description matching is unreliable, let the user name a skill directly. That is a host feature, not a stelow protocol. |
| Subagent spawning | Passes the skill's Markdown in the task, because subagents do not inherit skills automatically. |
| Artifact location | Lets the agent write where the skill says: `.stelow/{date}/{dirHash}/` by convention, or any directory the user names. |
| Human decisions | Surfaces the question the skill asks and returns the answer. Nothing decides on the human's behalf. |

## Per-harness notes

### bb (via bb-plugin-stelow) — reference implementation

- The plugin vendors every stelow skill and auto-syncs them from this repo;
  `HOSTING.md` at the repo root is the contract.
- Opening **Stelow** in bb's navigation and creating a card starts a worker
  thread. The board and inbox are the plugin's own projection — they are not
  part of this repo.
- The worker picks the skills it needs. Whatever ordering or persistence the
  board requires is the plugin's business; no skill in this repo assumes it.

### Claude Code

```bash
# Skills are discovered from the directory Claude Code reads.
cp -r skills/stelow-* ~/.claude/skills/
# Then just do the work: "critique this plan" reaches plan-critique.
```

### Cursor

Point the agent at the skill directory, or reference a skill path in Composer
or Agent mode. Env vars are not propagated mid-session, so if a skill needs a
value, read it from a file instead.

### OpenCode (Zen)

Skills are loaded from the configured skills directory. Env vars set in a
parent shell need an explicit inline prefix: `FOO=1 opencode`.

### Codex CLI (OpenAI)

No skill registry: inline the skill's Markdown in the task prompt.

### Gemini CLI (Google)

Uses the Agent Skills directory convention (`.agents/skills/`).

### Goose (ossHAI/goose)

The registry is file-based; symlink the skills directory into
`~/.goose/skills/`.

## Subagent pattern: echo-validation

```
When spawning a subagent for one skill:
1. Include the full skill markdown as the first turn of the subagent task.
2. State the output shape you expect back — the skill's own Output section.
3. Validate the reply against that shape before you use it.
4. If the reply is missing or malformed, re-run rather than guessing.
```

This pattern is harness-agnostic. Nothing is handed off automatically: the
parent decides what runs next.

## Known failure modes by harness

| Harness | Known gap | Mitigation |
|---|---|---|
| Claude Code | No native subagent skill passing | Echo-validation in prompt |
| Cursor | Env vars not propagated mid-session | Start a new Composer session |
| OpenCode | Env vars from a parent shell need an explicit prefix | Pass them inline |
| Codex CLI | No skill registry | Inline skill markdown in task prompt |
| Gemini CLI | Skill directory convention unclear | Use `.agents/skills/` (Agent Skills standard) |
| Goose | Skill registry is file-based | Symlink the skills directory into `~/.goose/skills/` |

## Smoke test

To verify skill discovery works on a new harness:

```bash
cd /path/to/project
<harness-cli> "list the skills you can see whose name starts with stelow-, and quote the description of one"
# Expected: the harness lists the installed stelow skills and quotes one description
# If it fails: check the skills directory the harness reads (see docs/INSTALLATION.md)
```

## Changelog

- **Skills-only:** the marker protocol (`STELOW_WORKFLOW` / `STELOW_STATE`) and
  the entry/router hand-off were removed with the stage machine. A host no
  longer activates anything; it exposes skills and the agent chooses.
