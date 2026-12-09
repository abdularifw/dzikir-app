import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { StatisticsView } from "@/components/statistics/statistics-view";

export const metadata: Metadata = {
  title: "Pencapaian & Riwayat",
  description:
    "Pantau statistik dzikir harian, mingguan, bulanan, kalender aktivitas, dan riwayat dzikir lokal Anda.",
};

export default function StatisticsPage() {
  return (
    <div>
      <PageHeader title="Pencapaian" />
      <StatisticsView />
    </div>
  );
}
