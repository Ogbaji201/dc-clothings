

  "use client";

  import { FormEvent, useEffect, useState } from "react";
  import Header from "../components/Header";
  import Footer from "../components/Footer";
  import { useCart } from "../context/CartContext";

  export default function CheckoutPage() {
    const {
      items,
      subtotal,
      fulfillmentMethod,
      orderType,
    } = useCart();

    const isGift = orderType === "gift";

    const [formData, setFormData] = useState({
      fullName: "",
      email: "",
      phone: "",
      country: "Nigeria",
      state: "",
      city: "",
      address: "",
    });

    const [giftData, setGiftData] = useState({
      recipientName: "",
      recipientPhone: "",
      message: "",
      country: "Nigeria",
      state: "",
      city: "",
      address: "",
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [checkoutDetailsRestored, setCheckoutDetailsRestored] = useState(false);

    // Restore checkout details when the customer returns from the cart.
    useEffect(() => {
      try {
        const savedDetails = sessionStorage.getItem("dcc-checkout-details");

        if (savedDetails) {
          const parsed = JSON.parse(savedDetails);

          if (parsed?.formData) {
            setFormData((current) => ({ ...current, ...parsed.formData }));
          }

          if (parsed?.giftData) {
            setGiftData((current) => ({ ...current, ...parsed.giftData }));
          }
        }
      } catch (error) {
        console.error("Unable to restore checkout details:", error);
      } finally {
        setCheckoutDetailsRestored(true);
      }
    }, []);

    // Save purchaser and gift-recipient details during this browser tab session.
    useEffect(() => {
      if (!checkoutDetailsRestored) return;

      try {
        sessionStorage.setItem(
          "dcc-checkout-details",
          JSON.stringify({ formData, giftData })
        );
      } catch (error) {
        console.error("Unable to save checkout details:", error);
      }
    }, [formData, giftData, checkoutDetailsRestored]);

    // PRODUCT TOTAL - DELIVERY CHARGES ARE HANDLED SEPARATELY
    const total = subtotal;

    // HANDLE FORM CHANGES
    function handleChange(
      event: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >
    ) {
      const { name, value } = event.target;

      setFormData((current) => ({
        ...current,
        [name]: value,
      }));
    }

    function handleGiftChange(
      event: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) {
      const { name, value } = event.target;

      setGiftData((current) => ({
        ...current,
        [name]: value,
      }));
    }

    // SUBMIT CHECKOUT
    async function handleSubmit(
      event: FormEvent<HTMLFormElement>
    ) {
      event.preventDefault();

      setIsSubmitting(true);
      setErrorMessage("");

      try {
        const response = await fetch("/api/orders", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            cartItems: items,
            customer: formData,
            fulfillmentMethod,
            isGift,
            gift: isGift ? giftData : null,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Unable to create your order."
          );
        }

        if (!data.authorizationUrl) {
          throw new Error(
            "Unable to initialize payment for your order."
          );
        }

        // REDIRECT TO PAYSTACK
        window.location.href = data.authorizationUrl;

      } catch (error) {
        console.error("Checkout error:", error);

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again."
        );
      } finally {
        setIsSubmitting(false);
      }
    }

    // EMPTY CART
    if (items.length === 0) {
      return (
        <>
          <Header />

          <main className="checkout-page">
            <section className="checkout-empty">
              <p className="checkout-eyebrow">
                CHECKOUT
              </p>

              <h1>
                Your cart is empty
              </h1>

              <p>
                Add some products to your cart before proceeding
                to checkout.
              </p>

              <a
                href="/shop"
                className="checkout-continue-button"
              >
                Continue Shopping
                <span>→</span>
              </a>
            </section>
          </main>

          <Footer />
        </>
      );
    }

    // CHECKOUT PAGE
    return (
      <>
        <Header />

        <main className="checkout-page">

          {/* HEADER */}

          <section className="checkout-header">
            <p className="checkout-eyebrow">
              DC CLOTHINGS
            </p>

            <h1>
              Checkout
            </h1>

            <p>
              {isGift
                ? "Complete your details and the recipient's information to arrange your gift."
                : "Complete your details below and we'll prepare your order for payment."}
            </p>
          </section>

          {/* ERROR MESSAGE */}

          {errorMessage && (
            <div
              className="checkout-error"
              role="alert"
            >
              {errorMessage}
            </div>
          )}

          <section className="checkout-content">

            {/* CHECKOUT FORM */}

            <form
              className="checkout-form"
              onSubmit={handleSubmit}
            >

              {/* CUSTOMER INFORMATION */}

              <div className="checkout-form-section">

                <div className="checkout-section-heading">
                  <span>01</span>

                  <div>
                    <h2>
                      Customer Information
                    </h2>

                    <p>
                      Tell us who we're preparing this order for.
                    </p>
                  </div>
                </div>

                <div className="checkout-fields">

                  <div className="checkout-field checkout-field-full">
                    <label htmlFor="fullName">
                      Full Name
                    </label>

                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="checkout-field">
                    <label htmlFor="email">
                      Email Address
                    </label>

                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="checkout-field">
                    <label htmlFor="phone">
                      Phone Number
                    </label>

                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="+234 800 000 0000"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>

                </div>
              </div>


              {/* AUTOMATIC GIFT ORDER NOTICE */}

              {isGift && (
                <div
                  className="checkout-form-section"
                  style={{
                    padding: "18px 20px",
                    border: "1px solid #dedbd5",
                    borderRadius: "8px",
                    background: "#faf9f6",
                  }}
                >
                  <strong
                    style={{
                      display: "block",
                      color: "#321b14",
                      fontSize: "16px",
                      marginBottom: "6px",
                    }}
                  >
                    <span style={{ marginRight: "8px" }}>🎁</span>
                    This is a Gift Order
                  </strong>

                  <p
                    style={{
                      margin: 0,
                      color: "#777",
                      fontSize: "13px",
                      lineHeight: 1.7,
                    }}
                  >
                    You're sending these items to someone special.
                    Please provide the recipient's details below.
                    Your details will remain the purchaser and payment contact.
                  </p>
                </div>
              )}

              {isGift && (
                <div className="checkout-form-section">
                  <div className="checkout-section-heading">
                    <span>02</span>
                    <div>
                      <h2>Gift Recipient</h2>
                      <p>Enter the details of the person receiving this gift.</p>
                    </div>
                  </div>

                  <div className="checkout-fields">
                    <div className="checkout-field">
                      <label htmlFor="recipientName">Recipient Name</label>
                      <input
                        id="recipientName"
                        name="recipientName"
                        type="text"
                        placeholder="Enter recipient's full name"
                        value={giftData.recipientName}
                        onChange={handleGiftChange}
                        required
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="recipientPhone">Recipient Phone Number</label>
                      <input
                        id="recipientPhone"
                        name="recipientPhone"
                        type="tel"
                        placeholder="+234 800 000 0000"
                        value={giftData.recipientPhone}
                        onChange={handleGiftChange}
                        required
                      />
                    </div>

                    <div className="checkout-field checkout-field-full">
                      <label htmlFor="message">Gift Message (Optional)</label>
                      <textarea
                        id="message"
                        name="message"
                        rows={3}
                        maxLength={500}
                        placeholder="Add a personal message (maximum 500 characters)"
                        value={giftData.message}
                        onChange={handleGiftChange}
                      />
                      <span style={{ color: "#777", fontSize: "12px" }}>
                        {giftData.message.length}/500 characters
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* DELIVERY INFORMATION */}

              {fulfillmentMethod === "delivery" && !isGift && (
                <div className="checkout-form-section">

                  <div className="checkout-section-heading">
                    <span>02</span>

                    <div>
                      <h2>
                        Delivery Information
                      </h2>

                      <p>
                        Where should we deliver your order?
                      </p>
                    </div>
                  </div>

                  <div className="checkout-fields">

                    <div className="checkout-field">
                      <label htmlFor="country">
                        Country
                      </label>

                      <select
                        id="country"
                        name="country"
                        value={formData.country}
                        onChange={handleChange}
                        required
                      >
                        <option value="Nigeria">
                          Nigeria
                        </option>

                        <option value="United Kingdom">
                          United Kingdom
                        </option>

                        <option value="United States">
                          United States
                        </option>

                        <option value="Canada">
                          Canada
                        </option>

                        <option value="Ghana">
                          Ghana
                        </option>

                        <option value="Other">
                          Other
                        </option>
                      </select>
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="state">
                        State / Region
                      </label>

                      <input
                        id="state"
                        name="state"
                        type="text"
                        placeholder="e.g. Lagos"
                        value={formData.state}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="city">
                        City
                      </label>

                      <input
                        id="city"
                        name="city"
                        type="text"
                        placeholder="e.g. Ikeja"
                        value={formData.city}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="checkout-field checkout-field-full">
                      <label htmlFor="address">
                        Full Delivery Address
                      </label>

                      <textarea
                        id="address"
                        name="address"
                        rows={4}
                        placeholder="Enter your complete delivery address"
                        value={formData.address}
                        onChange={handleChange}
                        required
                      />
                    </div>

                  </div>
                </div>

              )}

              {/* GIFT DELIVERY ADDRESS */}

              {fulfillmentMethod === "delivery" && isGift && (
                <div className="checkout-form-section">
                  <div className="checkout-section-heading">
                    <span>03</span>
                    <div>
                      <h2>Recipient Delivery Address</h2>
                      <p>Where should we deliver the gift?</p>
                    </div>
                  </div>

                  <div className="checkout-fields">
                    <div className="checkout-field">
                      <label htmlFor="giftCountry">Country</label>
                      <select
                        id="giftCountry"
                        name="country"
                        value={giftData.country}
                        onChange={handleGiftChange}
                        required
                      >
                        <option value="Nigeria">Nigeria</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="United States">United States</option>
                        <option value="Canada">Canada</option>
                        <option value="Ghana">Ghana</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="giftState">State / Region</label>
                      <input
                        id="giftState"
                        name="state"
                        type="text"
                        placeholder="e.g. Lagos"
                        value={giftData.state}
                        onChange={handleGiftChange}
                        required
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="giftCity">City</label>
                      <input
                        id="giftCity"
                        name="city"
                        type="text"
                        placeholder="e.g. Ikeja"
                        value={giftData.city}
                        onChange={handleGiftChange}
                        required
                      />
                    </div>

                    <div className="checkout-field checkout-field-full">
                      <label htmlFor="giftAddress">Full Delivery Address</label>
                      <textarea
                        id="giftAddress"
                        name="address"
                        rows={4}
                        placeholder="Enter the recipient's complete delivery address"
                        value={giftData.address}
                        onChange={handleGiftChange}
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* FULFILMENT INFORMATION */}

              <section
                className="checkout-pickup-note"
                style={{
                  margin: "0 0 24px",
                  padding: "16px 20px",
                  borderLeft: "3px solid #b9a98a",
                  background: "#faf9f6",
                  borderRadius: "0 8px 8px 0",
                  color: "#666",
                  fontSize: "13px",
                  lineHeight: 1.7,
                }}
              >

                {fulfillmentMethod === "delivery" ? (
                  <>
                    <strong
                      style={{
                        display: "block",
                        marginBottom: "6px",
                        color: "#222",
                        fontSize: "15px",
                      }}
                    >
                      Delivery Arrangements
                    </strong>

                    <p style={{ margin: 0 }}>
                      {isGift
                        ? "Our sales representative will contact you within 24 hours to confirm delivery arrangements and the applicable delivery charge. The gift will be delivered to the recipient's address."
                        : "Our sales representative will contact you within 24 hours to confirm your delivery arrangements and applicable delivery charge. Delivery charges are not included in your online payment."}
                    </p>
                  </>
                ) : (
                  <>
                    <strong
                      style={{
                        display: "block",
                        marginBottom: "6px",
                        color: "#222",
                        fontSize: "15px",
                      }}
                    >
                      Store Pickup
                    </strong>

                    <p style={{ margin: 0 }}>
                      Your order will be available for collection
                      at Challenge, Ibadan, Oyo State, Nigeria.
                      Pickup is available between 10:00 AM and
                      5:00 PM. Please contact us before visiting
                      to arrange your collection.
                    </p>
                  </>
                )}

              </section>

              {/* SUBMIT */}

              <button
                type="submit"
                className="checkout-submit-button"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "Creating Order..."
                  : "Continue to Payment"}

                <span>→</span>
              </button>

            </form>

            {/* ORDER SUMMARY */}

            <aside className="checkout-summary">

              <div className="checkout-summary-inner">

                <p className="checkout-summary-eyebrow">
                  YOUR ORDER
                </p>

                <div className="checkout-summary-heading-row">
                  <h2>
                    Order Summary
                  </h2>

                  <a
                    href="/cart"
                    className="checkout-edit-cart-link"
                    aria-label="Edit your shopping cart"
                  >
                    ← Edit Cart
                  </a>
                </div>

                {/* FULFILMENT METHOD */}

                <div
                  style={{
                    margin: "0 0 20px",
                    padding: "12px 14px",
                    background: "#faf9f6",
                    border: "1px solid #dedbd5",
                    borderRadius: "8px",
                  }}
                >
                  <span
                    style={{
                      display: "block",
                      marginBottom: "5px",
                      color: "#777",
                      fontSize: "11px",
                      letterSpacing: "0.08em",
                    }}
                  >
                    FULFILMENT METHOD
                  </span>

                  <strong
                    style={{
                      color: "#321b14",
                      fontSize: "14px",
                    }}
                  >
                    {fulfillmentMethod === "pickup"
                      ? "Store Pickup"
                      : "Delivery"}
                    {isGift ? " · Gift Order" : ""}
                  </strong>
                </div>

                {/* ITEMS */}

                <div className="checkout-items">

                  {items.map((item) => (
                    <div
                      key={item.cartItemId}
                      className="checkout-item"
                    >

                      <div className="checkout-item-image">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                          />
                        ) : (
                          <div>
                            No image
                          </div>
                        )}
                      </div>

                      <div className="checkout-item-details">
                        <h3>
                          {item.name}
                        </h3>

                        <p>
                          {item.color} / {item.size}
                        </p>

                        <p>
                          Qty: {item.quantity}
                        </p>
                      </div>

                      <strong>
                        ₦
                        {(
                          Number(item.price) * item.quantity
                        ).toLocaleString("en-NG")}
                      </strong>

                    </div>
                  ))}

                </div>

                {/* TOTALS */}

                <div className="checkout-summary-lines">

                  <div>
                    <span>
                      Subtotal
                    </span>

                    <strong>
                      ₦
                      {subtotal.toLocaleString("en-NG")}
                    </strong>
                  </div>

                </div>

                <div className="checkout-total">
                  <span>
                    Total
                  </span>

                  <strong>
                    ₦
                    {total.toLocaleString("en-NG")}
                  </strong>
                </div>

                {/* DELIVERY PAYMENT NOTICE */}

                {fulfillmentMethod === "delivery" && (
                  <p
                    style={{
                      margin: "12px 0",
                      color: "#777",
                      fontSize: "12px",
                      lineHeight: 1.6,
                    }}
                  >
                    Delivery charges will be communicated
                    separately by our sales representative.
                  </p>
                )}

                {/* PAYMENT SECURITY */}

                <div className="checkout-security">
                  <span>
                    ✓
                  </span>

                  <p>
                    Secure payment will be processed through
                    our trusted payment provider.
                  </p>
                </div>

              </div>
            </aside>

          </section>
        </main>

        <Footer />
      </>
    );
  }
