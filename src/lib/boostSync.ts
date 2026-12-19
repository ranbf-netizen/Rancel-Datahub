import { prisma } from "@/lib/db";
import { getBoostOrderStatus } from "@/lib/smm";

// Panel statuses that are final, so the order is never polled again.
const FINAL = ["completed", "canceled", "cancelled", "refunded", "failed"];

function isFinal(status: string | null | undefined) {
  const s = (status || "").toLowerCase();
  return FINAL.some((d) => s.startsWith(d));
}

/**
 * Refresh panel status for paid boost orders that are not finished yet.
 *
 * Finished orders are filtered out before the limit is applied. Before, the
 * newest N orders were loaded and finished ones skipped afterwards, so once N
 * newer orders existed an older "In progress" order was never checked again.
 */
export async function syncBoostStatuses(limit: number) {
  const candidates = await prisma.boostOrder.findMany({
    where: { paymentStatus: "PAID", panelOrderId: { not: null } },
    orderBy: { createdAt: "desc" },
    select: { id: true, panelOrderId: true, panelStatus: true },
  });
  const open = candidates.filter((o) => !isFinal(o.panelStatus)).slice(0, limit);

  let updated = 0;
  for (const o of open) {
    try {
      const s = await getBoostOrderStatus(o.panelOrderId!);
      const next = s.status ? s.status.charAt(0).toUpperCase() + s.status.slice(1) : o.panelStatus;
      if (next && next !== o.panelStatus) {
        await prisma.boostOrder.update({ where: { id: o.id }, data: { panelStatus: next } });
        updated++;
      }
    } catch {
      // Leave as-is; try again next run.
    }
  }
  return { checked: open.length, updated };
}
