"use client";

import { useEffect, useState } from "react";

export function SizeSelector({
  sizes,
  active,
  onSelect,
}: {
  sizes: number[];
  active: number | null;
  onSelect: (size: number) => void;
}) {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    // Two rAFs so the initial (collapsed) state actually paints before we
    // flip to the revealed state — otherwise the browser coalesces both
    // and there's nothing to transition.
    const raf1 = requestAnimationFrame(() => {
      const raf2 = requestAnimationFrame(() => setRevealed(true));
      return () => cancelAnimationFrame(raf2);
    });
    return () => cancelAnimationFrame(raf1);
  }, []);

  return (
    <div className="grid w-full max-w-xs grid-cols-6 gap-1.5">
      {sizes.map((size, i) => (
        <button
          key={size}
          type="button"
          onClick={() => onSelect(size)}
          style={{
            transitionDelay: `${i * 18}ms`,
            transform: revealed ? "scale(1)" : "scale(0.2)",
            opacity: revealed ? 1 : 0,
          }}
          className={`font-label cursor-pointer border py-1.5 text-[11px] transition-[transform,opacity,background-color,border-color] duration-300 ease-out ${
            active === size
              ? "border-black bg-black text-white"
              : "border-black/20 text-black hover:border-black"
          }`}
        >
          {size}
        </button>
      ))}
    </div>
  );
}
