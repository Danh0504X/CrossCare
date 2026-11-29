import { randomUUID } from "node:crypto";
import type { TransactionStore } from "../../database/database.module";
import { OrderStatus, Role } from "../../database/models";

export function hasDeliveryRisk(
  order: {
    status: OrderStatus;
    estimatedDeliveryAt: Date | null;
    neededBy: Date | null;
  },
  now: number,
) {
  const eta = order.estimatedDeliveryAt?.getTime();
  const need = order.neededBy?.getTime();
  return (
    order.status !== OrderStatus.DELIVERED &&
    ((eta !== undefined && eta < now) ||
      (need !== undefined && (need < now || (eta !== undefined && eta > need))))
  );
}

// The caller holds the order write lock for the duration of this transaction.
export async function updateDeliveryAlert(
  tx: TransactionStore,
  id: string,
  now: number,
) {
  const order = await tx.order.findUniqueOrThrow({
    where: { id },
    select: {
      status: true,
      estimatedDeliveryAt: true,
      neededBy: true,
      delayAlertId: true,
      delayAlertActive: true,
      delayTicketId: true,
      supportId: true,
      customer: { select: { userId: true } },
    },
  });
  const active = hasDeliveryRisk(order, now);
  if (active === Boolean(order.delayAlertActive)) return;
  if (!active) {
    await tx.order.update({ where: { id }, data: { delayAlertActive: false } });
    return;
  }

  const ticket =
    order.delayTicketId &&
    (await tx.supportTicket.findFirst({
      where: {
        id: order.delayTicketId,
        orderId: id,
        status: { not: "RESOLVED" },
      },
      select: { id: true },
    }));
  if (ticket) {
    await tx.order.update({ where: { id }, data: { delayAlertActive: true } });
    return;
  }

  const delayAlertId = randomUUID();
  await tx.order.update({
    where: { id },
    // KPI_RES01 counts this order as needing a proactive update from this moment.
    data: {
      delayAlertId,
      delayAlertActive: true,
      delayAlertRaisedAt: new Date(),
      delayTicketId: null,
    },
  });
  const recipients = await tx.user.findMany({
    where: {
      isActive: true,
      OR: [
        { role: Role.MANAGER },
        { role: Role.SUPPORT_STAFF, id: order.supportId },
      ],
    },
    select: { id: true },
  });
  await tx.serviceNotification.createMany({
    data: [
      ...recipients.map(({ id: recipientId }) => ({
        orderId: id,
        recipientId,
        delayAlertId,
        text: "Đơn có nguy cơ giao trễ. Kiểm tra cảnh báo hỗ trợ.",
      })),
      {
        orderId: id,
        recipientId: order.customer.userId,
        proactive: true,
        text: "Đơn hàng có nguy cơ giao trễ. Bạn có thể theo dõi tiến độ trong mục Vận chuyển.",
      },
    ],
  });
}
