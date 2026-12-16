import type { Metadata } from "next";
import {
  LOCATIONS,
  SUPPORT_EMAILS,
  SUPPORT_HOURS,
  SUPPORT_WHATSAPP,
  SUPPORT_WHATSAPP_DISPLAY,
} from "@/lib/contact";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact RanCel DataHub by WhatsApp or email. Based in Obuasi and Accra, Ghana.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <p className="text-sm font-semibold text-primary">Contact</p>
      <h1 className="mt-2 text-3xl font-bold">Get in touch</h1>
      <p className="mt-4 text-slate">
        The fastest way to reach us is WhatsApp. Most questions get answered within a few minutes
        during business hours. For anything that needs more detail, you can also email us.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">WhatsApp</p>
          <p className="mt-2 font-semibold text-ink">{SUPPORT_WHATSAPP_DISPLAY}</p>
          <a
            href={`https://wa.me/${SUPPORT_WHATSAPP}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary mt-4 w-full !bg-[#25D366] hover:!bg-[#1ebe57]"
          >
            Chat on WhatsApp
          </a>
        </div>

        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Email</p>
          <ul className="mt-2 space-y-1.5">
            {SUPPORT_EMAILS.map((email) => (
              <li key={email}>
                <a href={`mailto:${email}`} className="break-all font-semibold text-ink hover:text-primary">
                  {email}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate">
            Include your order reference if your message is about an order.
          </p>
        </div>

        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Where we are</p>
          <ul className="mt-2 space-y-1.5 font-semibold text-ink">
            {LOCATIONS.map((place) => (
              <li key={place}>{place}</li>
            ))}
          </ul>
        </div>

        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Support hours</p>
          <p className="mt-2 font-semibold text-ink">{SUPPORT_HOURS}</p>
          <p className="mt-3 text-xs text-slate">The website takes orders 24/7.</p>
        </div>
      </div>

      <a href="/track" className="btn-secondary mt-6 w-full">
        Track an existing order
      </a>
    </div>
  );
}
