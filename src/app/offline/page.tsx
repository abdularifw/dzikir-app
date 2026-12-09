import Link from "next/link";
import { WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function OfflinePage() {
  return (
    <div className="flex min-h-[75dvh] items-center justify-center px-4 py-10">
      <Card className="w-full max-w-sm text-center">
        <CardHeader className="items-center">
          <div className="bg-secondary text-primary mb-2 flex h-12 w-12 items-center justify-center rounded-full">
            <WifiOff className="h-6 w-6" aria-hidden="true" />
          </div>
          <CardTitle>Anda Sedang Offline</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground text-sm leading-relaxed">
            Halaman ini belum tersimpan di cache perangkat. Anda tetap dapat menggunakan Beranda,
            Katalog Dzikir, Counter, dan Statistik yang sudah tersimpan secara lokal.
          </p>
          <Button asChild className="w-full">
            <Link href="/">Kembali ke Beranda</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
