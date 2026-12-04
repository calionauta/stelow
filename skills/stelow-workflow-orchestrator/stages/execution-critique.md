## Execution Critique

> **Part of stelow** — See [`SKILL.md`](../SKILL.md) for stage sequence.
> **Tool Restrictions:** See `stages.yaml` for blocked/allowed tools.

Delegates to standalone skill `stelow-workflow-execution-critique`:

**Which audit does this route need?** Decide from `state.md` intent before
reading any input — the `investigate` track has no implementation to critique:

| Intent | Audit | Source of truth |
|---|---|---|
| `feature`, `new-product`, `bugfix`, `refactor` | **Workflow audit** (steps 1–4 below) | `spec-tech_v{N}.md` scopes + verification evidence |
| `investigate` | **Context audit** — pass the investigation directory/URL as input | what the investigation produced (findings, evidence, recommendation) |

On the `investigate` track there is no `spec-tech`, no verification run and no
code diff, so steps 1–3 below have nothing to read: passing a missing
`spec-tech_v*.md` is how the new-product audit reports every criterion as failed
against work that was never in scope. Use the Context mode (`dir/URL` source of
truth), evaluate what the investigation actually delivered, and skip the
implementation criteria rather than marking them unmet. The `audit-trail
build --strict` receipt still runs — it is the deterministic record that the
audit happened.

For implementation routes:

1. Read the `stelow-workflow-execution-critique` skill for full instructions
2. Pass path to the most recent `spec-tech_v{N}.md` as input (find by glob:
   `.stelow/{YYYY-MM-DD}/{_dir}/plans/spec-tech_v*.md`, pick highest N)
3. Pass verification evidence when present:
   - test-suite output
   - code-review output
   - UI audit output from `stelow-workflow-ux-critique`
   - optional code-quality-review output at `.stelow/{YYYY-MM-DD}/{_dir}/verification/code-quality-review.md`
4. The skill runs all 11 criteria against the tech plan and implementation evidence

**Post-verification placement:** this stage runs after Verification and the
conditional Code Quality Review. If `code-quality-review.md` exists, the audit
must inspect its findings and convert unresolved P0/P1 gaps into the gap
registry or lessons learned.

**Audit Trail generation:** After the execution critique completes (all 11
criteria evaluated, gap registry classified, lessons saved), generate the
portable trail unconditionally:

```bash
scripts/stelow audit-trail build --strict
scripts/stelow audit-trail check --strict
```

The CLI owns the format and validates freshness against `state.md`, the
registered artifacts, and the repository snapshot (Git root, `HEAD`, the
tracked worktree diff except its own receipt, and the non-ignored untracked
manifest) — so the receipt covers the code as it stands, not just the last
commit. Ignored output is covered only when registered as an artifact. Do not hand-write
`audit-trail.md` or ask for permission to create it: it is the mandatory,
deterministic receipt of a completed audit.

Every durable output the audit produced must be registered in `state.md` first. The
CLI never digests its own output, so `audit-trail.md` itself stays out of the
manifest — but any *other* unregistered workflow file is invisible to the
receipt, and a host that completes through `--strict` will refuse until it is
registered. Registering it is the fix; do not reword the manifest. The refusal
names the move: **advancing the stage** rebuilds the manifest from every file
under the state dir, so the next `stelow advance` registers every listed file as
an artifact of the stage being left. On a stage that ends its route (the
`investigate` route ends at `audit`) there is no advance to take, so the
manifest itself is the exit: add the file to `artifacts:` in `state.md`, the
same block an advance would have rebuilt. A file that is not a deliverable
belongs outside the state dir.

**Standalone usage:** This skill can be invoked outside the workflow
by calling `stelow-workflow-execution-critique` with any path, URL, or no input.
Audit trail generation is skipped in standalone mode (no workflow directory).
