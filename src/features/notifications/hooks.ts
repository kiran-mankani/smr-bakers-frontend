import { useInfiniteQuery, useMutation } from "@tanstack/react-query";
import { queryClient, queryKeys } from "@/api/queryClient";
import { useIsAuthenticated } from "@/store/authStore";
import { notificationsApi } from "./api";

export const useNotifications = () => {
  const isAuthed = useIsAuthenticated();
  return useInfiniteQuery({
    queryKey: queryKeys.notifications,
    queryFn: ({ pageParam }) => notificationsApi.list(pageParam),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.pagination.page < last.pagination.pages ? last.pagination.page + 1 : undefined),
    enabled: isAuthed,
    refetchInterval: 60_000,
  });
};

export const useUnreadCount = () => useNotifications().data?.pages[0]?.unreadCount ?? 0;

const refresh = () => queryClient.invalidateQueries({ queryKey: queryKeys.notifications });

export const useMarkNotificationRead = () => useMutation({ mutationFn: notificationsApi.markRead, onSuccess: refresh });
export const useMarkAllNotificationsRead = () => useMutation({ mutationFn: notificationsApi.markAllRead, onSuccess: refresh });
export const useDeleteNotification = () => useMutation({ mutationFn: notificationsApi.remove, onSuccess: refresh });
