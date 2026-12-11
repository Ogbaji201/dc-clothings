import Header from "../components/Header";
import Footer from "../components/Footer";

const sections = [
  ["1. About These Terms", <p>These Terms and Conditions govern your use of the DCClothings website and purchases made through it. DCClothings is a clothing brand operated by Dammyscreation Global Limited. By using the website or placing an order, you agree to these terms, subject to any rights that cannot legally be excluded.</p>],
  ["2. Product Information", <>
    <p>We make reasonable efforts to ensure product descriptions, photographs, colours, sizes and prices are accurate. However:</p>
    <ul><li>Actual colours may vary slightly due to screen settings, lighting and photography.</li><li>Measurements may have minor manufacturing or measurement variations.</li><li>Product images may include styling or accessories that are not included in the purchase.</li><li>Product availability may change.</li></ul>
    <p>Please review product descriptions and the relevant size guide before ordering. If an item supplied is materially different from its description, your applicable consumer rights are not affected by this section.</p>
  </>],
  ["3. Product Availability", <p>Products are subject to availability. Adding an item to your cart does not reserve it or guarantee that it will remain available until checkout is completed. If we cannot fulfil a confirmed order because an item is unavailable, we will contact you to discuss an appropriate resolution, which may include an alternative or a refund.</p>],
  ["4. Prices and Payments", <p>Prices are displayed in the currency shown on the website. We may update prices and correct genuine errors. A price change will not retrospectively change the price of an order already accepted, except where a correction is legally permissible and appropriately communicated. Payments must be made using the payment methods provided at checkout. An order requiring payment is treated as paid only after confirmation from the payment provider. Please check the status of an existing transaction before attempting to pay again.</p>],
  ["5. Orders and Confirmation", <p>After you place an order, you may receive an order confirmation or reference. We may contact you to verify order details, resolve discrepancies or investigate suspected fraudulent activity. An order may not be accepted or may need to be cancelled if we are unable to fulfil it, subject to applicable law. If payment has already been taken for an order we cannot fulfil, we will arrange an appropriate refund.</p>],
  ["6. Delivery", <p>Available delivery options, charges and estimated delivery periods will be shown during checkout or communicated by our customer support team. Delivery estimates are not guarantees and may be affected by logistics delays, weather, public holidays or other circumstances outside our reasonable control. You are responsible for providing accurate delivery details and making reasonable arrangements to receive your order. If delivery details are incorrect or incomplete, we may need to agree revised delivery arrangements and any reasonable additional charges with you.</p>],
  ["7. Returns, Exchanges and Refunds", <>
  <p>
    If an item is defective, damaged or incorrectly supplied,
    please contact DCClothings so we can review the issue.
    Where the issue is confirmed, reasonable replacement
    delivery costs will be covered by DCClothings.
  </p>

  <p>
    If you selected the wrong size, you may request an
    exchange within 7 days of receiving your order,
    subject to the applicable exchange conditions.
  </p>

  <p>
    Items must be unused, unworn and in their original
    condition, with tags and packaging intact.
  </p>
</>],
  
  ["8. Custom, Personalised and Bulk Orders", <p>Custom-made, personalised and bulk orders may have specific pricing, production, payment and delivery arrangements. Any additional conditions will be communicated before the order is confirmed. Your rights in relation to defective, incorrect or misdescribed goods remain unaffected.</p>],
  ["9. Promotions and Discounts", <p>Promotions are subject to the conditions and validity period stated with each offer. Unless an offer says otherwise, promotions may apply only to selected products, may not be combined with other offers and cannot be exchanged for cash. Specific terms communicated with a promotion will apply to that promotion.</p>],
  ["10. Acceptable Website Use", <>
    <p>You agree not to:</p>
    <ul><li>Use the website for fraudulent, unlawful or misleading activities.</li><li>Attempt to gain unauthorised access to the website, accounts or systems.</li><li>Interfere with the website's security, operation or availability.</li><li>Submit false or misleading order or contact information.</li><li>Introduce malicious code or attempt to disrupt the website.</li></ul>
    <p>We may take reasonable steps to protect the website, our customers and our business where misuse is suspected.</p>
  </>],
  ["11. Intellectual Property", <p>Unless otherwise stated, the DCClothings name, logo, photographs, product descriptions, graphics and website content are owned by or used with permission by Dammyscreation Global Limited. You may not copy, reproduce, distribute or commercially use these materials without prior written permission, except where permitted by law.</p>],
  ["12. Website Availability and Liability", <p>We take reasonable care to operate and maintain our website, but we do not guarantee that it will always be available, uninterrupted or error-free. Nothing in these terms excludes or limits liability where exclusion or limitation is prohibited by law, including applicable consumer rights relating to defective, misdescribed or incorrectly supplied goods. Subject to applicable law, we are not responsible for loss caused by events beyond our reasonable control.</p>],
  ["13. Third-Party Services and Links", <p>The website may link to or use third-party services, including payment providers, delivery services and social media platforms. Your use of those services may be governed by their own terms and privacy policies. We are not responsible for services or websites that we do not operate.</p>],
  ["14. Changes to These Terms", <p>We may update these Terms when our business practices, website features or legal requirements change. The latest version will be published on this page with its updated date. Changes will not remove rights that have already accrued to customers under applicable law.</p>],
  ["15. Governing Law", <p>These Terms are governed by the laws of the Federal Republic of Nigeria, subject to any mandatory consumer protection laws that apply to a customer or transaction.</p>],
];

export default function TermsPage() {
  return <>
    <Header />
    <main className="legal-page">
      <div className="legal-hero">
        <p className="legal-eyebrow">DC CLOTHINGS</p>
        <h1>Terms &amp; Conditions</h1>
        <p className="legal-updated">Last updated: 10 December 2026</p>
        <p className="legal-intro">Please read these terms before using our website or placing an order. They explain the basic conditions for shopping with DCClothings.</p>
      </div>
      <article className="legal-content">
        {sections.map(([title, content]) => <section className="legal-section" key={title as string}><h2>{title as string}</h2>{content as React.ReactNode}</section>)}
        <section className="legal-section">
          <h2>16. Contact Us</h2>
          <p>For questions about these Terms, an order or our products, contact:</p>
          <address className="legal-contact"><strong>DCClothings</strong><br />Dammyscreation Global Limited<br />Email: <a href="mailto:shopdcclothings@gmail.com">shopdcclothings@gmail.com</a><br />Phone / WhatsApp: <a href="tel:+2347073665968">+234 707 366 5968</a></address>
        </section>
      </article>
    </main>
    <Footer />
  </>;
}
