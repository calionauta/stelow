# Scope Initialization (sync `wf.scopes[]` from spec-tech)

> Before executing scopes, `wf.scopes[]` must be populated from the latest
> `spec-tech.md`. Run the canonical subcommand — do not hand-parse:

```bash
scripts/stelow sync-scopes [--name <workflow>] [--json]
# inside bb: use the plugin's wrapped equivalent
```

With `STELOW_STATEDIR` pointing at the workflow's state dir, no `--name` is
needed. Exit 0 covers both "synced N scopes" and the idempotent no-ops
(already in sync, no spec-tech file, no `[SCOPE-N]` blocks, unreadable
tracking) — existing state is never replaced with an empty scope list.
Writes are atomic (tempfile + rename). Unknown flags exit 2.

## Contract

- Reads `$ROOT/stelow.json` and selects the workflow by `--name`, by
  `STELOW_STATEDIR` dirHash, or (single in-progress workflow) by default.
  Ambiguous selection without `--name` is a usage error (exit 2).
- Derives `.stelow/{date}/{dirHash}/plans/` from the workflow (`created`
  timestamp; today UTC when it is missing or unusable).
- Selects the lexicographically latest `spec-tech_*.md` file.
- Skips when non-empty `scopes[]` already records that filename
  (`wf.specTechFile`); re-syncs when a newer filename appears. The skip still
  re-reads the file: an edit to a scope's Tasks table is picked up as
  `declaredTasks` (and a stale `parallelBatch` refreshed) without a new
  filename.
- Parses `[SCOPE-N]` blocks into
  `{ id, type, name, blockedBy, targetFiles, maxIterations, status: 'pending', declaredTasks }`:
  - `id`: `scope-N`; `name`: header remainder
  - `type`: `[TYPE]` line, lowercased (default `feature`)
  - `blockedBy`: `SCOPE-N` references on the `Dependencies:` line
  - `targetFiles`: `- ` items under `[TARGET_FILES]`
  - `maxIterations`: `[MAX_ITERATIONS]` integer (default 3)
  - `declaredTasks`: the rows of the scope's `| # | Task | ... |` table, as
    `[{id, name}]` and statusless. The `id` is the row's first cell as written
    (`3.1`, `T1`, `A-2`), so a plan in another id dialect still declares its
    rows; a first cell that is not a plain token is not a task row, and rows
    skipped that way are named in a stderr warning rather than dropped quietly.
    A projection of the plan, never a record of work: a declared row is not in
    `tasks` until a worker claims it with `stelow scope seed-tasks`, and
    `stelow scope done` refuses while a declared id has no claimed task. A scope
    with no such table declares nothing.

## Runtime-state matrix

| Input state | Result |
|---|---|
| Empty `wf.scopes[]`, latest `spec-tech_v1.md` present | Parse and populate; set `wf.specTechFile` |
| Populated scopes and `wf.specTechFile === latest` | Exit 0; re-derive `wf.parallelBatch` and each scope's `declaredTasks` and rewrite the tracking file when either changed — this is what makes an in-place edit of the plan's Tasks table reach the tracker |
| Populated scopes and a newer latest filename | Parse and replace the entire array |
| No `spec-tech_*.md` | Exit 0 with a stderr warning; preserve tracking |
| No `[SCOPE-N]` blocks | Exit 0 with a stderr warning; preserve scopes and version |
| Multiple versions | Use the lexicographically latest filename |
| Unusable `wf.created` | Look under today's UTC date |
| Malformed `stelow.json` | Exit 0 with a stderr warning; preserve the bytes |
