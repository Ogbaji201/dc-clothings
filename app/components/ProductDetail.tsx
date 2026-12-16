"use client";

import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import {
  PROMOTION,
  isPromotionActive,
  getDiscountedPrice,
} from "@/lib/promotions";

type ProductImage = {
  id: string;
  image_url: string;
  alt_text?: string | null;
  is_primary: boolean;
};

type ProductVariant = {
  id: string;
  size?: string | null;
  color?: string | null;
  price?: number | null;
  stock_quantity?: number | null;
  is_active: boolean;
};

type Product = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  base_price: number;
  stock_quantity?: number | null;
  inventory_mode: "product" | "variant";
  product_images?: ProductImage[];
  product_variants?: ProductVariant[];
};

export default function ProductDetail({
  product,
}: {
  product: Product;
}) {
  const { addToCart } = useCart();

  const images = product.product_images ?? [];
  const variants = product.product_variants ?? [];

  /*
   * Store the selected image ID rather than the image
   * object. The actual image is derived from props on
   * every render, so it always reflects fresh server
   * data after revalidation.
   */
  const [selectedImageId, setSelectedImageId] =
    useState<string | null>(() => {
      const initialImages = product.product_images ?? [];
      const primary = initialImages.find(
        (image) => image.is_primary
      );
      return primary?.id ?? initialImages[0]?.id ?? null;
    });

  const selectedImage =
    images.find((image) => image.id === selectedImageId) ??
    images.find((image) => image.is_primary) ??
    images[0];

  const [selectedColor, setSelectedColor] =
    useState<string | null>(null);

  const [selectedSize, setSelectedSize] =
    useState<string | null>(null);

  const [quantity, setQuantity] = useState(1);

  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [sizeGuideTab, setSizeGuideTab] =
    useState<"tshirt" | "pants">("tshirt");

  useEffect(() => {
    if (!isSizeGuideOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsSizeGuideOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isSizeGuideOpen]);

  /*
   * ==========================================
   * ACTIVE VARIANTS
   * ==========================================
   */

  const activeVariants = variants.filter(
    (variant) => variant.is_active
  );

  /*
   * ==========================================
   * AVAILABLE COLOURS
   * ==========================================
   */

  const colors = Array.from(
    new Set(
      activeVariants
        .map((variant) => variant.color)
        .filter(Boolean)
    )
  ) as string[];

  /*
   * ==========================================
   * AVAILABLE SIZES
   * ==========================================
   */

  const sizes = Array.from(
    new Set(
      activeVariants
        .map((variant) => variant.size)
        .filter(Boolean)
    )
  ) as string[];

  /*
   * ==========================================
   * CLEAR STALE SELECTIONS WHEN VARIANTS CHANGE
   * ==========================================
   */

  useEffect(() => {
    const nextVariants = (product.product_variants ?? []).filter(
      (variant) => variant.is_active
    );

    const nextColors = new Set(
      nextVariants.map((variant) => variant.color).filter(Boolean)
    );

    if (selectedColor && !nextColors.has(selectedColor)) {
      setSelectedColor(null);
    }
  }, [product.product_variants, selectedColor]);

  useEffect(() => {
    const nextVariants = (product.product_variants ?? []).filter(
      (variant) => variant.is_active
    );

    const nextSizes = new Set(
      nextVariants.map((variant) => variant.size).filter(Boolean)
    );

    if (selectedSize && !nextSizes.has(selectedSize)) {
      setSelectedSize(null);
    }
  }, [product.product_variants, selectedSize]);

  /*
   * ==========================================
   * SELECTED VARIANT
   * ==========================================
   */

  const selectedVariant = activeVariants.find(
    (variant) =>
      variant.color === selectedColor &&
      variant.size === selectedSize
  );

  /*
   * ==========================================
   * DISPLAY PRICE
   * ==========================================
   */

  const displayPrice =
    Number(selectedVariant?.price ?? product.base_price);

  const promotionActive = isPromotionActive();

  const finalPrice = promotionActive
    ? getDiscountedPrice(displayPrice)
    : displayPrice;

  const discountAmount = displayPrice - finalPrice;

  /*
   * ==========================================
   * AVAILABLE STOCK
   *
   * Product Stock:
   * products.stock_quantity
   *
   * Variant Stock:
   * selectedVariant.stock_quantity
   * ==========================================
   */

  const availableStock =
    product.inventory_mode === "variant"
      ? Number(selectedVariant?.stock_quantity ?? 0)
      : Number(product.stock_quantity ?? 0);

  /*
   * ==========================================
   * RESET QUANTITY WHEN SELECTION CHANGES
   * ==========================================
   */

  useEffect(() => {
    setQuantity(1);
  }, [selectedColor, selectedSize]);

  /*
   * ==========================================
   * KEEP QUANTITY WITHIN AVAILABLE STOCK
   * ==========================================
   */

  useEffect(() => {
    if (
      availableStock > 0 &&
      quantity > availableStock
    ) {
      setQuantity(availableStock);
    }
  }, [availableStock, quantity]);

  /*
   * ==========================================
   * CAN ADD TO CART
   * ==========================================
   */

  const canAddToCart =
    selectedVariant !== undefined &&
    selectedColor !== null &&
    selectedSize !== null &&
    availableStock > 0 &&
    quantity <= availableStock;

  /*
   * ==========================================
   * INCREASE QUANTITY
   * ==========================================
   */

  function increaseQuantity() {
    if (quantity >= availableStock) {
      return;
    }

    setQuantity((currentQuantity) => currentQuantity + 1);
  }

  /*
   * ==========================================
   * DECREASE QUANTITY
   * ==========================================
   */

  function decreaseQuantity() {
    setQuantity((currentQuantity) =>
      Math.max(1, currentQuantity - 1)
    );
  }

  /*
   * ==========================================
   * HANDLE ADD TO CART
   * ==========================================
   */

  function handleAddToCart() {
    if (
      !selectedVariant ||
      !selectedColor ||
      !selectedSize ||
      availableStock <= 0 ||
      quantity > availableStock
    ) {
      return;
    }

    const primaryImage =
      images.find((image) => image.is_primary) || images[0];

    addToCart({
      cartItemId: `${product.id}-${selectedVariant.id}`,
      productId: product.id,
      variantId: selectedVariant.id,
      name: product.name,
      slug: product.slug,
      price: Number(finalPrice),
      quantity,
      size: selectedSize,
      color: selectedColor,
      imageUrl: primaryImage?.image_url,
    });

    alert(`${product.name} has been added to your cart.`);
  }

  return (
    <section className="product-detail">

      {/* =================================
          IMAGE AREA
      ================================= */}

      <div className="product-detail-gallery">

        <div className="product-detail-main-image">

          {selectedImage ? (
            <img
              src={selectedImage.image_url}
              alt={selectedImage.alt_text || product.name}
            />
          ) : (
            <div className="product-detail-placeholder">
              No image available
            </div>
          )}

        </div>

        {images.length > 1 && (
          <div className="product-detail-thumbnails">

            {images.map((image) => (
              <button
                key={image.id}
                type="button"
                className={
                  selectedImage?.id === image.id
                    ? "product-thumbnail active"
                    : "product-thumbnail"
                }
                onClick={() => setSelectedImageId(image.id)}
              >
                <img
                  src={image.image_url}
                  alt={image.alt_text || product.name}
                />
              </button>
            ))}

          </div>
        )}

      </div>

      {/* =================================
          PRODUCT INFORMATION
      ================================= */}

      <div className="product-detail-information">

        <p className="product-detail-eyebrow">
          DC CLOTHINGS
        </p>

        <h1>{product.name}</h1>

        <div className="product-detail-pricing">
          {promotionActive && (
            <>
              <span className="product-detail-original-price">
                ₦{displayPrice.toLocaleString("en-NG")}
              </span>
              <span className="product-detail-sale-badge">
                {PROMOTION.discountPercentage}% OFF
              </span>
            </>
          )}

          <p className="product-detail-price">
            ₦{finalPrice.toLocaleString("en-NG")}
          </p>

          {promotionActive && (
            <span className="product-detail-savings">
              You save ₦{discountAmount.toLocaleString("en-NG")}
            </span>
          )}
        </div>

        {product.description && (
          <p className="product-detail-description">
            {product.description}
          </p>
        )}

        {/* COLOUR */}

        {colors.length > 0 && (
          <div className="product-option">

            <div className="product-option-header">
              <span>Colour</span>

              {selectedColor && <strong>{selectedColor}</strong>}
            </div>

            <div className="product-color-options">

              {colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={
                    selectedColor === color
                      ? "product-color-button active"
                      : "product-color-button"
                  }
                  onClick={() => {
                    setSelectedColor(color);
                  }}
                >
                  {color}
                </button>
              ))}

            </div>

          </div>
        )}

        {/* SIZE */}

        {sizes.length > 0 && (
          <div className="product-option">

            <div className="product-option-header">
              <span>Size</span>

              <button
                type="button"
                className="product-size-guide-trigger"
                onClick={() => setIsSizeGuideOpen(true)}
              >
                View Size Guide
              </button>

              {selectedSize && <strong>{selectedSize}</strong>}
            </div>

            <div className="product-size-options">

              {sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  className={
                    selectedSize === size
                      ? "product-size-button active"
                      : "product-size-button"
                  }
                  onClick={() => {
                    setSelectedSize(size);
                  }}
                >
                  {size}
                </button>
              ))}

            </div>

          </div>
        )}

        {/* QUANTITY */}

        <div className="product-option">

          <div className="product-option-header">
            <span>Quantity</span>
          </div>

          <div className="product-quantity">

            <button
              type="button"
              onClick={decreaseQuantity}
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
            >
              −
            </button>

            <span>{quantity}</span>

            <button
              type="button"
              onClick={increaseQuantity}
              aria-label="Increase quantity"
              disabled={
                availableStock <= 0 ||
                quantity >= availableStock
              }
            >
              +
            </button>

          </div>

        </div>

        {/* ADD TO CART */}

        <button
          type="button"
          className="product-add-to-cart"
          disabled={!canAddToCart}
          onClick={handleAddToCart}
        >
          {!selectedColor || !selectedSize
            ? "SELECT SIZE & COLOUR"
            : availableStock <= 0
              ? "OUT OF STOCK"
              : "ADD TO CART"}

          <span>→</span>
        </button>

        {/* STOCK */}

        {!selectedColor || !selectedSize ? (
          product.inventory_mode === "product" &&
          Number(product.stock_quantity ?? 0) <= 0 ? (
            <p className="product-stock out-of-stock">
              Out of stock
            </p>
          ) : (
            <p className="product-stock">
              Select a size and colour
            </p>
          )
        ) : availableStock <= 0 ? (
          <p className="product-stock out-of-stock">
            This selection is out of stock
          </p>
        ) : (
          <p className="product-stock">
            {availableStock}{" "}
            {availableStock === 1 ? "unit" : "units"}{" "}
            available
          </p>
        )}

      </div>

      {isSizeGuideOpen && (
        <div
          className="product-size-guide-overlay"
          role="presentation"
          onClick={() => setIsSizeGuideOpen(false)}
        >
          <section
            className="product-size-guide-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-size-guide-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="product-size-guide-modal-header">
              <div>
                <p className="product-size-guide-eyebrow">DC CLOTHINGS</p>
                <h2 id="product-size-guide-title">Size Guide</h2>
                <p>All measurements are in inches.</p>
              </div>

              <button
                type="button"
                className="product-size-guide-close"
                onClick={() => setIsSizeGuideOpen(false)}
                aria-label="Close size guide"
              >
                ×
              </button>
            </div>

            <div
              className="product-size-guide-tabs"
              role="tablist"
              aria-label="Choose a size chart"
            >
              <button
                type="button"
                role="tab"
                aria-selected={sizeGuideTab === "tshirt"}
                className={sizeGuideTab === "tshirt" ? "active" : ""}
                onClick={() => setSizeGuideTab("tshirt")}
              >
                Pants Size Chart
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={sizeGuideTab === "pants"}
                className={sizeGuideTab === "pants" ? "active" : ""}
                onClick={() => setSizeGuideTab("pants")}
              >
                T-Shirt Size Chart
              </button>
            </div>

            <div className="product-size-guide-image-wrap">
              <img
                src={
                  sizeGuideTab === "tshirt"
                    ? "/images/size-guides/Pant_Size.jpeg"
                    : "/images/size-guides/T_Shirt.jpeg"
                }
                alt={
                  sizeGuideTab === "tshirt"
                    ? "DC Clothings T-shirt size chart showing size, length and chest measurements"
                    : "DC Clothings pants size chart showing size, length, thigh and waist measurements"
                }
                className="product-size-guide-image"
              />
            </div>
          </section>
        </div>
      )}

    </section>
  );
}