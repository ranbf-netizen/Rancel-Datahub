import type { Metadata } from "next";
import ShopAssistant from "../components/ShopAssistant";

export const metadata: Metadata = {
  title: "Shop",
  description: "Digital products and social media boosting, delivered fast.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <ShopAssistant />
    </>
  );
}
