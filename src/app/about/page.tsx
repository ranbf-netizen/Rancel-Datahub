import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About us",
  description: "Learn about RanCel DataHub, a Ghanaian marketplace for mobile data, results checker PINs and digital services.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">About</p>
      <h1 className="mt-2 text-3xl font-bold">RanCel DataHub</h1>
      <p className="mt-4 text-slate">
        RanCel DataHub is a Ghanaian data marketplace built to make buying mobile data and exam
        results checker PINs simple, fast, and fair-priced — for MTN, Telecel, and AirtelTigo.
        No account required to buy, real reseller pricing for agents who want to build a business
        on top of it, and straightforward order tracking for everyone.
      </p>
      <p className="mt-4 text-slate">
        We're a small, focused operation — if something isn't working the way it should, reach out
        via WhatsApp and we'll sort it out directly.
      </p>
    </div>
  );
}
