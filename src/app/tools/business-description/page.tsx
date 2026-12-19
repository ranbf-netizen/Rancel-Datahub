import AiTool from "../AiTool";
export default function Page() {
  return <AiTool title="Business Description Generator" description="A polished description for your bio, website or profile." endpoint="/api/business-description"
    fields={[
      { name: "offerings", label: "What do you offer?", type: "textarea", placeholder: "What does your business offer? e.g. cheap data bundles, airtime and results checkers", primary: true },
      { name: "business", label: "Business name", placeholder: "e.g. RanCel DataHub", required: true },
      { name: "usp", label: "What makes you different?", placeholder: "e.g. instant delivery, lowest prices, 24/7 support" },
      { name: "audience", label: "Ideal customers", placeholder: "e.g. students and small businesses" },
      { name: "location", label: "Location", placeholder: "e.g. Obuasi and Accra" },
      { name: "length", label: "Where will you use it?", type: "select", options: ["Website About (~150 words)", "Short bio (~50 words)", "Full company profile (~300 words)"] },
      { name: "tone", label: "Tone", type: "select", options: ["Professional", "Friendly", "Premium / luxury", "Bold & energetic"] },
    ]}
    examples={[
      { offerings: "Cheap data bundles, results checker PINs and digital subscriptions", business: "Data hub", usp: "Instant delivery and 24/7 WhatsApp support", audience: "Students and young workers" },
      { offerings: "Braiding, wig installs and nail care", business: "Hair salon", usp: "Home service available", location: "East Legon, Accra", tone: "Friendly", length: "Short bio (~50 words)" },
    ]} />;
}
