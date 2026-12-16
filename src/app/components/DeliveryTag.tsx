import { Zap, Clock, UserCheck } from "lucide-react";
import { deliveryTagLabel, isInstantDelivery, isManualDelivery, type DeliveryInfo } from "@/lib/productDelivery";

// Golden pill that shows how fast a shop product is delivered.
export default function DeliveryTag({ product, className = "" }: { product: DeliveryInfo; className?: string }) {
  const label = deliveryTagLabel(product);
  if (!label) return null;
  const Icon = isInstantDelivery(product) ? Zap : isManualDelivery(product) && !product.deliveryEstimate ? UserCheck : Clock;
  return (
    <span
      className={`inline-flex max-w-full items-start gap-1 rounded-2xl border border-[#E8C35A] bg-gradient-to-r from-[#FFF4CC] to-[#FCE39A] px-2.5 py-0.5 text-[11px] font-semibold leading-[1.35] text-[#7A5600] shadow-[0_1px_0_rgba(255,255,255,0.6)_inset] ${className}`}
    >
      <Icon size={12} className="mt-[1px] shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
