## Strategic Context (optional)

> **Part of stelow** — See [`SKILL.md`](../SKILL.md) for stage sequence, safety rules, and capability reference.
> **Tool Restrictions:** See `stages.yaml` for blocked/allowed tools in this stage.

**After Setup**, the flow enters Strategic Context to enrich planning with optional context.
The LLM checks if the user should be offered strategic analysis and/or domain libraries.

**Prerequisites:** Run knobs (quality, exploration) and Review Mode (Auto / Product Spec Gate / Product Spec + Interface Gates / Product Spec + Interface + Scopes / Product Spec + Interface + Tech Review / Product Spec + Interface + Tech Review + Code Diff) must already be declared in `setup:15` (knobs) and `setup:16` (Review Mode), then stored in `stelow.json#workflows[].config`.

### context:5 — Quality & Review Mode Gate (auto-skip / reduced)

Before executing `context:10` or `context:20`, check the declared quality and review mode.

**Canonical values:**
- Quality: `production` (Recommended) | `experimental`
- Review Mode: `Auto` | `Product Spec Gate` | `Product Spec + Interface Gates` | `Product Spec + Interface + Scopes` | `Product Spec + Interface + Tech Review` | `Product Spec + Interface + Tech Review + Code Diff`

**Intent pre-check (runs before the matrix below):** read `state.md` intent first.
- If intent is `investigate`: **skip the matrix entirely — do no strategic work.** That
  route (`triage → select → setup → context → audit`) is exploratory by definition
  and has no Shape, Scope or Planning downstream, so the 5 strategic approaches and
  the 8 domain libraries have no consumer. Deliver the investigation itself
  (questions answered, evidence gathered, recommendation) as the artifact the
  closing `audit` evaluates, and log what was skipped plus why to `session.log`.
  Running the full ask here is the most expensive way to serve a track whose whole
  point is to stop at the audit.
- If intent is `refactor` or `bugfix` AND the request carries no product/domain signals (none of the `context:20` signal phrases, no pricing/growth/trust/marketplace/discovery language) AND the baseline is verifiable (typecheck, lint, and tests runnable in the workspace): **Reduced ask** regardless of quality — present the 5 strategic approaches as opt-in with the one-line rationale "refactor/bugfix with a verifiable baseline — strategic analyses are usually overhead here", no automatic parallel subagents. Log the rationale to `session.log`.
- Otherwise: fall through to the quality/mode matrix below.

**Gate matrix** (a decision table — the FIRST matching row wins):

<!-- stelow:policy:begin -->
| Condition | Review Mode | `context:10` (Strategic Approaches — 5 options) | `context:20` (Domain Libraries — 8 options) |
|---|---|---|---|---|
| `quality` is `experimental` or `exploration_count` is `1` | `Auto` | **Skip** entire Context stage → go directly to `shape:10` | **Skip** (not reached) |
| `quality` is `experimental` | any | **Reduced ask**: present all 5 strategic approaches, but mark execution as opt-in per approach (no automatic parallel subagents) | **Reference-only**: detect domain signals and load the 8 libraries as passive context for Shape/Scope; do not execute subagents per library |
| `quality` is `production` | any | **Full ask** (current behavior): present all 5, execute selected in parallel, consolidate into `strategic-insights.md` | **Full detect + execute**: 1..N of the 8 libraries via parallel subagents, inject into Shape/Scope/Interface |
<!-- stelow:policy:end -->

**Skip log (when `experimental` + `Auto`):**

The LLM surfaces this message in the chat output (visible to the user) AND in the per-session log file under `.stelow/{date}/{dir}/session.log`:

```
echo "Experimental quality + Auto review mode detected — skipping Context per context:5 policy"
echo "Proceeding directly to shape:10"
```

**Reference-only library handling (when `experimental` + non-Auto):** Detected domain libraries are recorded in `spec-product.md` frontmatter as `domains_detected: [pricing, marketplace]` (single source of truth — canonical for subagent `reads`). They are NOT executed as subagents and no `strategic-insights.md` is produced. The downstream Shape/Scope/Interface/Planning stages load the listed libraries as passive context (their `SKILL.md` files are referenced on demand). A `## Domain Signals` body section is allowed for human-readable rationale but is not the canonical input for subagents.

**Why this gate exists:** Quality controls rigor, Mode controls oversight. For experimental work under Auto mode, strategic analysis and domain library execution are overhead that defeats the purpose of the probe. The five Strategic Approaches and eight Domain Libraries remain available — only the *execution* is gated, not the *availability*.

### context:10 — Strategic Exploration (always ask unless gated by `context:5`)

**ALWAYS ask** — use **Pattern 1** from `ask-patterns.md` for the question format.
**ALSO read** the "Strategic Approaches" table in the main `SKILL.md` for the full approach list with skill names and outputs.

> **⚠️ Multi-Select Rule:** When using `multiSelect: true`, DO NOT include "None", "Skip", or similar meta-options. User can select nothing to skip.

**If user selects one or more approaches:**
1. Read `../references/strategic-exploration.md` for each approach's details
2. (Unless `context:5` reduced this to opt-in.) Execute the selected ones **in parallel** using the subagents tool (see `../references/cli-tools/subagents.md`):
3. Consolidate into `strategic-insights.md`
4. Incorporate outputs as Shaping input

**If nothing selected (No strategic analysis):** proceed directly to Domain Context Detection (`:20`).

### context:20 — Domain Context Detection (conditional)

**After Strategic Exploration (`:10`)**, the LLM analyzes the user's original request for **domain signals**:

| User Input Signal | Domain | Skill |
|---|---|---|
| "price", "pricing", "how much to charge", "subscription" | Pricing | `stelow-product-pricing` |
| "launch", "promotion", "black friday", "coupon", "discount" | Promotions | `stelow-product-promotions` |
| "ad", "ads", "facebook ads", "google ads", "paid traffic" | Ads | `stelow-product-ads` |
| "trust", "guarantee", "social proof", "credibility" | Trust | `stelow-product-trust-building` |
| "business model", "revenue", "monetize", "make money" | Business Models | `stelow-product-business-models` |
| "open source", "community edition" | Open Source | `stelow-product-open-source` |
| "product health", "product metrics", "addiction", "wellbeing" | Health | `stelow-product-health` |
| "marketplace", "marketplace supply", "marketplace demand" | Marketplace | `stelow-product-marketplace-playbook` |

**Two detection modes:**

**Mode A — Purely domain-specific request** (user asks only about a domain topic):
The user's request is exclusively about one of these domains (e.g., "help me define a pricing strategy").
→ Route directly to the detected skill. Do NOT proceed to Shaping.
→ The user can always choose to continue to Shaping afterwards.

**Mode B — General product request with domain overlap** (user asks for product planning but mentions domains):
The user wants full product planning but the input also contains domain signals.
→ Offer domain libraries as **complementary context** using the ask tool (see `../references/cli-tools/ask.md`), referencing patterns from `ask-patterns.md`:

```
ask tool: multiSelect question with detected domain options
```

**If user selects libraries:**
1. Load the selected skill(s) content as additional context
2. Proceed to Shaping with domain context enriched
3. **Persist detected domains** to `stelow.json#workflows[].config.domains_detected` (single source of truth — consumed by the shaping stage's frontmatter generator and by all subagents via `reads: [spec-product.md]`):

```bash
if [ -n "{selected_domains_json}" ] && [ -f "stelow.json" ]; then
  # Update Workflow.config.domains_detected in stelow.json
  node -e "
const fs = require('fs');
const t = JSON.parse(fs.readFileSync('stelow.json', 'utf8'));
const wf = t.workflows[t.workflows.length - 1];
wf.config = wf.config || {};
wf.config.domains_detected = {selected_domains_json};
t.updated = new Date().toISOString();
fs.writeFileSync('stelow.json', JSON.stringify(t, null, 2));
"
  # stelow.json is the only file persisted — subsequent stages update it directly.
fi
```

**If nothing detected or user declines:** proceed directly to Shaping or end (set `domains_detected: []` in `stelow.json`; default is `[]`).
