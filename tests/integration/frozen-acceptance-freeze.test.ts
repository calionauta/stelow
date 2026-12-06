/**
 * Integration tests: the frozen acceptance snapshot (`stelow freeze`).
 *
 * Bug each test catches (repo policy: name it or delete it):
 *  1. Nothing writes `<statedir>/frozen-acceptance.json`, so the one artefact a
 *     host's Done gate reads is produced by nobody and the gate either fails
 *     open or refuses with a redirect to a command that does not exist.
 *  2. The snapshot is the union of the CLOSED scopes, not a copy of one: a
 *     dropped second scope's `test_map`/`baseline` lets a criterion reach Done
 *     with no test behind it.
 *  3. `freeze_sha` is the FULL HEAD and `stelow freeze` rewrites it after a new
 *     commit; a short or stale sha never equals `git rev-parse HEAD`, so the
 *     gate refuses forever over a redirect that cannot work.
 *  4. A closed scope with no contract file is a gap the snapshot must not hide
 *     behind an empty map: strict close refuses, names the file, and says the
 *     scope itself did close.
 *  5. `red_first=off` writes no snapshot at all — a file claiming a freeze with
 *     no evidence behind it is worse than no file.
 *  6. A red proof with no quoted failing output cannot be certified by the
 *     gate, so strict close refuses it by name instead of freezing it.
 *  7. A refused or skipped projection retracts the snapshot an earlier close
 *     wrote. Leaving it behind is the fail-open this command exists to close:
 *     the file still names HEAD, so a card whose second scope could not be
 *     certified reaches Done certified by the first scope's four facts.
 *  8. The emitted snapshot validates against its declared shape
 *     (`stelow.schema.json#/definitions/frozen-acceptance`), so the schema
 *     cannot describe a file the writer stopped emitting.
 *  9. EVERY path that publishes nothing retracts the snapshot, including the
 *     refusals that never reach the projection (no closed scope after a
 *     re-sync, no workflow resolved, an incomplete union under advisory). One
 *     missed path leaves a file that matches HEAD and certifies the card the
 *     refusal just called uncertifiable.
 * 10. The snapshot's resolved-in-tracked-order rule is what the writer does:
 *     a card whose scopes close out of track order (parallel batches are a
 *     first-class feature) resolves its `red_proof` to the later TRACKED
 *     scope, which is what the schema says it does.
 * 11. A shell-level resolution failure prints its reason instead of dying
 *     silently under `set -e`: `selection=$(stelow_workflow_index …)` is a
 *     plain assignment, so without `|| code=$?` both `scope` and `freeze`
 *     exited 1 with an empty stderr and the retract branch never ran.
 * 12. The CLI's own snapshot is exempt from the artifact manifest and the
 *     strict audit. Counting it makes `advance` register the file no worker
 *     authored and `audit-trail build --strict` demand a manifest row (or a
 *     move out of the state dir) for the file the CLI just wrote.
 *
 * Verdicts come from the production helper (`scripts/stelow`) run as a real
 * subprocess against real temp git repos; nothing here re-implements them.
 *
 * To run:  npm run test:integration -- frozen-acceptance-freeze
 */
import { describe, it, expect, afterAll } from "vitest";
import { spawnSync, execSync } from "node:child_process";
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes } from "node:crypto";

const REPO_ROOT = join(__dirname, "..", "..");
const HELPER = join(REPO_ROOT, "scripts", "stelow");
const TRANSITIONS_SRC = join(
  REPO_ROOT, "skills", "stelow-workflow-orchestrator", "references", "transitions.md",
);

interface Workdir { dir: string; statedir: string; env: Record<string, string>; }

const workdirs: string[] = [];

const SPEC = [
  "[SCOPE-1] Login",
  "[TYPE] feature",
  "Dependencies: none",
  "",
  "[SCOPE-2] Speed",
  "[TYPE] feature",
  "Dependencies: none",
  "",
].join("\n");

function makeWorkdir(): Workdir {
  const id = randomBytes(6).toString("hex");
  const dir = mkdtempSync(join(tmpdir(), `stelow-freeze-${process.pid}-${id}`));
  execSync("git init -q", { cwd: dir });
  execSync("git config user.email test@test", { cwd: dir });
  execSync("git config user.name test", { cwd: dir });
  writeFileSync(join(dir, "README.md"), "fixture\n");
  execSync("git add -A && git commit -q -m init", { cwd: dir });
  workdirs.push(dir);
  const seedEnv = { STELOW_TRANSITIONS: TRANSITIONS_SRC };
  const seed = run(dir, ["seed", "--name", "freeze-fixture", "--intent", "feature", "--json"], seedEnv);
  expect(seed.status).toBe(0);
  const statedir = (JSON.parse(seed.stdout) as { statedir: string }).statedir;
  mkdirSync(join(statedir, "plans"), { recursive: true });
  writeFileSync(join(statedir, "plans", "spec-tech_v1.md"), SPEC);
  expect(run(dir, ["sync-scopes"], { STELOW_STATEDIR: statedir }).status).toBe(0);
  return { dir, statedir, env: { STELOW_STATEDIR: statedir } };
}

function run(cwd: string, args: string[], env: Record<string, string> = {}) {
  return spawnSync("bash", [HELPER, ...args], {
    cwd,
    encoding: "utf8",
    env: { ...process.env, ...env },
  });
}

function headSha(dir: string): string {
  return execSync("git rev-parse HEAD", { cwd: dir, encoding: "utf8" }).trim();
}

/** One contract per scope. `command` and `tests` differ per scope so the union
 * in the snapshot is visible in the assertions. */
function writeContract(
  statedir: string,
  id: string,
  options: { command?: string; tests?: Record<string, string[]> } = {},
): void {
  const command = options.command ?? `npm test -- ${id}`;
  const tests = options.tests ?? { [`tests/${id}.test.ts`]: [`${id} closes`] };
  mkdirSync(join(statedir, "scopes"), { recursive: true });
  writeFileSync(
    join(statedir, "scopes", `${id}.json`),
    JSON.stringify(
      {
        acceptance_criteria: [`${id} closes`],
        verify_commands: [command],
        target_files: [`src/${id}.ts`],
        test_map: tests,
        freeze_sha: "abc123",
        red_proof: { failed_command: command, exit_code: 1, output_excerpt: `not ok - ${id} closes` },
        baseline: { [command]: 1 },
      },
      null,
      2,
    ),
  );
}

function closeScope(wd: Workdir, id: string, evidence: Record<string, unknown>): ReturnType<typeof run> {
  expect(run(wd.dir, ["scope", "start", "--scope", id], wd.env).status).toBe(0);
  const trackingPath = join(wd.dir, "stelow.json");
  const tracking = JSON.parse(readFileSync(trackingPath, "utf8"));
  const scope = tracking.workflows[0].scopes.find((s: Record<string, unknown>) => s["id"] === id);
  expect(scope).toBeTruthy();
  scope["record"] = evidence;
  writeFileSync(trackingPath, JSON.stringify(tracking, null, 2));
  return run(wd.dir, ["scope", "done", "--scope", id], wd.env);
}

/** Replace the card's tracked scopes (what a re-sync does with new ids). */
function rewriteScopes(wd: Workdir, scopes: Array<Record<string, unknown>>): void {
  const trackingPath = join(wd.dir, "stelow.json");
  const tracking = JSON.parse(readFileSync(trackingPath, "utf8"));
  tracking.workflows[0].scopes = scopes;
  writeFileSync(trackingPath, JSON.stringify(tracking, null, 2));
}

function snapshotPath(wd: Workdir): string {
  return join(wd.statedir, "frozen-acceptance.json");
}

afterAll(() => {
  for (const dir of workdirs) {
    try { rmSync(dir, { recursive: true, force: true }); } catch {}
  }
});

describe("frozen acceptance snapshot", () => {
  it("closing a scope writes the snapshot as the union of the closed scopes", () => {
    const wd = makeWorkdir();
    writeContract(wd.statedir, "scope-1", { command: "npm test -- auth" });
    writeContract(wd.statedir, "scope-2", {
      command: "npm test -- speed",
      // Two scopes guarding one file: the union merges the criteria instead of
      // publishing the test twice, and neither scope's criterion is dropped.
      tests: {
        "tests/scope-2.test.ts": ["scope-2 closes"],
        "tests/scope-1.test.ts": ["scope-2 leaves login untouched"],
      },
    });
    expect(snapshotExists(wd)).toBe(false);

    expect(closeScope(wd, "scope-1", {
      verified: true,
      red_proof: { failed_command: "npm test -- auth", exit_code: 1, output_excerpt: "expected 401, got 200" },
      freeze_sha: "abc123",
      baseline: { "npm test -- auth": 1, "npm test": 1 },
    }).status).toBe(0);

    // scope-1 alone: the second scope must not appear before it closes.
    const first = readSnapshot(wd);
    expect(first.test_map).toEqual([{ test: "tests/scope-1.test.ts", criteria: ["scope-1 closes"] }]);

    expect(closeScope(wd, "scope-2", {
      verified: true,
      red_proof: { failed_command: "npm test -- speed", exit_code: 1, output_excerpt: "took 4200ms, budget 3000ms" },
      freeze_sha: "abc123",
      baseline: { "npm test -- speed": 1, "npm test": 0 },
    }).status).toBe(0);

    const snapshot = readSnapshot(wd);
    expect(snapshot.test_map).toEqual([
      { test: "tests/scope-1.test.ts", criteria: ["scope-1 closes", "scope-2 leaves login untouched"] },
      { test: "tests/scope-2.test.ts", criteria: ["scope-2 closes"] },
    ]);
    // A command two scopes ran carries the later scope's exit: the baseline is
    // "what the suite did before this change", and the change moved on.
    expect(snapshot.baseline).toEqual({
      "npm test -- auth": 1,
      "npm test": 0,
      "npm test -- speed": 1,
    });
    // The proof is the newest closed scope's — the change nearest to Done.
    expect(snapshot.red_proof).toEqual({
      failed_command: "npm test -- speed",
      exit_code: 1,
      output_excerpt: "took 4200ms, budget 3000ms",
    });
    expect(snapshot.scopes).toEqual(["scope-1", "scope-2"]);
    expect(snapshot.freeze_sha).toBe(headSha(wd.dir));
  });

  it("freezes at the full HEAD, and re-freezing follows a new commit", () => {
    const wd = makeWorkdir();
    writeContract(wd.statedir, "scope-1");
    expect(closeScope(wd, "scope-1", {
      verified: true,
      red_proof: { failed_command: "npm test -- scope-1", exit_code: 1, output_excerpt: "not ok 1 - scope-1 closes" },
      freeze_sha: "abc123",
      baseline: { "npm test -- scope-1": 1 },
    }).status).toBe(0);

    const frozen = readSnapshot(wd).freeze_sha;
    expect(frozen).toBe(headSha(wd.dir));
    expect(frozen).toHaveLength(40);

    writeFileSync(join(wd.dir, "README.md"), "fixture, moved on\n");
    execSync("git add -A && git commit -q -m later", { cwd: wd.dir });
    expect(headSha(wd.dir)).not.toBe(frozen);

    const refreeze = run(wd.dir, ["freeze", "--json"], wd.env);
    expect(refreeze.status).toBe(0);
    const receipt = JSON.parse(refreeze.stdout) as { path: string; freeze_sha: string; scopes: string[] };
    expect(receipt.freeze_sha).toBe(headSha(wd.dir));
    expect(receipt.path).toBe(snapshotPath(wd));
    expect(receipt.scopes).toEqual(["scope-1"]);
    expect(readSnapshot(wd).freeze_sha).toBe(headSha(wd.dir));
  });

  it("refuses a close whose scope has no contract, naming the file and the re-freeze", () => {
    const wd = makeWorkdir();
    const closed = closeScope(wd, "scope-1", {
      verified: true,
      red_proof: { failed_command: "npm test -- scope-1", exit_code: 1, output_excerpt: "not ok 1 - scope-1 closes" },
      freeze_sha: "abc123",
      baseline: { "npm test -- scope-1": 1 },
    });

    // The scope itself did close: every red-first guard passed, the projection
    // is what is missing. Exiting 0 here would be the silent fail-open.
    expect(closed.status).toBe(1);
    expect(closed.stderr).toContain("scope-1");
    expect(closed.stderr).toContain(join("scopes", "scope-1.json"));
    expect(closed.stderr).toContain("stelow freeze");
    expect(closed.stderr).toContain("closed (status=done)");
    expect(snapshotExists(wd)).toBe(false);
    expect(readTrackingScope(wd, "scope-1")["status"]).toBe("done");
  });

  it("refuses to freeze before any scope closed, naming what closes one", () => {
    const wd = makeWorkdir();
    const r = run(wd.dir, ["freeze"], wd.env);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("no scope has closed");
    expect(r.stderr).toContain("stelow scope done --scope <id>");
    expect(snapshotExists(wd)).toBe(false);
  });

  it("retracts when the tracked scopes no longer include the frozen ones", () => {
    const wd = makeWorkdir();
    writeContract(wd.statedir, "scope-1");
    expect(closeScope(wd, "scope-1", {
      verified: true,
      red_proof: { failed_command: "npm test -- scope-1", exit_code: 1, output_excerpt: "not ok 1 - scope-1 closes" },
      freeze_sha: "abc123",
      baseline: { "npm test -- scope-1": 1 },
    }).status).toBe(0);
    expect(snapshotExists(wd)).toBe(true);

    // A re-sync can replace the card's scope ids; HEAD does not move, so the
    // old file would still match it and certify a card with nothing closed.
    rewriteScopes(wd, [{ id: "scope-7", status: "pending", type: "feature" }]);

    const refused = run(wd.dir, ["freeze"], wd.env);
    expect(refused.status).toBe(1);
    expect(refused.stderr).toContain("no scope has closed");
    expect(refused.stderr).toContain("retracted");
    expect(snapshotExists(wd)).toBe(false);
  });

  it("retracts when no workflow resolves at all", () => {
    const wd = makeWorkdir();
    writeContract(wd.statedir, "scope-1");
    expect(closeScope(wd, "scope-1", {
      verified: true,
      red_proof: { failed_command: "npm test -- scope-1", exit_code: 1, output_excerpt: "not ok 1 - scope-1 closes" },
      freeze_sha: "abc123",
      baseline: { "npm test -- scope-1": 1 },
    }).status).toBe(0);
    expect(snapshotExists(wd)).toBe(true);

    // The workflow is gone before the projection is even reached, so this is
    // the shell wrapper's refusal, not the python one.
    writeFileSync(join(wd.dir, "stelow.json"), JSON.stringify({ workflows: [] }, null, 2));

    const refused = run(wd.dir, ["freeze"], wd.env);
    expect(refused.status).toBe(1);
    expect(refused.stderr).toContain("no workflows in tracking");
    expect(refused.stderr).toContain("retracted");
    expect(snapshotExists(wd)).toBe(false);
  });

  it("prints the scope refusal instead of dying silently when no workflow resolves", () => {
    const wd = makeWorkdir();
    // `selection=$(stelow_workflow_index …)` under `set -e` aborted the script
    // before the branch that prints the reason, so the caller saw exit 1 and
    // nothing on stderr. The `|| code=$?` guard is what makes this line reach
    // the user (the `freeze` twin has the same guard).
    writeFileSync(join(wd.dir, "stelow.json"), JSON.stringify({ workflows: [] }, null, 2));

    const refused = run(wd.dir, ["scope", "start", "--scope", "scope-1"], wd.env);
    expect(refused.status).toBe(1);
    expect(refused.stderr).toContain("scope start: no workflows in tracking");
  });

  it("retracts when an advisory union is too incomplete to publish", () => {
    const wd = makeWorkdir();
    writeContract(wd.statedir, "scope-1");
    expect(closeScope(wd, "scope-1", {
      verified: true,
      red_proof: { failed_command: "npm test -- scope-1", exit_code: 1, output_excerpt: "not ok 1 - scope-1 closes" },
      freeze_sha: "abc123",
      baseline: { "npm test -- scope-1": 1 },
    }).status).toBe(0);
    expect(snapshotExists(wd)).toBe(true);

    // Closed, but with nothing to project: no contract, no baseline, no proof.
    rewriteScopes(wd, [{ id: "scope-9", status: "done", type: "feature", record: { verified: true } }]);

    const advisory = run(wd.dir, ["freeze"], { ...wd.env, STELOW_RED_FIRST: "advisory" });
    expect(advisory.status).toBe(0);
    expect(advisory.stdout).toContain("skipped");
    expect(advisory.stderr).toContain("retracted");
    expect(snapshotExists(wd)).toBe(false);
  });

  it("resolves red_proof and baseline in tracked order, not close order", () => {
    const wd = makeWorkdir();
    writeContract(wd.statedir, "scope-1", { command: "npm test -- auth" });
    writeContract(wd.statedir, "scope-2", { command: "npm test -- speed" });

    // Parallel batches close out of track order; the snapshot's rule is the
    // tracked one, so this is documented behaviour rather than an accident.
    expect(closeScope(wd, "scope-2", {
      verified: true,
      red_proof: { failed_command: "npm test -- speed", exit_code: 1, output_excerpt: "took 4200ms, budget 3000ms" },
      freeze_sha: "abc123",
      baseline: { "npm test -- speed": 1, "npm test": 0 },
    }).status).toBe(0);
    expect(closeScope(wd, "scope-1", {
      verified: true,
      red_proof: { failed_command: "npm test -- auth", exit_code: 1, output_excerpt: "expected 401, got 200" },
      freeze_sha: "abc123",
      baseline: { "npm test -- auth": 1, "npm test": 1 },
    }).status).toBe(0);

    const snapshot = readSnapshot(wd);
    expect(snapshot.scopes).toEqual(["scope-1", "scope-2"]);
    // scope-1 closed LAST, but scope-2 is the later tracked scope.
    expect(snapshot.red_proof["failed_command"]).toBe("npm test -- speed");
    // ... so it also owns the shared command's exit code.
    expect(snapshot.baseline["npm test"]).toBe(0);
  });

  it("writes nothing when red_first is off: no file may claim a freeze it did not check", () => {
    const wd = makeWorkdir();
    writeContract(wd.statedir, "scope-1");
    const env = { ...wd.env, STELOW_RED_FIRST: "off" };
    expect(run(wd.dir, ["scope", "start", "--scope", "scope-1"], env).status).toBe(0);
    expect(run(wd.dir, ["scope", "done", "--scope", "scope-1"], env).status).toBe(0);
    expect(snapshotExists(wd)).toBe(false);
    const r = run(wd.dir, ["freeze"], env);
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("skipped");
    expect(snapshotExists(wd)).toBe(false);
  });

  it("retracts the snapshot when a later close cannot publish one", () => {
    const wd = makeWorkdir();
    writeContract(wd.statedir, "scope-1");
    expect(closeScope(wd, "scope-1", {
      verified: true,
      red_proof: { failed_command: "npm test -- scope-1", exit_code: 1, output_excerpt: "not ok 1 - scope-1 closes" },
      freeze_sha: "abc123",
      baseline: { "npm test -- scope-1": 1 },
    }).status).toBe(0);
    const frozen = readSnapshot(wd);
    expect(frozen.scopes).toEqual(["scope-1"]);

    // scope-2 closes with a certifying Record but no contract file: the union
    // cannot cover it, so nothing may be claimed.
    const refused = closeScope(wd, "scope-2", {
      verified: true,
      red_proof: { failed_command: "npm test -- scope-2", exit_code: 1, output_excerpt: "not ok 1 - scope-2 closes" },
      freeze_sha: "abc123",
      baseline: { "npm test -- scope-2": 1 },
    });
    expect(refused.status).toBe(1);
    expect(refused.stderr).toContain(join("scopes", "scope-2.json"));
    expect(refused.stderr).toContain("retracted");
    // The bug this pins: scope-1's snapshot still matched HEAD and still
    // certified a card whose second scope was uncertifiable.
    expect(snapshotExists(wd)).toBe(false);

    // Authoring the contract opens the exit, and the rebuilt union covers both.
    writeContract(wd.statedir, "scope-2", { command: "npm test -- scope-2" });
    const rebuilt = run(wd.dir, ["freeze", "--json"], wd.env);
    expect(rebuilt.status).toBe(0);
    expect(readSnapshot(wd).scopes).toEqual(["scope-1", "scope-2"]);
    expect(readSnapshot(wd).freeze_sha).toBe(headSha(wd.dir));
  });

  it("retracts the snapshot when the mode that published it is turned off", () => {
    const wd = makeWorkdir();
    writeContract(wd.statedir, "scope-1");
    expect(closeScope(wd, "scope-1", {
      verified: true,
      red_proof: { failed_command: "npm test -- scope-1", exit_code: 1, output_excerpt: "not ok 1 - scope-1 closes" },
      freeze_sha: "abc123",
      baseline: { "npm test -- scope-1": 1 },
    }).status).toBe(0);
    expect(snapshotExists(wd)).toBe(true);

    const off = run(wd.dir, ["freeze"], { ...wd.env, STELOW_RED_FIRST: "off" });
    expect(off.status).toBe(0);
    expect(off.stdout).toContain("skipped");
    // A snapshot published under strict does not survive the rule being turned
    // off: nothing was checked under `off`, so nothing may be claimed.
    expect(snapshotExists(wd)).toBe(false);
  });

  it("writes a snapshot that validates against its declared shape", () => {
    const wd = makeWorkdir();
    writeContract(wd.statedir, "scope-1");
    expect(closeScope(wd, "scope-1", {
      verified: true,
      red_proof: { failed_command: "npm test -- scope-1", exit_code: 1, output_excerpt: "not ok 1 - scope-1 closes" },
      freeze_sha: "abc123",
      baseline: { "npm test -- scope-1": 1 },
    }).status).toBe(0);

    // The definition is the one declaration a host is told not to re-spell, so
    // a writer that drifts from it must fail here rather than at a host.
    const validator = [
      "import json, sys",
      "from jsonschema import Draft7Validator",
      "schema = json.load(open(sys.argv[1]))",
      "root = dict(schema)",
      "root[\"$ref\"] = \"#/definitions/frozen-acceptance\"",
      "validator = Draft7Validator(root)",
      "errors = sorted(validator.iter_errors(json.load(open(sys.argv[2]))), key=lambda e: list(e.path))",
      "print(json.dumps([f'{list(e.path)}: {e.message}' for e in errors]))",
    ].join("\n");
    const result = spawnSync(
      "python3",
      ["-c", validator, join(REPO_ROOT, "stelow.schema.json"), snapshotPath(wd)],
      { encoding: "utf8" },
    );
    expect(result.stderr).toBe("");
    expect(JSON.parse(result.stdout)).toEqual([]);
  });

  it("keeps the snapshot out of the artifact manifest and the strict audit", () => {
    const wd = makeWorkdir();
    writeContract(wd.statedir, "scope-1");
    expect(closeScope(wd, "scope-1", {
      verified: true,
      red_proof: { failed_command: "npm test -- scope-1", exit_code: 1, output_excerpt: "not ok 1 - scope-1 closes" },
      freeze_sha: "abc123",
      baseline: { "npm test -- scope-1": 1 },
    }).status).toBe(0);
    expect(snapshotExists(wd)).toBe(true);

    // `advance` is what would otherwise register the CLI's own output as a
    // stage artifact: the snapshot must stay out while a real deliverable
    // (the scope contract) still goes in.
    const advanced = run(wd.dir, ["advance", "select"], { ...wd.env, STELOW_TRANSITIONS: TRANSITIONS_SRC });
    expect(advanced.status, advanced.stderr).toBe(0);
    const state = readFileSync(join(wd.statedir, "state.md"), "utf8");
    expect(state).toContain(join("scopes", "scope-1.json"));
    expect(state).not.toContain("frozen-acceptance.json");

    // And the strict gate must not refuse the file the CLI just wrote while
    // still hashing the contract beside it.
    const strict = run(wd.dir, ["audit-trail", "build", "--strict"], { ...wd.env, STELOW_TRANSITIONS: TRANSITIONS_SRC });
    expect(strict.status).toBe(0);
    expect(`${strict.stdout}${strict.stderr}`).not.toContain("frozen-acceptance.json");
    const trail = readFileSync(join(wd.statedir, "audit-trail.md"), "utf8");
    expect(trail).toContain(join("scopes", "scope-1.json"));
    expect(trail).not.toContain("frozen-acceptance.json");
  });

  it("refuses a red proof with no quoted failing output", () => {
    const wd = makeWorkdir();
    writeContract(wd.statedir, "scope-1");
    const closed = closeScope(wd, "scope-1", {
      verified: true,
      red_proof: { failed_command: "npm test -- scope-1", exit_code: 1 },
      freeze_sha: "abc123",
      baseline: { "npm test -- scope-1": 1 },
    });
    expect(closed.status).toBe(1);
    expect(closed.stderr).toContain("red_proof.output_excerpt");
    expect(snapshotExists(wd)).toBe(false);
  });
});

function snapshotExists(wd: Workdir): boolean {
  return existsSync(snapshotPath(wd));
}

function readSnapshot(wd: Workdir): {
  baseline: Record<string, number>;
  test_map: Array<{ test: string; criteria: string[] }>;
  red_proof: Record<string, unknown>;
  freeze_sha: string;
  scopes: string[];
} {
  expect(existsSync(snapshotPath(wd))).toBe(true);
  return JSON.parse(readFileSync(snapshotPath(wd), "utf8"));
}

function readTrackingScope(wd: Workdir, id: string): Record<string, unknown> {
  const tracking = JSON.parse(readFileSync(join(wd.dir, "stelow.json"), "utf8"));
  return tracking.workflows[0].scopes.find((s: Record<string, unknown>) => s["id"] === id);
}
