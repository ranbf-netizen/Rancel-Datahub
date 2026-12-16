import AiTool from "../AiTool";
export default function Page() {
  return <AiTool title="Business Description Generator" description="A polished description for your website or bio." endpoint="/api/business-description"
    fields={[
      { name: "offerings", label: "What do you offer?", type: "textarea", placeholder: "What does your business offer? e.g. data bundles, airtime, results checkers", primary: true },
      { name: "business", label: "Business name or type", placeholder: "e.g. RanCel DataHub", required: true },
      { name: "tone", label: "Tone", type: "select", options: ["Professional", "Friendly", "Premium / luxury", "Bold & energetic"] },
    ]}
    examples={[
      { offerings: "Cheap data bundles, results checker PINs and digital subscriptions, delivered instantly", business: "Data hub" },
      { offerings: "Braiding, wig installs and nail care for busy women", business: "Hair salon", tone: "Friendly" },
    ]} />;
}
