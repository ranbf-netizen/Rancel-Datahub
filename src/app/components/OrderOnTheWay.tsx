"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

// After-payment alert with an animated courier bird.
//
// "confirming" - payment is still being checked with Paystack
// "on_the_way" - payment confirmed, the order is being delivered
// "delivered"  - the order has arrived (or is ready on this page)
export type DeliveryStage = "confirming" | "on_the_way" | "delivered";

export function CourierBird({ stage, size = 132 }: { stage: DeliveryStage; size?: number }) {
  const flying = stage !== "delivered";
  return (
    <svg
      viewBox="0 0 160 140"
      width={size}
      height={(size * 140) / 160}
      role="img"
      aria-label={flying ? "A little courier bird flying your order over" : "The courier bird has dropped off your order"}
      className={`otw-bird ${flying ? "otw-flying" : "otw-landed"}`}
    >
      {/* Speed lines (only while flying) */}
      {flying && (
        <g className="otw-speed" stroke="#93C5FD" strokeWidth="4" strokeLinecap="round">
          <line x1="8" y1="48" x2="30" y2="48" />
          <line x1="2" y1="64" x2="22" y2="64" />
          <line x1="10" y1="80" x2="28" y2="80" />
        </g>
      )}

      {/* Ground shadow */}
      <ellipse className="otw-shadow" cx="88" cy="130" rx="34" ry="5" fill="#0F172A" opacity="0.1" />

      <g className="otw-body-wrap">
        {/* Tail feathers */}
        <path d="M46 70 L28 58 L34 74 L24 82 L46 82 Z" fill="#E5B800" />

        {/* Back wing (behind body) */}
        <path className="otw-wing-back" d="M70 58 C60 34 44 30 38 34 C46 44 52 56 66 66 Z" fill="#E5B800" />

        {/* Body */}
        <ellipse cx="86" cy="74" rx="40" ry="36" fill="#FCD116" />
        {/* Belly */}
        <ellipse cx="94" cy="86" rx="25" ry="20" fill="#FFF3B0" />

        {/* Courier cap */}
        <path d="M66 46 C68 28 104 24 112 44 Z" fill="#2563EB" />
        <path d="M108 42 C116 40 126 42 130 46 C122 48 114 48 108 46 Z" fill="#1D4ED8" />
        <circle cx="89" cy="33" r="4" fill="#FFFFFF" />

        {/* Eye */}
        <g className="otw-eye">
          <circle cx="104" cy="62" r="8" fill="#FFFFFF" />
          <circle cx="106" cy="62" r="4.5" fill="#0F172A" />
          <circle cx="107.5" cy="60.5" r="1.6" fill="#FFFFFF" />
        </g>
        {/* Cheek */}
        <circle cx="110" cy="77" r="5" fill="#FB923C" opacity="0.45" />

        {/* Beak */}
        <path d="M120 66 L136 71 L120 77 Z" fill="#F97316" />
        <path d="M120 71 L136 71 L120 77 Z" fill="#EA580C" />

        {/* Feet holding the parcel */}
        <g stroke="#F97316" strokeWidth="3.5" strokeLinecap="round">
          <line x1="78" y1="106" x2="76" y2="114" />
          <line x1="94" y1="106" x2="96" y2="114" />
        </g>

        {/* Front wing */}
        <path className="otw-wing" d="M78 70 C64 52 46 50 40 56 C50 62 56 78 76 84 Z" fill="#F5C400" stroke="#E5B800" strokeWidth="2" />
      </g>

      {/* Parcel: carried while flying, set down once delivered */}
      <g className="otw-parcel">
        <rect x="68" y="110" width="38" height="22" rx="4" fill="#C2884B" />
        <rect x="68" y="110" width="38" height="6" rx="3" fill="#A66F37" />
        <rect x="84" y="110" width="6" height="22" fill="#E9C48F" />
        {stage === "delivered" && (
          <g>
            <circle cx="118" cy="112" r="11" fill="#16A34A" />
            <path d="M112.5 112 L116.5 116 L124 108" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </g>

      {/* Sparkles when delivered */}
      {stage === "delivered" && (
        <g className="otw-sparkles" fill="#FCD116">
          <path d="M30 30 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3 Z" />
          <path d="M140 22 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 Z" />
          <path d="M146 100 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 Z" fill="#93C5FD" />
        </g>
      )}
    </svg>
  );
}

export default function OrderOnTheWay({
  open,
  stage,
  title,
  message,
  detail,
  onClose,
}: {
  open: boolean;
  stage: DeliveryStage;
  title?: string;
  message?: React.ReactNode;
  detail?: React.ReactNode;
  onClose: () => void;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    buttonRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const heading =
    title ??
    (stage === "confirming"
      ? "Confirming your payment…"
      : stage === "on_the_way"
      ? "Your order is on the way!"
      : "Delivered!");

  const body =
    message ??
    (stage === "confirming"
      ? "Hold on a few seconds while we confirm your payment."
      : stage === "on_the_way"
      ? "Payment confirmed. Please wait a moment while we deliver your order. Most orders arrive within a few minutes."
      : "Your order has arrived. Thank you for buying from RanCel DataHub!");

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/40 p-3 backdrop-blur-[2px] sm:items-center sm:p-6 otw-fade"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="otw-title"
        aria-live="polite"
        onClick={(e) => e.stopPropagation()}
        className="otw-pop relative w-full max-w-sm overflow-hidden rounded-3xl border border-ink/10 bg-white px-6 pb-6 pt-5 text-center shadow-[0_24px_60px_-12px_rgba(15,23,42,0.35)]"
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 rounded-full p-1.5 text-slate transition-colors hover:bg-mist hover:text-ink"
        >
          <X size={18} />
        </button>

        <div
          className={`mx-auto flex h-36 w-full items-center justify-center rounded-2xl ${
            stage === "delivered" ? "bg-gradient-to-b from-[#DCFCE7] to-white" : "bg-gradient-to-b from-[#DBEAFE] to-white"
          }`}
        >
          <CourierBird stage={stage} />
        </div>

        <h2 id="otw-title" className="mt-4 text-xl font-bold text-ink">{heading}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate">{body}</p>
        {detail && <div className="mt-3 rounded-xl bg-mist px-3 py-2 text-sm font-medium text-ink">{detail}</div>}

        {stage !== "delivered" && (
          <div className="mt-4">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-mist">
              <div className="otw-progress h-full w-1/3 rounded-full bg-primary" />
            </div>
            <p className="mt-2 text-xs text-slate">This updates by itself. You can close it and keep browsing.</p>
          </div>
        )}

        <button ref={buttonRef} onClick={onClose} className="btn-primary mt-5 w-full">
          {stage === "delivered" ? "Done" : "Okay, I’ll wait"}
        </button>
      </div>
    </div>
  );
}
