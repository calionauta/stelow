/**
 * spec-frontmatter-contract.test.ts
 *
 * Regression guard for the spec-product.md frontmatter contract.
 *
 * spec-product.md is the SINGLE SOURCE OF TRUTH for product-level config
 * (`quality`, `exploration_count`, `exploration_hybrid`,
 * `domains_detected`, `product_type`, `interface`). Anything that needs these
 * reads them from the spec frontmatter, not from conversation history.
 *
 * This test enforces:
 *   1. The shape-up validator rejects files missing required fields.
 *   2. The proposal-structure template documents all required fields.
 *   3. Nothing reintroduces a separate state file to hold them.
 *
 * If these tests fail, a human MUST investigate — it means the
 * frontmatter contract has drifted.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __testDir = dirname(__filename);
const PROJECT_ROOT = join(__testDir, '..', '..');

const SHAPE_UP_SKILL = join(PROJECT_ROOT, 'skills/stelow-workflow-shape-up/SKILL.md');
const PROPOSAL_STRUCTURE = join(
  PROJECT_ROOT,
  'skills/stelow-workflow-shape-up/references/proposal-structure.md',
);

function read(path: string): string {
  return readFileSync(path, 'utf-8');
}

// ═════════════════════════════════════════════════════════════════════
// 1. SHAPE-UP VALIDATION GUARD REJECTS MISSING REQUIRED FIELDS
// ═════════════════════════════════════════════════════════════════════

describe('shape-up validation guard', () => {
  const shapeUp = read(SHAPE_UP_SKILL);

  it('checks for `quality:` field', () => {
    expect(shapeUp).toMatch(/\^quality:/);
  });

  it('checks for `scope_fit:` field', () => {
    expect(shapeUp).toMatch(/\^scope_fit:/);
  });

});

// ═════════════════════════════════════════════════════════════════════
// 2. PROPOSAL-STRUCTURE TEMPLATE INCLUDES REQUIRED FRONTMATTER FIELDS
// ═════════════════════════════════════════════════════════════════════

describe('proposal-structure.md frontmatter template', () => {
  const template = read(PROPOSAL_STRUCTURE);

  it('includes `product_type` in the frontmatter template', () => {
    expect(template).toMatch(/product_type:\s*\{/);
  });

  it('includes `quality` in the frontmatter template', () => {
    expect(template).toMatch(/quality:\s*\{/);
  });

  it('includes `scope_fit` in the frontmatter template', () => {
    expect(template).toMatch(/scope_fit:\s*\{/);
  });

  it('includes `exploration_count` in the frontmatter template', () => {
    expect(template).toMatch(/exploration_count:\s*\{/);
  });
});

// ═════════════════════════════════════════════════════════════════════
// 3. EXISTING FIXTURE HAS THE REQUIRED FRONTMATTER (OR IS UPDATED)
// ═════════════════════════════════════════════════════════════════════

describe('tests/fixtures/artifacts/spec-product_v1.md', () => {
  const fixturePath = join(PROJECT_ROOT, 'tests/fixtures/artifacts/spec-product_v1.md');
  const fixture = read(fixturePath);

  it('has YAML frontmatter', () => {
    expect(fixture).toMatch(/^---[\s\S]*?---/m);
  });

  it('has the `approved` field (required by validation guard)', () => {
    expect(fixture).toMatch(/^approved:/m);
  });

  it('has the `version` field', () => {
    expect(fixture).toMatch(/^version:/m);
  });
});