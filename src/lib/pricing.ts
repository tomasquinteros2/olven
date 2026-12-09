export function getEffectiveDiscount(
  perfumeDiscount: number | null,
  categoryDiscount: number | null,
  storeDiscount: number | null,
) {
  return perfumeDiscount ?? categoryDiscount ?? storeDiscount;
}

export function getDiscountedPrice(price: number | null, discountPercent: number | null) {
  if (price === null || discountPercent === null) return null;
  return Math.round(price * (1 - discountPercent / 100));
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(price);
}
