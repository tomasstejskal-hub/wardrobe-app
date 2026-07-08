"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { deleteWardrobeItem } from "./actions";
import { CATEGORIES, COLORS, STYLE_TAGS, SEASONS } from "./constants";
import type { WardrobeItem } from "./types";

function labelFor(options: { value: string; label: string }[], value: string | null) {
  if (!value) return null;
  return options.find((o) => o.value === value)?.label ?? value;
}

function Row({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="text-base text-gray-900">{value}</p>
    </div>
  );
}

export default function WardrobeItemModal({
  item,
  onClose,
  onDeleted,
}: {
  item: WardrobeItem;
  onClose: () => void;
  onDeleted: (id: string) => void;
}) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDeleting] = useTransition();

  const handleDelete = () => {
    setDeleteError(null);
    startDeleting(async () => {
      const result = await deleteWardrobeItem(item.id, item.image_url);
      if (result.error) {
        setDeleteError(result.error);
        return;
      }
      onDeleted(item.id);
    });
  };

  const styleLabels = (item.style_tags ?? []).map((t) => labelFor(STYLE_TAGS, t) ?? t);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image_url}
          alt="Kousek oblečení"
          className="aspect-square w-full rounded-t-lg object-cover"
        />

        <div className="space-y-3 p-4">
          <Row label="Kategorie" value={labelFor(CATEGORIES, item.category)} />
          <Row label="Podkategorie" value={item.subcategory} />
          <Row label="Hlavní barva" value={labelFor(COLORS, item.primary_color)} />
          <Row label="Vedlejší barva" value={labelFor(COLORS, item.secondary_color)} />
          {styleLabels.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-500">Styl</p>
              <div className="mt-1 flex flex-wrap gap-2">
                {styleLabels.map((label) => (
                  <span
                    key={label}
                    className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700"
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>
          )}
          <Row label="Sezóna" value={labelFor(SEASONS, item.season)} />
          <Row label="Velikost" value={item.size} />
          <Row label="Poznámky" value={item.notes} />

          {deleteError && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{deleteError}</p>
          )}

          {!confirmingDelete ? (
            <div className="flex gap-3 pt-2">
              <Link
                href={`/wardrobe/add?id=${item.id}`}
                className="flex-1 rounded-lg bg-blue-600 py-3 text-center text-base font-medium text-white"
              >
                Upravit
              </Link>
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="flex-1 rounded-lg border border-red-600 py-3 text-base font-medium text-red-600"
              >
                Smazat
              </button>
            </div>
          ) : (
            <div className="space-y-2 rounded-lg bg-red-50 p-3">
              <p className="text-sm font-medium text-red-700">Opravdu smazat tento kousek?</p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="flex-1 rounded-lg bg-red-600 py-3 text-base font-medium text-white disabled:opacity-50"
                >
                  {isDeleting ? "Mažu..." : "Ano, smazat"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  disabled={isDeleting}
                  className="flex-1 rounded-lg border border-gray-300 py-3 text-base font-medium text-gray-700"
                >
                  Zrušit
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 text-center text-sm font-medium text-gray-500"
          >
            Zavřít
          </button>
        </div>
      </div>
    </div>
  );
}
