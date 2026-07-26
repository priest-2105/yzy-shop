"use client";

import Link from "next/link";
import { SiteHeader } from "../components/SiteHeader";
import { useCart } from "../lib/cart-context";

function money(n: number) {
  return `$${n.toFixed(2)}`;
}

export default function CartPage() {
  const { items, setQty, removeItem, subtotal } = useCart();
  const taxes = subtotal * 0.08;
  const total = subtotal + taxes;

  return (
    <div className="flex flex-1 flex-col bg-white text-black">
      <SiteHeader />

      <main className="flex flex-1 flex-col gap-10 px-6 pb-10 md:flex-row md:gap-16 md:px-12">
        <section className="flex-1">
          <h1 className="font-label mb-6 text-xs tracking-[0.15em]">
            YOUR CART
          </h1>

          {items.length === 0 ? (
            <p className="font-label text-xs tracking-wide text-black/50">
              YOUR CART IS EMPTY
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-black/10">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-4 py-4">
                  <span
                    className="h-14 w-14 shrink-0 border border-black/10"
                    style={{ backgroundColor: item.colorHex }}
                  />
                  <div className="flex-1">
                    <p className="text-sm">{item.name}</p>
                    <p className="font-label text-[11px] text-black/50">
                      {item.colorName.toUpperCase()} — SIZE {item.size}
                    </p>
                  </div>

                  <div className="font-label flex items-center border border-black/20 text-xs">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQty(item.id, item.qty - 1)}
                      className="cursor-pointer px-2 py-1 hover:bg-black/5"
                    >
                      –
                    </button>
                    <span className="w-6 text-center">{item.qty}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setQty(item.id, item.qty + 1)}
                      className="cursor-pointer px-2 py-1 hover:bg-black/5"
                    >
                      +
                    </button>
                  </div>

                  <p className="font-label w-16 text-right text-xs">
                    {money(item.price * item.qty)}
                  </p>

                  <button
                    type="button"
                    aria-label="Remove"
                    onClick={() => removeItem(item.id)}
                    className="cursor-pointer text-black/40 hover:text-black"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {items.length > 0 && (
            <Link href="/" className="font-label mt-6 inline-block cursor-pointer text-[11px] tracking-wide underline underline-offset-4">
              CONTINUE SHOPPING
            </Link>
          )}
        </section>

        {items.length > 0 && (
          <aside className="w-full md:w-72">
            <h2 className="font-label mb-6 text-xs tracking-[0.15em]">
              ORDER SUMMARY
            </h2>
            <div className="font-label flex flex-col gap-2 text-xs">
              <div className="flex justify-between">
                <span>SUBTOTAL</span>
                <span>{money(subtotal)}</span>
              </div>
              <div className="flex justify-between text-black/50">
                <span>TAXES</span>
                <span>{money(taxes)}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-black/10 pt-2 text-sm">
                <span>TOTAL</span>
                <span>{money(total)}</span>
              </div>
            </div>

            <button
              type="button"
              className="font-label mt-6 w-full cursor-pointer rounded-sm border border-black py-2.5 text-[10px] tracking-[0.1em] transition-colors hover:bg-black hover:text-white"
            >
              CHECKOUT
            </button>
          </aside>
        )}
      </main>
    </div>
  );
}
