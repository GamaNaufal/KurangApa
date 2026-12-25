import { JsonMarketRepository } from "@/lib/repositories/json-market-repo";
import { LocalProgressRepository } from "@/lib/repositories/local-progress-repo";
import { SupabaseMarketRepository } from "@/lib/repositories/supabase-market-repo";
import type { MarketRepository, ProgressRepository } from "@/lib/repositories/types";
import { isSupabaseDataSourceEnabled } from "@/lib/supabase/config";

let marketRepoSingleton: MarketRepository | null = null;
let marketRepoSource: "json" | "supabase" | null = null;
let localProgressSingleton: ProgressRepository | null = null;

export function getMarketRepository(): MarketRepository {
  const desiredSource: "json" | "supabase" = isSupabaseDataSourceEnabled()
    ? "supabase"
    : "json";

  if (!marketRepoSingleton || marketRepoSource !== desiredSource) {
    marketRepoSource = desiredSource;
    marketRepoSingleton =
      desiredSource === "supabase"
        ? new SupabaseMarketRepository()
        : new JsonMarketRepository();
  }
  return marketRepoSingleton;
}

export function getLocalProgressRepository(): ProgressRepository {
  if (!localProgressSingleton) {
    localProgressSingleton = new LocalProgressRepository();
  }
  return localProgressSingleton;
}
