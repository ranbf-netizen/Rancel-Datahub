import { Zap, Clock, UserCheck } from "lucide-react";
import { deliveryTagLabel, isInstantDelivery, isManualDelivery, type DeliveryInfo } from "@/lib/productDelivery";

// Blue (brand colour) pill that shows how fast a shop product is delivered.
export default function DeliveryTag({ product, className = "" }: { product: DeliveryInfo; className?: string }) {
  const label = deliveryTagLabel(product);
  if (!label) return null;
  const Icon = isInstantDelivery(product) ? Zap : isManualDelivery(product) && !product.deliveryEstimate ? UserCheck : Clock;
  return (
    <span
      className={`inline-flex max-w-full items-start gap-1 rounded-2xl border border-primary/20 bg-primary/[0.08] px-2.5 py-0.5 text-[11px] font-semibold leading-[1.35] text-primary ${className}`}
    >
      <Icon size={12} className="mt-[1px] shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
