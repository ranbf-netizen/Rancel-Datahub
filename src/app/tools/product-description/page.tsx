import AiTool from "../AiTool";
export default function Page() {
  return <AiTool title="Product Description Generator" description="Turn product details into copy that sells." endpoint="/api/product-description"
    fields={[
      { name: "features", label: "Key features and details", type: "textarea", placeholder: "Describe the product: features, size, material, what's in the box...", primary: true },
      { name: "product", label: "Product name", placeholder: "e.g. Classic wristwatch", required: true },
      { name: "price", label: "Price (optional)", placeholder: "e.g. GH₵ 250" },
      { name: "audience", label: "Who is it for?", placeholder: "e.g. working men, gift buyers" },
      { name: "platform", label: "Where will you post it?", type: "select", options: ["Online store", "Instagram", "WhatsApp", "Jiji / Tonaton"] },
      { name: "tone", label: "Tone", type: "select", options: ["Persuasive", "Luxury", "Fun & catchy", "Simple & clear"] },
    ]}
    examples={[
      { features: "Waterproof, genuine leather strap, gold finish, 2-year warranty", product: "Classic wristwatch", price: "GH₵ 250", audience: "Working men and gift buyers", tone: "Luxury" },
      { features: "20,000mAh, fast charging, charges 2 phones at once, LED battery display", product: "Power bank", platform: "WhatsApp" },
    ]} />;
}
