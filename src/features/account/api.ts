import { Platform } from "react-native";
import { api } from "@/api/client";
import type { Address, AddressInput, User } from "@/types/api";

export interface ProfileInput {
  name?: string;
  phone?: string;
  gender?: User["profile"]["gender"];
  bio?: string;
  language?: "en" | "ur";
  notificationPreferences?: Partial<User["notificationPreferences"]>;
}

/* Build a multipart file part from an image-picker URI */
export const filePart = async (uri: string, name: string, mimeType?: string | null) => {
  const type = mimeType || (uri.endsWith(".png") ? "image/png" : "image/jpeg");
  if (Platform.OS === "web") {
    const blob = await (await fetch(uri)).blob();
    return blob as unknown as Blob;
  }
  // React Native's FormData accepts { uri, name, type }
  return { uri, name, type } as unknown as Blob;
};

export const accountApi = {
  me: () => api.get<User>("/users/me"),
  updateProfile: (body: ProfileInput) => api.put<User>("/users/profile", body),
  changePassword: (body: { oldPassword: string; newPassword: string }) =>
    api.put<{ message: string }>("/users/change-password", body),
  deleteAccount: (body: { password?: string; confirmation: string }) =>
    api.delete<{ message: string }>("/users/me", { data: body }),
  uploadAvatar: async (uri: string, mimeType?: string | null) => {
    const form = new FormData();
    form.append("avatar", await filePart(uri, "avatar.jpg", mimeType));
    return api.post<User>("/users/avatar", form, { headers: { "Content-Type": "multipart/form-data" } });
  },

  addresses: () => api.get<Address[]>("/users/addresses"),
  addAddress: (body: AddressInput) => api.post<Address[]>("/users/addresses", body),
  updateAddress: (id: string, body: Partial<AddressInput>) => api.put<Address[]>(`/users/addresses/${id}`, body),
  deleteAddress: (id: string) => api.delete<Address[]>(`/users/addresses/${id}`),
  setDefaultAddress: (id: string) => api.patch<Address[]>(`/users/addresses/${id}/default`),

  registerDevice: (token: string, platform: "android" | "ios" | "web") =>
    api.post<{ message: string }>("/users/devices", { token, platform }),
};
