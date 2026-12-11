/**
 * Single-source invariant: shared cli-tools docs live ONLY in the repo-root
 * `references/cli-tools/`. Skills link them via relative paths
 * (`../../../references/cli-tools/X.md`) instead of carrying copies — no sync
 * script, no drift, no duplication.
 *
 * Each skill may keep its OWN cli-tools files (content that exists nowhere in
 * the shared source).
 */
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const SKILLS_ROOT = join(ROOT, "skills");
const SHARED = join(ROOT, "references", "cli-tools");

function sharedFiles(): Set<string> {
  return new Set(
    readdirSync(SHARED).filter((f) => f.endsWith(".md") || f.endsWith(".sh")),
  );
}

function cliToolsDir(skill: string): string {
  return join(SKILLS_ROOT, skill, "references", "cli-tools");
}

describe("cli-tools single source", () => {
  it("no skill carries a copy of a shared cli-tools file", () => {
    const source = sharedFiles();
    expect(source.size).toBeGreaterThan(0);
    const copies: string[] = [];
    for (const skill of readdirSync(SKILLS_ROOT)) {
      const dir = cliToolsDir(skill);
      let entries: string[] = [];
      try {
        entries = readdirSync(dir);
      } catch {
        continue;
      }
      for (const f of entries) {
        if ((f.endsWith(".md") || f.endsWith(".sh")) && source.has(f)) {
          copies.push(`${skill}/references/cli-tools/${f}`);
        }
      }
    }
    expect(copies, `synced copies (link the shared source instead):\n${copies.join("\n")}`).toEqual([]);
  });

  it("shared cli-tools table matches shipped files", () => {
    // references/cli-tools/README.md documents the shared surface; every row
    // must name a file that exists, so the table cannot rot independently.
    const readme = readFileSync(join(SHARED, "README.md"), "utf8");
    const source = sharedFiles();
    for (const m of readme.matchAll(/`([A-Za-z0-9_.-]+\.md)`/g)) {
      const name = m[1];
      if (["SKILL.md"].includes(name)) continue;
      expect(source.has(name), `README lists ${name} but it is not shipped`).toBe(true);
    }
  });
});
