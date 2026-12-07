
export const PROMOTION = {
  name: "DCClothings December Sale",
  discountPercentage: 20,

  // Nigeria time (WAT, UTC+1)
  startsAt: new Date("2026-12-07T00:00:00+01:00"),
  endsAt: new Date("2026-12-21T00:00:00+01:00"),
};

export function isPromotionActive(): boolean {
  const now = Date.now();

  return (
    now >= PROMOTION.startsAt.getTime() &&
    now < PROMOTION.endsAt.getTime()
  );
}

export function getDiscountedPrice(
  originalPrice: number
): number {
  if (!isPromotionActive()) {
    return originalPrice;
  }

  return Math.round(
    originalPrice *
      (1 - PROMOTION.discountPercentage / 100)
  );
}

export function getDiscountAmount(
  originalPrice: number
): number {
  if (!isPromotionActive()) {
    return 0;
  }

  return originalPrice - getDiscountedPrice(originalPrice);
}
