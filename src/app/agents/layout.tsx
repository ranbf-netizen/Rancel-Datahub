import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Become an agent",
  description: "Resell data bundles at agent prices and earn with your own store link.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
