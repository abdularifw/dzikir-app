import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { SettingsView } from "@/components/settings/settings-view";

export const metadata: Metadata = {
  title: "Pengaturan",
  description:
    "Kelola target harian pribadi, getaran, suara, tema, pengingat, serta backup dan restore data lokal.",
};

export default function SettingsPage() {
  return (
    <div>
      <PageHeader title="Pengaturan" />
      <SettingsView />
    </div>
  );
}
