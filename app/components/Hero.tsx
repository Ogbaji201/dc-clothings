// export default function Hero() {
//   return (
//     <section className="hero">

//       {/* =========================================
//           LEFT CONTENT
//       ========================================= */}

//       <div className="hero-content">

//         <p className="hero-eyebrow">
//           PREMIUM CASUALWEAR
//         </p>

//         <h1>
//           Nigerian Made.
//           <br />
//           Designed to Last.
//         </h1>

//         <p className="hero-description">
//           High quality, comfortable and stylish outfits
//           for every individual. Timeless designs beyond trends.
//         </p>

//         {/* Buttons */}

//         <div className="hero-buttons">

//           <a
//             href="/shop"
//             className="hero-button hero-button-primary"
//           >
//             Shop Now
//             <span>→</span>
//           </a>

//           <a
//             href="/about"
//             className="hero-button hero-button-secondary"
//           >
//             Our Story
//           </a>

//         </div>


//         {/* =========================================
//             TRUST FEATURES
//         ========================================= */}

//         <div className="hero-features">

//           {/* Premium Quality */}

//           <div className="hero-feature">

//             <div className="feature-icon">

//               <svg
//                 width="28"
//                 height="28"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="1.6"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 aria-hidden="true"
//               >
//                 <path d="M12 3l8 3v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z" />
//                 <path d="m9 12 2 2 4-4" />
//               </svg>

//             </div>

//             <div>
//               <strong>Premium Quality</strong>
//               <span>You can trust</span>
//             </div>

//           </div>


//           {/* Nationwide Delivery */}

//           <div className="hero-feature">

//             <div className="feature-icon">

//               <svg
//                 width="28"
//                 height="28"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="1.6"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 aria-hidden="true"
//               >
//                 <path d="M3 6h11v10H3z" />
//                 <path d="M14 10h4l3 3v3h-7z" />
//                 <circle cx="7" cy="18" r="2" />
//                 <circle cx="18" cy="18" r="2" />
//               </svg>

//             </div>

//             <div>
//               <strong>Nationwide Delivery</strong>
//               <span>Across Nigeria</span>
//             </div>

//           </div>


//           {/* Bulk & Corporate Orders */}

//           <div className="hero-feature">

//             <div className="feature-icon">

//               <svg
//                 width="28"
//                 height="28"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="1.6"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 aria-hidden="true"
//               >
//                 <path d="M5 8h14l1 12H4L5 8z" />
//                 <path d="M9 8V6a3 3 0 0 1 6 0v2" />
//               </svg>

//             </div>

//             <div>
//               <strong>Bulk & Corporate Orders</strong>
//               <span>We've got you covered</span>
//             </div>

//           </div>


//           {/* Global Reach */}

//           <div className="hero-feature">

//             <div className="feature-icon">

//               <svg
//                 width="28"
//                 height="28"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="1.6"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 aria-hidden="true"
//               >
//                 <circle cx="12" cy="12" r="9" />
//                 <path d="M3 12h18" />
//                 <path d="M12 3c3 3 4 6 4 9s-1 6-4 9" />
//                 <path d="M12 3c-3 3-4 6-4 9s1 6 4 9" />
//               </svg>

//             </div>

//             <div>
//               <strong>Global Reach</strong>
//               <span>Nigerian brand. Worldwide appeal.</span>
//             </div>

//           </div>

//         </div>

//       </div>


//       {/* =========================================
//           RIGHT IMAGE
//       ========================================= */}

//       <div className="hero-image-wrapper">

//         <img
//           // src="https://loxvtqcwfbmqhejiupxr.supabase.co/storage/v1/object/public/product-image/family.jpeg"
//           src ="https://loxvtqcwfbmqhejiupxr.supabase.co/storage/v1/object/public/product-image/Smiling%20Multigenerational%20Family%20Portrait.png"
//           alt="DCClothings premium Nigerian-made clothing"
//           className="hero-image"
//         />

//         <div className="hero-image-message">
//           <span>Style</span>
//           <span>for Every</span>
//           <span>Generation</span>
//         </div>

//       </div>

//     </section>
//   );
// }


"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./Hero.module.css";

type HeroProduct = {
  id: string;
  name: string;
  slug: string;
  is_featured?: boolean;
  product_images?: {
    image_url: string;
    alt_text?: string | null;
    is_primary?: boolean;
  }[] | null;
};

type HeroProps = {
  products: HeroProduct[];
};

const FALLBACK_IMAGE =
  "https://loxvtqcwfbmqhejiupxr.supabase.co/storage/v1/object/public/product-image/Smiling%20Multigenerational%20Family%20Portrait.png";

export default function Hero({ products = [] }: HeroProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Build slides from products that have images
  const slides = products
    .map((product) => {
      const images = product.product_images ?? [];

      const primaryImage =
        images.find((image) => image.is_primary && image.image_url) ??
        images.find((image) => image.image_url);

      if (!primaryImage?.image_url) {
        return null;
      }

      return {
        id: product.id,
        name: product.name,
        slug: product.slug,
        image: primaryImage.image_url,
        alt:
          primaryImage.alt_text ||
          `${product.name} - DCClothings`,
      };
    })
    .filter((slide): slide is NonNullable<typeof slide> => slide !== null);

  // Automatically move to the next product
  useEffect(() => {
    if (slides.length <= 1) return;

    const interval = window.setInterval(() => {
      setCurrentSlide((current) => (current + 1) % slides.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [slides.length]);

  // Keep the current slide within range if products change
  useEffect(() => {
    if (currentSlide >= slides.length) {
      setCurrentSlide(0);
    }
  }, [currentSlide, slides.length]);

  const goToPrevious = () => {
    setCurrentSlide((current) =>
      current === 0 ? slides.length - 1 : current - 1
    );
  };

  const goToNext = () => {
    setCurrentSlide((current) =>
      (current + 1) % slides.length
    );
  };

  return (
    <section className="hero">

      {/* LEFT CONTENT */}

      <div className="hero-content">
        <p className="hero-eyebrow">
          PREMIUM CASUALWEAR
        </p>

        <h1>
          Nigerian Made.
          <br />
          Designed to Last.
        </h1>

        <p className="hero-description">
          High quality, comfortable and stylish outfits
          for every individual. Timeless designs beyond trends.
        </p>

        <div className="hero-buttons">
          <Link
            href="/shop"
            className="hero-button hero-button-primary"
          >
            Shop Now
            <span>→</span>
          </Link>

          <Link
            href="/about"
            className="hero-button hero-button-secondary"
          >
            Our Story
          </Link>
        </div>

        {/* TRUST FEATURES */}

        <div className="hero-features">

          <div className="hero-feature">
            <div className="feature-icon">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3l8 3v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>

            <div>
              <strong>Premium Quality</strong>
              <span>You can trust</span>
            </div>
          </div>

          <div className="hero-feature">
            <div className="feature-icon">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 6h11v10H3z" />
                <path d="M14 10h4l3 3v3h-7z" />
                <circle cx="7" cy="18" r="2" />
                <circle cx="18" cy="18" r="2" />
              </svg>
            </div>

            <div>
              <strong>Nationwide Delivery</strong>
              <span>Across Nigeria</span>
            </div>
          </div>

          <div className="hero-feature">
            <div className="feature-icon">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 8h14l1 12H4L5 8z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
              </svg>
            </div>

            <div>
              <strong>Bulk & Corporate Orders</strong>
              <span>We've got you covered</span>
            </div>
          </div>

          <div className="hero-feature">
            <div className="feature-icon">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18" />
                <path d="M12 3c3 3 4 6 4 9s-1 6-4 9" />
                <path d="M12 3c-3 3-4 6-4 9s1 6 4 9" />
              </svg>
            </div>

            <div>
              <strong>Global Reach</strong>
              <span>Nigerian brand. Worldwide appeal.</span>
            </div>
          </div>

        </div>
      </div>

      {/* RIGHT PRODUCT SLIDER */}

      <div className={`hero-image-wrapper ${styles.heroImageWrapper}`}>

        {slides.length > 0 ? (
          <>
            <div className={styles.slides}>
              {slides.map((slide, index) => (
                <div
                  key={slide.id}
                  className={`${styles.slide} ${
                    index === currentSlide ? styles.activeSlide : ""
                  }`}
                  aria-hidden={index !== currentSlide}
                >
                  <Link
                    href={`/shop/${slide.slug}`}
                    className={styles.productLink}
                    tabIndex={index === currentSlide ? 0 : -1}
                  >
                    <img
                      src={slide.image}
                      alt={slide.alt}
                      className={styles.productImage}
                    />

                    <div className={styles.productCaption}>
                      <span className={styles.captionEyebrow}>
                        DC CLOTHINGS COLLECTION
                      </span>
                      <strong>{slide.name}</strong>
                      <span className={styles.captionLink}>
                        Discover product →
                      </span>
                    </div>
                  </Link>
                </div>
              ))}
            </div>

            {/* PREVIOUS / NEXT */}

            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  className={`${styles.arrow} ${styles.previous}`}
                  onClick={goToPrevious}
                  aria-label="Previous product"
                >
                  ‹
                </button>

                <button
                  type="button"
                  className={`${styles.arrow} ${styles.next}`}
                  onClick={goToNext}
                  aria-label="Next product"
                >
                  ›
                </button>

                {/* SLIDE INDICATORS */}

                <div className={styles.indicators}>
                  {slides.map((slide, index) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setCurrentSlide(index)}
                      className={`${styles.indicator} ${
                        index === currentSlide
                          ? styles.activeIndicator
                          : ""
                      }`}
                      aria-label={`Show product ${index + 1}`}
                      aria-current={
                        index === currentSlide ? "true" : undefined
                      }
                    />
                  ))}
                </div>
              </>
            )}

            <div className="hero-image-message">
              <span>Style</span>
              <span>for Every</span>
              <span>Generation</span>
            </div>
          </>
        ) : (
          <img
            src={FALLBACK_IMAGE}
            alt="DCClothings premium Nigerian-made clothing"
            className="hero-image"
          />
        )}

      </div>
    </section>
  );
}
