import { apiGet, apiPost } from "./client";
import type { ReservedNotification } from "./types";

export function getReservedNotifications() {
  return apiGet<ReservedNotification[]>("/notification");
}

export function cancelNotifications(notifications: ReservedNotification[]) {
  return apiPost<void>(
    "/notification/cancel",
    notifications.map(({ ticketId, artistId }) => ({ ticketId, artistId })),
  );
}
