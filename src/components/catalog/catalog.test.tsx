import "fake-indexeddb/auto";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultSettings } from "@/lib/db/defaults";
import { dhikrService } from "@/lib/services";
import { useSettingsStore } from "@/stores/settings.store";
import { CatalogView } from "./catalog-view";
import { DhikrDetailView } from "./dhikr-detail-view";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ back: vi.fn(), push: vi.fn() }),
  usePathname: () => "/catalog",
}));

describe("CatalogView & DhikrDetailView", () => {
  const allDhikr = dhikrService.getAllDhikr();
  const allCategories = dhikrService.getCategories();

  beforeEach(() => {
    useSettingsStore.setState({
      settings: createDefaultSettings(),
      hydrated: true,
      loading: false,
      error: null,
      hydrate: vi.fn().mockResolvedValue(undefined),
      toggleFavorite: vi.fn().mockImplementation(async (dhikrId: string) => {
        const current = useSettingsStore.getState().settings;
        const exists = current.favoriteDhikrIds.includes(dhikrId);
        const favoriteDhikrIds = exists
          ? current.favoriteDhikrIds.filter((id) => id !== dhikrId)
          : [...current.favoriteDhikrIds, dhikrId];
        useSettingsStore.setState({
          settings: { ...current, favoriteDhikrIds },
        });
      }),
    });
  });

  it("renders time categories by default and switches to Keutamaan with educational note", () => {
    render(<CatalogView dhikrList={allDhikr} categories={allCategories} />);

    expect(screen.getByText("Dzikir Pagi")).toBeInTheDocument();
    expect(screen.getByText("Setelah Salat")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Keutamaan" }));
    expect(screen.getByText("Istighfar & Ampunan")).toBeInTheDocument();
    expect(
      screen.getByText(/bukan jaminan otomatis atas manfaat duniawi tertentu/i)
    ).toBeInTheDocument();
  });

  it("filters by search query and shows empty state when no match is found", () => {
    render(<CatalogView dhikrList={allDhikr} categories={allCategories} />);

    const searchInput = screen.getByRole("searchbox", { name: "Cari dzikir" });
    fireEvent.change(searchInput, { target: { value: "Astaghfirullah" } });

    expect(screen.getByText("Istighfar")).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "tidak-mungkin-ada-xyz" } });
    expect(screen.getByText("Dzikir tidak ditemukan")).toBeInTheDocument();
  });

  it("filters by selected category and favorites toggle", () => {
    render(<CatalogView dhikrList={allDhikr} categories={allCategories} />);

    // Click Dzikir Pagi category
    fireEvent.click(screen.getByText("Dzikir Pagi"));
    expect(screen.getByText("Bacaan Dzikir Pagi")).toBeInTheDocument();

    // Toggle favorite on Sayyidul Istighfar
    const favButton = screen.getByRole("button", {
      name: /Tambahkan Sayyidul Istighfar ke favorit/i,
    });
    fireEvent.click(favButton);

    // Switch to Favorit filter
    fireEvent.click(screen.getByRole("button", { name: /^Favorit/i }));
    expect(screen.getByText("Dzikir Favorit")).toBeInTheDocument();
    expect(screen.getByText("Sayyidul Istighfar")).toBeInTheDocument();
  });

  it("renders DhikrDetailView with Sunnah vs Personal Target distinction, tabs, and CTA", () => {
    const tasbih = dhikrService.getDhikrById("tasbih")!;
    const tasbihCategories = tasbih.categoryIds
      .map((id) => dhikrService.getCategoryById(id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));

    render(<DhikrDetailView dhikr={tasbih} categories={tasbihCategories} />);

    expect(screen.getByText("سُبْحَانَ اللَّهِ")).toBeInTheDocument();
    expect(screen.getByText("Subhanallah")).toBeInTheDocument();
    expect(screen.getByText(/Tuntunan Sunnah: 33 kali/i)).toBeInTheDocument();
    expect(screen.getByText(/Target Pribadi: 33 kali/i)).toBeInTheDocument();
    expect(screen.getByText(/bukan ketentuan agama/i)).toBeInTheDocument();

    // Switch to Penjelasan tab
    fireEvent.click(screen.getByRole("tab", { name: "Penjelasan" }));
    expect(screen.getByText(/Menyucikan Allah dari segala kekurangan/i)).toBeInTheDocument();

    // Switch to Dalil tab and verify hadith grading
    fireEvent.click(screen.getByRole("tab", { name: "Dalil" }));
    expect(screen.getByText("HR. Muslim no. 597")).toBeInTheDocument();
    expect(screen.getAllByText("Shahih").length).toBeGreaterThan(0);

    // Verify CTA link to counter
    const cta = screen.getByRole("link", { name: /Mulai Berdzikir/i });
    expect(cta).toHaveAttribute("href", "/counter/tasbih");
  });
});
