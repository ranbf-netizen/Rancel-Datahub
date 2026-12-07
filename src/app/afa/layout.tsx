import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AFA registration",
  description: "Register for AFA quickly and track your status.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
