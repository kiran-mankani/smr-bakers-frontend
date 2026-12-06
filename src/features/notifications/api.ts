import { api } from "@/api/client";
import type { AppNotification, NotificationList } from "@/types/api";

export const notificationsApi = {
  list: (page = 1, unread?: boolean) =>
    api.get<NotificationList>("/notifications", { params: { page, limit: 20, ...(unread && { unread: true }) } }),
  markRead: (id: string) => api.patch<AppNotification>(`/notifications/${id}/read`),
  markAllRead: () => api.patch<{ updated: number }>("/notifications/read-all"),
  remove: (id: string) => api.delete<{ message: string }>(`/notifications/${id}`),
};
