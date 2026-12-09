import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CounterView } from "@/components/counter/counter-view";
import { dhikrService } from "@/lib/services";

interface CounterPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams(): Array<{ id: string }> {
  return dhikrService.getAllDhikr().map((item) => ({ id: item.id }));
}

export async function generateMetadata({ params }: CounterPageProps): Promise<Metadata> {
  const { id } = await params;
  const dhikr = dhikrService.getDhikrById(id);

  if (!dhikr) {
    return { title: "Counter Tidak Ditemukan" };
  }

  return {
    title: `Counter ${dhikr.name}`,
    description: `Hitung bacaan ${dhikr.name} (${dhikr.transliteration}) secara lokal dan offline.`,
  };
}

export default async function CounterPage({ params }: CounterPageProps) {
  const { id } = await params;
  const dhikr = dhikrService.getDhikrById(id);

  if (!dhikr) {
    notFound();
  }

  return <CounterView dhikr={dhikr} />;
}
