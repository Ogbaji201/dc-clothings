"use client";

import { useEffect } from "react";
import { useCart } from "../context/CartContext";
import ShopProductGrid from "./ShopProductGrid";

type StandardProductGridProps = {
  products: any[];
};

export default function StandardProductGrid({
  products,
}: StandardProductGridProps) {
  const { items, setOrderType, isLoaded } = useCart();

  useEffect(() => {
    if (isLoaded && items.length === 0) {
      setOrderType("standard");
    }
  }, [isLoaded, items.length, setOrderType]);

  return <ShopProductGrid products={products} />;
}