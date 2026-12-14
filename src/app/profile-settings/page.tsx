import { redirect } from "next/navigation";

// Profile settings moved inside the dashboard layout so the sidebar
// stays visible. Keep this redirect for any old links/bookmarks.
export default function LegacyProfileSettingsPage() {
  redirect("/dashboard/profile-settings");
}
