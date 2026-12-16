import type { Metadata } from "next";
import Link from "next/link";
import { LOCATIONS, SUPPORT_EMAILS } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms that apply when you use RanCel DataHub and buy from our website.",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <div className="mt-2 space-y-2">{children}</div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <p className="text-sm font-semibold text-primary">Legal</p>
      <h1 className="mt-2 text-3xl font-bold">Terms & Conditions</h1>
      <p className="mt-2 text-sm text-slate">Last updated: 16 December 2026.</p>

      <div className="mt-6 space-y-6 text-sm text-slate">
        <Section title="1. About these terms">
          <p>
            These terms apply when you use ranceldatahub.shop (the &ldquo;website&rdquo;), operated by
            RanCel DataHub (&ldquo;we&rdquo;, &ldquo;us&rdquo;), based in {LOCATIONS.join(" and ")}. By
            placing an order, creating an account or joining our agent program, you agree to these
            terms. If you do not agree, please do not use the website.
          </p>
        </Section>

        <Section title="2. What we sell">
          <p>
            We sell mobile data bundles for MTN, Telecel and AirtelTigo, WAEC and BECE results checker
            PINs, AFA registrations, digital products and subscriptions, social media boosting
            services and AI writing tools. Product details and prices are shown on the website before
            you pay.
          </p>
        </Section>

        <Section title="3. Prices and payment">
          <p>
            All prices are in Ghana cedis (GH₵). Payments are processed securely by Paystack by Mobile
            Money or card. We never see or store your card details or Mobile Money PIN. An order is
            only placed once Paystack confirms your payment. If you pay with a card issued outside
            Ghana, your bank may convert the amount and charge its own fees.
          </p>
          <p>
            We may change prices at any time, but a change never affects an order you have already
            paid for.
          </p>
        </Section>

        <Section title="4. Your responsibilities">
          <p>
            You must enter the correct recipient number, network, account link or other details for
            your order. Data bundles only work on Ghanaian numbers on the network you select. They
            cannot be delivered to Turbonet, Merchant, EVD, Broadband, blacklisted or roaming SIMs, a
            number on a different network, a wrong number or an inactive number.
          </p>
          <p>
            You agree not to use the website for fraud, to resell digital subscriptions against their
            providers&rsquo; rules, or to interfere with the website&rsquo;s security or operation.
          </p>
        </Section>

        <Section title="5. Delivery">
          <p>
            Most orders are processed automatically as soon as payment is confirmed. Some products
            are fulfilled by hand or depend on a network or supplier, so delivery can sometimes take
            longer. You can follow any order with its reference on our{" "}
            <Link href="/track" className="text-primary hover:underline">Track page</Link>.
          </p>
        </Section>

        <Section title="6. Refunds">
          <p>
            Our <Link href="/refunds" className="text-primary hover:underline">Refund Policy</Link>{" "}
            explains when you can get your money back and how to ask for it.
          </p>
        </Section>

        <Section title="7. Accounts">
          <p>
            You are responsible for keeping your password safe and for activity on your account. We
            may suspend an account that is used for fraud or abuse, or that breaks these terms.
          </p>
        </Section>

        <Section title="8. Agents and resellers">
          <p>
            Agents set their own selling prices and look after their own customers. RanCel DataHub is
            not a party to the sale between an agent and their customer. Agent earnings and
            withdrawals are paid to the payout details the agent provides; agents must keep those
            details correct.
          </p>
        </Section>

        <Section title="9. Third-party services">
          <p>
            Some products, such as streaming subscriptions or social media boosting, depend on
            services run by other companies. We are not affiliated with those companies, and their own
            rules and terms also apply. All brand names belong to their owners.
          </p>
        </Section>

        <Section title="10. Our liability">
          <p>
            We work hard to keep the website running and to deliver every order. As far as the law
            allows, our total liability for any order is limited to the amount you paid for that
            order, and we are not responsible for losses caused by network outages, supplier
            problems or incorrect details entered by you. Nothing in these terms limits rights you
            have under Ghanaian consumer law.
          </p>
        </Section>

        <Section title="11. Changes to these terms">
          <p>
            We may update these terms from time to time. The date at the top shows the latest
            version. The terms in force when you placed an order apply to that order.
          </p>
        </Section>

        <Section title="12. Governing law">
          <p>These terms are governed by the laws of the Republic of Ghana.</p>
        </Section>

        <Section title="13. Contact us">
          <p>
            Questions about these terms? Email{" "}
            {SUPPORT_EMAILS.map((email, i) => (
              <span key={email}>
                {i > 0 && " or "}
                <a href={`mailto:${email}`} className="text-primary hover:underline">{email}</a>
              </span>
            ))}
            , or see all options on our{" "}
            <Link href="/contact" className="text-primary hover:underline">Contact page</Link>.
          </p>
        </Section>
      </div>
    </div>
  );
}
