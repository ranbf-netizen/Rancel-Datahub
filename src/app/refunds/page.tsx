import type { Metadata } from "next";
import Link from "next/link";
import { SUPPORT_EMAILS, SUPPORT_WHATSAPP } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "When RanCel DataHub gives refunds, and how to ask for one.",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <div className="mt-2 space-y-2">{children}</div>
    </section>
  );
}

export default function RefundsPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <p className="text-sm font-semibold text-primary">Legal</p>
      <h1 className="mt-2 text-3xl font-bold">Refund Policy</h1>
      <p className="mt-2 text-sm text-slate">Last updated: 16 December 2026.</p>

      <div className="mt-6 space-y-6 text-sm text-slate">
        <Section title="When you get a full refund">
          <ul className="list-disc space-y-1 pl-5">
            <li>You paid, but your order failed or could not be delivered because of a problem on our side or our supplier&rsquo;s side.</li>
            <li>You were charged twice for the same order.</li>
            <li>A product you paid for turned out to be out of stock and we cannot offer a replacement.</li>
          </ul>
        </Section>

        <Section title="When a refund is not possible">
          <ul className="list-disc space-y-1 pl-5">
            <li>Data was delivered to the number you entered, even if that number was wrong.</li>
            <li>
              The bundle was sent to a SIM we cannot support (Turbonet, Merchant, EVD, Broadband,
              blacklisted or roaming SIMs, a different network or an inactive number). We look at
              these case by case and will help where we can.
            </li>
            <li>A results checker PIN, code, download link or account detail has already been shown to you, because it cannot be taken back.</li>
            <li>A boosting order has already been delivered in full.</li>
          </ul>
        </Section>

        <Section title="Partly delivered orders">
          <p>
            If a boosting or other order is only partly delivered, we refund the part that was not
            delivered, or finish the order, whichever you prefer.
          </p>
        </Section>

        <Section title="How to ask for a refund">
          <p>
            Contact us within 7 days of your order with your order reference (you can find it on the{" "}
            <Link href="/track" className="text-primary hover:underline">Track page</Link>). Reach us
            on{" "}
            <a href={`https://wa.me/${SUPPORT_WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">WhatsApp</a>{" "}
            or by email at{" "}
            {SUPPORT_EMAILS.map((email, i) => (
              <span key={email}>
                {i > 0 && " or "}
                <a href={`mailto:${email}`} className="text-primary hover:underline">{email}</a>
              </span>
            ))}
            .
          </p>
        </Section>

        <Section title="How refunds are paid">
          <p>
            Once we confirm a refund, we send it to the Mobile Money number you paid with, or back to
            your card through Paystack.
            We aim to complete refunds within 3 working days. Card refunds
            can take longer to show, depending on your bank.
          </p>
        </Section>

        <Section title="Agents">
          <p>
            Customers who bought from an agent&rsquo;s store should contact that agent first. Agents
            can contact us about any order placed through their store.
          </p>
        </Section>
      </div>
    </div>
  );
}
