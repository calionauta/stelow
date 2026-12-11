# Read run settings from the spec

> **CLI-agnostic** — any agent with bash can use this. No node required except
> for the domains reader.

**Canonical source:** the YAML frontmatter of the newest
`.stelow/*/*/specs/spec-product*.md`. That file is written by the shaping skill
and is the only record of the settings — there is no config file, no index, and
nothing to keep in sync.

A reader with no spec on disk returns a documented default, so a skill invoked
before anything has been shaped still runs.

**Fields read** (all from the spec frontmatter):

| Field | Default | Meaning |
|-------|---------|---------|
| `quality` | `production` | Verification rigor: `production` \| `experimental` |
| `exploration_count` | `3` | How many directions to compare |
| `exploration_hybrid` | `true` | Whether to synthesise a hybrid after comparing |
| `domains_detected` | `[]` | Domain libraries relevant to this product |
| `product_type` | `software` | `software` \| `service` \| `hybrid` |

## Canonical helper

Source this in any skill that needs these values:

```bash
source "<repo>/references/cli-tools/read-config.sh"

QUALITY=$(stelow_read_quality)
EXPLORATION_COUNT=$(stelow_read_exploration_count)
EXPLORATION_HYBRID=$(stelow_read_exploration_hybrid)
DOMAINS=$(stelow_read_domains)          # JSON array
PRODUCT_TYPE=$(stelow_read_product_type)
```

## Behaviour worth knowing

- **Newest spec wins.** `_stelow_spec_path` sorts by mtime across every
  `.stelow/*/*/specs/` directory. If two pieces of work are in flight, a skill
  that must be sure should take the spec path from the person or from the
  artifact it was handed, and read that file directly.
- **Frontmatter only.** Only the leading `---` block is searched, so a field
  name quoted in the body cannot shadow the real value.
- **Never invents.** A missing field, an empty value, or an absent spec all
  return the default rather than an empty string.
