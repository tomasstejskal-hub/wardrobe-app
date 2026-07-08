import { createServerSupabaseClient } from "./supabase";

const BUCKET = "wardrobe-images";

export async function uploadImageBuffer(buffer: Buffer, contentType: string) {
  const supabase = createServerSupabaseClient();
  const extension = contentType.split("/")[1]?.split(";")[0] || "jpg";
  const path = `${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, buffer, { contentType, upsert: false });

  if (error) {
    throw new Error(`Nahrání do Supabase Storage selhalo: ${error.message}`);
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

export async function deleteImageByUrl(url: string) {
  const marker = `/${BUCKET}/`;
  const index = url.indexOf(marker);
  if (index === -1) return;

  const path = url.slice(index + marker.length);
  const supabase = createServerSupabaseClient();
  await supabase.storage.from(BUCKET).remove([path]);
}
