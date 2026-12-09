import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DhikrDetailView } from "@/components/catalog/dhikr-detail-view";
import { dhikrService } from "@/lib/services";
import type { DhikrCategory } from "@/types/dhikr";

interface DhikrDetailPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams(): Array<{ id: string }> {
  return dhikrService.getAllDhikr().map((item) => ({ id: item.id }));
}

export async function generateMetadata({ params }: DhikrDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const dhikr = dhikrService.getDhikrById(id);

  if (!dhikr) {
    return { title: "Dzikir Tidak Ditemukan" };
  }

  return {
    title: dhikr.name,
    description: `${dhikr.transliteration} — ${dhikr.translation}`,
  };
}

export default async function DhikrDetailPage({ params }: DhikrDetailPageProps) {
  const { id } = await params;
  const dhikr = dhikrService.getDhikrById(id);

  if (!dhikr) {
    notFound();
  }

  const categories = dhikr.categoryIds
    .map((catId) => dhikrService.getCategoryById(catId))
    .filter((cat): cat is DhikrCategory => Boolean(cat));

  return <DhikrDetailView dhikr={dhikr} categories={categories} />;
}
