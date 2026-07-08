"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase";
import { deleteImageByUrl } from "@/lib/storage";

export async function deleteWardrobeItem(
  id: string,
  imageUrl: string,
): Promise<{ error: string | null }> {
  const supabase = createServerSupabaseClient();

  const { error } = await supabase.from("wardrobe_items").delete().eq("id", id);
  if (error) {
    return { error: error.message };
  }

  await deleteImageByUrl(imageUrl);
  revalidatePath("/wardrobe");
  return { error: null };
}
