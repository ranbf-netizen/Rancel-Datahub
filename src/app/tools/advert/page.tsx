import AiTool from "../AiTool";
export default function Page() {
  return <AiTool title="WhatsApp Advert Generator" description="Turn your product into a ready-to-post WhatsApp advert that sells." endpoint="/api/advert"
    fields={[
      { name: "product", label: "What are you selling?", placeholder: "What are you selling? Add what makes it good, e.g. 5GB MTN data, delivered in minutes", primary: true },
      { name: "price", label: "Price", placeholder: "e.g. GH₵ 22" },
      { name: "offer", label: "Offer or promo (optional)", placeholder: "e.g. Free delivery this week" },
      { name: "audience", label: "Who is it for?", placeholder: "e.g. students, busy mums, small shops" },
      { name: "contact", label: "How to order", placeholder: "e.g. WhatsApp 024 000 0000" },
      { name: "tone", label: "Tone", type: "select", options: ["Friendly & persuasive", "Urgent / limited offer", "Professional", "Fun & catchy"] },
      { name: "length", label: "Length", type: "select", options: ["Full advert", "Short (for Status)"] },
    ]}
    examples={[
      { product: "5GB MTN data bundle, delivered in minutes, works on any MTN number", price: "GH₵ 22", offer: "Buy 3, get 1GB free this weekend", audience: "Students", tone: "Urgent / limited offer" },
      { product: "Netflix premium screen for one month, HD, instant login", price: "GH₵ 45", audience: "Movie lovers", tone: "Fun & catchy" },
    ]} />;
}
