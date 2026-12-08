
// "use client";

// import {
//   createContext,
//   useCallback,
//   useContext,
//   useEffect,
//   useState,
//   ReactNode,
// } from "react";

// export type FulfillmentMethod = "delivery" | "pickup";
// export type OrderType = "standard" | "gift";

// export type CartItem = {
//   cartItemId: string;
//   productId: string;
//   variantId: string;
//   name: string;
//   slug: string;
//   price: number;
//   quantity: number;
//   size: string;
//   color: string;
//   imageUrl?: string;
// };

// type CartContextType = {
//   items: CartItem[];
//   addToCart: (item: CartItem) => void;
//   removeFromCart: (cartItemId: string) => void;
//   increaseQuantity: (cartItemId: string) => void;
//   decreaseQuantity: (cartItemId: string) => void;
//   clearCart: () => void;
//   itemCount: number;
//   subtotal: number;
//   fulfillmentMethod: FulfillmentMethod;
//   setFulfillmentMethod: (method: FulfillmentMethod) => void;
//   orderType: OrderType;
//   setOrderType: (type: OrderType) => void;
//   isLoaded: boolean;
// };

// const CartContext = createContext<CartContextType | null>(null);

// const CART_STORAGE_KEY = "dcclothings-cart";
// const FULFILLMENT_STORAGE_KEY = "dcclothings-fulfillment";
// const ORDER_TYPE_STORAGE_KEY = "dcclothings-order-type";

// export function CartProvider({
//   children,
// }: {
//   children: ReactNode;
// }) {
//   const [items, setItems] = useState<CartItem[]>([]);

//   const [fulfillmentMethod, setFulfillmentMethod] =
//     useState<FulfillmentMethod>("delivery");

//   const [orderType, setOrderType] =
//     useState<OrderType>("standard");

//   const [isLoaded, setIsLoaded] = useState(false);

//   // Load cart, fulfilment preference and order type.
//   useEffect(() => {
//     try {
//       const storedCart = localStorage.getItem(CART_STORAGE_KEY);

//       if (storedCart) {
//         const parsedCart = JSON.parse(storedCart);

//         if (Array.isArray(parsedCart)) {
//           setItems(parsedCart);
//         }
//       }

//       const storedFulfillment = localStorage.getItem(
//         FULFILLMENT_STORAGE_KEY
//       );

//       if (
//         storedFulfillment === "delivery" ||
//         storedFulfillment === "pickup"
//       ) {
//         setFulfillmentMethod(storedFulfillment);
//       }

//       const storedOrderType = localStorage.getItem(
//         ORDER_TYPE_STORAGE_KEY
//       );

//       if (
//         storedOrderType === "standard" ||
//         storedOrderType === "gift"
//       ) {
//         setOrderType(storedOrderType);
//       }
//     } catch (error) {
//       console.error("Could not load cart:", error);
//     } finally {
//       setIsLoaded(true);
//     }
//   }, []);

//   // Save cart.
//   useEffect(() => {
//     if (!isLoaded) return;

//     try {
//       localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
//     } catch (error) {
//       console.error("Could not save cart:", error);
//     }
//   }, [items, isLoaded]);

//   // Save fulfilment preference.
//   useEffect(() => {
//     if (!isLoaded) return;

//     localStorage.setItem(
//       FULFILLMENT_STORAGE_KEY,
//       fulfillmentMethod
//     );
//   }, [fulfillmentMethod, isLoaded]);

//   // Save order type.
//   useEffect(() => {
//     if (!isLoaded) return;

//     localStorage.setItem(
//       ORDER_TYPE_STORAGE_KEY,
//       orderType
//     );
//   }, [orderType, isLoaded]);

//   function addToCart(item: CartItem) {
//     setItems((currentItems) => {
//       const existingItem = currentItems.find(
//         (existing) => existing.variantId === item.variantId
//       );

//       if (existingItem) {
//         return currentItems.map((existing) =>
//           existing.cartItemId === existingItem.cartItemId
//             ? {
//                 ...existing,
//                 quantity: existing.quantity + item.quantity,
//               }
//             : existing
//         );
//       }

//       return [...currentItems, item];
//     });
//   }

//   function removeFromCart(cartItemId: string) {
//     setItems((currentItems) =>
//       currentItems.filter((item) => item.cartItemId !== cartItemId)
//     );
//   }

//   function increaseQuantity(cartItemId: string) {
//     setItems((currentItems) =>
//       currentItems.map((item) =>
//         item.cartItemId === cartItemId
//           ? { ...item, quantity: item.quantity + 1 }
//           : item
//       )
//     );
//   }

//   function decreaseQuantity(cartItemId: string) {
//     setItems((currentItems) =>
//       currentItems
//         .map((item) =>
//           item.cartItemId === cartItemId
//             ? { ...item, quantity: item.quantity - 1 }
//             : item
//         )
//         .filter((item) => item.quantity > 0)
//     );
//   }

//   const clearCart = useCallback(() => {
//     setItems([]);
//     setOrderType("standard");

//     if (typeof window !== "undefined") {
//       localStorage.removeItem(CART_STORAGE_KEY);
//       localStorage.removeItem(ORDER_TYPE_STORAGE_KEY);
//     }
//   }, []);

//   const itemCount = items.reduce(
//     (total, item) => total + item.quantity,
//     0
//   );

//   const subtotal = items.reduce(
//     (total, item) => total + Number(item.price) * item.quantity,
//     0
//   );

//   return (
//     <CartContext.Provider
//       value={{
//         items,
//         addToCart,
//         removeFromCart,
//         increaseQuantity,
//         decreaseQuantity,
//         clearCart,
//         itemCount,
//         subtotal,
//         fulfillmentMethod,
//         setFulfillmentMethod,
//         orderType,
//         setOrderType,
//         isLoaded,
//       }}
//     >
//       {children}
//     </CartContext.Provider>
//   );
// }

// export function useCart() {
//   const context = useContext(CartContext);

//   if (!context) {
//     throw new Error("useCart must be used inside CartProvider");
//   }

//   return context;
// }

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import {
  isPromotionActive,
  getDiscountedPrice,
} from "@/lib/promotions";

export type FulfillmentMethod = "delivery" | "pickup";
export type OrderType = "standard" | "gift";

export type CartItem = {
  cartItemId: string;
  productId: string;
  variantId: string;
  name: string;
  slug: string;

  // Always store the original product/variant price here.
  price: number;

  quantity: number;
  size: string;
  color: string;
  imageUrl?: string;
};

type CartContextType = {
  items: CartItem[];
  addToCart: (item: CartItem) => void;
  replaceCartItem: (cartItemId: string, item: CartItem) => void;
  removeFromCart: (cartItemId: string) => void;
  increaseQuantity: (cartItemId: string) => void;
  decreaseQuantity: (cartItemId: string) => void;
  clearCart: () => void;

  itemCount: number;

  // Original total before promotional discounts.
  originalSubtotal: number;

  // Total promotional savings.
  discountTotal: number;

  // Final subtotal after promotional discounts.
  subtotal: number;

  promotionActive: boolean;

  fulfillmentMethod: FulfillmentMethod;
  setFulfillmentMethod: (method: FulfillmentMethod) => void;

  orderType: OrderType;
  setOrderType: (type: OrderType) => void;

  isLoaded: boolean;
};

const CartContext = createContext<CartContextType | null>(null);

const CART_STORAGE_KEY = "dcclothings-cart";
const FULFILLMENT_STORAGE_KEY = "dcclothings-fulfillment";
const ORDER_TYPE_STORAGE_KEY = "dcclothings-order-type";

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [items, setItems] = useState<CartItem[]>([]);

  const [fulfillmentMethod, setFulfillmentMethod] =
    useState<FulfillmentMethod>("delivery");

  const [orderType, setOrderType] =
    useState<OrderType>("standard");

  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved cart and preferences.
  useEffect(() => {
    try {
      const storedCart = localStorage.getItem(CART_STORAGE_KEY);

      if (storedCart) {
        const parsedCart = JSON.parse(storedCart);

        if (Array.isArray(parsedCart)) {
          setItems(parsedCart);
        }
      }

      const storedFulfillment = localStorage.getItem(
        FULFILLMENT_STORAGE_KEY
      );

      if (
        storedFulfillment === "delivery" ||
        storedFulfillment === "pickup"
      ) {
        setFulfillmentMethod(storedFulfillment);
      }

      const storedOrderType = localStorage.getItem(
        ORDER_TYPE_STORAGE_KEY
      );

      if (
        storedOrderType === "standard" ||
        storedOrderType === "gift"
      ) {
        setOrderType(storedOrderType);
      }
    } catch (error) {
      console.error("Could not load cart:", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save cart.
  useEffect(() => {
    if (!isLoaded) return;

    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(items)
      );
    } catch (error) {
      console.error("Could not save cart:", error);
    }
  }, [items, isLoaded]);

  // Save fulfilment preference.
  useEffect(() => {
    if (!isLoaded) return;

    localStorage.setItem(
      FULFILLMENT_STORAGE_KEY,
      fulfillmentMethod
    );
  }, [fulfillmentMethod, isLoaded]);

  // Save order type.
  useEffect(() => {
    if (!isLoaded) return;

    localStorage.setItem(
      ORDER_TYPE_STORAGE_KEY,
      orderType
    );
  }, [orderType, isLoaded]);

  // Add product to cart.
  function addToCart(item: CartItem) {
    setItems((currentItems) => {
      const existingItem = currentItems.find(
        (existing) =>
          existing.productId === item.productId &&
          existing.variantId === item.variantId
      );

      if (existingItem) {
        return currentItems.map((existing) =>
          existing.cartItemId === existingItem.cartItemId
            ? {
                ...existing,
                quantity: existing.quantity + item.quantity,
              }
            : existing
        );
      }

      return [...currentItems, item];
    });
  }

  // Replace the selected variant/options for an existing cart line.
  // If the new variant is already in the cart, combine quantities into that line.
  function replaceCartItem(cartItemId: string, item: CartItem) {
    setItems((currentItems) => {
      const originalItem = currentItems.find(
        (existing) => existing.cartItemId === cartItemId
      );

      if (!originalItem) return currentItems;

      const matchingItem = currentItems.find(
        (existing) =>
          existing.cartItemId !== cartItemId &&
          existing.productId === item.productId &&
          existing.variantId === item.variantId
      );

      if (matchingItem) {
        return currentItems
          .filter((existing) => existing.cartItemId !== cartItemId)
          .map((existing) =>
            existing.cartItemId === matchingItem.cartItemId
              ? {
                  ...item,
                  cartItemId: matchingItem.cartItemId,
                  quantity: matchingItem.quantity + item.quantity,
                }
              : existing
          );
      }

      return currentItems.map((existing) =>
        existing.cartItemId === cartItemId
          ? item
          : existing
      );
    });
  }

  function removeFromCart(cartItemId: string) {
    setItems((currentItems) =>
      currentItems.filter(
        (item) => item.cartItemId !== cartItemId
      )
    );
  }

  function increaseQuantity(cartItemId: string) {
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.cartItemId === cartItemId
          ? {
              ...item,
              quantity: item.quantity + 1,
            }
          : item
      )
    );
  }

  function decreaseQuantity(cartItemId: string) {
    setItems((currentItems) =>
      currentItems
        .map((item) =>
          item.cartItemId === cartItemId
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  const clearCart = useCallback(() => {
    setItems([]);
    setOrderType("standard");

    if (typeof window !== "undefined") {
      localStorage.removeItem(CART_STORAGE_KEY);
      localStorage.removeItem(ORDER_TYPE_STORAGE_KEY);
    }
  }, []);

  // Promotion status.
  const promotionActive = isPromotionActive();

  // Original subtotal before discounts.
  const originalSubtotal = items.reduce(
    (total, item) =>
      total + Number(item.price) * item.quantity,
    0
  );

  // Calculate discount for each cart item.
  const discountTotal = promotionActive
    ? items.reduce((total, item) => {
        const originalPrice = Number(item.price);
        const discountedPrice =
          getDiscountedPrice(originalPrice);

        return (
          total +
          (originalPrice - discountedPrice) * item.quantity
        );
      }, 0)
    : 0;

  // Final amount after discount.
  const subtotal = originalSubtotal - discountTotal;

  const itemCount = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        replaceCartItem,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,

        itemCount,
        originalSubtotal,
        discountTotal,
        subtotal,
        promotionActive,

        fulfillmentMethod,
        setFulfillmentMethod,

        orderType,
        setOrderType,

        isLoaded,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}
