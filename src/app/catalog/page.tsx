import type { Metadata } from "next";
import { CatalogView } from "@/components/catalog/catalog-view";
import { PageHeader } from "@/components/layout/page-header";
import { dhikrService } from "@/lib/services";

export const metadata: Metadata = {
  title: "Kumpulan Dzikir",
  description:
    "Jelajahi koleksi dzikir berdasarkan waktu dan keutamaan dengan dalil terverifikasi.",
};

export default function CatalogPage() {
  const dhikrList = dhikrService.getAllDhikr();
  const categories = dhikrService.getCategories();

  return (
    <div>
      <PageHeader title="Kumpulan Dzikir" />
      <CatalogView dhikrList={dhikrList} categories={categories} />
    </div>
  );
}
