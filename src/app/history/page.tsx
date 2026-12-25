import { redirect } from "next/navigation";

export default async function LegacyHistoryRedirectPage(
  props: {
    searchParams?: Promise<{ open?: string | string[] }>;
  } = {}
) {
  const params = props.searchParams ? await props.searchParams : {};
  const open = typeof params.open === "string" ? params.open : undefined;
  if (open) {
    redirect(`/learn/${encodeURIComponent(open)}`);
  }
  redirect("/learn");
}
