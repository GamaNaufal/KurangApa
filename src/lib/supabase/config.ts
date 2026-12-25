export interface SupabasePublicConfig {
  url: string;
  anonKey: string;
}

export function getSupabaseConfig(): SupabasePublicConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

  if (
    !url ||
    !anonKey ||
    url.includes("YOUR_PROJECT") ||
    anonKey.includes("YOUR_ANON")
  ) {
    return null;
  }

  return { url, anonKey };
}

export function isSupabaseDataSourceEnabled(): boolean {
  return (
    process.env.NEXT_PUBLIC_DATA_SOURCE === "supabase" &&
    getSupabaseConfig() !== null
  );
}
