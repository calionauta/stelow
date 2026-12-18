# Skills

34 skills, flat in `skills/`, installed into `~/.agents/skills/`: 13 methods
for doing a piece of work (`stelow-workflow-*`) + 21 consulted as knowledge
while doing it (`stelow-product-*`). Every skill is self-contained, usable on
its own, and reaches nothing else at runtime. There is no orchestrator to be
independent of.

## Workflow (13)

| Skill | Purpose |
|---|---|
| `stelow-workflow-shape-up` | Shape Up planning + breadth-gated codebase recon (Tech Preview) |
| `stelow-workflow-plan-critique` | Adversarial plan review (gaps, risks, assumptions, feasibility) |
| `stelow-workflow-interface-alternatives` | Divergence: 1–5 independent interaction directions with wireframes and trade-offs, plus optional hybrid — no pick |
| `stelow-workflow-interface-contrast` | Reaction-first convergence: generate or challenge genuinely opposing directions, preserve reaction, record human pick |
| `stelow-workflow-architecture-alternatives` | Divergence: 1–5 independent construction directions with structural sketches and trade-offs, plus optional hybrid — no pick |
| `stelow-workflow-architecture-contrast` | Invariants-first convergence: generate or challenge genuinely opposing constructions, preserve reaction, record human pick |
| `stelow-workflow-tech-planning` | Typed scope generation + Alignment Check |
| `stelow-workflow-execution-critique` | Post-execution audit (FIXED / DOCUMENTED / ESCALATED gaps) |
| `stelow-workflow-codebase-critique` | Structural codebase review |
| `stelow-workflow-ux-critique` | UX/UI audit (a11y, heuristics, AI slop) |
| `stelow-workflow-testing-ai-code` | AI-aware testing strategy |
| `stelow-workflow-testing-execution` | Post-implementation testing protocol |
| `stelow-workflow-coding-standards` | Coding standards (KISS, DRY, LoB, SoC, Fail Fast, YAGNI, size limits) |

## Product (21)

Nine are **domain libraries** (eight carry explicit signal rows; paywall is consulted without one); twelve are **method playbooks**.

| Skill | Kind | Strategy |
|---|---|---|
| `stelow-product-pricing` | domain | Pricing strategy and tactics |
| `stelow-product-trust-building` | domain | Trust-building mechanisms |
| `stelow-product-ads` | domain | Advertising and growth channels |
| `stelow-product-promotions` | domain | Promotions and campaigns |
| `stelow-product-paywall` | domain | Paywall-first monetization funnel |
| `stelow-product-open-source` | domain | Open source strategy |
| `stelow-product-health` | domain | Product health metrics (signals in tension) |
| `stelow-product-marketplace-playbook` | domain | Marketplace dynamics |
| `stelow-product-business-models` | domain | Business model options |
| `stelow-product-discovery` | method | Short-cycle method index: 8 discovery steps → owning skill/reference |
| `stelow-product-audience-market` | method | Stages 1-2: find the audience, define the market |
| `stelow-product-launch-validation` | method | Stage 5: assess commitment before building |
| `stelow-product-solutions` | method | the 9 components of a desirable solution, impact/risk matrix |
| `stelow-product-offer` | method | the offer, Pioneer Program, promoters, channels |
| `stelow-product-manual-process` | method | valuable manual process — concierge, wizard of oz, high-risk system validation |
| `stelow-product-viable-business` | method | four fits, first stepping stone, channels, signal lenses |
| `stelow-product-job-to-be-done` | method | Segmentation, job map, desired outcomes |
| `stelow-product-opportunity-mapping` | method | Ranked solutions for a problem |
| `stelow-product-multi-method-market-analysis` | method | PESTLE, foresight, Delphi, Wardley maps |
| `stelow-product-evolutionary-principles` | method | Adaptability and optionality beyond roadmaps |
| `stelow-product-scope-mapping` | method | Vertical delivery scopes with boundaries and dependencies |

Per-strategy output contracts (single / variant / composite) live in
`product-strategies.json` — the canonical registry hosts consume. Any
skill add/remove/rename updates that registry in the same commit.

## Distribution

- In bb, the plugin vendors all 38 and auto-syncs them from this repo —
  no manual step (`bb skill list` to confirm).
- Everywhere else, `./install.sh` or `npx skills add calionauta/stelow -g`
  installs them standalone. Never hand-edit vendored copies downstream;
  fix methodology here and let the sync propagate.
