import AiTool from "../AiTool";
export default function Page() {
  return <AiTool title="Proposal Generator" description="A complete, client-ready business proposal in seconds." endpoint="/api/proposal"
    fields={[
      { name: "service", label: "Service you're proposing", placeholder: "What service are you proposing? e.g. monthly social media management", primary: true },
      { name: "client", label: "Client name", placeholder: "e.g. ABC Ltd" },
      { name: "sender", label: "Your business and experience", placeholder: "e.g. RanCel Media, 3 years, 20+ clients" },
      { name: "need", label: "Client's problem or goal", type: "textarea", placeholder: "e.g. few customers online, wants more sales from Instagram" },
      { name: "details", label: "What you'll deliver", type: "textarea", placeholder: "e.g. 3 posts a week, monthly report, ad management" },
      { name: "timeline", label: "Timeline", placeholder: "e.g. 3 months, start in January" },
      { name: "budget", label: "Price / budget", placeholder: "e.g. GH₵ 1,500 per month" },
    ]}
    examples={[
      { service: "Monthly social media management", client: "Kofi's Kitchen", need: "Few customers find them online; they want more orders from Instagram", details: "3 posts a week on Instagram and Facebook, monthly report", timeline: "3 months", budget: "GH₵ 1,500 per month" },
      { service: "Bulk data supply for office staff", client: "ABC Ltd", need: "Staff need reliable internet for remote work", details: "50 staff, 10GB each per month, delivered on the 1st", budget: "GH₵ 9,000 per month" },
    ]} />;
}
