-- Wardrobe app initial schema

create table if not exists wardrobe_items (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  source_type text not null check (source_type in ('eshop', 'manual_photo')),
  source_url text,
  category text not null check (category in ('top', 'bottom', 'shoes', 'outerwear', 'accessory')),
  subcategory text,
  primary_color text not null,
  secondary_color text,
  style_tags text[],
  season text check (season in ('léto', 'zima', 'přechodné', 'celoroční')),
  size text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists inspirations (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  source_platform text not null check (source_platform in ('instagram', 'pinterest')),
  user_comment text,
  color_palette text[],
  style_tags text[],
  created_at timestamptz not null default now()
);
