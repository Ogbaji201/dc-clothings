
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { PROMOTION, isPromotionActive } from "@/lib/promotions";

type CartItem = {
  productId: string;
  variantId: string;
  name: string;
  slug: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
};

type CustomerDetails = {
  fullName: string;
  email: string;
  phone: string;
  country?: string;
  state?: string;
  city?: string;
  address?: string;
};

type GiftDetails = {
  recipientName?: string;
  recipientPhone?: string;
  message?: string;
  country?: string;
  state?: string;
  city?: string;
  address?: string;
};

type FulfillmentMethod = "delivery" | "pickup";

const PICKUP_ADDRESS =
  "Store pickup - Challenge, Ibadan, Oyo State, Nigeria";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const cartItems: CartItem[] = body.cartItems;
    const customer: CustomerDetails = body.customer;
    const fulfillmentMethod = body.fulfillmentMethod as FulfillmentMethod;

    // ==================================================
    // 1. BASIC VALIDATION
    // ==================================================

    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    if (
      !customer ||
      typeof customer.fullName !== "string" ||
      !customer.fullName.trim() ||
      typeof customer.email !== "string" ||
      !customer.email.trim() ||
      typeof customer.phone !== "string" ||
      !customer.phone.trim()
    ) {
      return NextResponse.json(
        {
          error: "Please provide your name, email and phone number.",
        },
        { status: 400 }
      );
    }

    if (
      fulfillmentMethod !== "delivery" &&
      fulfillmentMethod !== "pickup"
    ) {
      return NextResponse.json(
        { error: "Please select a valid fulfilment method." },
        { status: 400 }
      );
    }

    // ==================================================
    // 2. GIFT VALIDATION
    // ==================================================

    const isGift = body.isGift === true;

    const gift: GiftDetails =
      body.gift && typeof body.gift === "object"
        ? body.gift
        : {};

    const giftRecipientName = isGift
      ? String(gift.recipientName ?? "").trim()
      : null;

    const giftRecipientPhone = isGift
      ? String(gift.recipientPhone ?? "").trim()
      : null;

    const giftMessage = isGift
      ? String(gift.message ?? "").trim().slice(0, 500)
      : null;

    if (
      isGift &&
      (!giftRecipientName || !giftRecipientPhone)
    ) {
      return NextResponse.json(
        {
          error:
            "Please provide the gift recipient's name and phone number.",
        },
        { status: 400 }
      );
    }

    if (
      fulfillmentMethod === "delivery" &&
      isGift &&
      (
        !String(gift.country ?? "").trim() ||
        !String(gift.state ?? "").trim() ||
        !String(gift.city ?? "").trim() ||
        !String(gift.address ?? "").trim()
      )
    ) {
      return NextResponse.json(
        {
          error:
            "Please provide the recipient's complete delivery address.",
        },
        { status: 400 }
      );
    }

    if (
      fulfillmentMethod === "delivery" &&
      !isGift &&
      (
        !String(customer.country ?? "").trim() ||
        !String(customer.state ?? "").trim() ||
        !String(customer.city ?? "").trim() ||
        !String(customer.address ?? "").trim()
      )
    ) {
      return NextResponse.json(
        {
          error: "Please provide your complete delivery address.",
        },
        { status: 400 }
      );
    }

    // ==================================================
    // 3. DETERMINE DELIVERY DETAILS
    // ==================================================

    const deliveryAddress =
      fulfillmentMethod === "pickup"
        ? PICKUP_ADDRESS
        : isGift
          ? String(gift.address ?? "").trim()
          : String(customer.address ?? "").trim();

    const deliveryCity =
      fulfillmentMethod === "pickup"
        ? "Ibadan"
        : isGift
          ? String(gift.city ?? "").trim()
          : String(customer.city ?? "").trim();

    const deliveryState =
      fulfillmentMethod === "pickup"
        ? "Oyo State"
        : isGift
          ? String(gift.state ?? "").trim()
          : String(customer.state ?? "").trim();

    // ==================================================
    // 4. CHECK PAYSTACK CONFIGURATION
    // ==================================================

    const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!paystackSecretKey) {
      console.error("PAYSTACK_SECRET_KEY is not configured.");

      return NextResponse.json(
        {
          error:
            "Payment service is not configured. Please try again later.",
        },
        { status: 500 }
      );
    }

    const supabase = createAdminClient();

    // ==================================================
    // 5. GET UNIQUE PRODUCT IDS
    // ==================================================

    const productIds = [
      ...new Set(cartItems.map((item) => item.productId)),
    ];

    // ==================================================
    // 6. GET PRODUCTS FROM DATABASE
    // ==================================================

    const { data: products, error: productsError } = await supabase
      .from("products")
      .select(`
        id,
        name,
        slug,
        base_price,
        stock_quantity,
        inventory_mode,
        is_active,
        product_variants (
          id,
          size,
          color,
          price,
          stock_quantity,
          is_active
        )
      `)
      .in("id", productIds);

    if (productsError) {
      console.error("Product lookup error:", productsError);

      return NextResponse.json(
        { error: "Unable to verify your products." },
        { status: 500 }
      );
    }

    if (!products || products.length !== productIds.length) {
      return NextResponse.json(
        {
          error:
            "One or more products in your cart could not be found.",
        },
        { status: 400 }
      );
    }

    // ==================================================
    // 7. VERIFY CART ITEMS AND STOCK
    // ==================================================

    // Keep one promotion decision for the entire order so every line item
    // receives the same promotion status, even near the expiry boundary.
    const promotionActive = isPromotionActive();
    let subtotal = 0; // Original merchandise subtotal before discount.
    let discountAmount = 0;
    const verifiedItems = [];

    for (const item of cartItems) {
      const product = products.find(
        (product) => product.id === item.productId
      );

      if (!product) {
        return NextResponse.json(
          {
            error: `Product ${item.name} could not be found.`,
          },
          { status: 400 }
        );
      }

      if (!product.is_active) {
        return NextResponse.json(
          {
            error: `${product.name} is no longer available.`,
          },
          { status: 400 }
        );
      }

      if (
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return NextResponse.json(
          {
            error: `Invalid quantity for ${product.name}.`,
          },
          { status: 400 }
        );
      }

      const variants = product.product_variants ?? [];

      const variant = variants.find(
        (variant) =>
          variant.id === item.variantId &&
          variant.size === item.size &&
          variant.color === item.color &&
          variant.is_active
      );

      if (!variant) {
        return NextResponse.json(
          {
            error:
              `The selected size or colour for ${product.name} is no longer available.`,
          },
          { status: 400 }
        );
      }

      // -----------------------------------------------
      // STOCK VALIDATION
      // -----------------------------------------------

      if (product.inventory_mode === "variant") {
        const variantStock = Number(
          variant.stock_quantity ?? 0
        );

        if (variantStock < item.quantity) {
          return NextResponse.json(
            {
              error:
                `Sorry, ${product.name} (${item.color} / ${item.size}) does not have enough stock. Only ${variantStock} ${
                  variantStock === 1 ? "unit" : "units"
                } available.`,
            },
            { status: 400 }
          );
        }
      } else {
        const productStock = Number(
          product.stock_quantity ?? 0
        );

        if (productStock < item.quantity) {
          return NextResponse.json(
            {
              error:
                `Sorry, ${product.name} does not have enough stock. Only ${productStock} ${
                  productStock === 1 ? "unit" : "units"
                } available.`,
            },
            { status: 400 }
          );
        }
      }

      // -----------------------------------------------
      // USE DATABASE PRICE
      // -----------------------------------------------

      const originalUnitPrice = Number(
        variant.price ?? product.base_price
      );

      if (
        !Number.isFinite(originalUnitPrice) ||
        originalUnitPrice < 0
      ) {
        return NextResponse.json(
          { error: `The price for ${product.name} is invalid.` },
          { status: 400 }
        );
      }

      // Match the client-side per-unit rounding exactly.
      const chargedUnitPrice = promotionActive
        ? Math.round(
            originalUnitPrice *
              (1 - PROMOTION.discountPercentage / 100)
          )
        : originalUnitPrice;

      const originalItemTotal = originalUnitPrice * item.quantity;
      const itemTotal = chargedUnitPrice * item.quantity;
      const itemDiscount = originalItemTotal - itemTotal;

      subtotal += originalItemTotal;
      discountAmount += itemDiscount;

      verifiedItems.push({
        product_id: product.id,
        variant_id: variant.id,
        product_name: product.name,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        // unit_price and total_price represent the amount actually charged.
        unit_price: chargedUnitPrice,
        total_price: itemTotal,
        original_unit_price: originalUnitPrice,
        discount_amount: itemDiscount,
      });
    }

    // ==================================================
    // 8. DELIVERY FEE
    // ==================================================

    // This will be replaced with location-based
    // delivery calculation later.

    const totalAmount = subtotal - discountAmount;

    // ==================================================
    // 9. FIND EXISTING CUSTOMER
    // ==================================================

    const {
      data: existingCustomer,
      error: customerLookupError,
    } = await supabase
      .from("customers")
      .select("id")
      .eq("email", customer.email.trim())
      .maybeSingle();

    if (customerLookupError) {
      console.error(
        "Customer lookup error:",
        customerLookupError
      );

      return NextResponse.json(
        {
          error: "Unable to verify customer information.",
        },
        { status: 500 }
      );
    }

    let customerId = existingCustomer?.id ?? null;

    // ==================================================
    // 10. CREATE CUSTOMER IF NEW
    // ==================================================

    if (!customerId) {
      const {
        data: newCustomer,
        error: customerError,
      } = await supabase
        .from("customers")
        .insert({
          full_name: customer.fullName.trim(),
          email: customer.email.trim(),
          phone: customer.phone.trim(),
          address: deliveryAddress,
          delivery_city: deliveryCity,
          delivery_state: deliveryState,
          fulfillment_method: fulfillmentMethod,
          subtotal,
          delivery_fee: 0,
          total_amount: totalAmount,
        })
        .select("id")
        .single();

      if (customerError) {
        console.error(
          "Customer creation error:",
          customerError
        );

        return NextResponse.json(
          {
            error: "Unable to create customer record.",
          },
          { status: 500 }
        );
      }

      customerId = newCustomer.id;
    }

    // ==================================================
    // 11. GENERATE ORDER NUMBER
    // ==================================================

    const orderNumber = `DCC-${Date.now()}`;
    const paymentReference = `${orderNumber}-PAY`;

    // ==================================================
    // 12. CREATE ORDER
    // ==================================================

    const {
      data: order,
      error: orderError,
    } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        payment_reference: paymentReference,
        customer_id: customerId,

        // Purchaser details remain separate from recipient details.
        customer_name: customer.fullName.trim(),
        customer_email: customer.email.trim(),
        customer_phone: customer.phone.trim(),

        // Delivery destination is the recipient's address for gifts.
        delivery_address: deliveryAddress,
        delivery_city: deliveryCity,
        delivery_state: deliveryState,

        // Gift information.
        is_gift: isGift,
        gift_recipient_name: giftRecipientName,
        gift_recipient_phone: giftRecipientPhone,
        gift_message: giftMessage,

        // subtotal is the original price; total_amount is the amount charged.
        subtotal,
        discount_amount: discountAmount,
        promotion_name: promotionActive ? PROMOTION.name : null,
        discount_percentage: promotionActive
          ? PROMOTION.discountPercentage
          : 0,
        total_amount: totalAmount,
        order_status: "pending",
        payment_status: "pending",
      })
      .select("id, order_number")
      .single();

    if (orderError) {
      console.error("Order creation error:", orderError);

      return NextResponse.json(
        { error: "Unable to create your order." },
        { status: 500 }
      );
    }

    // ==================================================
    // 13. CREATE ORDER ITEMS
    // ==================================================

    const orderItems = verifiedItems.map((item) => ({
      order_id: order.id,
      product_id: item.product_id,
      variant_id: item.variant_id,
      product_name: item.product_name,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total_price: item.total_price,
      original_unit_price: item.original_unit_price,
      discount_amount: item.discount_amount,
    }));

    const { error: orderItemsError } = await supabase
      .from("order_items")
      .insert(orderItems);

    if (orderItemsError) {
      console.error(
        "Order items creation error:",
        orderItemsError
      );

      // Remove incomplete order.
      await supabase
        .from("orders")
        .delete()
        .eq("id", order.id);

      return NextResponse.json(
        { error: "Unable to create your order items." },
        { status: 500 }
      );
    }

    // ==================================================
    // 14. INITIALIZE PAYSTACK PAYMENT
    // ==================================================

    const callbackUrl = new URL(
      "/payment/callback",
      request.url
    ).toString();

    let paystackResponse: Response;

    try {
      paystackResponse = await fetch(
        "https://api.paystack.co/transaction/initialize",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${paystackSecretKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: customer.email.trim(),

            // Paystack expects NGN in kobo.
            amount: String(
              Math.round(Number(totalAmount) * 100)
            ),

            currency: "NGN",
            reference: paymentReference,
            callback_url: callbackUrl,

            metadata: {
              order_id: order.id,
              order_number: order.order_number,
              fulfillment_method: fulfillmentMethod,
              is_gift: isGift,
            },
          }),
          cache: "no-store",
        }
      );
    } catch (paystackNetworkError) {
      console.error(
        "Paystack initialization request failed at the network level.",
        {
          orderNumber: order.order_number,
          error: paystackNetworkError,
        }
      );

      // Keep the order and reference. A network error does not prove
      // that Paystack did not receive or create the transaction.
      return NextResponse.json(
        {
          error:
            "We could not confirm whether payment checkout was started. Please contact support with your order number before retrying.",
          orderNumber: order.order_number,
        },
        { status: 502 }
      );
    }

    let paystackData: any;

    try {
      paystackData = await paystackResponse.json();
    } catch (paystackParseError) {
      console.error(
        "Paystack returned a response that could not be parsed as JSON.",
        {
          orderNumber: order.order_number,
          httpStatus: paystackResponse.status,
          error: paystackParseError,
        }
      );

      return NextResponse.json(
        {
          error:
            "We could not confirm whether payment checkout was started. Please contact support with your order number before retrying.",
          orderNumber: order.order_number,
        },
        { status: 502 }
      );
    }

    if (
      !paystackResponse.ok ||
      !paystackData?.status ||
      typeof paystackData?.data?.authorization_url !== "string" ||
      !paystackData.data.authorization_url.startsWith("https://") ||
      paystackData.data.reference !== paymentReference
    ) {
      console.error(
        "Paystack initialization failed or returned an invalid response.",
        {
          orderNumber: order.order_number,
          httpStatus: paystackResponse.status,
          paystackMessage: paystackData?.message,
        }
      );

      // Keep the order and its payment reference for reconciliation.
      // A failed response or timeout does not prove that Paystack
      // did not create a transaction.
      return NextResponse.json(
        {
          error:
            "We could not start your payment. Please contact support with your order number before trying again.",
          orderNumber: order.order_number,
        },
        { status: 502 }
      );
    }

    // ==================================================
    // 15. RETURN PAYSTACK CHECKOUT URL
    // ==================================================

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: order.order_number,
      subtotal,
      discountAmount,
      totalAmount,
      promotion: promotionActive
        ? {
            name: PROMOTION.name,
            discountPercentage: PROMOTION.discountPercentage,
          }
        : null,
      paymentReference: paystackData.data.reference,
      authorizationUrl: paystackData.data.authorization_url,
    });

  } catch (error) {
    console.error(
      "Unexpected order API error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Something went wrong while creating your order.",
      },
      { status: 500 }
    );
  }
}
