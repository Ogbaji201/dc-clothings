import Header from "../components/Header";
import Footer from "../components/Footer";

const sections = [
  ["1. Information We Collect", <>
    <p>When you visit our website, place an order or contact us, we may collect information needed to provide our services.</p>
    <h3>Personal and contact information</h3>
    <ul><li>Full name, email address and telephone number.</li><li>Delivery and billing address.</li></ul>
    <h3>Order and transaction information</h3>
    <ul><li>Products purchased, selected sizes and colours, quantities and order history.</li><li>Payment status and transaction references.</li></ul>
    <h3>Technical information</h3>
    <ul><li>IP address, browser and device information.</li><li>Website usage information and information collected through cookies or similar technologies, where used.</li></ul>
    <p>We aim to collect only information relevant to operating our business and providing our services.</p>
  </>],
  ["2. How We Use Your Information", <>
    <p>We may use your information to:</p>
    <ul><li>Process, confirm and fulfil orders.</li><li>Verify payments and provide order updates.</li><li>Arrange delivery and communicate with logistics providers.</li><li>Respond to enquiries, complaints, returns, exchanges and refund requests.</li><li>Improve our website, products and customer experience.</li><li>Help prevent fraud and protect our customers and business.</li><li>Meet applicable legal, regulatory, tax and accounting obligations.</li></ul>
    <p>We may send promotional communications where permitted by law. You can opt out of marketing communications at any time.</p>
  </>],
  ["3. Payments", <p>Payments made through our website will be processed by third-party payment providers, including Paystack. Payment providers handle payment information under their own terms and privacy policies. We may receive payment confirmations, transaction references and payment status information needed to manage your order. We do not ask you to send your full card number, card security code or online banking password to us.</p>],
  ["4. When We Share Information", <>
    <p>We do not sell customers' personal information. We may share relevant information where necessary with service providers who help us operate the business, such as:</p>
    <ul><li>Payment providers, to process and verify transactions.</li><li>Delivery and logistics providers, to deliver orders.</li><li>Website hosting, database and technical providers, to operate and maintain the website.</li><li>Communication providers, to send service messages and support customer communications.</li><li>Professional advisers, regulators or public authorities, where disclosure is required or legally permitted.</li></ul>
    <p>We aim to share only the information reasonably needed for the relevant purpose.</p>
  </>],
  ["5. Storage, Security and Retention", <p>We use reasonable technical and organisational measures intended to protect personal information against unauthorised access, loss, misuse or disclosure. No website or electronic transmission can be guaranteed to be completely secure. We retain information for as long as reasonably necessary for the purposes described in this policy, including order administration, customer support, legal compliance, accounting and resolving disputes.</p>],
  ["6. International Data Transfers", <p>Some of our technology or service providers may process or store information outside Nigeria. Where personal information is transferred internationally, we will take steps required by applicable data protection law to ensure that the transfer is handled appropriately.</p>],
  ["7. Cookies and Similar Technologies", <p>Our website may use cookies or similar technologies to support essential website functions, security, preferences and, where enabled, website analytics. You can manage cookies through your browser settings. Disabling certain cookies may affect how some website features work.</p>],
  ["8. Your Privacy Rights", <>
    <p>Subject to applicable law, you may have rights to:</p>
    <ul><li>Request access to personal information we hold about you.</li><li>Request correction of inaccurate or incomplete information.</li><li>Request deletion of information where legally applicable.</li><li>Object to or request restriction of certain processing.</li><li>Withdraw consent where processing is based on consent.</li><li>Object to the use of your information for direct marketing.</li><li>Lodge a complaint with the relevant data protection authority.</li></ul>
    <p>To make a privacy request, contact us using the details below. We may need to verify your identity before acting on a request.</p>
  </>],
  ["9. Third-Party Websites and Services", <p>Our website may contain links to third-party websites, payment services or social media platforms. Those services operate under their own terms and privacy policies. We encourage you to review their policies; we are not responsible for the privacy practices of websites we do not operate.</p>],
  ["10. Children's Information", <p>Our website is intended for people who are able to make purchases or for parents and responsible adults purchasing on behalf of children. We do not knowingly seek to collect children's personal information independently where it is unnecessary for providing our services. A parent or responsible adult should provide order information when purchasing children's clothing.</p>],
  ["11. Changes to This Policy", <p>We may update this Privacy Policy when our practices, website features or legal requirements change. The latest version will be published on this page with its updated date.</p>],
];

export default function PrivacyPage() {
  return <>
    <Header />
    <main className="legal-page">
      <div className="legal-hero">
        <p className="legal-eyebrow">DC CLOTHINGS</p>
        <h1>Privacy Policy</h1>
        <p className="legal-updated">Last updated: 11 December 2026</p>
        <p className="legal-intro">Your privacy matters to us. This policy explains how DCClothings collects, uses, stores and shares personal information when you browse our website, place an order or contact us.</p>
      </div>
      <article className="legal-content">
        <p>DCClothings is a clothing brand operated by <strong>Dammyscreation Global Limited</strong>. In this policy, “we”, “us” and “our” refer to DCClothings and its operating company.</p>
        {sections.map(([title, content]) => <section className="legal-section" key={title as string}><h2>{title as string}</h2>{content as React.ReactNode}</section>)}
        <section className="legal-section">
          <h2>12. Contact and Privacy Enquiries</h2>
          <p>If you have a question about this policy or want to make a privacy request, contact us:</p>
          <address className="legal-contact"><strong>DCClothings</strong><br />Dammyscreation Global Limited<br />Email: <a href="mailto:shopdcclothings@gmail.com">shopdcclothings@gmail.com</a><br />Phone / WhatsApp: <a href="tel:+2347073665968">+234 707 366 5968</a></address>
        </section>
      </article>
    </main>
    <Footer />
  </>;
}
