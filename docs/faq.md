# FAQ

**Do I need bb to use Stelow?**
No. The skills are plain Markdown and run anywhere an agent can read
`~/.agents/skills/<name>/SKILL.md`. bb adds a visual layer (board, inbox,
questions, presets) — see [overview.md](overview.md).

**Which path should I pick?**
Pick bb if you want visual review, a quiet inbox instead of chat pings, and
GitHub issue automation. Pick skills-only if you already live in another agent.

**Is this a workflow that runs me through stages?**
No. There is no stage machine, no state to advance, and no `status` command.
You pick a skill, use it for one piece of work, and put it down. `docs/overview.md`
frames the two separable parts.

**Who decides the quality and exploration settings?**
You do, when a skill asks. Nothing widens them behind your back and nothing
skips a check you asked for. Quality gates such as build/test/lint/typecheck
are never traded away.

**Does the AI estimate the work?**
No. The settings are constraints you declare ("how much may this consider?");
a shaping skill only checks fit (`fits` / `cuts_needed` / `reshape`) and
proposes cuts. There is no estimation step to be overconfident about.

**What happens when the agent needs me?**
It opens a structured question and waits — in bb as a form on the card, on
other hosts via the `ask` protocol. Unanswered questions stay answerable;
the agent does not guess ahead.

**Is parallel work safe?**
Sequential is the default and stays safe by construction. Parallel
dispatch is opt-in with file locks plus a post-hoc overlap audit, and any
overlap routes to you (merge, re-run, or rework). See
[scopes-tasks-records.md](scopes-tasks-records.md).

**Does it work on brownfield codebases?**
Yes, with a caveat: Tech Preview and Feature Recon surface architecture
and constraints before shaping, but a codebase with years of undocumented
conventions will still surprise the agent. Greenfield is the home turf.

**Where do artifacts go?**
`.stelow/{date}/{dir}/` holds what the skills produce — specs, interfaces,
plans, critiques, execution and verification records. There is no index file
and no tracker to keep in sync: `ls` is the index. Delete the directory and
you have deleted only artifacts.

**Can I turn off the GitHub automation?**
Yes: `STELOW_GITHUB_ISSUES=0` on the host disables the scheduler, its
RPCs, and the panel button without touching anything else.

**Is the API stable?**
No — pre-1.0 (`0.x`). Skills and their contracts may change incompatibly
before `1.0.0`. See [status.md](status.md).

**Who reviews the reviewers?**
Critique skills use fresh-context reviewers (same model, clean session),
never the worker reviewing its own output in place.
