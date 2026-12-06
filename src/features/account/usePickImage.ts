import * as ImagePicker from "expo-image-picker";
import { toast } from "@/components/ui/Toast";

/* Ask for library access (when needed) and return picked image assets */
export async function pickImages({ multiple = false, limit = 1, square = false } = {}) {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    toast.error("Allow photo access in Settings to upload images");
    return [];
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: multiple,
    selectionLimit: limit,
    allowsEditing: !multiple,
    aspect: square ? [1, 1] : undefined,
    quality: 0.8,
  });
  if (result.canceled) return [];
  return result.assets.map((a) => ({ uri: a.uri, mimeType: a.mimeType }));
}
