#!/usr/bin/env bash
# read-config.sh — canonical helper for reading run settings from the spec.
#
# Source this in any skill that needs quality / exploration / domains:
#   source "<repo>/references/cli-tools/read-config.sh"
#   QUALITY=$(stelow_read_quality)
#
# Canonical source: the frontmatter of the newest `spec-product*.md` under
# `.stelow/*/*/specs/`. There is no config file and no index — the spec the
# shaping skill wrote IS the record, and this reads it.
#
# Every reader falls back to a documented default when the spec is absent, so a
# skill invoked before anything has been shaped still works.
# See references/cli-tools/read-config.md for rationale + usage.

# _stelow_spec_path — print the newest spec-product*.md under .stelow, if any.
_stelow_spec_path() {
  ls -t .stelow/*/*/specs/spec-product*.md 2>/dev/null | head -1
}

# stelow_config <field> [<default>]
# Read one frontmatter field from the spec. Returns the default when the spec is
# absent, the field is missing, or its value is empty.
stelow_config() {
  local field="$1"
  local default="${2:-}"
  local spec
  spec="$(_stelow_spec_path)"
  if [ -z "$spec" ] || [ ! -f "$spec" ]; then
    echo "$default"
    return
  fi
  local value
  # Only the leading YAML frontmatter block is searched, so a field name
  # quoted later in the body cannot shadow the real value.
  value=$(awk -v f="$field" '
    NR==1 && $0!="---" { exit }
    NR==1 { next }
    /^---[[:space:]]*$/ { exit }
    $0 ~ "^"f":" {
      sub("^"f":[[:space:]]*", "")
      sub("[[:space:]]+#.*$", "")
      gsub(/^["'"'"']|["'"'"']$/, "")
      print
      exit
    }
  ' "$spec" 2>/dev/null)
  echo "${value:-$default}"
}

# Public: read quality from the spec (default: production).
stelow_read_quality() {
  stelow_config quality production
}

# Public: read exploration count from the spec (default: 3).
stelow_read_exploration_count() {
  local c
  c=$(stelow_config exploration_count "")
  case "$c" in
    ''|*[!0-9]*) echo 3 ;;
    *) echo "$c" ;;
  esac
}

# Public: read exploration hybrid flag (default: true).
stelow_read_exploration_hybrid() {
  stelow_config exploration_hybrid true
}

# Public: read domains_detected as a JSON array (default: []).
# The spec stores it as a YAML flow list (`[pricing, trust]`); emit JSON.
stelow_read_domains() {
  local raw
  raw=$(stelow_config domains_detected "[]")
  [ -z "$raw" ] && { echo "[]"; return; }
  node -e '
    const raw = process.argv[1].trim();
    if (!raw || raw === "[]") { console.log("[]"); process.exit(0); }
    const inner = raw.replace(/^\[/, "").replace(/\]$/, "");
    const items = inner.split(",").map((s) => s.trim().replace(/^["\x27]|["\x27]$/g, "")).filter(Boolean);
    console.log(JSON.stringify(items));
  ' "$raw" 2>/dev/null || echo "[]"
}

# Public: read product_type from the spec (default: software).
stelow_read_product_type() {
  stelow_config product_type software
}
