"use client";

import { LogOut } from "lucide-react";

export default function LogoutButton({ className = "" }: { className?: string }) {
  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST", cache: "no-store" });
    } finally {
      window.location.replace("/?loggedout=" + Date.now());
    }
  }

  return (
    <button
      onClick={handleLogout}
      className={className || "inline-flex items-center gap-1.5 text-sm text-ink/65 transition-colors hover:text-ink"}
    >
      <LogOut size={15} /> Log out
    </button>
  );
}
