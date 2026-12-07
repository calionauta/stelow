/**
 * Integration Tests: stelow seed / schema / advance --json --dry-run / ask.
 *
 * Same harness as stelow-helper.test.ts: real bash subprocesses against
 * temp git repos, no mocks. Covers the S2/S3 surface added on top of the
 * status/advance/doctor core.
 *
 * Bug each group catches (repo policy: name it or delete it):
 * - seed: wrong first stage per intent, duplicate stelow.json entries,
 *   missing validation (garbage intent/appetite accepted).
 * - schema: dispatch/surface drift (command exists but undocumented).
 * - advance flags: dry-run mutating state, JSON polluting stdout on error.
 * - ask: usage accepted loosely, missing identity hanging instead of
 *   refusing, timeout losing the pending file, collect not consuming the
 *   answer, re-run duplicating waits, cancel treated as submit.
 *
 * To run:  npm run test:integration -- stelow-cli-commands
 */
import { describe, it, expect, afterAll } from "vitest";
import { execSync, spawnSync, spawn } from "node:child_process";
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, existsSync, rmSync, utimesSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const HELPER = join(REPO_ROOT, "scripts", "stelow");
const TRANSITIONS_SRC = join(REPO_ROOT, "skills", "stelow-workflow-orchestrator", "references", "transitions.md");
const POLL_INTERVAL_MS = 25;
const PENDING_FILE_ATTEMPTS = 100;

interface Workdir { dir: string; stateDir: string; env: Record<string, string>; }

const workdirs: string[] = [];

function makeWorkdir(): Workdir {
  const id = randomBytes(6).toString("hex");
  const dir = mkdtempSync(join(tmpdir(), `stelow-cmd-${process.pid}-${id}`));
  execSync("git init -q", { cwd: dir });
  execSync("git config user.email test@test", { cwd: dir });
  execSync("git config user.name test", { cwd: dir });
  const stateDir = join(dir, ".stelow");
  mkdirSync(join(dir, "skills", "stelow-workflow-orchestrator", "references"), { recursive: true });
  writeFileSync(join(dir, "skills", "stelow-workflow-orchestrator", "references", "transitions.md"),
                readFileSync(TRANSITIONS_SRC));
  execSync("git add -A && git commit -q -m init", { cwd: dir });
  workdirs.push(dir);
  return {
    dir,
    stateDir,
    env: {
      STELOW_STATEDIR: stateDir,
      STELOW_TRANSITIONS: join(dir, "skills", "stelow-workflow-orchestrator", "references", "transitions.md"),
      STELOW_THREAD_ID: "thr_test123",
      STELOW_ASK_TIMEOUT_MS: "1500",
    },
  };
}

function run(wd: Workdir, args: string[], extraEnv: Record<string, string> = {}): { status: number; stdout: string; stderr: string } {
  const r = spawnSync("bash", [HELPER, ...args], {
    cwd: wd.dir, encoding: "utf8",
    env: { ...process.env, PATH: process.env.PATH ?? "", ...wd.env, ...extraEnv },
  });
  return { status: r.status ?? -1, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

async function waitForFile(path: string, attempts = PENDING_FILE_ATTEMPTS): Promise<boolean> {
  for (let attempt = 0; attempt < attempts; attempt++) {
    if (existsSync(path)) return true;
    await new Promise<void>((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }
  return existsSync(path);
}

afterAll(() => {
  for (const dir of workdirs) {
    try { rmSync(dir, { recursive: true, force: true }); } catch {}
  }
});

// ---------------------------------------------------------------------------

describe("seed", () => {
  it("mints a dated state dir with intent-correct first stage", () => {
    const wd = makeWorkdir();
    const r = run(wd, ["seed", "--name", "demo", "--intent", "feature"]);
    expect(r.status).toBe(0);
    const statePath = r.stdout.trim();
    expect(statePath).toMatch(/\.stelow\/\d{4}-\d{2}-\d{2}\/sw-[a-z0-9-]+\/state\.md$/);
    expect(existsSync(statePath)).toBe(true);
    const blob = readFileSync(statePath, "utf8");
    // Every intent route in stages.yaml starts at triage, so every intent
    // starts at triage. The seed used to start every intent but new-product
    // at setup, which no route declared.
    expect(blob).toMatch(/current_stage:\s*triage/);
    const tracking = JSON.parse(readFileSync(join(wd.dir, "stelow.json"), "utf8"));
    expect(tracking.workflows).toHaveLength(1);
    expect(tracking.workflows[0].dirHash).toMatch(/^sw-/);
  });

  it("starts new-product at triage", () => {
    const wd = makeWorkdir();
    const r = run(wd, ["seed", "--name", "np", "--intent", "new-product"]);
    expect(r.status).toBe(0);
    expect(readFileSync(r.stdout.trim(), "utf8")).toMatch(/current_stage:\s*triage/);
  });

  it("seed --json prints machine-readable paths", () => {
    const wd = makeWorkdir();
    const r = run(wd, ["seed", "--name", "j", "--intent", "feature", "--json"]);
    expect(r.status).toBe(0);
    const j = JSON.parse(r.stdout);
    expect(j.state).toMatch(/state\.md$/);
    expect(j.dirHash).toMatch(/^sw-/);
    expect(j.statedir).toContain(j.dirHash);
  });

  it("rejects bad intent, bad appetite, missing name with exit 2", () => {
    const wd = makeWorkdir();
    for (const args of [
      ["seed", "--name", "x", "--intent", "bogus"],
      ["seed", "--name", "x", "--intent", "feature", "--appetite", "Huge"],
      ["seed", "--intent", "feature"],
    ]) {
      const r = run(wd, args);
      expect(r.status).toBe(2);
    }
  });

  it("re-seeding the same name replaces the tracking entry (no duplicates)", () => {
    const wd = makeWorkdir();
    expect(run(wd, ["seed", "--name", "dup", "--intent", "feature"]).status).toBe(0);
    expect(run(wd, ["seed", "--name", "dup", "--intent", "feature"]).status).toBe(0);
    const tracking = JSON.parse(readFileSync(join(wd.dir, "stelow.json"), "utf8"));
    expect(tracking.workflows.filter((w: any) => w.name === "dup")).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------

describe("schema", () => {
  it("lists every dispatch subcommand with usage and exit codes", () => {
    const wd = makeWorkdir();
    const r = run(wd, ["schema"]);
    expect(r.status).toBe(0);
    const j = JSON.parse(r.stdout);
    for (const cmd of ["status", "advance", "doctor", "seed", "ask", "sync-scopes", "lock", "config", "scope", "guard-judge"]) {
      expect(Object.keys(j), `schema covers ${cmd}`).toContain(cmd);
      expect(j[cmd].usage, `${cmd} usage`).toBeTruthy();
      expect(j[cmd].exit_codes, `${cmd} exit codes`).toBeTruthy();
    }
  });

  it("declares the two knobs doctor reads for the recipe check", () => {
    const wd = makeWorkdir();
    const j = JSON.parse(run(wd, ["schema"]).stdout);
    for (const knob of ["STELOW_STAGES", "STELOW_RECIPES"]) {
      expect(j.doctor.env, `schema documents ${knob}`).toContain(knob);
    }
  });

  it("rejects unknown commands with exit 2", () => {
    const wd = makeWorkdir();
    expect(run(wd, ["schema", "bogus"]).status).toBe(2);
  });
});

// ---------------------------------------------------------------------------

describe("advance flags", () => {
  function seeded(wd: Workdir): string {
    const r = run(wd, ["seed", "--name", "d", "--intent", "feature"]);
    expect(r.status).toBe(0);
    return r.stdout.trim();
  }

  it("--dry-run validates without mutating", () => {
    const wd = makeWorkdir();
    const statePath = seeded(wd);
    const env = { STELOW_STATEDIR: statePath.replace(/\/state\.md$/, "") };
    const before = readFileSync(statePath);
    const r = run(wd, ["advance", "select", "--dry-run"], env);
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("would advance triage -> select");
    expect(Buffer.compare(before, readFileSync(statePath))).toBe(0);
  });

  it("--dry-run still refuses invalid transitions", () => {
    const wd = makeWorkdir();
    const statePath = seeded(wd);
    const env = { STELOW_STATEDIR: statePath.replace(/\/state\.md$/, "") };
    const r = run(wd, ["advance", "scope", "--dry-run"], env);
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain("invalid transition");
  });

  it("--json prints previous/advanced stages", () => {
    const wd = makeWorkdir();
    const statePath = seeded(wd);
    const env = { STELOW_STATEDIR: statePath.replace(/\/state\.md$/, "") };
    const r = run(wd, ["advance", "select", "--json"], env);
    expect(r.status).toBe(0);
    expect(JSON.parse(r.stdout)).toEqual({ advanced_to: "select", previous_stage: "triage" });
  });
});

// ---------------------------------------------------------------------------

describe("ask file protocol", () => {
  it("usage errors exit 2 (single option, --thread flag, missing identity)", () => {
    const wd = makeWorkdir();
    expect(run(wd, ["ask", "--question", "Q?"]).status).toBe(2);
    expect(run(wd, ["ask", "--thread", "x", "--question", "Q?", "--option", "A", "--option", "B"]).status).toBe(2);
    const r = run(wd, ["ask", "--question", "Q?", "--option", "A", "--option", "B"], { STELOW_THREAD_ID: "", BB_THREAD_ID: "" });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("STELOW_THREAD_ID");
  });

  it("timeout keeps pending.json and exits 1 with STOP-and-wait", () => {
    const wd = makeWorkdir();
    const r = run(wd, ["ask", "--question", "Color?", "--option", "Red", "--option", "Blue"]);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("STOP and wait");
    const pending = JSON.parse(readFileSync(join(wd.stateDir, "ask", "pending.json"), "utf8"));
    expect(pending.questions).toHaveLength(1);
    expect(pending.questions[0].id).toBe("q1");
    expect(pending.questions[0].options.map((o: any) => o.label)).toEqual(["Red", "Blue"]);
    expect(pending.thread_id).toBe("thr_test123");
  });

  it("contract ids travel with their group into pending.json", () => {
    const wd = makeWorkdir();
    const askDir = join(wd.stateDir, "ask");
    const r = run(wd, ["ask", "--question", "Color?", "--contract", "interface-pick", "--option", "Red", "--option", "Blue"]);
    expect(r.status).toBe(1);
    const pending = JSON.parse(readFileSync(join(askDir, "pending.json"), "utf8"));
    expect(pending.questions[0].contract).toBe("interface-pick");
    const plain = run(wd, ["ask", "--question", "Other?", "--option", "A", "--option", "B"]);
    expect(plain.status).toBe(1);
    const pendingPlain = JSON.parse(readFileSync(join(askDir, "pending.json"), "utf8"));
    expect(pendingPlain.questions[0].contract).toBeNull();
  });

  it("contract misuse fails fast with usage errors", () => {
    const wd = makeWorkdir();
    expect(run(wd, ["ask", "--question", "Q?", "--contract", "not a slug!", "--option", "A", "--option", "B"]).status).toBe(2);
    expect(run(wd, ["ask", "--contract", "x", "--question", "Q?", "--option", "A", "--option", "B"]).status).toBe(2);
  });

  it("collects an arrived answer and consumes it", async () => {
    const wd = makeWorkdir();
    const askDir = join(wd.stateDir, "ask");
    const child = spawn("bash", [HELPER, "ask", "--question", "Color?", "--option", "Red", "--option", "Blue"], {
      cwd: wd.dir, env: { ...process.env, PATH: process.env.PATH ?? "", ...wd.env },
    });
    let stdout = "";
    child.stdout.on("data", (chunk) => { stdout += String(chunk); });
    // Wait for the helper's durable handoff before writing the answer.
    expect(await waitForFile(join(askDir, "pending.json"))).toBe(true);
    writeFileSync(join(askDir, "answer.json"), JSON.stringify({ answers: { q1: ["Red"] } }));
    const exit: number = await new Promise((resolve) => child.on("close", resolve));
    expect(exit).toBe(0);
    expect(JSON.parse(stdout)).toEqual({ answers: { q1: ["Red"] } });
    expect(existsSync(join(askDir, "answer.json"))).toBe(false);
  });

  it("re-run with live pending refuses instead of duplicating the wait", () => {
    const wd = makeWorkdir();
    const askDir = join(wd.stateDir, "ask");
    mkdirSync(askDir, { recursive: true });
    writeFileSync(join(askDir, "pending.json"), JSON.stringify({
      questions: [{ id: "q1", question: "Q?", multiple: false, options: [] }],
      thread_id: "thr_test123",
      asked_at: new Date().toISOString(),
      asked_at_ms: Date.now(),
      timeout_ms: 3600000,
    }));
    const r = run(wd, ["ask", "--question", "Other?", "--option", "A", "--option", "B"]);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("already pending");
  });

  it("explicit cancel surfaces raw JSON with exit 1", async () => {
    const wd = makeWorkdir();
    const askDir = join(wd.stateDir, "ask");
    const child = spawn("bash", [HELPER, "ask", "--question", "Q?", "--option", "A", "--option", "B"], {
      cwd: wd.dir, env: { ...process.env, PATH: process.env.PATH ?? "", ...wd.env },
    });
    let stdout = "";
    child.stdout.on("data", (chunk) => { stdout += String(chunk); });
    expect(await waitForFile(join(askDir, "pending.json"))).toBe(true);
    writeFileSync(join(askDir, "answer.json"), JSON.stringify({ cancelled: true, reason: "user" }));
    const exit: number = await new Promise((resolve) => child.on("close", resolve));
    expect(exit).toBe(1);
    expect(JSON.parse(stdout).cancelled).toBe(true);
  });
});

// ---------------------------------------------------------------------------

describe("read-only commands never touch the filesystem", () => {
  it("status/doctor/dry-run do not create a missing state dir", () => {
    const wd = makeWorkdir();
    const ghost = join(wd.dir, ".stelow", "2099-01-01", "sw-ghost");
    const env = { STELOW_STATEDIR: ghost, STELOW_TRANSITIONS: TRANSITIONS_SRC };
    run(wd, ["status"], env);
    run(wd, ["doctor"], env);
    expect(existsSync(ghost)).toBe(false);
  });
});

// ---------------------------------------------------------------------------

describe("doctor verdicts", () => {
  const STAGES = "version: 2\n\nstages:\n  - name: shape\n    execution:\n      recipe: nope\n";

  function writeStages(wd: Workdir, yaml: string): void {
    mkdirSync(join(wd.dir, "skills", "stelow-workflow-orchestrator"), { recursive: true });
    writeFileSync(join(wd.dir, "skills", "stelow-workflow-orchestrator", "stages.yaml"), yaml);
  }

  it("a warn-only run exits 0 and does not print the trusted sentence", () => {
    const wd = makeWorkdir();
    // Only the stale lock is wrong: stages and recipe both resolve.
    writeStages(wd, STAGES);
    mkdirSync(join(wd.dir, "recipes"), { recursive: true });
    writeFileSync(join(wd.dir, "recipes", "nope.yaml"), "id: nope\n");
    mkdirSync(join(wd.dir, ".stelow", "lock"), { recursive: true });
    writeFileSync(join(wd.dir, ".stelow", "lock", "pid"), "1");
    writeFileSync(join(wd.dir, ".stelow", "lock", "host"), "test");
    const past = new Date(Date.now() - 5 * 60 * 1000);
    utimesSync(join(wd.dir, ".stelow", "lock"), past, past);
    const r = run(wd, ["doctor"]);
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/warn\s+stale-lock/);
    expect(r.stdout).not.toContain("ok (no drift)");
  });

  it("a missing recipe file exits 1 and names stage, recipe and path", () => {
    const wd = makeWorkdir();
    writeStages(wd, STAGES);
    mkdirSync(join(wd.dir, "recipes"), { recursive: true });
    const r = run(wd, ["doctor"]);
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(/error\s+recipe-missing\s+stage shape: recipe 'nope' has no file at recipes\/nope\.yaml/);
  });
});

describe("sync-scopes", () => {
  const SPEC = [
    "[SCOPE-1] Login",
    "[TYPE] feature",
    "[MAX_ITERATIONS] 5",
    "Objective: Implement login",
    "Dependencies: None",
    "DoD: works",
    "[TARGET_FILES]",
    "- src/auth/**",
    "",
    "[SCOPE-2] Speed",
    "[TYPE] optimization",
    "Objective: Faster",
    "Dependencies: SCOPE-1",
    "DoD: fast",
    "",
  ].join("\n");

  function seedWithSpec(wdName: string): { wd: any; statedir: string } {
    const wd = makeWorkdir();
    const seed = run(wd, ["seed", "--name", wdName, "--intent", "feature", "--json"]);
    expect(seed.status).toBe(0);
    const statedir = (JSON.parse(seed.stdout) as any).statedir as string;
    mkdirSync(join(statedir, "plans"), { recursive: true });
    writeFileSync(join(statedir, "plans", "spec-tech_v1.md"), SPEC);
    return { wd, statedir };
  }

  it("parses [SCOPE-N] blocks into wf.scopes[]", () => {
    const { wd, statedir } = seedWithSpec("sync-parse");
    const env = { STELOW_STATEDIR: statedir };
    const r = run(wd, ["sync-scopes", "--json"], env);
    expect(r.status).toBe(0);
    expect(Object.keys(JSON.parse(r.stdout)).sort()).toEqual(["dirHash", "parallelBatch", "specTechFile", "synced"]);
    expect(JSON.parse(r.stdout).synced).toBe(2);
    const tracking = JSON.parse(readFileSync(join(wd.dir, "stelow.json"), "utf8"));
    const scopes = tracking.workflows[0].scopes;
    expect(scopes.map((s: any) => s.id)).toEqual(["scope-1", "scope-2"]);
    expect(scopes[0]).toMatchObject({ type: "feature", name: "Login", maxIterations: 5, status: "pending" });
    expect(Object.keys(scopes[0]).sort()).toEqual(
      ["blockedBy", "declaredTasks", "id", "maxIterations", "name", "status", "targetFiles", "type"],
    );
    expect(scopes[0].targetFiles).toEqual(["src/auth/**"]);
    expect(scopes[1]).toMatchObject({ type: "optimization", maxIterations: 3 });
    expect(scopes[1].blockedBy).toEqual(["scope-1"]);
    expect(tracking.workflows[0].specTechFile).toBe("spec-tech_v1.md");
  });

  it("parses human ### SCOPE-N headings as a fallback", () => {
    const wd = makeWorkdir();
    const seed = run(wd, ["seed", "--name", "sync-human", "--intent", "feature", "--json"]);
    expect(seed.status).toBe(0);
    const statedir = (JSON.parse(seed.stdout) as any).statedir as string;
    mkdirSync(join(statedir, "plans"), { recursive: true });
    writeFileSync(join(statedir, "plans", "spec-tech_v1.md"), [
      "## 1. Identified Scopes",
      "",
      "### SCOPE-1: Overlay split",
      "[TYPE] feature",
      "Dependencies: none",
      "",
      "### SCOPE-2: Drawer fallback",
      "Dependencies: SCOPE-1",
      "",
    ].join("\n"));
    const r = run(wd, ["sync-scopes", "--json"], { STELOW_STATEDIR: statedir });
    expect(r.status).toBe(0);
    expect(JSON.parse(r.stdout).synced).toBe(2);
    const tracking = JSON.parse(readFileSync(join(wd.dir, "stelow.json"), "utf8"));
    expect(tracking.workflows[0].scopes.map((s: any) => s.id)).toEqual(["scope-1", "scope-2"]);
    expect(tracking.workflows[0].scopes[1].blockedBy).toEqual(["scope-1"]);
  });

  it("derives parallelBatch: one entry per dependency level, never mixing levels", () => {
    // Bug it catches: a batch that mixes dependency levels dispatches a scope
    // before its dependency closed, and a level computed from array position
    // (rather than from blockedBy) puts scope-2 with scope-5 when the plan
    // numbers them out of dependency order.
    const wd = makeWorkdir();
    const seed = run(wd, ["seed", "--name", "sync-batch", "--intent", "feature", "--json"]);
    expect(seed.status).toBe(0);
    const statedir = (JSON.parse(seed.stdout) as any).statedir as string;
    mkdirSync(join(statedir, "plans"), { recursive: true });
    // Declared out of numeric order on purpose: scope-5 opens the graph.
    writeFileSync(join(statedir, "plans", "spec-tech_v1.md"), [
      "[SCOPE-1] Leaf b", "Dependencies: SCOPE-4", "",
      "[SCOPE-2] Leaf a", "Dependencies: SCOPE-4", "",
      "[SCOPE-3] Join", "Dependencies: SCOPE-1, SCOPE-2", "",
      "[SCOPE-4] Middle", "Dependencies: SCOPE-5", "",
      "[SCOPE-5] Root", "Dependencies: none", "",
    ].join("\n"));
    const r = run(wd, ["sync-scopes", "--json"], { STELOW_STATEDIR: statedir });
    expect(r.status).toBe(0);
    const batches = JSON.parse(r.stdout).parallelBatch;
    expect(batches).toEqual([["scope-5"], ["scope-4"], ["scope-1", "scope-2"], ["scope-3"]]);
    const tracking = JSON.parse(readFileSync(join(wd.dir, "stelow.json"), "utf8"));
    expect(tracking.workflows[0].parallelBatch).toEqual(batches);
  });

  it("puts independent scopes in one level and keeps the no-op reply's batch current", () => {
    // Bug it catches: the idempotent early-return path answering with a batch
    // key that is absent (or stale) from tracking, so a host reading the
    // second call gets [] and concludes nothing can run concurrently.
    const { wd, statedir } = seedWithSpec("sync-batch-indep");
    const env = { STELOW_STATEDIR: statedir };
    const first = JSON.parse(run(wd, ["sync-scopes", "--json"], env).stdout);
    // SPEC's scope-1 blocks scope-2, so scope-1 stands alone at level 0.
    expect(first.parallelBatch).toEqual([["scope-1"], ["scope-2"]]);
    const second = JSON.parse(run(wd, ["sync-scopes", "--json"], env).stdout);
    expect(second.synced).toBe(0);
    expect(second.parallelBatch).toEqual([["scope-1"], ["scope-2"]]);
  });

  it("is idempotent on second run", () => {
    const { wd, statedir } = seedWithSpec("sync-idem");
    const env = { STELOW_STATEDIR: statedir };
    expect(run(wd, ["sync-scopes", "--json"], env).status).toBe(0);
    const second = run(wd, ["sync-scopes", "--json"], env);
    expect(second.status).toBe(0);
    expect(JSON.parse(second.stdout).synced).toBe(0);
  });

  it("missing spec-tech is an exit-0 no-op", () => {
    const wd = makeWorkdir();
    const seed = run(wd, ["seed", "--name", "sync-empty", "--intent", "feature", "--json"]);
    expect(seed.status).toBe(0);
    const statedir = (JSON.parse(seed.stdout) as any).statedir as string;
    const r = run(wd, ["sync-scopes"], { STELOW_STATEDIR: statedir });
    expect(r.status).toBe(0);
    const tracking = JSON.parse(readFileSync(join(wd.dir, "stelow.json"), "utf8"));
    expect(tracking.workflows[0].scopes ?? []).toEqual([]);
  });

  it("rejects unknown flags with exit 2", () => {
    const wd = makeWorkdir();
    expect(run(wd, ["sync-scopes", "--bogus"]).status).toBe(2);
  });

describe("scope", () => {
  const SPEC = [
    "[SCOPE-1] Login",
    "[TYPE] feature",
    "Dependencies: none",
    "",
    "[SCOPE-2] Speed",
    "Dependencies: SCOPE-1",
    "",
  ].join("\n");

  function seedScope(wdName: string): { wd: any; statedir: string } {
    const wd = makeWorkdir();
    const seed = run(wd, ["seed", "--name", wdName, "--intent", "feature", "--json"]);
    expect(seed.status).toBe(0);
    const statedir = (JSON.parse(seed.stdout) as any).statedir as string;
    mkdirSync(join(statedir, "plans"), { recursive: true });
    writeFileSync(join(statedir, "plans", "spec-tech_v1.md"), SPEC);
    expect(run(wd, ["sync-scopes"], { STELOW_STATEDIR: statedir }).status).toBe(0);
    writeContracts(statedir, SPEC);
    return { wd, statedir };
  }

  /** One frozen contract per scope: `scope done` projects the card's frozen
   * acceptance from `<statedir>/scopes/<id>.json`, so a fixture with closed
   * scopes and no contracts could never freeze. */
  const SCOPE_CONTRACT = {
    acceptance_criteria: ["the scope closes"],
    verify_commands: ["npm test"],
    target_files: ["src/scope.ts"],
    test_map: { "tests/scope.test.ts": ["the scope closes"] },
    freeze_sha: "abc123",
    red_proof: {
      failed_command: "npm test",
      exit_code: 1,
      output_excerpt: "not ok 1 - the scope closes",
    },
    baseline: { "npm test": 1 },
  };

  function writeContracts(statedir: string, spec: string): void {
    mkdirSync(join(statedir, "scopes"), { recursive: true });
    for (const match of spec.matchAll(/\[SCOPE-(\d+)\]/g)) {
      writeFileSync(
        join(statedir, "scopes", `scope-${match[1]}.json`),
        JSON.stringify(SCOPE_CONTRACT, null, 2),
      );
    }
  }

  function scopesOf(wd: any): any[] {
    return JSON.parse(readFileSync(join(wd.dir, "stelow.json"), "utf8")).workflows[0].scopes;
  }

  // Red-first contract (Fase 1 Executor): scope done requires a complete
  // Record in strict mode — verified + red_proof + freeze_sha + baseline.
  const FULL_RECORD = {
    verified: true,
    red_proof: {
      failed_command: "npm test",
      exit_code: 1,
      output_excerpt: "AssertionError: expected 200, got 500",
    },
    freeze_sha: "abc123",
    baseline: { "npm test": 1 },
  };

  function setRecord(wd: any, id: string, record: unknown): void {
    const t = JSON.parse(readFileSync(join(wd.dir, "stelow.json"), "utf8"));
    t.workflows[0].scopes.find((s: any) => s.id === id).record = record;
    writeFileSync(join(wd.dir, "stelow.json"), JSON.stringify(t, null, 2));
  }

  it("starts a scope with started_at and enforces dependency order", () => {
    const { wd, statedir } = seedScope("scope-start");
    const env = { STELOW_STATEDIR: statedir };
    expect(run(wd, ["scope", "start", "--scope", "scope-2"], env).status).toBe(1);
    const started = run(wd, ["scope", "start", "--scope", "scope-1", "--json"], env);
    expect(started.status).toBe(0);
    expect(JSON.parse(started.stdout)).toMatchObject({ id: "scope-1", status: "in-progress" });
    expect(typeof JSON.parse(started.stdout).started_at).toBe("string");
    const first = scopesOf(wd).find((s: any) => s.id === "scope-1");
    expect(first.status).toBe("in-progress");
    expect(typeof first.started_at).toBe("string");
    setRecord(wd, "scope-1", { ...FULL_RECORD });
    expect(run(wd, ["scope", "done", "--scope", "scope-1"], env).status).toBe(0);
    expect(run(wd, ["scope", "start", "--scope", "scope-2"], env).status).toBe(0);
    expect(run(wd, ["scope", "start", "--scope", "scope-1"], env).status).toBe(1);
  });

  it("closes only with shut tasks and never regresses", () => {
    const { wd, statedir } = seedScope("scope-done");
    const env = { STELOW_STATEDIR: statedir };
    expect(run(wd, ["scope", "start", "--scope", "scope-1"], env).status).toBe(0);
    expect(run(wd, ["scope", "done", "--scope", "scope-9"], env).status).toBe(1);
    setRecord(wd, "scope-1", { ...FULL_RECORD });
    expect(run(wd, ["scope", "done", "--scope", "scope-1", "--json"], env).status).toBe(0);
    expect(scopesOf(wd).find((s: any) => s.id === "scope-1").status).toBe("done");
    expect(run(wd, ["scope", "done", "--scope", "scope-1"], env).status).toBe(1);
    expect(run(wd, ["scope", "start", "--scope", "scope-1"], env).status).toBe(1);
  });

  it("refuses done on open tasks and unverified records", () => {
    const { wd, statedir } = seedScope("scope-gates");
    const env = { STELOW_STATEDIR: statedir };
    expect(run(wd, ["scope", "start", "--scope", "scope-1"], env).status).toBe(0);
    const tracking = () => JSON.parse(readFileSync(join(wd.dir, "stelow.json"), "utf8"));
    const setScope = (fn: (s: any) => void) => {
      const t = tracking();
      fn(t.workflows[0].scopes.find((s: any) => s.id === "scope-1"));
      writeFileSync(join(wd.dir, "stelow.json"), JSON.stringify(t, null, 2));
    };
    setScope((s) => { s.tasks = [{ id: "1.1", name: "x", status: "pending", source: "planned" }]; });
    // AC1 is "refuse, naming how to resolve them": a guard with no exit is the
    // bug this ticket exists to remove, so pin the redirect, not only the exit.
    const openRefusal = run(wd, ["scope", "done", "--scope", "scope-1"], env);
    expect(openRefusal.status).toBe(1);
    expect(openRefusal.stderr).toMatch(/seed-tasks --scope scope-1 --tasks '<every planned task you seeded/);
    setScope((s) => { s.tasks = [{ id: "1.1", name: "x", status: "done", source: "planned" }]; s.record = { verified: false }; });
    expect(run(wd, ["scope", "done", "--scope", "scope-1"], env).status).toBe(1);
    setScope((s) => { s.record = { ...FULL_RECORD }; });
    expect(run(wd, ["scope", "done", "--scope", "scope-1"], env).status).toBe(0);
  });

  it("persists iteration and actual files on done", () => {
    const { wd, statedir } = seedScope("scope-close-meta");
    const env = { STELOW_STATEDIR: statedir };
    expect(run(wd, ["scope", "start", "--scope", "scope-1"], env).status).toBe(0);
    setRecord(wd, "scope-1", { ...FULL_RECORD });
    expect(run(wd, ["scope", "done", "--scope", "scope-1", "--iteration", "3", "--actual-files", "a.ts,b.ts"], env).status).toBe(0);
    const scope = JSON.parse(readFileSync(join(wd.dir, "stelow.json"), "utf8")).workflows[0].scopes.find((s: any) => s.id === "scope-1");
    expect(scope).toMatchObject({ status: "done", iteration: 3, actual_files: ["a.ts", "b.ts"] });
    expect(run(wd, ["scope", "done", "--scope", "scope-1", "--iteration", "x"], env).status).toBe(2);
  });

  it("seeds planned tasks with validation, preserving discovered", () => {
    const { wd, statedir } = seedScope("scope-seed");
    const env = { STELOW_STATEDIR: statedir };
    const seed = (tasks: unknown) => run(wd, ["scope", "seed-tasks", "--scope", "scope-1", "--tasks", JSON.stringify(tasks), "--json"], env);
    expect(seed([]).status).toBe(1);
    expect(seed([{ name: "x" }]).status).toBe(1);
    expect(seed([{ id: "1.1", name: "x", source: "nope" }]).status).toBe(1);
    expect(seed([{ id: "1.1", name: "x", status: "done", source: "discovered" }]).status).toBe(1);
    expect(seed("nope").status).toBe(2);
    const ok = seed([{ id: "1.1", name: "Migration" }, { id: "1.2", name: "Endpoint", status: "pending" }]);
    expect(ok.status).toBe(0);
    expect(JSON.parse(ok.stdout)).toMatchObject({ id: "scope-1", seeded: 2, kept_discovered: 0 });
    const started = run(wd, ["scope", "start", "--scope", "scope-2", "--start-sha", "abc123"], env);
    expect(started.status).toBe(1);
    expect(seed([{ id: "1.1", name: "Migration", status: "done" }, { id: "1.2", name: "Endpoint", status: "done" }]).status).toBe(0);
    setRecord(wd, "scope-1", { ...FULL_RECORD });
    expect(run(wd, ["scope", "done", "--scope", "scope-1"], env).status).toBe(0);
    expect(run(wd, ["scope", "start", "--scope", "scope-2", "--start-sha", "abc123"], env).status).toBe(0);
    expect(JSON.parse(readFileSync(join(wd.dir, "stelow.json"), "utf8")).workflows[0].scopes.find((s: any) => s.id === "scope-2").start_sha).toBe("abc123");
    const again = seed([{ id: "1.1", name: "Migration v2" }]);
    expect(again.status).toBe(0);
    const tasks = JSON.parse(readFileSync(join(wd.dir, "stelow.json"), "utf8")).workflows[0].scopes.find((s: any) => s.id === "scope-1").tasks;
    expect(tasks.map((t: any) => t.id)).toEqual(["1.1"]);
    expect(tasks[0]).toMatchObject({ name: "Migration v2", source: "planned", status: "pending" });
  });

  const DECLARED_SPEC = [
    "[SCOPE-1] Login",
    "[TYPE] feature",
    "Dependencies: none",
    "",
    "| # | Task | Components | Risk | Done Criterion | Order Rationale |",
    "|---|------|-----------|------|----------------|-----------------|",
    "| 1.1 | Index | db | 2 | index exists | first |",
    "| 1.2 | Endpoint | api | 1 | 200 | after index |",
    "",
    "[SCOPE-2] Speed",
    "Dependencies: none",
    "",
    "| AC | Check |",
    "|----|-------|",
    "| 2.1 | faster |",
    "",
    "[SCOPE-3] Migrate",
    "Dependencies: none",
    "",
    "| # | Task | Components | Risk | Done Criterion | Order Rationale |",
    "|---|------|-----------|------|----------------|-----------------|",
    "| T1 | Copy rows | db | 2 | rows equal | only task |",
    "",
    "[SCOPE-4] Cleanup",
    "Dependencies: none",
    "",
    "| # | Task | Components | Risk | Done Criterion | Order Rationale |",
    "|---|------|-----------|------|----------------|-----------------|",
    "| **Total** | 2 tasks | - | - | - | - |",
    "",
  ].join("\n");

  it("refuses done on a task the spec declares but no worker claimed", () => {
    // The bug this catches: the plan's Tasks table read as a checklist somebody
    // executed. A scope whose declared rows were never seeded could close, so a
    // card reached a completed stage with every task the spec declared open.
    const { wd, statedir } = seedWithCustomSpec("scope-declared", DECLARED_SPEC);
    const env = { STELOW_STATEDIR: statedir };
    const sync = run(wd, ["sync-scopes"], env);
    expect(sync.status).toBe(0);
    expect(scopesOf(wd)[0].declaredTasks).toEqual([
      { id: "1.1", name: "Index" },
      { id: "1.2", name: "Endpoint" },
    ]);
    // Only a `#`/Task table declares tasks: reading a criteria table as rows
    // would refuse a close over work the plan never declared.
    expect(scopesOf(wd)[1].declaredTasks).toEqual([]);
    // The id is the row's first cell as written, so a plan in another id
    // dialect still declares its work and its scope still cannot close unclaimed.
    expect(scopesOf(wd)[2].declaredTasks).toEqual([{ id: "T1", name: "Copy rows" }]);
    // A row the parser cannot read is named, never dropped in silence: silence
    // is what let a scope close over a declaration nothing could see.
    expect(scopesOf(wd)[3].declaredTasks).toEqual([]);
    expect(sync.stderr).toMatch(/scope-4: 1 Tasks-table row\(s\) have no plain id/);
    expect(sync.stderr).toMatch(/\*\*Total\*\*/);
    writeContracts(statedir, DECLARED_SPEC);
    expect(run(wd, ["scope", "start", "--scope", "scope-1"], env).status).toBe(0);
    const claim = (rows: unknown) =>
      run(wd, ["scope", "seed-tasks", "--scope", "scope-1", "--tasks", JSON.stringify(rows), "--json"], env);
    expect(claim([{ id: "1.1", name: "Index", status: "done" }]).status).toBe(0);
    setRecord(wd, "scope-1", { ...FULL_RECORD });
    const refused = run(wd, ["scope", "done", "--scope", "scope-1"], env);
    expect(refused.status).toBe(1);
    expect(refused.stderr).toMatch(/1 task\(s\) the spec declares but no worker claimed/);
    expect(refused.stderr).toMatch(/stelow scope seed-tasks --scope scope-1/);
    expect(refused.stderr).toMatch(/1\.2/);
    expect(scopesOf(wd)[0].status).toBe("in-progress");
    // Claiming it is one exit; `skipped` is a claim too — the worker saw the row.
    expect(claim([
      { id: "1.1", name: "Index", status: "done" },
      { id: "1.2", name: "Endpoint", status: "skipped" },
    ]).status).toBe(0);
    expect(run(wd, ["scope", "done", "--scope", "scope-1"], env).status).toBe(0);
  });

  it("refreshes a declared row an in-place plan edit dropped, keeping the scope in flight", () => {
    // The other exit the refusal names: the plan is the only author of a
    // declared row, so dropping or adapting one reaches the tracker on the next
    // sync. A new plan revision would re-parse every scope back to `pending`
    // and roll back the one being closed, so that is not the exit.
    const { wd, statedir } = seedWithCustomSpec("scope-declared-edit", DECLARED_SPEC);
    const env = { STELOW_STATEDIR: statedir };
    expect(run(wd, ["sync-scopes"], env).status).toBe(0);
    writeContracts(statedir, DECLARED_SPEC);
    expect(run(wd, ["scope", "start", "--scope", "scope-1"], env).status).toBe(0);
    expect(run(wd, ["scope", "seed-tasks", "--scope", "scope-1", "--tasks",
      JSON.stringify([{ id: "1.1", name: "Index", status: "done" }]), "--json"], env).status).toBe(0);
    setRecord(wd, "scope-1", { ...FULL_RECORD });
    expect(run(wd, ["scope", "done", "--scope", "scope-1"], env).status).toBe(1);
    const planPath = join(statedir, "plans", "spec-tech_v1.md");
    writeFileSync(planPath, readFileSync(planPath, "utf8").replace(/^\| 1\.2 \|.*\n/m, ""));
    expect(run(wd, ["sync-scopes"], env).status).toBe(0);
    const scope = scopesOf(wd)[0];
    expect(scope.declaredTasks).toEqual([{ id: "1.1", name: "Index" }]);
    expect(scope.status).toBe("in-progress");
    expect(run(wd, ["scope", "done", "--scope", "scope-1"], env).status).toBe(0);
  });

  it("rejects usage with exit 2", () => {
    const wd = makeWorkdir();
    expect(run(wd, ["scope"]).status).toBe(2);
    expect(run(wd, ["scope", "start"]).status).toBe(2);
  });

  it("refuses op-scoped flags on the wrong op", () => {
    const { wd, statedir } = seedScope("scope-flags");
    const env = { STELOW_STATEDIR: statedir };
    expect(run(wd, ["scope", "start", "--scope", "scope-1", "--iteration", "2"], env).status).toBe(2);
    expect(run(wd, ["scope", "done", "--scope", "scope-1", "--start-sha", "x"], env).status).toBe(2);
    expect(run(wd, ["scope", "start", "--scope", "scope-1", "--tasks", "[]"], env).status).toBe(2);
  });
});

  function seedWithCustomSpec(wdName: string, spec: string): { wd: any; statedir: string } {
    const wd = makeWorkdir();
    const seed = run(wd, ["seed", "--name", wdName, "--intent", "feature", "--json"]);
    expect(seed.status).toBe(0);
    const statedir = (JSON.parse(seed.stdout) as any).statedir as string;
    mkdirSync(join(statedir, "plans"), { recursive: true });
    writeFileSync(join(statedir, "plans", "spec-tech_v1.md"), spec);
    return { wd, statedir };
  }

  const scope = (n: number, deps: string) =>
    `[SCOPE-${n}] Scope ${n}\n[TYPE] feature\nObjective: work\nDependencies: ${deps}\nDoD: done\n`;

  it("refuses a 2-cycle with exit 1 and names the cycle", () => {
    const { wd, statedir } = seedWithCustomSpec("sync-cycle2", scope(1, "SCOPE-2") + "\n" + scope(2, "SCOPE-1"));
    const r = run(wd, ["sync-scopes", "--json"], { STELOW_STATEDIR: statedir });
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/blockedBy cycle detected: scope-1 -> scope-2 -> scope-1/);
    const tracking = JSON.parse(readFileSync(join(wd.dir, "stelow.json"), "utf8"));
    expect(tracking.workflows[0].scopes ?? []).toEqual([]);
  });

  it("refuses a self-block with exit 1", () => {
    const { wd, statedir } = seedWithCustomSpec("sync-self", scope(1, "SCOPE-1"));
    const r = run(wd, ["sync-scopes"], { STELOW_STATEDIR: statedir });
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/scope-1 -> scope-1/);
  });

  it("refuses a 3-cycle with exit 1", () => {
    const spec = scope(1, "SCOPE-3") + "\n" + scope(2, "SCOPE-1") + "\n" + scope(3, "SCOPE-2");
    const { wd, statedir } = seedWithCustomSpec("sync-cycle3", spec);
    const r = run(wd, ["sync-scopes"], { STELOW_STATEDIR: statedir });
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/blockedBy cycle detected/);
  });

  it("accepts a diamond (no false positive) and warns on dangling refs", () => {
    const spec = scope(1, "None") + "\n" + scope(2, "SCOPE-1") + "\n" + scope(3, "SCOPE-1") + "\n" + scope(4, "SCOPE-2, SCOPE-3, SCOPE-9");
    const { wd, statedir } = seedWithCustomSpec("sync-diamond", spec);
    const r = run(wd, ["sync-scopes", "--json"], { STELOW_STATEDIR: statedir });
    expect(r.status).toBe(0);
    expect(JSON.parse(r.stdout).synced).toBe(4);
    expect(r.stderr).toMatch(/unknown scopes.*scope-9/);
    const tracking = JSON.parse(readFileSync(join(wd.dir, "stelow.json"), "utf8"));
    expect(tracking.workflows[0].scopes[3].blockedBy).toEqual(["scope-2", "scope-3", "scope-9"]);
  });

  it("preserves audit-gap scopes and discovered tasks across a spec revision", () => {
    const { wd, statedir } = seedWithSpec("sync-preserve");
    const env = { STELOW_STATEDIR: statedir };
    expect(run(wd, ["sync-scopes", "--json"], env).status).toBe(0);
    // Host-created rework scope + executor-discovered task (not in the spec).
    const trackingPath = join(wd.dir, "stelow.json");
    const tracking = JSON.parse(readFileSync(trackingPath, "utf8"));
    tracking.workflows[0].scopes.push({ id: "scope-4", name: "Rework", status: "in-progress", source: "audit-gap", gap: "tokens never expire", tasks: [] });
    tracking.workflows[0].scopes[0].tasks = [{ id: "1.1", name: "Index", source: "discovered", status: "pending", note: "slow query" }];
    writeFileSync(trackingPath, JSON.stringify(tracking));
    // Revise the spec (v2 keeps both scopes) and re-sync.
    writeFileSync(join(statedir, "plans", "spec-tech_v2.md"), SPEC);
    const r = run(wd, ["sync-scopes", "--json"], env);
    expect(r.status).toBe(0);
    expect(JSON.parse(r.stdout).synced).toBe(3);
    const after = JSON.parse(readFileSync(trackingPath, "utf8")).workflows[0].scopes;
    expect(after.map((s: any) => s.id)).toEqual(["scope-1", "scope-2", "scope-4"]);
    expect(after[2]).toMatchObject({ source: "audit-gap", status: "in-progress", gap: "tokens never expire" });
    expect(after[0].tasks).toEqual([{ id: "1.1", name: "Index", source: "discovered", status: "pending", note: "slow query" }]);
    expect(after[0].discovered_tasks_count).toBe(1);
  });

  it("rehouses an audit-gap scope when a revised spec reuses its number", () => {
    const { wd, statedir } = seedWithSpec("sync-collide");
    const env = { STELOW_STATEDIR: statedir };
    expect(run(wd, ["sync-scopes", "--json"], env).status).toBe(0);
    const trackingPath = join(wd.dir, "stelow.json");
    const tracking = JSON.parse(readFileSync(trackingPath, "utf8"));
    tracking.workflows[0].scopes.push({ id: "scope-3", name: "Rework", status: "in-progress", source: "audit-gap", gap: "late gap", tasks: [] });
    writeFileSync(trackingPath, JSON.stringify(tracking));
    // v2 adds a third spec scope that collides with the rework number.
    writeFileSync(join(statedir, "plans", "spec-tech_v2.md"), SPEC + "\n[SCOPE-3] Third\n[TYPE] feature\nObjective: more\nDependencies: None\nDoD: more\n");
    expect(run(wd, ["sync-scopes", "--json"], env).status).toBe(0);
    const after = JSON.parse(readFileSync(trackingPath, "utf8")).workflows[0].scopes;
    const rework = after.find((s: any) => s.source === "audit-gap");
    expect(rework).toMatchObject({ id: "scope-4", status: "in-progress", gap: "late gap" });
    expect(after.find((s: any) => s.id === "scope-3" && !s.source)).toMatchObject({ name: "Third" });
  });

  it("keeps a rework scope's blockedBy when deriving levels (overlay ids are new)", () => {
    // The bug this catches: the overlay merge appends/renumbers an audit-gap
    // scope AFTER the cycle guard computed `ids`. Deriving levels from that
    // stale set dropped the rework's blockedBy, so it landed at level 0 —
    // dispatchable in parallel with the scope it was a rework OF.
    const { wd, statedir } = seedWithCustomSpec("sync-rework-level", scope(1, "None") + "\n" + scope(2, "SCOPE-1"));
    const env = { STELOW_STATEDIR: statedir };
    expect(run(wd, ["sync-scopes", "--json"], env).status).toBe(0);
    const trackingPath = join(wd.dir, "stelow.json");
    const tracking = JSON.parse(readFileSync(trackingPath, "utf8"));
    // Rework of scope-2 depends on scope-2 → it belongs at level 2, not level 0.
    tracking.workflows[0].scopes.push({
      id: "scope-3", name: "Rework", status: "pending", source: "audit-gap", blockedBy: ["scope-2"], tasks: [],
    });
    writeFileSync(trackingPath, JSON.stringify(tracking));
    const r = run(wd, ["sync-scopes", "--json"], env);
    expect(r.status).toBe(0);
    expect(JSON.parse(r.stdout).parallelBatch).toEqual([["scope-1"], ["scope-2"], ["scope-3"]]);
    const stored = JSON.parse(readFileSync(trackingPath, "utf8")).workflows[0];
    expect(stored.parallelBatch).toEqual([["scope-1"], ["scope-2"], ["scope-3"]]);
  });
});

// ---------------------------------------------------------------------------

describe("config get", () => {
  function seedTracking(wd: any, workflows: unknown): void {
    writeFileSync(join(wd.dir, "stelow.json"), JSON.stringify({ workflows }));
  }

  it("reads fields from the in-progress workflow", () => {
    const wd = makeWorkdir();
    seedTracking(wd, [{ name: "w", status: "in-progress", config: { appetite: "Lean" } }]);
    const r = run(wd, ["config", "get", "appetite", "Core"]);
    expect(r.status).toBe(0);
    expect(r.stdout.trim()).toBe("Lean");
  });

  it("falls back to the default when missing", () => {
    const wd = makeWorkdir();
    seedTracking(wd, [{ name: "w", status: "in-progress", config: {} }]);
    expect(run(wd, ["config", "get", "appetite", "Core"]).stdout.trim()).toBe("Core");
    expect(run(wd, ["config", "get", "domains_detected", "[]"]).stdout.trim()).toBe("[]");
  });

  it("missing tracking yields the default with exit 0", () => {
    const wd = makeWorkdir();
    const r = run(wd, ["config", "get", "appetite", "Core"]);
    expect(r.status).toBe(0);
    expect(r.stdout.trim()).toBe("Core");
  });

  it("preserves arrays as JSON", () => {
    const wd = makeWorkdir();
    seedTracking(wd, [{ name: "w", status: "in-progress", config: { domains_detected: ["pricing"] } }]);
    const r = run(wd, ["config", "get", "domains_detected", "[]"]);
    expect(JSON.parse(r.stdout)).toEqual(["pricing"]);
  });

  it("reads the workflow its state dir belongs to, not the first entry", () => {
    // Several workflows in flight in one project is normal for card-based
    // hosts: the status-only filter handed back whichever entry came first, so
    // a worker read another workflow's appetite and review gates.
    const wd = makeWorkdir();
    seedTracking(wd, [
      { name: "a", status: "in-progress", dirHash: "sw-a", config: { appetite: "Lean", review_mode: "Auto" } },
      { name: "b", status: "in-progress", dirHash: "sw-b", config: { appetite: "Complete", review_mode: "Product Spec + Interface + Tech Review + Code Diff" } },
    ]);
    const forB = { STELOW_STATEDIR: join(wd.dir, ".stelow", "2026-01-01", "sw-b") };
    expect(run(wd, ["config", "get", "appetite", "Core"], forB).stdout.trim()).toBe("Complete");
    expect(run(wd, ["config", "get", "review_mode", "Auto"], forB).stdout.trim())
      .toBe("Product Spec + Interface + Tech Review + Code Diff");
    expect(run(wd, ["config", "get", "appetite", "Core"], { STELOW_STATEDIR: join(wd.dir, ".stelow", "2026-01-01", "sw-a") }).stdout.trim())
      .toBe("Lean");
  });

  it("prefers the state's owner id over its directory name", () => {
    const wd = makeWorkdir();
    seedTracking(wd, [
      { name: "a", workflowId: "card_a", status: "in-progress", dirHash: "sw-a", config: { appetite: "Lean" } },
      { name: "b", workflowId: "card_b", status: "in-progress", dirHash: "sw-b", config: { appetite: "Complete" } },
    ]);
    const stateDir = join(wd.dir, ".stelow", "2026-01-01", "sw-b");
    mkdirSync(stateDir, { recursive: true });
    writeFileSync(join(stateDir, "state.md"),
      "---\nworkflow_id: card_a\nname: a\nintent: feature\ncurrent_stage: execution\nstatus: active\n---\n");
    expect(run(wd, ["config", "get", "appetite", "Core"], { STELOW_STATEDIR: stateDir }).stdout.trim()).toBe("Lean");
  });

  it("rejects missing field with exit 2", () => {
    const wd = makeWorkdir();
    expect(run(wd, ["config", "get"]).status).toBe(2);
    expect(run(wd, ["config"]).status).toBe(2);
  });
});
