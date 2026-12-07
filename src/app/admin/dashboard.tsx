import { Redirect } from "expo-router";

/* The dashboard lives at /admin. This catches typed or bookmarked
   /admin/dashboard links and sends them there instead of a 404. */
export default function AdminDashboardRedirect() {
  return <Redirect href="/admin" />;
}
