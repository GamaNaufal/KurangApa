import fs from "node:fs";
import path from "node:path";
import type { SupabaseClient } from "@supabase/supabase-js";
import { buildSeedPayload } from "../../scripts/seed-payload.mjs";
import { JsonMarketRepository } from "@/lib/repositories/json-market-repo";
import { SupabaseMarketRepository } from "@/lib/repositories/supabase-market-repo";

type Row = Record<string, unknown>;

function createMockSupabaseClient(tables: Record<string, Row[]>): SupabaseClient {
  const buildQuery = (tableName: string) => {
    const filters: Array<(row: Row) => boolean> = [];
    let orderSpec: { col: string; asc: boolean } | null = null;

    const execute = () => {
      let rows = [...(tables[tableName] ?? [])];
      for (const fn of filters) rows = rows.filter(fn);
      if (orderSpec) {
        const { col, asc } = orderSpec;
        rows.sort((a, b) => {
          const av = a[col];
          const bv = b[col];
          if (typeof av === "number" && typeof bv === "number") {
            return asc ? av - bv : bv - av;
          }
          return asc
            ? String(av ?? "").localeCompare(String(bv ?? ""))
            : String(bv ?? "").localeCompare(String(av ?? ""));
        });
      }
      if (tableName === "role_skill_metrics") {
        const skillsById = new Map(
          (tables.skills ?? []).map((s) => [String(s.id), s])
        );
        rows = rows.map((r) => {
          const sk = skillsById.get(String(r.skill_id));
          return {
            ...r,
            skills: sk
              ? {
                  name: sk.name,
                  category: sk.category,
                  is_foundational: sk.is_foundational,
                }
              : null,
          };
        });
      }
      return rows;
    };

    const builder = {
      select() {
        return builder;
      },
      eq(col: string, val: unknown) {
        filters.push((r) => r[col] === val);
        return builder;
      },
      is(col: string, val: unknown) {
        filters.push((r) => (val === null ? r[col] === null : r[col] === val));
        return builder;
      },
      not(col: string, op: string, val: unknown) {
        if (op === "is" && val === null) {
          filters.push((r) => r[col] !== null && r[col] !== undefined);
        }
        return builder;
      },
      in(col: string, vals: unknown[]) {
        const set = new Set(vals);
        filters.push((r) => set.has(r[col]));
        return builder;
      },
      order(col: string, opts?: { ascending?: boolean }) {
        orderSpec = { col, asc: opts?.ascending !== false };
        return builder;
      },
      async single() {
        const rows = execute();
        if (rows.length !== 1) {
          return { data: null, error: { message: "Expected single row" } };
        }
        return { data: rows[0], error: null };
      },
      then<TResult1 = unknown, TResult2 = never>(
        onfulfilled?: ((value: { data: Row[]; error: null }) => TResult1 | PromiseLike<TResult1>) | null,
        onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
      ) {
        return Promise.resolve({ data: execute(), error: null }).then(
          onfulfilled,
          onrejected
        );
      },
    };

    return builder;
  };

  return {
    from(tableName: string) {
      return buildQuery(tableName);
    },
  } as unknown as SupabaseClient;
}

describe("SupabaseMarketRepository parity with JsonMarketRepository", () => {
  const snapshotPath = path.resolve(
    process.cwd(),
    "data/processed/market-snapshot.json"
  );
  const bundle = JSON.parse(fs.readFileSync(snapshotPath, "utf8"));
  const seed = buildSeedPayload(bundle, { isActive: true });
  const snapId = "mock-snap-uuid-1";

  const mockClient = createMockSupabaseClient({
    dataset_snapshots: [{ id: snapId, ...seed.snapshot }],
    roles: seed.roles,
    skills: seed.skills,
    learning_resources: seed.learningResources,
    role_skill_metrics: seed.roleSkillMetrics.map((r) => ({
      snapshot_id: snapId,
      ...r,
    })),
    role_work_mode_stats: seed.roleWorkModeStats.map((r) => ({
      snapshot_id: snapId,
      ...r,
    })),
  });

  const jsonRepo = new JsonMarketRepository();
  const sbRepo = new SupabaseMarketRepository(mockClient);

  test("returns identical metadata, roles (with derived jobCount), and skills", async () => {
    expect(await sbRepo.getSnapshotMetadata()).toEqual(
      await jsonRepo.getSnapshotMetadata()
    );
    expect(await sbRepo.getRoles()).toEqual(await jsonRepo.getRoles());
    const sbSkills = await sbRepo.getSkills();
    const jsonSkills = await jsonRepo.getSkills();
    expect(sbSkills.length).toBe(jsonSkills.length);
    expect(new Set(sbSkills.map((s) => s.id))).toEqual(
      new Set(jsonSkills.map((s) => s.id))
    );
  });

  test("returns identical metrics, benchmarks, work modes, experience comparisons, and resources", async () => {
    expect(await sbRepo.getMarketSkillMetrics("all", "all")).toEqual(
      await jsonRepo.getMarketSkillMetrics("all", "all")
    );
    expect(await sbRepo.getMarketSkillMetrics("data-analyst", "entry")).toEqual(
      await jsonRepo.getMarketSkillMetrics("data-analyst", "entry")
    );
    expect(await sbRepo.getRoleBenchmark("frontend-developer", "mid")).toEqual(
      await jsonRepo.getRoleBenchmark("frontend-developer", "mid")
    );
    expect(await sbRepo.getWorkModeStats("all", "all")).toEqual(
      await jsonRepo.getWorkModeStats("all", "all")
    );
    expect(await sbRepo.getWorkModeStats("qa-engineer", "senior")).toEqual(
      await jsonRepo.getWorkModeStats("qa-engineer", "senior")
    );
    expect(await sbRepo.getExperienceComparison("data-analyst")).toEqual(
      await jsonRepo.getExperienceComparison("data-analyst")
    );
    expect(await sbRepo.getExperienceComparison("all")).toEqual(
      await jsonRepo.getExperienceComparison("all")
    );
    expect(await sbRepo.getLearningResources(["sql", "react", "unknown-id"])).toEqual(
      await jsonRepo.getLearningResources(["sql", "react", "unknown-id"])
    );
  });

  test("refreshes active snapshot after TTL expires when database switches snapshot", async () => {
    const snapshots: Row[] = [
      {
        id: "snap-old",
        ...seed.snapshot,
        version_tag: "sample-old",
        clean_job_count: 364,
        is_sample: true,
        is_active: true,
      },
      {
        id: "snap-new",
        ...seed.snapshot,
        version_tag: "live-new",
        clean_job_count: 1302,
        is_sample: false,
        is_active: false,
      },
    ];
    const switchingClient = createMockSupabaseClient({
      dataset_snapshots: snapshots,
    });
    const repo = new SupabaseMarketRepository(switchingClient, 0);

    const first = await repo.getSnapshotMetadata();
    expect(first.cleanJobCount).toBe(364);
    expect(first.isSample).toBe(true);

    snapshots[0].is_active = false;
    snapshots[1].is_active = true;

    const second = await repo.getSnapshotMetadata();
    expect(second.cleanJobCount).toBe(1302);
    expect(second.isSample).toBe(false);
    expect(second.versionTag).toBe("live-new");
  });
});
