import type { TransactionStore } from "../../database/database.module";
import { Role } from "../../database/models";

export async function notifyStaff(
  tx: TransactionStore,
  options: {
    actorId: string;
    managers?: boolean;
    supportId?: string | null;
    logisticsId?: string | null;
    notice: {
      orderId?: string | null;
      ticketId?: string;
      incidentId?: string;
      shipmentLink?: boolean;
      text: string;
    };
  },
) {
  const roles = [
    ...(options.managers ? [{ role: Role.MANAGER }] : []),
    ...(options.supportId
      ? [{ role: Role.SUPPORT_STAFF, id: options.supportId }]
      : []),
    ...(options.logisticsId
      ? [{ role: Role.LOGISTICS_PARTNER, id: options.logisticsId }]
      : []),
  ];
  if (!roles.length) return;
  const recipients = await tx.user.findMany({
    where: { id: { not: options.actorId }, isActive: true, OR: roles },
    select: { id: true },
  });
  if (recipients.length)
    await tx.serviceNotification.createMany({
      data: recipients.map(({ id: recipientId }) => ({
        recipientId,
        ...options.notice,
      })),
    });
}
