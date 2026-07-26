"use client";

import { useRef, useState } from "react";
import { ProductViewer3D, type ProductViewer3DHandle } from "./components/ProductViewer3D";
import { ColorSwatches, type Colorway } from "./components/ColorSwatches";
import { FlyToCart, type Flight } from "./components/FlyToCart";

const COLORWAYS: Colorway[] = [
  { name: "Bone", hex: "#e8e6e1" },
  { name: "Onyx", hex: "#1c1c1c" },
  { name: "Slate", hex: "#6b6d70" },
  { name: "Ochre", hex: "#c98b3a" },
  { name: "Clay", hex: "#a15c46" },
];

export default function Home() {
  const [color, setColor] = useState(COLORWAYS[0].hex);
  const [cartCount, setCartCount] = useState(0);
  const [cartBump, setCartBump] = useState(false);
  const [flight, setFlight] = useState<Flight | null>(null);

  const viewerRef = useRef<ProductViewer3DHandle>(null);
  const cartRef = useRef<HTMLButtonElement>(null);

  const handleAddToCart = () => {
    const startRect = viewerRef.current?.getBoundingRect();
    const src = viewerRef.current?.getSnapshot();
    const endRect = cartRef.current?.getBoundingClientRect();

    if (!startRect || !src || !endRect) {
      setCartCount((n) => n + 1);
      return;
    }

    setFlight({ id: Date.now(), src, startRect, endRect });
  };

  const handleFlightDone = () => {
    setFlight(null);
    setCartCount((n) => n + 1);
    setCartBump(true);
    setTimeout(() => setCartBump(false), 250);
  };

  return (
    <div className="flex flex-1 flex-col bg-white text-black">
      <header className="flex items-center justify-between px-6 py-5">
        <button aria-label="Back" className="text-black/70">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <button
          ref={cartRef}
          aria-label="Cart"
          className={`relative text-black/70 transition-transform ${cartBump ? "scale-125" : "scale-100"}`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M6 8h12l-1 12H7L6 8z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
          </svg>
          {cartCount > 0 && (
            <span className="font-label absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-black text-[9px] text-white">
              {cartCount}
            </span>
          )}
        </button>
      </header>

      <main className="flex flex-1 flex-col">
        <div className="h-[65vh] md:h-[70vh]">
          <ProductViewer3D ref={viewerRef} color={color} />
        </div>

        <div className="flex flex-col items-center gap-4 px-5 py-5">
          <p className="font-label text-xs tracking-wide">$70</p>
          <ColorSwatches colors={COLORWAYS} active={color} onSelect={setColor} />
          <button
            type="button"
            onClick={handleAddToCart}
            className="font-label w-full max-w-[200px] rounded-sm border border-black py-2 text-[10px] tracking-[0.1em] text-black transition-colors hover:bg-black hover:text-white"
          >
            ADD TO CART
          </button>
        </div>
      </main>

      <FlyToCart flight={flight} onDone={handleFlightDone} />
    </div>
  );
}
