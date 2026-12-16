import AiTool from "../AiTool";
export default function Page() {
  return <AiTool title="Business Name Generator" description="Catchy, brandable name ideas for your business." endpoint="/api/business-name"
    fields={[
      { name: "industry", label: "What's the business?", placeholder: "Describe your business, e.g. data & airtime reseller", primary: true },
      { name: "keywords", label: "Keywords to include (optional)", placeholder: "e.g. fast, data" },
      { name: "style", label: "Style", type: "select", options: ["Modern", "Professional", "Fun & catchy", "Premium / luxury"] },
    ]}
    examples={[
      { industry: "Data and airtime reseller in Kumasi", keywords: "fast, connect" },
      { industry: "Home-made pastries and small chops", style: "Fun & catchy" },
    ]} />;
}
