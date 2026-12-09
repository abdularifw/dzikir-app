import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { BackupRestoreView } from "@/components/settings/backup-restore-view";

export const metadata: Metadata = {
  title: "Backup & Restore",
  description: "Ekspor dan pulihkan data aktivitas dzikir lokal Anda dalam format JSON.",
};

export default function BackupPage() {
  return (
    <div>
      <PageHeader title="Backup & Restore" backHref="/settings" />
      <BackupRestoreView />
    </div>
  );
}
