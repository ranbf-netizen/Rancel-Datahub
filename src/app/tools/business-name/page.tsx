import AiTool from "../AiTool";
export default function Page() {
  return <AiTool title="Business Name Generator" description="Catchy, brandable name ideas, with taglines and top picks." endpoint="/api/business-name"
    fields={[
      { name: "industry", label: "What's the business?", placeholder: "Describe your business, e.g. data & airtime reseller for students", primary: true },
      { name: "audience", label: "Customers and location", placeholder: "e.g. young people in Kumasi" },
      { name: "keywords", label: "Words or ideas to include (optional)", placeholder: "e.g. fast, connect, gold" },
      { name: "style", label: "Style", type: "select", options: ["Modern", "Professional", "Fun & catchy", "Premium / luxury"] },
      { name: "nameLength", label: "Name length", type: "select", options: ["Any", "One word", "Two words"] },
      { name: "flavour", label: "Language", type: "select", options: ["English", "Mix in Twi or local words", "Any"] },
    ]}
    examples={[
      { industry: "Data and airtime reseller", audience: "Students in Kumasi", keywords: "fast, connect" },
      { industry: "Home-made pastries and small chops for parties", audience: "Families in Accra", style: "Fun & catchy", flavour: "Mix in Twi or local words" },
    ]} />;
}
