import { createServerSupabaseClient } from "../lib/supabase";

async function main() {
  const supabase = createServerSupabaseClient();

  console.log("1) Vkládám testovací záznam...");
  const { data: inserted, error: insertError } = await supabase
    .from("wardrobe_items")
    .insert({
      image_url: "https://example.com/test-image.jpg",
      source_type: "manual_photo",
      category: "top",
      primary_color: "modrá",
      notes: "TEST ZÁZNAM - test-connection.ts",
    })
    .select()
    .single();

  if (insertError) {
    console.error("❌ Insert selhal:", insertError.message);
    process.exit(1);
  }
  console.log("✅ Insert OK, id:", inserted.id);

  console.log("2) Čtu záznam zpátky podle id...");
  const { data: fetched, error: fetchError } = await supabase
    .from("wardrobe_items")
    .select("*")
    .eq("id", inserted.id)
    .single();

  if (fetchError) {
    console.error("❌ Čtení selhalo:", fetchError.message);
    process.exit(1);
  }
  console.log("✅ Čtení OK:", fetched);

  console.log("3) Mažu testovací záznam...");
  const { error: deleteError } = await supabase
    .from("wardrobe_items")
    .delete()
    .eq("id", inserted.id);

  if (deleteError) {
    console.error("❌ Smazání selhalo:", deleteError.message);
    process.exit(1);
  }
  console.log("✅ Smazání OK. Databáze je čistá.");
}

main();
