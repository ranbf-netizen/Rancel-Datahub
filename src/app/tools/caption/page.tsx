import AiTool from "../AiTool";
export default function Page() {
  return <AiTool title="Social Media Caption Generator" description="Five ready-to-post captions, each with a different angle." endpoint="/api/caption"
    fields={[
      { name: "topic", label: "What's the post about?", type: "textarea", placeholder: "What's the post about? e.g. weekend promo: 20% off all MTN bundles", primary: true },
      { name: "platform", label: "Platform", type: "select", options: ["Instagram", "Facebook", "TikTok", "WhatsApp Status", "X (Twitter)"] },
      { name: "goal", label: "Goal", type: "select", options: ["Get likes & shares", "Get orders", "Announce something", "Teach or inform"] },
      { name: "tone", label: "Tone", type: "select", options: ["Engaging", "Professional", "Funny", "Inspirational"] },
      { name: "hashtags", label: "Hashtags", type: "select", options: ["A few", "Many", "None"] },
      { name: "cta", label: "Call to action (optional)", placeholder: "e.g. DM to order, link in bio" },
    ]}
    examples={[
      { topic: "Weekend promo: 20% off all MTN data bundles", platform: "WhatsApp Status", goal: "Get orders", cta: "Order on WhatsApp 024 000 0000" },
      { topic: "Our new shop opens in Accra this Saturday", platform: "Instagram", goal: "Announce something", tone: "Inspirational" },
    ]} />;
}
