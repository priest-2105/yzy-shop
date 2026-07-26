"use client";

import { useState } from "react";
import Link from "next/link";
import { ProductThumbnail3D } from "./ProductThumbnail3D";

export function ProductTile({
  href,
  colorHex,
  title,
  price,
}: {
  href: string;
  colorHex: string;
  title: string;
  price: string;
}) {
  const [active, setActive] = useState(false);

  return (
    <Link
      href={href}
      className="group flex cursor-pointer flex-col"
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onTouchStart={() => setActive(true)}
      onTouchEnd={() => setActive(false)}
      onTouchCancel={() => setActive(false)}
    >
      <div className="aspect-square bg-white">
        <ProductThumbnail3D color={colorHex} active={active} />
      </div>
      <p className="font-label mt-2 text-[11px] tracking-wide">{title}</p>
      <p className="font-label text-[11px] text-black/50">{price}</p>
    </Link>
  );
}
