import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { buildSeedPayload } from "./seed-payload.mjs";

const BATCH_SIZE = 200;

function loadEnvLocal(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function parseArgs(argv) {
  let inputPath = "data/processed/market-snapshot.json";
  let dryRun = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--input" && argv[i + 1]) {
      inputPath = argv[i + 1];
      i += 1;
    } else if (arg.startsWith("--input=")) {
      inputPath = arg.slice("--input=".length);
    } else {
      throw new Error(`Argumen tidak dikenal: ${arg}`);
    }
  }

  return { inputPath, dryRun };
}

async function insertInBatches(supabase, table, rows) {
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const chunk = rows.slice(i, i + BATCH_SIZE);
    const { error } = await supabase.from(table).insert(chunk);
    if (error) {
      throw new Error(`Gagal insert ke ${table} (baris ${i + 1}-${i + chunk.length}): ${error.message}`);
    }
  }
}

async function main() {
  const { inputPath, dryRun } = parseArgs(process.argv.slice(2));
  const resolvedInput = path.resolve(process.cwd(), inputPath);

  if (!fs.existsSync(resolvedInput)) {
    throw new Error(`File snapshot tidak ditemukan: ${resolvedInput}`);
  }

  const rawJson = fs.readFileSync(resolvedInput, "utf8");
  const bundle = JSON.parse(rawJson);
  const payload = buildSeedPayload(bundle, { isActive: true });

  console.log(
    `Snapshot siap (${payload.snapshot.version_tag}, is_sample=${payload.snapshot.is_sample}):`
  );
  console.log(
    `  roles=${payload.roles.length}, skills=${payload.skills.length}, learning_resources=${payload.learningResources.length}, role_skill_metrics=${payload.roleSkillMetrics.length}, role_work_mode_stats=${payload.roleWorkModeStats.length}`
  );

  if (dryRun) {
    console.log("Mode --dry-run selesai: validasi payload berhasil tanpa menulis ke Supabase.");
    return;
  }

  loadEnvLocal(path.resolve(process.cwd(), ".env.local"));

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";

  if (!supabaseUrl || supabaseUrl.includes("YOUR_PROJECT")) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL belum diisi dengan URL proyek Supabase di .env.local.");
  }
  if (!serviceRoleKey || serviceRoleKey.includes("YOUR_SERVICE_ROLE")) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY belum diisi di .env.local. Hapus tanda '#' dan isi Secret / service_role key dari Project Settings -> API."
    );
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  // 1. Upsert reference tables keyed by plain primary keys.
  const { error: rolesErr } = await supabase
    .from("roles")
    .upsert(payload.roles, { onConflict: "slug" });
  if (rolesErr) throw new Error(`Gagal upsert roles: ${rolesErr.message}`);

  const { error: skillsErr } = await supabase
    .from("skills")
    .upsert(payload.skills, { onConflict: "id" });
  if (skillsErr) throw new Error(`Gagal upsert skills: ${skillsErr.message}`);

  const { error: resErr } = await supabase
    .from("learning_resources")
    .upsert(payload.learningResources, { onConflict: "id" });
  if (resErr) throw new Error(`Gagal upsert learning_resources: ${resErr.message}`);

  // 2. Deactivate any other snapshot first so idx_dataset_snapshots_single_active never collides.
  const { error: deactivateErr } = await supabase
    .from("dataset_snapshots")
    .update({ is_active: false })
    .eq("is_active", true)
    .neq("version_tag", payload.snapshot.version_tag);
  if (deactivateErr) {
    throw new Error(`Gagal menonaktifkan snapshot lama: ${deactivateErr.message}`);
  }

  const { data: snapRow, error: snapErr } = await supabase
    .from("dataset_snapshots")
    .upsert(payload.snapshot, { onConflict: "version_tag" })
    .select("id, version_tag")
    .single();
  if (snapErr || !snapRow) {
    throw new Error(`Gagal upsert dataset_snapshots: ${snapErr?.message ?? "row kosong"}`);
  }

  const snapshotId = snapRow.id;

  // 3. Replace derived rows scoped to this snapshot_id.
  // Expression unique indexes using coalesce(role_slug, '__all__') prevent duplicates in Postgres,
  // while PostgREST onConflict cannot target functional expressions directly.
  const { error: delMetricsErr } = await supabase
    .from("role_skill_metrics")
    .delete()
    .eq("snapshot_id", snapshotId);
  if (delMetricsErr) {
    throw new Error(`Gagal membersihkan role_skill_metrics lama: ${delMetricsErr.message}`);
  }

  const metricsWithSnap = payload.roleSkillMetrics.map((row) => ({
    snapshot_id: snapshotId,
    ...row,
  }));
  await insertInBatches(supabase, "role_skill_metrics", metricsWithSnap);

  const { error: delWmErr } = await supabase
    .from("role_work_mode_stats")
    .delete()
    .eq("snapshot_id", snapshotId);
  if (delWmErr) {
    throw new Error(`Gagal membersihkan role_work_mode_stats lama: ${delWmErr.message}`);
  }

  const wmWithSnap = payload.roleWorkModeStats.map((row) => ({
    snapshot_id: snapshotId,
    ...row,
  }));
  await insertInBatches(supabase, "role_work_mode_stats", wmWithSnap);

  console.log(`Seed selesai untuk snapshot ${snapRow.version_tag} (id=${snapshotId}).`);
}

main().catch((err) => {
  console.error(`Seed gagal: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
