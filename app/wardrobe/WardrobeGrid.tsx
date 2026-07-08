"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CATEGORIES, COLORS, STYLE_TAGS } from "./constants";
import WardrobeItemModal from "./WardrobeItemModal";
import type { WardrobeItem } from "./types";

type SortBy = "newest" | "category";

function toggleValue(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function ChipGroup({
  title,
  options,
  selected,
  onToggle,
}: {
  title: string;
  options: { value: string; label: string }[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div>
      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">{title}</p>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {options.map((opt) => {
          const active = selected.includes(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onToggle(opt.value)}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium ${
                active ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function WardrobeGrid({ initialItems }: { initialItems: WardrobeItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [selectedItem, setSelectedItem] = useState<WardrobeItem | null>(null);
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [colors, setColors] = useState<string[]>([]);
  const [styleTags, setStyleTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortBy>("newest");

  const activeFilterCount = categories.length + colors.length + styleTags.length;

  const visibleItems = useMemo(() => {
    const filtered = items.filter((item) => {
      if (categories.length && !categories.includes(item.category)) return false;
      if (colors.length && !colors.includes(item.primary_color)) return false;
      if (styleTags.length) {
        const tags = item.style_tags ?? [];
        if (!styleTags.some((t) => tags.includes(t))) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "category") {
        const byCategory = a.category.localeCompare(b.category, "cs");
        if (byCategory !== 0) return byCategory;
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [items, categories, colors, styleTags, sortBy]);

  const handleDeleted = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    setSelectedItem(null);
  };

  const clearFilters = () => {
    setCategories([]);
    setColors([]);
    setStyleTags([]);
  };

  if (items.length === 0) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center p-4 text-center">
        <p className="mb-2 text-lg font-medium text-gray-900">Tvůj šatník je zatím prázdný</p>
        <p className="mb-6 text-sm text-gray-500">
          Přidej první kousek oblečení a začni si budovat digitální šatník.
        </p>
        <Link
          href="/wardrobe/add"
          className="rounded-lg bg-green-600 px-6 py-3 text-base font-semibold text-white"
        >
          Přidat první kousek
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-4xl pb-24">
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white/95 p-4 backdrop-blur">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterPanelOpen((v) => !v)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${
              filterPanelOpen || activeFilterCount > 0
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            Filtry{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
            className="shrink-0 rounded-full border border-gray-300 px-3 py-2 text-sm text-gray-700"
          >
            <option value="newest">Nejnovější první</option>
            <option value="category">Podle kategorie</option>
          </select>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-auto shrink-0 text-sm font-medium text-blue-600 underline"
            >
              Zrušit filtry
            </button>
          )}
        </div>

        {filterPanelOpen && (
          <div className="mt-3 space-y-3">
            <ChipGroup
              title="Kategorie"
              options={CATEGORIES}
              selected={categories}
              onToggle={(v) => setCategories((prev) => toggleValue(prev, v))}
            />
            <ChipGroup
              title="Barva"
              options={COLORS}
              selected={colors}
              onToggle={(v) => setColors((prev) => toggleValue(prev, v))}
            />
            <ChipGroup
              title="Styl"
              options={STYLE_TAGS}
              selected={styleTags}
              onToggle={(v) => setStyleTags((prev) => toggleValue(prev, v))}
            />
          </div>
        )}
      </div>

      {visibleItems.length === 0 ? (
        <p className="p-8 text-center text-sm text-gray-500">
          Žádný kousek neodpovídá zvoleným filtrům.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {visibleItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedItem(item)}
              className="aspect-square overflow-hidden rounded-lg bg-gray-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image_url}
                alt="Kousek oblečení"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <Link
        href="/wardrobe/add"
        className="fixed right-6 bottom-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-3xl leading-none font-light text-white shadow-lg"
        aria-label="Přidat kousek"
      >
        +
      </Link>

      {selectedItem && (
        <WardrobeItemModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onDeleted={handleDeleted}
        />
      )}
    </main>
  );
}
