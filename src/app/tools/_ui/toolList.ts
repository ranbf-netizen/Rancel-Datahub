import { FileText, MessageSquare, Sparkles, Hash, Building2, Package, FileSignature } from "lucide-react";

// The AI tools, in the order they appear in the sidebar and on the welcome screen.
export const TOOLS = [
  { href: "/tools/cv", title: "CV Assistant", desc: "A professional CV in seconds, ready as a PDF.", icon: FileText },
  { href: "/tools/advert", title: "WhatsApp Advert", desc: "A ready-to-post advert from a product and price.", icon: MessageSquare },
  { href: "/tools/business-name", title: "Business Names", desc: "Catchy, brandable name ideas.", icon: Sparkles },
  { href: "/tools/caption", title: "Captions", desc: "Social captions with emojis and hashtags.", icon: Hash },
  { href: "/tools/business-description", title: "Business Description", desc: "A polished description for your bio.", icon: Building2 },
  { href: "/tools/product-description", title: "Product Description", desc: "Copy that makes products sell.", icon: Package },
  { href: "/tools/proposal", title: "Proposals", desc: "Professional proposals in seconds.", icon: FileSignature },
];

export function toolFor(pathname: string | null) {
  return TOOLS.find((t) => pathname === t.href || pathname?.startsWith(t.href + "/")) || null;
}

// Events the workspace uses to talk to the open tool.
export const NEW_CHAT_EVENT = "ai-tools:new-chat";
export const CREDITS_EVENT = "ai-tools:credits";
