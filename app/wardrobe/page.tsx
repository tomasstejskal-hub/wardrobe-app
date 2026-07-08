import { createServerSupabaseClient } from "@/lib/supabase";
import WardrobeGrid from "./WardrobeGrid";
import type { WardrobeItem } from "./types";

export default async function WardrobePage() {
  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("wardrobe_items")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <main className="mx-auto min-h-screen max-w-4xl p-4">
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          Šatník se nepodařilo načíst: {error.message}
        </p>
      </main>
    );
  }

  return <WardrobeGrid initialItems={(data ?? []) as WardrobeItem[]} />;
}
