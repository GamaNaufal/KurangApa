import type { SupabaseClient } from "@supabase/supabase-js";
import { ensureUuid } from "@/lib/progress-sync";
import type { ProgressRepository } from "@/lib/repositories/types";
import type {
  ExperienceLevel,
  InputSource,
  LearningStatus,
  PlannedSkillItem,
  PriorityStage,
  RoleSlug,
  SaveAnalysisInput,
  SavedAnalysis,
} from "@/lib/types";

interface SavedAnalysisRow {
  id: string;
  snapshot_version_tag: string;
  role_slug: string;
  experience_level: string;
  input_source: string;
  user_skills: string[] | null;
  match_score: number;
  missing_skills: unknown;
  created_at: string;
}

interface LearningProgressRow {
  skill_id: string;
  status: string;
}

function parseMissingSkills(raw: unknown): {
  topMissingSkillNames: string[];
  plannedSkills?: PlannedSkillItem[];
} {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { topMissingSkillNames: [] };
  }

  const parsedObjects: PlannedSkillItem[] = [];
  for (const entry of raw) {
    if (
      entry &&
      typeof entry === "object" &&
      "skillId" in entry &&
      "skillName" in entry &&
      typeof (entry as { skillId: unknown }).skillId === "string" &&
      typeof (entry as { skillName: unknown }).skillName === "string"
    ) {
      const stageRaw = Number((entry as { stage?: unknown }).stage);
      const stage: PriorityStage =
        stageRaw === 1 || stageRaw === 2 || stageRaw === 3 ? stageRaw : 1;
      parsedObjects.push({
        skillId: (entry as { skillId: string }).skillId,
        skillName: (entry as { skillName: string }).skillName,
        stage,
      });
    }
  }

  if (parsedObjects.length > 0) {
    return {
      topMissingSkillNames: parsedObjects.slice(0, 3).map((p) => p.skillName),
      plannedSkills: parsedObjects,
    };
  }

  return {
    topMissingSkillNames: raw.map(String).slice(0, 3),
  };
}

function mapSavedAnalysisRow(row: SavedAnalysisRow): SavedAnalysis {
  const { topMissingSkillNames, plannedSkills } = parseMissingSkills(
    row.missing_skills
  );
  return {
    id: row.id,
    snapshotVersionTag: row.snapshot_version_tag,
    roleSlug: row.role_slug as RoleSlug,
    experienceLevel: row.experience_level as ExperienceLevel,
    inputSource: row.input_source as InputSource,
    userSkills: Array.isArray(row.user_skills)
      ? row.user_skills.map(String)
      : [],
    matchScore: Number(row.match_score),
    topMissingSkillNames,
    ...(plannedSkills ? { plannedSkills } : {}),
    createdAt: row.created_at,
  };
}

export class SupabaseProgressRepository implements ProgressRepository {
  private readonly client: SupabaseClient;
  private readonly userId: string;

  constructor(client: SupabaseClient, userId: string) {
    this.client = client;
    this.userId = userId;
  }

  private async resolveSnapshotId(versionTag: string): Promise<string | null> {
    const { data, error } = await this.client
      .from("dataset_snapshots")
      .select("id")
      .eq("version_tag", versionTag)
      .maybeSingle();

    if (error || !data) return null;
    return (data as { id: string }).id;
  }

  async listSavedAnalyses(): Promise<SavedAnalysis[]> {
    const { data, error } = await this.client
      .from("saved_analyses")
      .select(
        "id, snapshot_version_tag, role_slug, experience_level, input_source, user_skills, match_score, missing_skills, created_at"
      )
      .eq("user_id", this.userId)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Gagal memuat riwayat dari akun: ${error.message}`);
    }

    return ((data ?? []) as SavedAnalysisRow[]).map(mapSavedAnalysisRow);
  }

  async saveAnalysis(input: SaveAnalysisInput): Promise<SavedAnalysis> {
    const id = ensureUuid(input.id ?? crypto.randomUUID());
    const snapshotId = await this.resolveSnapshotId(input.snapshotVersionTag);
    const uniqueSkills = Array.from(new Set(input.userSkills)).sort();
    const plannedSkills =
      input.plannedSkills && input.plannedSkills.length > 0
        ? input.plannedSkills
        : undefined;
    const missingPayload = plannedSkills ?? input.topMissingSkillNames.slice(0, 3);

    const { data, error } = await this.client
      .from("saved_analyses")
      .upsert(
        {
          id,
          user_id: this.userId,
          snapshot_id: snapshotId,
          snapshot_version_tag: input.snapshotVersionTag,
          role_slug: input.roleSlug,
          experience_level: input.experienceLevel,
          input_source: input.inputSource,
          user_skills: uniqueSkills,
          match_score: Math.round(input.matchScore),
          missing_skills: missingPayload,
        },
        { onConflict: "id" }
      )
      .select(
        "id, snapshot_version_tag, role_slug, experience_level, input_source, user_skills, match_score, missing_skills, created_at"
      )
      .single();

    if (error || !data) {
      throw new Error(
        `Gagal menyimpan analisis ke akun: ${error?.message ?? "data kosong"}`
      );
    }

    return mapSavedAnalysisRow(data as SavedAnalysisRow);
  }

  async deleteAnalysis(id: string): Promise<void> {
    const { error } = await this.client
      .from("saved_analyses")
      .delete()
      .eq("id", id)
      .eq("user_id", this.userId);

    if (error) {
      throw new Error(`Gagal menghapus riwayat dari akun: ${error.message}`);
    }
  }

  async getLearningProgress(): Promise<Record<string, LearningStatus>> {
    const { data, error } = await this.client
      .from("learning_progress")
      .select("skill_id, status")
      .eq("user_id", this.userId);

    if (error) {
      throw new Error(`Gagal memuat progres belajar dari akun: ${error.message}`);
    }

    const map: Record<string, LearningStatus> = {};
    for (const row of (data ?? []) as LearningProgressRow[]) {
      map[row.skill_id] = row.status as LearningStatus;
    }
    return map;
  }

  async setSkillProgress(skillId: string, status: LearningStatus): Promise<void> {
    const { error } = await this.client
      .from("learning_progress")
      .upsert(
        {
          user_id: this.userId,
          skill_id: skillId,
          status,
        },
        { onConflict: "user_id,skill_id" }
      );

    if (error) {
      throw new Error(`Gagal menyimpan progres belajar ke akun: ${error.message}`);
    }
  }
}
