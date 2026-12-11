#!/usr/bin/env python3
"""Validate a breadboard map (`.stelow/{date}/{dir}/interfaces/breadboard.json`).

Usage: python3 scripts/check-breadboard.py <map.json> [--json] [--strict]

Exit 0 when the map passes, 1 when it does not. `error` findings block; `gap`
findings are advisory unless --strict.

This is the executable half of the breadboard rules. schemas/breadboard.json
stays the published contract; the Python below is the ENFORCED copy, and
tests/unit/breadboard-*.test.ts derive cases from the schema, so a rule added
there fails here until this file learns it.
"""

import json, re, sys

USAGE = "Usage: check-breadboard.py <map.json> [--json] [--strict]"
PROG = "check-breadboard"

# --- the contract -------------------------------------------------------------
#
# Mirrors schemas/breadboard.json. The schema stays the published contract;
# this copy is what runs where the map is written. A test derives its cases
# FROM the schema, so a rule added there fails here until this file learns it.

PLACE_ID = r"^P[0-9]+(\.[0-9]+)?$"
AFF_ID = r"^[UNS][0-9]+$|^_[A-Za-z][A-Za-z0-9_-]*$"
WIRE_ID = r"^[UNS][0-9]+$|^_[A-Za-z][A-Za-z0-9_-]*$|^P[0-9]+(\.[0-9]+)?$"
KINDS = ("ui", "code", "store")
EFFECTS = ("served", "friction")
SELECTORS = ("human", "llm")


def contract_problems(map):
    """Everything in the map that contradicts the published schema."""
    problems = []

    def err(path, message):
        problems.append({"path": path, "message": message})

    def closed(obj, path, allowed):
        for key in obj:
            if key not in allowed:
                err(path, 'unknown property "%s" (declared: %s)' % (key, ", ".join(sorted(allowed))))

    def require(obj, path, names):
        for name in names:
            if name not in obj:
                err(path, 'missing required property "%s"' % name)

    def string(obj, path, name, pattern=None, min_length=None, enum=None):
        if name not in obj:
            return
        value = obj[name]
        if not isinstance(value, str):
            err("%s.%s" % (path, name), "%s where the contract declares string" % type(value).__name__)
            return
        if min_length is not None and len(value) < min_length:
            err("%s.%s" % (path, name), "empty string where the contract requires at least %d character(s)" % min_length)
        if pattern is not None and not re.fullmatch(pattern, value):
            err("%s.%s" % (path, name), '"%s" does not match %s' % (value, pattern))
        if enum is not None and value not in enum:
            err("%s.%s" % (path, name), '"%s" is not one of %s' % (value, " | ".join('"%s"' % e for e in enum)))

    if not isinstance(map, dict):
        err("$", "the map is not a JSON object")
        return problems

    closed(map, "$", {"schemaVersion", "interfaceId", "selectedBy", "scopeCoverage", "places", "affordances"})
    require(map, "$", ("schemaVersion", "interfaceId", "places", "affordances"))

    if "schemaVersion" in map:
        version = map["schemaVersion"]
        # `True != 1` is False in Python, so a boolean passed the old check
        # while the contract declares a number. JSON Schema's `true` is not a
        # number, and the two must agree.
        if isinstance(version, bool) or not isinstance(version, (int, float)) or version != 1:
            err("$.schemaVersion", "%s is not 1" % json.dumps(version))
    string(map, "$", "interfaceId", min_length=1)
    string(map, "$", "selectedBy", enum=SELECTORS)

    coverage = map.get("scopeCoverage")
    if coverage is not None and not isinstance(coverage, list):
        err("$.scopeCoverage", "not an array where the contract declares array")
    for index, entry in enumerate(coverage or []):
        path = "$.scopeCoverage[%d]" % index
        if not isinstance(entry, dict):
            err(path, "the entry is not a JSON object")
            continue
        closed(entry, path, {"scopeId", "effect", "note"})
        require(entry, path, ("scopeId", "effect"))
        string(entry, path, "scopeId")
        string(entry, path, "effect", enum=EFFECTS)
        string(entry, path, "note")

    places = map.get("places")
    if not isinstance(places, list):
        err("$.places", "not an array where the contract declares array")
        places = []
    elif len(places) < 1:
        err("$.places", "[] where the contract requires at least 1 item(s)")
    for index, place in enumerate(places):
        path = "$.places[%d]" % index
        if not isinstance(place, dict):
            err(path, "the entry is not a JSON object")
            continue
        closed(place, path, {"id", "name", "description", "system", "mode"})
        require(place, path, ("id", "name"))
        string(place, path, "id", pattern=PLACE_ID)
        string(place, path, "name", min_length=1)
        for name in ("description", "system", "mode"):
            string(place, path, name)

    affordances = map.get("affordances")
    if not isinstance(affordances, list):
        err("$.affordances", "not an array where the contract declares array")
        affordances = []
    elif len(affordances) < 1:
        err("$.affordances", "[] where the contract requires at least 1 item(s)")
    for index, item in enumerate(affordances):
        path = "$.affordances[%d]" % index
        if not isinstance(item, dict):
            err(path, "the entry is not a JSON object")
            continue
        closed(
            item,
            path,
            {"id", "kind", "name", "place", "component", "control", "wiresOut", "returnsTo", "tentative", "notes"},
        )
        require(item, path, ("id", "kind", "name", "place", "control"))
        string(item, path, "id", pattern=AFF_ID)
        string(item, path, "kind", enum=KINDS)
        string(item, path, "name", min_length=1)
        string(item, path, "place", pattern=PLACE_ID)
        string(item, path, "component")
        string(item, path, "control", min_length=1)
        string(item, path, "notes")
        if "tentative" in item and not isinstance(item["tentative"], bool):
            err("%s.tentative" % path, "%s where the contract declares boolean" % type(item["tentative"]).__name__)
        for field, pattern in (("wiresOut", WIRE_ID), ("returnsTo", AFF_ID)):
            if field not in item:
                continue
            value = item[field]
            if not isinstance(value, list):
                err("%s.%s" % (path, field), "not an array where the contract declares array")
                continue
            for target_index, target in enumerate(value):
                target_path = "%s.%s[%d]" % (path, field, target_index)
                if not isinstance(target, str):
                    err(target_path, "not a string where the contract declares string")
                elif not re.fullmatch(pattern, target):
                    err(target_path, '"%s" does not match %s' % (target, pattern))

    return problems


# --- the readable rules -------------------------------------------------------
#
# Ryan Singer's breadboarding checks, executable. `error` means the map is
# wrong (no judgement needed); `gap` means it may be incomplete (the writer
# decides). The two severities are what make a hard gate possible: `advance`
# refuses errors and lets gaps travel in the views.

KIND_BY_PREFIX = {"U": "ui", "N": "code", "S": "store"}

PLACEHOLDER_NAMES = {
    "database", "db", "api", "service", "backend", "frontend", "store", "data",
    "server", "client", "handler", "logic", "helper", "util", "utils", "model",
    "component", "module", "system", "thing", "stuff", "tbd", "todo", "n/a", "na",
}


def finding(item, reason):
    return {"id": item.get("id"), "name": item.get("name"), "reason": reason}


def kind_of_id(item_id):
    if not isinstance(item_id, str) or not item_id:
        return None
    if item_id.startswith("_"):
        return "ui"  # a place reference renders inside its parent place
    return KIND_BY_PREFIX.get(item_id[0])


def check_ids_unique(board):
    seen, flagged = {}, []
    for place in board["places"]:
        if place["id"] in seen:
            flagged.append(
                {
                    "id": place["id"],
                    "name": place.get("name"),
                    "reason": "shares its id with %s — two places with one id draw one box in every view, "
                    "and the map stops saying where the user is" % seen[place["id"]],
                }
            )
            continue
        seen[place["id"]] = place.get("name")
    for item in board["affordances"]:
        if item["id"] in seen:
            flagged.append(
                finding(item, "shares its id with %s, so every view merges two affordances into one" % seen[item["id"]])
            )
            continue
        seen[item["id"]] = item.get("name")
    return flagged


def check_id_kind_matches(board):
    flagged = []
    for item in board["affordances"]:
        expected = kind_of_id(item["id"])
        if expected and item["kind"] != expected:
            flagged.append(
                finding(
                    item,
                    'is kind "%s" but its id says "%s" — the prefix is what the tables and the diagram divide on'
                    % (item["kind"], expected),
                )
            )
    return flagged


def check_wiring_resolves(board, dangling):
    flagged = []
    for item in board["affordances"]:
        missing = [t for t in (item.get("wiresOut") or []) + (item.get("returnsTo") or []) if t in dangling]
        if missing:
            flagged.append(finding(item, "wires to %s, which the map never declares" % ", ".join(missing)))
    return flagged


def check_affordances_have_place(board):
    place_ids = {p["id"] for p in board["places"]}
    return [
        finding(item, "belongs to place %s, which the map never declares" % item["place"])
        for item in board["affordances"]
        if item["place"] not in place_ids
    ]


def check_subplaces_have_parent(board):
    place_ids = {p["id"] for p in board["places"]}
    flagged = []
    for place in board["places"]:
        if "." not in place["id"]:
            continue
        parent = place["id"].split(".")[0]
        if parent not in place_ids:
            flagged.append(
                {
                    "id": place["id"],
                    "name": place.get("name"),
                    "reason": "is a subplace of %s, which the map never declares — a widget inside a place that "
                    "does not exist" % parent,
                }
            )
    return flagged


def check_navigation_lands_on_places(board):
    place_ids = {p["id"] for p in board["places"]}
    by_id = {item["id"]: item for item in board["affordances"]}
    flagged = []
    for item in board["affordances"]:
        for target in item.get("wiresOut") or []:
            if target in place_ids:
                continue
            target_item = by_id.get(target)
            # Only a wire to a UI affordance is navigation. A code affordance
            # calling one in another place is a CALL: the frontend handler
            # calling the backend resolver does not move the user.
            if not target_item or target_item["kind"] != "ui":
                continue
            if target_item["place"] != item["place"]:
                flagged.append(
                    finding(
                        item,
                        "wires to %s in place %s, but reaching a screen is navigation — wire to %s itself"
                        % (target, target_item["place"], target_item["place"]),
                    )
                )
    return flagged


def check_places_have_affordances(board):
    used = {item["place"] for item in board["affordances"]}
    has_child = lambda pid: any(p["id"].startswith(pid + ".") for p in board["places"])
    return [
        {
            "id": place["id"],
            "name": place.get("name"),
            "reason": "a place with no affordances — nothing to act on here, so either it is part of another "
            "place or its affordances are missing from the map",
        }
        for place in board["places"]
        if place["id"] not in used and not has_child(place["id"])
    ]


def check_displays_have_source(board):
    fed = set()
    for item in board["affordances"]:
        for target in (item.get("wiresOut") or []) + (item.get("returnsTo") or []):
            if target != item["id"]:
                fed.add(target)
    return [
        finding(
            item,
            "a display with nothing feeding it — either the source is missing from the map, or this affordance "
            "is not real",
        )
        for item in board["affordances"]
        if item["kind"] == "ui" and item["control"] == "render" and item["id"] not in fed
    ]


def check_wiring_not_self(board):
    """An affordance cannot trigger itself, and a store cannot read itself.

    Self-wires were accepted as real wiring: `N1 wiresOut ["N1"]` counted as
    "this code affordance connects", and `S1 returnsTo ["S1"]` counted as
    "this store is read". Both then satisfied the rule with the map's own
    emptiness — a store that only talks to itself reads nothing, and a code
    affordance that only calls itself is disconnected. The audit called it a
    hole and it was one: a map could pass every check while saying nothing.
    """
    flagged = []
    for item in board["affordances"]:
        for field in ("wiresOut", "returnsTo"):
            targets = item.get(field) or []
            if item["id"] in targets:
                flagged.append(
                    finding(
                        item,
                        "points at itself through %s — an affordance cannot trigger itself, and a store cannot "
                        "read itself; this wire carries no information" % field,
                    )
                )
                break
    return flagged


def check_code_affordances_connect(board):
    # A self-wire is not a wire (see check_wiring_not_self), so it must not
    # satisfy "connects" either.
    targeted = set()
    for item in board["affordances"]:
        for target in (item.get("wiresOut") or []) + (item.get("returnsTo") or []):
            if target != item["id"]:
                targeted.add(target)
    flagged = []
    for item in board["affordances"]:
        if item["kind"] != "code":
            continue
        wires = [t for t in (item.get("wiresOut") or []) + (item.get("returnsTo") or []) if t != item["id"]]
        if not wires and item["id"] not in targeted:
            flagged.append(
                finding(
                    item,
                    "a code affordance with no wire out, no return to, and nothing wiring into it — it is "
                    "disconnected, so it is either dead code or missing wiring",
                )
            )
    return flagged


def check_stores_are_read(board):
    """A store is read when its data reaches something that is not a store.

    The previous rule asked only "does the store declare a reader?", so a
    store that returned to itself — or to another store that returned to it —
    counted as read. A cycle of stores with no display anywhere passes the
    "read" rule while nothing in the interface ever shows the data. Following
    the data flow to the first non-store is the same story the prose tells,
    and it is what "receives its data" means.
    """
    by_id = {item["id"]: item for item in board["affordances"]}
    flagged = []
    for item in board["affordances"]:
        if item["kind"] != "store":
            continue
        if not item.get("returnsTo"):
            flagged.append(
                finding(
                    item,
                    "a store nothing reads — no affordance receives its data, so it is unused state or its reader is "
                    "missing from the map",
                )
            )
            continue
        seen = set()
        frontier = [t for t in item["returnsTo"] if t != item["id"]]
        reaches_reader = False
        while frontier:
            target = frontier.pop()
            if target in seen:
                continue
            seen.add(target)
            reader = by_id.get(target)
            if reader is None or reader["kind"] != "store":
                reaches_reader = True
                break
            frontier.extend(t for t in (reader.get("returnsTo") or []) if t not in seen)
        if not reaches_reader:
            flagged.append(
                finding(
                    item,
                    "a store whose data only circulates between stores — nothing outside the loop receives it, so it "
                    "is unused state",
                )
            )
    return flagged


def check_names_are_real(board):
    flagged = []
    for item in board["affordances"]:
        if item["kind"] != "code":
            continue
        bare = re.sub(r"\(\s*\)$", "", item["name"].strip()).strip().lower()
        if bare in PLACEHOLDER_NAMES:
            flagged.append(
                finding(
                    item,
                    "names an abstraction instead of a thing you can point at — use the real method or "
                    "property name",
                )
            )
    return flagged


# Order is the order findings are reported: structural errors first, then the
# design gaps a writer resolves by judgement.
CHECKS = (
    ("ids are unique", "error", check_ids_unique),
    ("id prefix matches kind", "error", check_id_kind_matches),
    ("wiring resolves", "error", None),  # needs the dangling set; wired below
    ("wiring does not point at itself", "error", check_wiring_not_self),
    ("affordance has a declared place", "error", check_affordances_have_place),
    ("subplace has a declared parent", "error", check_subplaces_have_parent),
    ("navigation lands on a place", "error", check_navigation_lands_on_places),
    ("place has affordances", "gap", check_places_have_affordances),
    ("display has a source", "gap", check_displays_have_source),
    ("code affordance connects", "gap", check_code_affordances_connect),
    ("store is read by something", "gap", check_stores_are_read),
    ("name is a real thing", "gap", check_names_are_real),
)


def run_checks(board):
    known = {p["id"] for p in board["places"]} | {a["id"] for a in board["affordances"]}
    referenced = set()
    for item in board["affordances"]:
        referenced.update(item.get("wiresOut") or [])
        referenced.update(item.get("returnsTo") or [])
    dangling = sorted(referenced - known)

    problems = []
    for name, severity, run in CHECKS:
        flagged = check_wiring_resolves(board, set(dangling)) if run is None else run(board)
        for item in flagged:
            problems.append(
                {"check": name, "severity": severity, "id": item["id"], "name": item.get("name"), "reason": item["reason"]}
            )
    return {"ids": len(known), "referenced": len(referenced), "dangling": len(dangling)}, problems


def main(argv):
    path, as_json, strict = None, False, False
    for arg in argv:
        if arg == "--json":
            as_json = True
        elif arg == "--strict":
            strict = True
        elif arg.startswith("--"):
            print("breadboard: unknown flag '%s'" % arg, file=sys.stderr)
            print(USAGE, file=sys.stderr)
            return 2
        elif path is None:
            path = arg
        else:
            print("breadboard: takes exactly one map path", file=sys.stderr)
            print(USAGE, file=sys.stderr)
            return 2
    if path is None:
        print(USAGE, file=sys.stderr)
        return 2

    try:
        with open(path) as handle:
            raw = handle.read()
        board = json.loads(raw)
    except OSError as error:
        print("breadboard: cannot read %s: %s" % (path, error.strerror or error), file=sys.stderr)
        return 1
    except json.JSONDecodeError as error:
        print("check: %s is not valid JSON: %s" % (path, error), file=sys.stderr)
        return 1

    contract = contract_problems(board)
    # A map that contradicts the contract is not read by the semantic checks:
    # they index required fields, and reporting "no display source" for a row
    # whose `control` is missing would be noise on top of the real finding.
    # Fix the contract first; the checks run on the next pass.
    if contract or not isinstance(board, dict):
        counts, problems = {"ids": 0, "referenced": 0, "dangling": 0}, []
    else:
        counts, problems = run_checks(board)
    errors = len(contract) + sum(1 for p in problems if p["severity"] == "error")
    gaps = sum(1 for p in problems if p["severity"] == "gap")
    ok = errors == 0 and (not strict or gaps == 0)

    if as_json:
        print(
            json.dumps(
                {
                    "path": path,
                    "ok": ok,
                    "counts": {"ids": counts["ids"], "referenced": counts["referenced"], "dangling": counts["dangling"],
                               "contract": len(contract), "errors": errors, "gaps": gaps},
                    "contract": contract,
                    "problems": problems,
                },
                indent=2,
                sort_keys=True,
            )
        )
    else:
        for problem in contract:
            print("breadboard: %s: contract — %s: %s" % (path, problem["path"], problem["message"]), file=sys.stderr)
        for problem in problems:
            print(
                "breadboard: %s: %s — %s (%s): %s: %s"
                % (path, problem["severity"], problem["id"], problem["name"], problem["check"], problem["reason"]),
                file=sys.stderr,
            )
        print(
            "breadboard: %s: %d id(s), %d referenced, %d dangling, %d contract, %d error(s), %d gap(s)"
            % (path, counts["ids"], counts["referenced"], counts["dangling"], len(contract), errors, gaps)
        )

    return 0 if ok else 1


sys.exit(main(sys.argv[1:]))
