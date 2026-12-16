import type { Metadata } from "next";
import Link from "next/link";
import { LOCATIONS, SUPPORT_EMAILS, SUPPORT_HOURS, SUPPORT_WHATSAPP } from "@/lib/contact";

export const metadata: Metadata = {
  title: "About us",
  description:
    "RanCel DataHub is a Ghanaian digital services platform based in Obuasi and Accra: data bundles, results checker PINs, digital products, AI tools and an agent program.",
};

const services = [
  { title: "Data bundles", text: "MTN, Telecel and AirtelTigo bundles, sent straight to the number you enter." },
  { title: "Results checker PINs", text: "WAEC and BECE checker vouchers, shown on screen as soon as payment is confirmed." },
  { title: "Digital products", text: "Subscriptions, templates, guides and social media boosting from our Digital Shop." },
  { title: "AI tools", text: "Help writing CVs, WhatsApp adverts, captions, business names and proposals." },
  { title: "Agent program", text: "Resellers get their own store link, set their own prices and earn on every sale." },
  { title: "AFA registration", text: "Register for MTN AFA and follow the status of your application online." },
];

const promises = [
  { title: "Clear prices", text: "You see the full price in Ghana cedis (GH₵) before you pay. No hidden charges." },
  { title: "Secure payments", text: "Payments are processed by Paystack. We never see or store your card or Mobile Money PIN." },
  { title: "Order tracking", text: "Every order gets a reference you can check any time on our Track page." },
  { title: "Real people to help", text: "If something goes wrong, our team answers on WhatsApp and email." },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <p className="text-sm font-semibold text-primary">About us</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">RanCel DataHub</h1>
      <p className="mt-4 text-lg text-slate">
        RanCel DataHub is a Ghanaian digital services platform with a team in Obuasi and Accra. We
        make it simple to buy mobile data, exam results checker PINs and digital products online,
        at fair prices, from one place.
      </p>
      <p className="mt-4 text-slate">
        You don&apos;t need an account to buy. Pick what you need, pay with Mobile Money or card,
        and your order is processed straight away. For people who want to build a business, our
        agent program gives resellers their own store and their own prices.
      </p>

      <h2 className="mt-12 text-xl font-bold">What we offer</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {services.map((s) => (
          <div key={s.title} className="card !p-5">
            <p className="font-semibold text-ink">{s.title}</p>
            <p className="mt-1 text-sm text-slate">{s.text}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-12 text-xl font-bold">Our promise to customers</h2>
      <ul className="mt-4 space-y-3">
        {promises.map((p) => (
          <li key={p.title} className="flex gap-3">
            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
            <p className="text-slate">
              <span className="font-semibold text-ink">{p.title}.</span> {p.text}
            </p>
          </li>
        ))}
      </ul>

      <div className="card mt-12">
        <h2 className="text-xl font-bold">Talk to us</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-[1fr_auto_1fr] sm:gap-8">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-ink/50">Locations</dt>
            <dd className="mt-1 text-ink">{LOCATIONS.join(" · ")}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-ink/50">Email</dt>
            {SUPPORT_EMAILS.map((email) => (
              <dd key={email} className="mt-1 break-all sm:break-normal">
                <a href={`mailto:${email}`} className="text-ink hover:text-primary">{email}</a>
              </dd>
            ))}
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-ink/50">Hours</dt>
            <dd className="mt-1 text-ink">{SUPPORT_HOURS}</dd>
          </div>
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={`https://wa.me/${SUPPORT_WHATSAPP}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary !bg-[#25D366] hover:!bg-[#1ebe57]"
          >
            Chat on WhatsApp
          </a>
          <Link href="/contact" className="btn-secondary">All contact options</Link>
        </div>
      </div>
    </div>
  );
}
