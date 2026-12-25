import fs from "node:fs";
import path from "node:path";
import { buildSeedPayload } from "../../scripts/seed-payload.mjs";

const snapshotPath = path.resolve(
  process.cwd(),
  "data/processed/market-snapshot.json"
);

describe("Supabase seed payload builder", () => {
  test("maps data/processed/market-snapshot.json into exact SQL rows matching 0001_initial_schema.sql", () => {
    const bundle = JSON.parse(fs.readFileSync(snapshotPath, "utf8"));
    const payload = buildSeedPayload(bundle, { isActive: true });

    expect(payload.snapshot.version_tag).toBe(bundle.metadata.versionTag);
    expect(payload.snapshot.is_active).toBe(true);
    expect(payload.snapshot.is_sample).toBe(bundle.metadata.isSample);
    expect(payload.snapshot.clean_job_count).toBe(bundle.metadata.cleanJobCount);
    expect(payload.snapshot.clean_job_count).toBeGreaterThanOrEqual(300);
    expect(payload.snapshot.role_filtered_dropped_count).toBe(
      bundle.metadata.roleFilteredDroppedCount
    );
    expect(payload.snapshot.duplicate_dropped_count).toBe(
      bundle.metadata.duplicateDroppedCount
    );
    expect(payload.snapshot.zero_skill_dropped_count).toBe(
      bundle.metadata.zeroSkillDroppedCount
    );

    expect(payload.roles).toHaveLength(7);
    expect(payload.skills).toHaveLength(95);
    expect(payload.learningResources).toHaveLength(98);
    expect(payload.roleSkillMetrics.length).toBeGreaterThan(500);
    expect(payload.roleWorkModeStats).toHaveLength(160);

    // Aggregate "all" role must map to SQL NULL role_slug
    const globalMetrics = payload.roleSkillMetrics.filter(
      (r) => r.role_slug === null && r.experience_level === "all"
    );
    expect(globalMetrics.length).toBeGreaterThan(0);

    const globalWorkModes = payload.roleWorkModeStats.filter(
      (r) => r.role_slug === null && r.experience_level === "all"
    );
    expect(globalWorkModes).toHaveLength(4);
    const shareSum = globalWorkModes.reduce((acc, w) => acc + w.share_rate, 0);
    expect(shareSum).toBeCloseTo(1, 5);

    // Every metric and resource references existing skill/role keys
    const roleSet = new Set(payload.roles.map((r) => r.slug));
    const skillSet = new Set(payload.skills.map((s) => s.id));
    for (const row of payload.roleSkillMetrics) {
      expect(skillSet.has(row.skill_id)).toBe(true);
      if (row.role_slug !== null) expect(roleSet.has(row.role_slug)).toBe(true);
      expect(row.posting_count).toBeLessThanOrEqual(row.cohort_total);
    }
    for (const res of payload.learningResources) {
      expect(skillSet.has(res.skill_id)).toBe(true);
      expect(res.is_free).toBe(true);
      expect(res.url).toMatch(/^https?:\/\//);
    }
  });

  test("rejects paid resources or unknown skill foreign keys", () => {
    const baseBundle = {
      metadata: {
        versionTag: "test-v1",
        sourceName: "Test",
        snapshotDate: "2026-12-25",
        rawJobCount: 1,
        cleanJobCount: 1,
        isSample: true,
      },
      roles: [
        {
          slug: "data-analyst",
          name: "Data Analyst",
          shortDescription: "Test",
          displayOrder: 1,
        },
      ],
      skills: [
        {
          id: "sql",
          name: "SQL",
          category: "database",
          aliases: ["sql"],
          isFoundational: true,
        },
      ],
      cohorts: {},
      learningResources: {
        sql: [
          {
            id: "r1",
            skillId: "sql",
            title: "Paid Course",
            provider: "Example",
            url: "https://example.com",
            language: "en",
            estimatedHours: 2,
            level: "beginner",
            isFree: false,
            displayOrder: 1,
          },
        ],
      },
    };

    expect(() => buildSeedPayload(baseBundle)).toThrow(/must be free/i);

    const badFkBundle = {
      ...baseBundle,
      learningResources: {
        unknown: [
          {
            id: "r2",
            skillId: "does-not-exist",
            title: "Doc",
            provider: "Example",
            url: "https://example.com",
            language: "en",
            estimatedHours: 1,
            level: "beginner",
            isFree: true,
            displayOrder: 1,
          },
        ],
      },
    };

    expect(() => buildSeedPayload(badFkBundle)).toThrow(/unknown skill/i);
  });
});
