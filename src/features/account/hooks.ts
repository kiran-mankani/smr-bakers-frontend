import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient, queryKeys } from "@/api/queryClient";
import { secureStorage, STORAGE_KEYS } from "@/utils/storage";
import { useAuthStore, useIsAuthenticated } from "@/store/authStore";
import type { Address, AddressInput, User } from "@/types/api";
import { accountApi, type ProfileInput } from "./api";

const syncUser = (user: User) => useAuthStore.getState().setUser(user);

export const useUpdateProfile = () =>
  useMutation({ mutationFn: (body: ProfileInput) => accountApi.updateProfile(body), onSuccess: syncUser });

export const useUploadAvatar = () =>
  useMutation({
    mutationFn: ({ uri, mimeType }: { uri: string; mimeType?: string | null }) => accountApi.uploadAvatar(uri, mimeType),
    onSuccess: syncUser,
  });

export const useChangePassword = () => useMutation({ mutationFn: accountApi.changePassword });

/* The server has already revoked every session, so only local state is cleared */
export const useDeleteAccount = () =>
  useMutation({
    mutationFn: accountApi.deleteAccount,
    onSuccess: async () => {
      await secureStorage.remove(STORAGE_KEYS.pushToken);
      await useAuthStore.getState().clearSession();
      queryClient.clear();
    },
  });

/* ============================ Addresses ============================ */

export const useAddresses = () => {
  const isAuthed = useIsAuthenticated();
  return useQuery({ queryKey: queryKeys.addresses, queryFn: accountApi.addresses, enabled: isAuthed });
};

const setAddresses = (list: Address[]) => {
  queryClient.setQueryData(queryKeys.addresses, list);
  const user = useAuthStore.getState().user;
  if (user) syncUser({ ...user, addresses: list });
};

export const useSaveAddress = () =>
  useMutation({
    mutationFn: ({ id, body }: { id?: string; body: AddressInput }) =>
      id ? accountApi.updateAddress(id, body) : accountApi.addAddress(body),
    onSuccess: setAddresses,
  });

export const useDeleteAddress = () =>
  useMutation({ mutationFn: (id: string) => accountApi.deleteAddress(id), onSuccess: setAddresses });

export const useSetDefaultAddress = () =>
  useMutation({ mutationFn: (id: string) => accountApi.setDefaultAddress(id), onSuccess: setAddresses });
