"use server";

import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase";
import { uploadImageBuffer } from "@/lib/storage";

function extractMetaTag(html: string, property: string): string | null {
  const patterns = [
    new RegExp(`<meta[^>]*property=["']${property}["'][^>]*content=["']([^"']*)["']`, "i"),
    new RegExp(`<meta[^>]*content=["']([^"']*)["'][^>]*property=["']${property}["']`, "i"),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match) return match[1];
  }
  return null;
}

export async function fetchProductInfo(productUrl: string) {
  if (!productUrl) {
    return { error: "Vlož odkaz na produkt." };
  }

  let html: string;
  try {
    const res = await fetch(productUrl, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; WardrobeAppBot/1.0)" },
    });
    if (!res.ok) {
      return { error: `Stránku se nepodařilo načíst (HTTP ${res.status}).` };
    }
    html = await res.text();
  } catch {
    return { error: "Odkaz se nepodařilo otevřít. Zkontroluj URL." };
  }

  const ogImage = extractMetaTag(html, "og:image");
  const ogTitle = extractMetaTag(html, "og:title");

  if (!ogImage) {
    return {
      error: "Na stránce se nepodařilo najít obrázek produktu (og:image). Zkus vlastní fotku.",
    };
  }

  let buffer: Buffer;
  let contentType: string;
  try {
    const imageUrl = new URL(ogImage, productUrl).toString();
    const imageRes = await fetch(imageUrl);
    if (!imageRes.ok) {
      return { error: "Obrázek produktu se nepodařilo stáhnout. Zkus vlastní fotku." };
    }
    contentType = imageRes.headers.get("content-type") || "image/jpeg";
    buffer = Buffer.from(await imageRes.arrayBuffer());
  } catch {
    return { error: "Obrázek produktu se nepodařilo stáhnout. Zkus vlastní fotku." };
  }

  try {
    const storedImageUrl = await uploadImageBuffer(buffer, contentType);
    return { imageUrl: storedImageUrl, title: ogTitle };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Nahrání obrázku selhalo." };
  }
}

export async function uploadManualPhoto(formData: FormData) {
  const file = formData.get("photo") as File | null;
  if (!file || file.size === 0) {
    return { error: "Nebyla vybrána žádná fotka." };
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const imageUrl = await uploadImageBuffer(buffer, file.type || "image/jpeg");
    return { imageUrl };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Nahrání fotky selhalo." };
  }
}

export async function createWardrobeItem(
  _prevState: { error: string | null },
  formData: FormData,
): Promise<{ error: string | null }> {
  const supabase = createServerSupabaseClient();

  const styleTags = formData.getAll("style_tags") as string[];

  const record = {
    image_url: formData.get("image_url") as string,
    source_type: formData.get("source_type") as string,
    source_url: (formData.get("source_url") as string) || null,
    category: formData.get("category") as string,
    subcategory: (formData.get("subcategory") as string) || null,
    primary_color: formData.get("primary_color") as string,
    secondary_color: (formData.get("secondary_color") as string) || null,
    style_tags: styleTags.length > 0 ? styleTags : null,
    season: (formData.get("season") as string) || null,
    size: (formData.get("size") as string) || null,
    notes: (formData.get("notes") as string) || null,
  };

  const { error } = await supabase.from("wardrobe_items").insert(record);
  if (error) {
    return { error: error.message };
  }

  redirect("/wardrobe");
}

export async function updateWardrobeItem(
  _prevState: { error: string | null },
  formData: FormData,
): Promise<{ error: string | null }> {
  const id = formData.get("id") as string;
  if (!id) {
    return { error: "Chybí ID upravovaného kousku." };
  }

  const supabase = createServerSupabaseClient();

  const styleTags = formData.getAll("style_tags") as string[];

  const record = {
    image_url: formData.get("image_url") as string,
    source_type: formData.get("source_type") as string,
    source_url: (formData.get("source_url") as string) || null,
    category: formData.get("category") as string,
    subcategory: (formData.get("subcategory") as string) || null,
    primary_color: formData.get("primary_color") as string,
    secondary_color: (formData.get("secondary_color") as string) || null,
    style_tags: styleTags.length > 0 ? styleTags : null,
    season: (formData.get("season") as string) || null,
    size: (formData.get("size") as string) || null,
    notes: (formData.get("notes") as string) || null,
  };

  const { error } = await supabase.from("wardrobe_items").update(record).eq("id", id);
  if (error) {
    return { error: error.message };
  }

  redirect("/wardrobe");
}
