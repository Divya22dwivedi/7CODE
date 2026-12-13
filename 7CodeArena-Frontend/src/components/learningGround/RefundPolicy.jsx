import React from "react";
import { motion } from "framer-motion";
import Header2 from "./Header";
import Footer2 from "./Footer";

const Section = ({ title, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    className="bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-800
               hover:border-yellow-400 transition-all duration-300 transform hover:scale-105"
  >
    <h2 className="text-xl font-semibold mb-4 text-yellow-400">
      {title}
    </h2>

    <div className="text-gray-300 text-sm leading-relaxed space-y-3">
      {children}
    </div>
  </motion.div>
);

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white">

      {/* ================= HEADER ================= */}
      <div className="sticky top-0 z-50 bg-black border-b border-gray-800">
        <Header2 />
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <div className="p-6 md:p-12">

        {/* ================= HERO ================= */}
        <div className="max-w-5xl mx-auto text-center mb-12 bg-gray-900 rounded-3xl p-8 border border-gray-800">
          <h1 className="text-3xl md:text-5xl font-bold mb-4">
            7CodeArena Refund & Cancellation Policy
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Clear guidelines regarding subscriptions, digital services, and payment terms on our platform.
          </p>
        </div>


        {/* ================= SECTIONS ================= */}
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6">

          {/* OVERVIEW */}
          <Section title="📜 Policy Overview">
            <p>
              At 7CodeArena, we strive to provide high-quality technology resources, coding challenges, learning materials, and career opportunities.
            </p>
            <p>
              Please read this Refund and Cancellation Policy carefully before purchasing any paid services, subscriptions, or premium features on our platform.
            </p>
          </Section>

          {/* FREE VS PAID SERVICES */}
          <Section title="🌐 Free & Paid Services">
            <p>
              Currently, many core features on 7CodeArena (such as standard coding problems, basic statistics, and job application portals) are accessible without any financial charge.
            </p>
            <p>
              If you have not purchased any paid plan, subscription, or premium service, these refund provisions create no financial or payment obligations.
            </p>
          </Section>

          {/* SUBSCRIPTION CANCELLATION */}
          <Section title="🔄 Subscription Cancellation">
            <p>
              If you purchase a recurring paid subscription or membership plan, you may cancel your subscription at any time through your account settings.
            </p>
            <p>
              Cancellations must be completed **before the renewal date** to prevent automatic billing for the next billing cycle. Upon cancellation, you will retain access to premium features until the end of your current paid billing period.
            </p>
          </Section>

          {/* REFUND ELIGIBILITY */}
          <Section title="💰 Refund Eligibility">
            <p className="font-semibold text-white">
              All payments made on 7CodeArena are generally non-refundable.
            </p>
            <p>
              We do not provide refunds or credits for partially used subscription periods, digital course materials already accessed, or completed recruitment assessment tests, except where required by applicable consumer protection laws.
            </p>
          </Section>

          {/* DIGITAL GOODS & INSTANT ACCESS (NEW ADDITION) */}
          <Section title="⚡ Digital Goods & Instant Access">
            <p>
              Because our platform delivers digital content, online assessments, and premium software features instantly upon purchase, all sales of digital services are final.
            </p>
            <p>
              Once access to premium problem sets, courses, or digital assets has been granted, it cannot be revoked or returned, making them ineligible for refunds.
            </p>
          </Section>

          {/* EXCEPTIONS & DISPUTES */}
          <Section title="⚠️ Exceptions & Billing Errors">
            <p>
              In the event of a proven technical billing error (such as duplicate charges or accidental double-payment for the same subscription period), you may request a review.
            </p>
            <p>
              Refund requests due to billing errors must be submitted to our billing team within **7 days** of the transaction date with valid transaction proofs.
            </p>
          </Section>

          {/* THIRD-PARTY PAYMENTS */}
          <Section title="💳 Third-Party Payment Processors">
            <p>
              All financial transactions are securely handled through trusted third-party payment gateways. 7CodeArena does not store your complete banking credentials or credit/debit card numbers.
            </p>
            <p>
              Any disputes regarding gateway failures or transaction declines should also be coordinated with your respective bank or payment provider.
            </p>
          </Section>

          {/* CONTACT & BILLING SUPPORT */}
          <Section title="📩 Contact Billing Support">
            <p>
              If you have any questions regarding our refund policy or need assistance with a billing transaction, feel free to reach out:
            </p>
            <p className="text-yellow-400">
              billing@7codearena.com
            </p>
            <p className="text-gray-400 text-xs mt-1">
              General Support: support@7codearena.com
            </p>
          </Section>

        </div>


        {/* ================= LAST MODIFIED ================= */}
        <div className="flex justify-end mt-6 text-gray-400 text-sm">
          Last modified: October 30, 2026
        </div>

      </div>


      {/* ================= FOOTER ================= */}
      <div className="bg-black border-t border-gray-800">
        <Footer2 />
      </div>

    </div>
  );
}