"use client";

import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProductViewer3D, type ProductViewer3DHandle } from "../components/ProductViewer3D";
import { ColorSwatches } from "../components/ColorSwatches";
import { SizeSelector } from "../components/SizeSelector";
import { FlyToCart, type Flight } from "../components/FlyToCart";
import { SiteHeader } from "../components/SiteHeader";
import { useCart } from "../lib/cart-context";
import { COLORWAYS, PRODUCT_NAME, PRODUCT_PRICE, SIZES } from "../lib/products";

export function ProductPageClient() {
  const searchParams = useSearchParams();
  const initialColorId = searchParams.get("color");
  const initialColorway =
    COLORWAYS.find((c) => c.id === initialColorId) ?? COLORWAYS[0];

  const [colorway, setColorway] = useState(initialColorway);
  const [hasSelectedColor, setHasSelectedColor] = useState(false);
  const [size, setSize] = useState<number | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [cartBump, setCartBump] = useState(false);
  const [flight, setFlight] = useState<Flight | null>(null);

  const { addItem } = useCart();
  const viewerRef = useRef<ProductViewer3DHandle>(null);
  const cartRef = useRef<HTMLAnchorElement>(null);

  const handleAddToCart = () => {
    if (!size) {
      setSizeError(true);
      return;
    }

    const startRect = viewerRef.current?.getBoundingRect();
    const src = viewerRef.current?.getSnapshot();
    const endRect = cartRef.current?.getBoundingClientRect();

    if (!startRect || !src || !endRect) {
      commitAddToCart(size);
      return;
    }

    setFlight({ id: Date.now(), src, startRect, endRect });
  };

  const commitAddToCart = (selectedSize: number) => {
    addItem({
      id: `slide-${colorway.id}-${selectedSize}`,
      name: PRODUCT_NAME,
      colorName: colorway.name,
      colorHex: colorway.hex,
      size: selectedSize,
      price: PRODUCT_PRICE,
    });
  };

  const handleFlightDone = () => {
    setFlight(null);
    if (size) commitAddToCart(size);
    setCartBump(true);
    setTimeout(() => setCartBump(false), 250);
  };

  return (
    <div className="flex flex-1 flex-col bg-white text-black">
      <SiteHeader ref={cartRef} bump={cartBump} />

      <main className="relative flex-1">
        <div className="absolute inset-0">
          <ProductViewer3D ref={viewerRef} color={colorway.hex} />
        </div>

        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-5 border-t border-black/5 bg-white/60 px-5 py-5 backdrop-blur-md">
          <p className="font-label text-xs tracking-wide">${PRODUCT_PRICE}</p>

          <ColorSwatches
            colors={COLORWAYS}
            active={colorway.hex}
            onSelect={(hex) => {
              setColorway(COLORWAYS.find((c) => c.hex === hex) ?? colorway);
              setHasSelectedColor(true);
            }}
          />

          {hasSelectedColor && (
            <div className="flex w-full max-w-xs flex-col items-center gap-2">
              <p className="font-label text-[10px] tracking-wide text-black/50">
                SELECT SIZE
              </p>
              <SizeSelector
                sizes={SIZES}
                active={size}
                onSelect={(s) => {
                  setSize(s);
                  setSizeError(false);
                }}
              />
              {sizeError && (
                <p className="font-label text-[10px] tracking-wide text-red-600">
                  PLEASE SELECT A SIZE
                </p>
              )}
            </div>
          )}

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
