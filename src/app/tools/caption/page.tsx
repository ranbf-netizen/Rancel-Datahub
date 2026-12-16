import AiTool from "../AiTool";
export default function Page() {
  return <AiTool title="Social Media Caption Generator" description="Captions with emojis and hashtags." endpoint="/api/caption"
    fields={[
      { name: "topic", label: "What's the post about?", type: "textarea", placeholder: "What's the post about? e.g. weekend data promo", primary: true },
      { name: "platform", label: "Platform", type: "select", options: ["Instagram", "Facebook", "TikTok", "WhatsApp Status", "X (Twitter)"] },
      { name: "tone", label: "Tone", type: "select", options: ["Engaging", "Professional", "Funny", "Inspirational"] },
    ]}
    examples={[
      { topic: "Weekend promo: 20% off all MTN data bundles", platform: "WhatsApp Status" },
      { topic: "Our new shop opening in Accra this Saturday", platform: "Instagram", tone: "Inspirational" },
    ]} />;
}
