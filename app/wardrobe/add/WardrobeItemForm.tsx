"use client";

import { useState, useTransition, useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { fetchProductInfo, uploadManualPhoto, createWardrobeItem, updateWardrobeItem } from "./actions";
import { CATEGORIES, COLORS, STYLE_TAGS, SEASONS } from "../constants";
import type { WardrobeItem } from "../types";

type SourceTab = "eshop" | "manual";

type ResolvedImage = {
  url: string;
  sourceType: "eshop" | "manual_photo";
  sourceUrl: string | null;
  title?: string | null;
};

const inputClass =
  "w-full rounded-lg border border-gray-300 p-3 text-base focus:border-blue-500 focus:outline-none";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
      {children}
    </div>
  );
}

function SubmitButton({ pendingLabel, label }: { pendingLabel: string; label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-lg bg-green-600 py-4 text-lg font-semibold text-white disabled:opacity-50"
    >
      {pending ? pendingLabel : label}
    </button>
  );
}

export default function WardrobeItemForm({ initialItem = null }: { initialItem?: WardrobeItem | null }) {
  const isEdit = initialItem !== null;

  const [sourceTab, setSourceTab] = useState<SourceTab>("eshop");
  const [eshopUrl, setEshopUrl] = useState("");
  const [eshopError, setEshopError] = useState<string | null>(null);
  const [manualError, setManualError] = useState<string | null>(null);
  const [resolvedImage, setResolvedImage] = useState<ResolvedImage | null>(
    initialItem
      ? {
          url: initialItem.image_url,
          sourceType: initialItem.source_type,
          sourceUrl: initialItem.source_url,
        }
      : null,
  );
  const [isPending, startTransition] = useTransition();
  const [submitState, formAction] = useActionState<{ error: string | null }, FormData>(
    isEdit ? updateWardrobeItem : createWardrobeItem,
    { error: null },
  );

  const handleFetchEshop = () => {
    setEshopError(null);
    startTransition(async () => {
      const result = await fetchProductInfo(eshopUrl);
      if (result.error) {
        setEshopError(result.error);
        return;
      }
      setResolvedImage({
        url: result.imageUrl!,
        sourceType: "eshop",
        sourceUrl: eshopUrl,
        title: result.title,
      });
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setManualError(null);
    startTransition(async () => {
      const formData = new FormData();
      formData.append("photo", file);
      const result = await uploadManualPhoto(formData);
      if (result.error) {
        setManualError(result.error);
        return;
      }
      setResolvedImage({ url: result.imageUrl!, sourceType: "manual_photo", sourceUrl: null });
    });
  };

  return (
    <main className="mx-auto min-h-screen max-w-md p-4">
      <h1 className="mb-4 text-xl font-semibold text-gray-900">
        {isEdit ? "Upravit kousek" : "Přidat kousek do šatníku"}
      </h1>

      {!resolvedImage && (
        <div>
          <div className="mb-4 flex rounded-lg bg-gray-100 p-1">
            <button
              type="button"
              onClick={() => setSourceTab("eshop")}
              className={`flex-1 rounded-md py-3 text-sm font-medium ${
                sourceTab === "eshop" ? "bg-white shadow text-gray-900" : "text-gray-500"
              }`}
            >
              Odkaz z eshopu
            </button>
            <button
              type="button"
              onClick={() => setSourceTab("manual")}
              className={`flex-1 rounded-md py-3 text-sm font-medium ${
                sourceTab === "manual" ? "bg-white shadow text-gray-900" : "text-gray-500"
              }`}
            >
              Vlastní fotka
            </button>
          </div>

          {sourceTab === "eshop" ? (
            <div key="eshop">
              <Field label="Odkaz na produkt">
                <input
                  type="url"
                  inputMode="url"
                  placeholder="https://www.eshop.cz/produkt"
                  value={eshopUrl}
                  onChange={(e) => setEshopUrl(e.target.value)}
                  className={inputClass}
                />
              </Field>
              <button
                type="button"
                onClick={handleFetchEshop}
                disabled={isPending || !eshopUrl}
                className="mt-3 w-full rounded-lg bg-blue-600 py-3 text-base font-medium text-white disabled:opacity-50"
              >
                {isPending ? "Načítám..." : "Načíst obrázek z odkazu"}
              </button>
              {eshopError && (
                <div className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  <p>{eshopError}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setEshopError(null);
                      setSourceTab("manual");
                    }}
                    className="mt-2 font-medium underline"
                  >
                    Přepnout na vlastní fotku
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div key="manual">
              <Field label="Vyfoť nebo vyber fotku">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  disabled={isPending}
                  className="block w-full text-base text-gray-700 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-3 file:text-base file:font-medium file:text-white"
                />
              </Field>
              {isPending && <p className="mt-2 text-sm text-gray-500">Nahrávám fotku...</p>}
              {manualError && <p className="mt-2 text-sm text-red-700">{manualError}</p>}
            </div>
          )}
        </div>
      )}

      {resolvedImage && (
        <form action={formAction} className="space-y-5">
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolvedImage.url}
              alt="Náhled kousku oblečení"
              className="h-20 w-20 rounded-lg object-cover"
            />
            <div className="min-w-0">
              {resolvedImage.title && (
                <p className="truncate text-sm text-gray-600">{resolvedImage.title}</p>
              )}
              <button
                type="button"
                onClick={() => {
                  setResolvedImage(null);
                  setEshopError(null);
                  setManualError(null);
                }}
                className="text-sm font-medium text-blue-600 underline"
              >
                Změnit fotku
              </button>
            </div>
          </div>

          {isEdit && <input type="hidden" name="id" value={initialItem!.id} />}
          <input type="hidden" name="image_url" value={resolvedImage.url} />
          <input type="hidden" name="source_type" value={resolvedImage.sourceType} />
          {resolvedImage.sourceUrl && (
            <input type="hidden" name="source_url" value={resolvedImage.sourceUrl} />
          )}

          <Field label="Kategorie">
            <select name="category" required defaultValue={initialItem?.category ?? ""} className={inputClass}>
              <option value="" disabled>
                Vyber kategorii
              </option>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Podkategorie (nepovinné)">
            <input
              type="text"
              name="subcategory"
              placeholder="např. tričko, mikina"
              defaultValue={initialItem?.subcategory ?? ""}
              className={inputClass}
            />
          </Field>

          <Field label="Hlavní barva">
            <select
              name="primary_color"
              required
              defaultValue={initialItem?.primary_color ?? ""}
              className={inputClass}
            >
              <option value="" disabled>
                Vyber barvu
              </option>
              {COLORS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Vedlejší barva (nepovinné)">
            <select
              name="secondary_color"
              defaultValue={initialItem?.secondary_color ?? ""}
              className={inputClass}
            >
              <option value="">Žádná</option>
              {COLORS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Styl">
            <div className="grid grid-cols-2 gap-2">
              {STYLE_TAGS.map((tag) => (
                <label
                  key={tag.value}
                  className="flex items-center gap-2 rounded-lg border border-gray-300 p-3"
                >
                  <input
                    type="checkbox"
                    name="style_tags"
                    value={tag.value}
                    defaultChecked={initialItem?.style_tags?.includes(tag.value) ?? false}
                    className="h-5 w-5"
                  />
                  <span className="text-sm">{tag.label}</span>
                </label>
              ))}
            </div>
          </Field>

          <Field label="Sezóna">
            <select name="season" defaultValue={initialItem?.season ?? ""} className={inputClass}>
              <option value="">Nevybráno</option>
              {SEASONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Velikost">
            <input
              type="text"
              name="size"
              placeholder="např. M, 42, 176/96"
              defaultValue={initialItem?.size ?? ""}
              className={inputClass}
            />
          </Field>

          <Field label="Poznámky (nepovinné)">
            <textarea name="notes" rows={3} defaultValue={initialItem?.notes ?? ""} className={inputClass} />
          </Field>

          {submitState.error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{submitState.error}</p>
          )}

          <SubmitButton
            pendingLabel="Ukládám..."
            label={isEdit ? "Uložit změny" : "Uložit do šatníku"}
          />
        </form>
      )}
    </main>
  );
}
