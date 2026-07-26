"use client";

import type { Colorway } from "../lib/products";

export function ColorSwatches({
  colors,
  active,
  onSelect,
}: {
  colors: Colorway[];
  active: string;
  onSelect: (hex: string) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      {colors.map((c) => (
        <button
          key={c.hex}
          type="button"
          aria-label={c.name}
          title={c.name}
          onClick={() => onSelect(c.hex)}
          className={`h-7 w-7 cursor-pointer border transition-all ${
            active === c.hex
              ? "border-black ring-1 ring-offset-2 ring-black"
              : "border-black/10 hover:scale-105"
          }`}
          style={{ backgroundColor: c.hex }}
        />
      ))}
    </div>
  );
}
