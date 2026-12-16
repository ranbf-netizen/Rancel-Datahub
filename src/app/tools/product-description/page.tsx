import AiTool from "../AiTool";
export default function Page() {
  return <AiTool title="Product Description Generator" description="Turn product details into copy that sells." endpoint="/api/product-description"
    fields={[
      { name: "features", label: "Key features / details", type: "textarea", placeholder: "Describe the product's features, e.g. waterproof, leather strap", primary: true },
      { name: "product", label: "Product name", placeholder: "e.g. Classic wristwatch", required: true },
      { name: "tone", label: "Tone", type: "select", options: ["Persuasive", "Luxury", "Fun & catchy", "Simple & clear"] },
    ]}
    examples={[
      { features: "Waterproof, genuine leather strap, gold finish, 2-year warranty", product: "Classic wristwatch", tone: "Luxury" },
      { features: "Fast charging, 20,000mAh, charges 2 phones at once", product: "Power bank" },
    ]} />;
}
