import { createServerSupabaseClient } from "@/lib/supabase";
import WardrobeItemForm from "./WardrobeItemForm";
import type { WardrobeItem } from "../types";

export default async function AddWardrobeItemPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;

  let initialItem: WardrobeItem | null = null;
  if (id) {
    const supabase = createServerSupabaseClient();
    const { data } = await supabase
      .from("wardrobe_items")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    initialItem = data;
  }

  return <WardrobeItemForm initialItem={initialItem} />;
}
