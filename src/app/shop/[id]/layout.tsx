import type { Metadata } from "next";
import { prisma } from "@/lib/db";

// Gives each product page its own title and share preview (WhatsApp, Facebook, etc.)
// instead of the generic "Shop" title.
export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  try {
    const p = await prisma.digitalProduct.findFirst({
      where: { id: params.id, active: true },
      select: { title: true, description: true, price: true, coverUrl: true },
    });
    if (!p) return { title: "Product not found" };
    const title = `${p.title} – GH₵ ${p.price.toFixed(2)}`;
    const description =
      (p.description || "").trim().slice(0, 155) ||
      `Buy ${p.title} from RanCel DataHub. Pay with Mobile Money or card.`;
    return {
      title,
      description,
      openGraph: { title, description, ...(p.coverUrl ? { images: [{ url: p.coverUrl }] } : {}) },
      twitter: { card: p.coverUrl ? "summary_large_image" : "summary", title, description },
    };
  } catch {
    return { title: "Shop" };
  }
}

export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return children;
}
