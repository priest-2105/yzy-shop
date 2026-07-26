"use client";

import { forwardRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "../lib/cart-context";

export const SiteHeader = forwardRef<
  HTMLAnchorElement,
  { showBack?: boolean; bump?: boolean }
>(function SiteHeader({ showBack = true, bump = false }, cartRef) {
  const router = useRouter();
  const { count } = useCart();

  return (
    <header className="flex items-center justify-between px-6 py-5">
      {showBack ? (
        <button
          aria-label="Back"
          onClick={() => router.back()}
          className="cursor-pointer text-black/70"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      ) : (
        <span className="w-[18px]" />
      )}

      <Link
        ref={cartRef}
        href="/cart"
        aria-label="Cart"
        className={`relative flex cursor-pointer text-black/80 transition-transform ${
          bump ? "scale-125" : "scale-100"
        }`}
      >
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        >
          <path d="M6 8h12l-1 12H7L6 8z" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </svg>
        {count > 0 && (
          <span className="font-label absolute -right-2 -top-2 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-black text-[9px] text-white">
            {count}
          </span>
        )}
      </Link>
    </header>
  );
});
