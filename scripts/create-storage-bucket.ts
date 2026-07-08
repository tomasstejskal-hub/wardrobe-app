import { createServerSupabaseClient } from "../lib/supabase";

const BUCKET = "wardrobe-images";

async function main() {
  const supabase = createServerSupabaseClient();

  const { data: existing } = await supabase.storage.getBucket(BUCKET);

  if (existing) {
    console.log(`Bucket "${BUCKET}" už existuje, kontroluji, že je public...`);
    if (!existing.public) {
      const { error } = await supabase.storage.updateBucket(BUCKET, { public: true });
      if (error) {
        console.error("❌ Nepodařilo se nastavit bucket jako public:", error.message);
        process.exit(1);
      }
      console.log("✅ Bucket nastaven jako public.");
    } else {
      console.log("✅ Bucket je už public.");
    }
    return;
  }

  const { error } = await supabase.storage.createBucket(BUCKET, { public: true });
  if (error) {
    console.error("❌ Vytvoření bucketu selhalo:", error.message);
    process.exit(1);
  }
  console.log(`✅ Bucket "${BUCKET}" vytvořen jako public.`);
}

main();
