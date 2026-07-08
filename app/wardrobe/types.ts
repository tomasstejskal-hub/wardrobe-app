export type WardrobeItem = {
  id: string;
  image_url: string;
  source_type: "eshop" | "manual_photo";
  source_url: string | null;
  category: string;
  subcategory: string | null;
  primary_color: string;
  secondary_color: string | null;
  style_tags: string[] | null;
  season: string | null;
  size: string | null;
  notes: string | null;
  created_at: string;
};
