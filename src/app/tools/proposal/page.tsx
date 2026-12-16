import AiTool from "../AiTool";
export default function Page() {
  return <AiTool title="Proposal Generator" description="Professional business proposals in seconds." endpoint="/api/proposal"
    fields={[
      { name: "service", label: "Service you're proposing", placeholder: "What service are you proposing? e.g. website design", primary: true },
      { name: "client", label: "Client name (optional)", placeholder: "e.g. ABC Ltd" },
      { name: "details", label: "Any extra details (optional)", type: "textarea" },
    ]}
    examples={[
      { service: "Monthly social media management", client: "Kofi's Kitchen", details: "3 posts a week, Instagram and Facebook" },
      { service: "Bulk data supply for office staff", client: "ABC Ltd", details: "50 staff, 10GB each per month" },
    ]} />;
}
