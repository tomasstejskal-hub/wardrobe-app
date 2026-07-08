export const CATEGORIES = [
  { value: "top", label: "Top" },
  { value: "bottom", label: "Spodní díl" },
  { value: "shoes", label: "Boty" },
  { value: "outerwear", label: "Svrchní oblečení" },
  { value: "accessory", label: "Doplněk" },
];

export const COLORS = [
  { value: "black", label: "Černá" },
  { value: "white", label: "Bílá" },
  { value: "navy", label: "Námořnická modrá" },
  { value: "grey", label: "Šedá" },
  { value: "beige", label: "Béžová" },
  { value: "khaki", label: "Khaki" },
  { value: "brown", label: "Hnědá" },
  { value: "green", label: "Zelená" },
  { value: "red", label: "Červená" },
  { value: "blue", label: "Modrá" },
  { value: "other", label: "Jiná" },
];

export const STYLE_TAGS = [
  { value: "casual", label: "Casual" },
  { value: "smart_casual", label: "Smart casual" },
  { value: "streetwear", label: "Streetwear" },
  { value: "formal", label: "Formální" },
  { value: "sportovni", label: "Sportovní" },
];

// Hodnoty musí odpovídat CHECK constraintu sloupce season v supabase/migrations/001_initial_schema.sql
export const SEASONS = [
  { value: "léto", label: "Léto" },
  { value: "zima", label: "Zima" },
  { value: "přechodné", label: "Přechodné" },
  { value: "celoroční", label: "Celoroční" },
];
