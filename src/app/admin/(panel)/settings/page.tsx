import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { SettingsForm } from "@/components/admin/settings-form";
import { PageHeader } from "../page-header";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireAdmin();
  const settings = await getSettings();
  return (
    <>
      <PageHeader
        title="Settings"
        description="Your business name and contact details. They appear in the header, footer, contact page and WhatsApp buttons. Leave a field empty to hide it."
      />
      <SettingsForm settings={settings} />
    </>
  );
}
