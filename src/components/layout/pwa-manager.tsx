"use client";

import * as React from "react";
import { Download, RefreshCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requestPersistentStorage } from "@/lib/utils/storage";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaManager() {
  const [isOffline, setIsOffline] = React.useState(false);
  const [installEvent, setInstallEvent] = React.useState<BeforeInstallPromptEvent | null>(null);
  const [updateAvailable, setUpdateAvailable] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    setIsOffline(!navigator.onLine);

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    // Minta persistent storage agar browser tidak menghapus IndexedDB saat ruang ketat
    void requestPersistentStorage();

    // Pantau pembaruan service worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        if (!reg) return;
        reg.addEventListener("updatefound", () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener("statechange", () => {
            if (installing.state === "installed" && navigator.serviceWorker.controller) {
              setUpdateAvailable(true);
            }
          });
        });
      });
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    await installEvent.userChoice;
    setInstallEvent(null);
  };

  if (!isOffline && !updateAvailable && !installEvent) {
    return null;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-2 px-4 pt-2">
      {isOffline ? (
        <div
          role="status"
          className="border-border bg-card text-muted-foreground flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium"
        >
          <WifiOff className="text-primary h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Mode offline aktif — seluruh dzikir &amp; pencatatan tetap tersimpan lokal.</span>
        </div>
      ) : null}

      {updateAvailable ? (
        <div
          role="status"
          className="border-primary/25 bg-secondary text-primary flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium"
        >
          <span>Pembaruan aplikasi tersedia.</span>
          <Button
            type="button"
            size="sm"
            onClick={() => window.location.reload()}
            className="h-7 px-3 text-xs"
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            Muat Ulang
          </Button>
        </div>
      ) : null}

      {installEvent ? (
        <div className="border-border bg-card flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs">
          <span className="text-foreground font-medium">Pasang aplikasi Dzikir di layar utama</span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setInstallEvent(null)}
              className="h-7 px-2 text-xs"
            >
              Nanti
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => void handleInstall()}
              className="h-7 px-3 text-xs"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              Install
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
