// One place that turns a shop product's delivery settings into a short label,
// so the shop grid, the product page and agent stores always say the same thing.

export type DeliveryInfo = {
  productType?: string | null;
  deliveryType?: string | null;
  instantDelivery?: boolean | null;
  deliveryEstimate?: string | null;
};

const MANUAL_TYPES = ["MANUAL", "MANUAL_FULFILMENT", "MANUAL_FULFILLMENT"];

export function isManualDelivery(p: DeliveryInfo): boolean {
  return p.productType === "BOOSTING" || MANUAL_TYPES.includes(p.deliveryType || "");
}

export function isInstantDelivery(p: DeliveryInfo): boolean {
  if (p.instantDelivery) return true;
  return /^\s*instant/i.test(p.deliveryEstimate || "");
}

/** Short label for the golden delivery tag, e.g. "Instant delivery" or "5-10 mins delivery". */
export function deliveryTagLabel(p: DeliveryInfo): string | null {
  if (isInstantDelivery(p)) return "Instant delivery";
  const estimate = (p.deliveryEstimate || "").trim();
  if (estimate) return /deliver/i.test(estimate) ? estimate : `${estimate} delivery`;
  if (isManualDelivery(p)) return "Delivered by our team";
  return null;
}

/** How the buyer receives the product, in plain words. */
export function receiveLabel(p: DeliveryInfo): string {
  if (isManualDelivery(p)) return "Sent to you by our team";
  switch (p.deliveryType) {
    case "GMAIL_LATEST":
    case "INBOUND_CODE":
      return "Code shown on screen";
    case "LINK":
      return "Access link";
    case "REVEAL":
      return "Details shown on screen";
    default:
      return "Download";
  }
}

/** Delivery time for the product page table, e.g. "Instant" or "5-10 mins". */
export function deliveryTimeLabel(p: DeliveryInfo): string {
  if (isInstantDelivery(p)) return "Instant";
  const estimate = (p.deliveryEstimate || "").trim();
  if (estimate) return estimate;
  return isManualDelivery(p) ? "After our team processes it" : "Right after payment";
}
