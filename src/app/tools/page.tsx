import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { TOOLS } from "./_ui/toolList";

export const metadata: Metadata = {
  title: "AI tools",
  description: "Generate CVs, adverts, captions, proposals and more with AI. Start with 5 free credits.",
};

export default function ToolsPage() {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-center px-4 py-10 sm:px-6">
        <div className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-[#7C3AED] text-white shadow-lg shadow-primary/20">
            <Sparkles size={26} aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">What would you like to create?</h1>
          <p className="mt-2 text-slate">Pick a tool and chat with AI to write it for you. New accounts get 5 free credits.</p>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          {TOOLS.map((t) => {
            const Icon = t.icon;
            return (
              <Link
                key={t.href}
                href={t.href}
                className="group flex items-start gap-3 rounded-2xl border border-ink/10 p-4 transition-colors hover:border-ink/20 hover:bg-mist"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  <Icon size={19} aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-semibold text-ink">{t.title}</span>
                  <span className="mt-0.5 block text-sm text-slate">{t.desc}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
