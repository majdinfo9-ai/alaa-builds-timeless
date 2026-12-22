import { SERVICES } from "@/content/services";
import type { PhotoKind } from "@/lib/photos";

export type FilterValue = PhotoKind | "all";
export const FILTERS: { value: FilterValue; label: string }[] = [
  { value: "all", label: "الكل" },
  ...SERVICES.map((s) => ({ value: s.kind, label: s.title })),
];

export function Filter({
  value,
  onChange,
}: {
  value: FilterValue;
  onChange: (value: FilterValue) => void;
}) {
  return (
    <div role="group" aria-label="تصفية الصور حسب الخدمة" className="filter">
      {FILTERS.map((f) => (
        <button
          key={f.value}
          type="button"
          aria-pressed={value === f.value}
          onClick={() => onChange(f.value)}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}
