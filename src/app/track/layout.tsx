import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Check the status of your data, PIN or shop order with your reference or phone number.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
