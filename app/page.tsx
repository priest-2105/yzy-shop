import { SiteHeader } from "./components/SiteHeader";
import { ProductTile } from "./components/ProductTile";
import { COLORWAYS, PRODUCT_NAME, PRODUCT_PRICE } from "./lib/products";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-white text-black">
      <SiteHeader showBack={false} />

      <main className="flex-1 px-5 pb-10">
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">
          {COLORWAYS.map((c) => (
            <ProductTile
              key={c.id}
              href={`/product?color=${c.id}`}
              colorHex={c.hex}
              title={`${PRODUCT_NAME.toUpperCase()} — ${c.name.toUpperCase()}`}
              price={`$${PRODUCT_PRICE}`}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
