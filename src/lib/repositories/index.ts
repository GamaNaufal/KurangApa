import { JsonMarketRepository } from "@/lib/repositories/json-market-repo";
import { LocalProgressRepository } from "@/lib/repositories/local-progress-repo";
import type { MarketRepository, ProgressRepository } from "@/lib/repositories/types";

let marketRepoSingleton: MarketRepository | null = null;
let localProgressSingleton: ProgressRepository | null = null;

export function getMarketRepository(): MarketRepository {
  // Phase 2 will switch to SupabaseMarketRepository when NEXT_PUBLIC_DATA_SOURCE === "supabase".
  if (!marketRepoSingleton) {
    marketRepoSingleton = new JsonMarketRepository();
  }
  return marketRepoSingleton;
}

export function getLocalProgressRepository(): ProgressRepository {
  if (!localProgressSingleton) {
    localProgressSingleton = new LocalProgressRepository();
  }
  return localProgressSingleton;
}
