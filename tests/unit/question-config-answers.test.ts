/**
 * A question the card's configuration already answered must say so itself.
 *
 * The card `card_r1u468bh` asked the human "Rigor for this change?" and "How
 * many design directions should I compare?" — both had been chosen when the
 * card was created. A host cannot refuse to ask again while the catalog says
 * only *which* questions a stage owes: nothing in it says that one of those
 * questions is already answered by a named field of the configuration.
 *
 * `answered_by_config` closes that: it names the configuration key whose
 * declared value IS the answer, so a host reads the key and never the
 * question's meaning. Three bugs this file exists to catch:
 *
 *   1. a key that the configuration does not declare (`qualityy`) — the host
 *      looks it up, finds nothing, and asks a question that is answered,
 *      with every gate green;
 *   2. an entry that keeps its `receipt` while claiming a configured answer —
 *      two records for one answer, and the host has to choose one;
 *   3. the declaration asks losing the field in a refactor, which silently
 *      returns the card to asking what it already knows.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const CATALOG_PATH = "skills/stelow-workflow-orchestrator/stage-catalog.json";
const SCHEMA_PATH = "stelow.schema.json";

type Question = {
  id: string;
  kind: string;
  gate?: string;
  modes: string[];
  receipt?: string;
  answered_by_config?: string;
};

type Catalog = { stages?: { id: string; questions?: Question[] }[] };

const catalog = JSON.parse(readFileSync(join(ROOT, CATALOG_PATH), "utf8")) as Catalog;
const schema = JSON.parse(readFileSync(join(ROOT, SCHEMA_PATH), "utf8")) as {
  definitions: {
    workflow: { properties: { config: { properties: Record<string, { deprecated?: boolean }> } } };
  };
};

/** The configuration fields a question may name, read from the schema that owns them. */
const configKeys = Object.entries(schema.definitions.workflow.properties.config.properties)
  .filter(([, spec]) => spec?.deprecated !== true)
  .map(([key]) => key);

/** Every question the generated catalog publishes, whatever stage owns it. */
const questions: { stage: string; question: Question }[] = (catalog.stages ?? []).flatMap((stage) =>
  (stage.questions ?? []).map((question) => ({ stage: stage.id, question })),
);

const declaredKeys = [...new Set(configKeys)];

describe("the catalog says which configuration field answers a question", () => {
  it("publishes the declaration questions the card asked in vain", () => {
    const answered = new Map(
      questions
        .filter((entry) => entry.question.answered_by_config)
        .map((entry) => [entry.question.id, entry.question.answered_by_config]),
    );
    // A card's configuration answers rigor and design breadth at creation; the
    // review mode is the third knob of the same declaration, and it proves the
    // field is generic rather than two hardcoded names.
    expect(answered.get("quality-declaration")).toBe("quality");
    expect(answered.get("exploration-declaration")).toBe("exploration_count");
    expect(answered.get("review-mode-declaration")).toBe("review_mode");
  });

  it("only names fields the workflow configuration declares", () => {
    const unknown = questions
      .map(({ stage, question }) => ({ stage, ...question }))
      .filter((question) => question.answered_by_config && !declaredKeys.includes(question.answered_by_config));
    expect(
      unknown,
      "these questions name a configuration field `stelow.schema.json` does not declare:\n"
        + unknown.map((question) => `${question.stage}/${question.id}: ${question.answered_by_config}`).join("\n"),
    ).toEqual([]);
  });

  it("gives a configured answer one record, not two", () => {
    const doubled = questions
      .map(({ stage, question }) => ({ stage, ...question }))
      .filter((question) => question.answered_by_config && (question.gate || question.receipt));
    expect(
      doubled,
      "a question answered by configuration declares no gate and no receipt:\n"
        + doubled.map((question) => `${question.stage}/${question.id}: ${question.receipt ?? question.gate}`).join("\n"),
    ).toEqual([]);
  });

  it("leaves a question with no configured answer owed", () => {
    // The negative half of the contract: a host must still ask `interface-pick`
    // because no configuration field answers it. If every question carried a
    // key, the skip rule would read as "ask nothing".
    const unconfigured = questions.filter((entry) => !entry.question.answered_by_config);
    expect(unconfigured.length).toBeGreaterThan(0);
    expect(unconfigured.every((entry) => entry.question.receipt)).toBe(true);
    expect(questions.find((entry) => entry.question.id === "interface-pick")?.question.answered_by_config)
      .toBeUndefined();
  });
});
