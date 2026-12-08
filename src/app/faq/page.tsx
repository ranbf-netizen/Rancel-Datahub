import type { Metadata } from "next";
import FAQAccordion from "../components/FAQAccordion";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers to common questions about buying data, results checker PINs and tracking orders on RanCel DataHub.",
};

export default function FAQPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-10 sm:py-14">
      <p className="eyebrow">FAQ</p>
      <h1 className="page-title">Frequently asked questions</h1>
      <div className="mt-6">
        <FAQAccordion />
      </div>
    </div>
  );
}
