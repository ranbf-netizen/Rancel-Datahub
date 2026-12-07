import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Updates",
  description: "The latest news and service updates from RanCel DataHub.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
