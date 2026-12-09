import type { StoreDiscount } from "@/types/discount";

export function StoreDiscountBanner({ promotion }: { promotion: StoreDiscount | null }) {
  if (!promotion) return null;

  return (
    <aside className="border-y border-[#a18150]/30 bg-[#a18150]/10 px-4 py-4 text-center text-sm text-[#5d534c]">
      <span className="font-medium tracking-[0.12em] uppercase">{promotion.name}</span>
      <span className="mx-2 text-[#a18150]">·</span>
      {promotion.discount_percent}% de descuento en todo el catálogo
    </aside>
  );
}
