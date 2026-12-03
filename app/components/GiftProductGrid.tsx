"use client";

import { useEffect } from "react";
import { useCart } from "../context/CartContext";
import ShopProductGrid from "./ShopProductGrid";

type GiftProductGridProps = {
  products: any[];
};

export default function GiftProductGrid({
  products,
}: GiftProductGridProps) {
  const { items, setOrderType, isLoaded } = useCart();

  useEffect(() => {
    if (isLoaded && items.length === 0) {
      setOrderType("gift");
    }
  }, [isLoaded, items.length, setOrderType]);

  return <ShopProductGrid products={products} />;
}