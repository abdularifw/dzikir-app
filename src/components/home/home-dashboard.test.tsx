import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { dhikrService } from "@/lib/services/dhikr.service";
import type { HomeDashboardData } from "@/lib/services/dashboard.service";
import { HomeDashboard } from "./home-dashboard";

describe("HomeDashboard component", () => {
  const istighfar = dhikrService.getDhikrById("istighfar")!;

  it("renders greeting, daily progress, category shortcuts, recent dhikr, and consistency", () => {
    const mockData: HomeDashboardData = {
      todayDate: "2026-12-09",
      todayTotal: 125,
      dailyTarget: 300,
      progressPercentage: 42,
      uniqueDhikrToday: 1,
      recentDhikr: {
        dhikr: istighfar,
        session: {
          id: "ses_1",
          dhikrId: istighfar.id,
          date: "2026-12-09",
          count: 25,
          target: 100,
          targetKind: "personal",
          status: "active",
          startedAt: "2026-12-09T06:00:00.000Z",
          updatedAt: "2026-12-09T08:00:00.000Z",
        },
        todayCount: 125,
      },
      todayBreakdown: [
        {
          dhikr: istighfar,
          count: 125,
          lastActivityAt: "2026-12-09T08:00:00.000Z",
        },
      ],
      last7Days: [
        { date: "2026-12-03", hasActivity: false, totalCount: 0 },
        { date: "2026-12-04", hasActivity: true, totalCount: 50 },
        { date: "2026-12-05", hasActivity: false, totalCount: 0 },
        { date: "2026-12-06", hasActivity: true, totalCount: 100 },
        { date: "2026-12-07", hasActivity: false, totalCount: 0 },
        { date: "2026-12-08", hasActivity: true, totalCount: 210 },
        { date: "2026-12-09", hasActivity: true, totalCount: 125 },
      ],
      activeDaysLast7: 4,
    };

    render(<HomeDashboard initialData={mockData} />);

    expect(screen.getByText("Assalamu'alaikum")).toBeInTheDocument();
    expect(screen.getByText("Pencapaian Hari Ini")).toBeInTheDocument();
    expect(screen.getByText("42%")).toBeInTheDocument();
    expect(screen.getByText("Dzikir Pagi")).toBeInTheDocument();
    expect(screen.getByText("Dzikir Petang")).toBeInTheDocument();
    expect(screen.getByText("Setelah Salat")).toBeInTheDocument();
    expect(screen.getByText("25 / 100 kali")).toBeInTheDocument();
    expect(screen.getByText("4 / 7 hari aktif")).toBeInTheDocument();
  });

  it("renders quick-start CTA when user has no recent dhikr yet", () => {
    const emptyData: HomeDashboardData = {
      todayDate: "2026-12-09",
      todayTotal: 0,
      dailyTarget: 300,
      progressPercentage: 0,
      uniqueDhikrToday: 0,
      recentDhikr: null,
      todayBreakdown: [],
      last7Days: [
        { date: "2026-12-03", hasActivity: false, totalCount: 0 },
        { date: "2026-12-04", hasActivity: false, totalCount: 0 },
        { date: "2026-12-05", hasActivity: false, totalCount: 0 },
        { date: "2026-12-06", hasActivity: false, totalCount: 0 },
        { date: "2026-12-07", hasActivity: false, totalCount: 0 },
        { date: "2026-12-08", hasActivity: false, totalCount: 0 },
        { date: "2026-12-09", hasActivity: false, totalCount: 0 },
      ],
      activeDaysLast7: 0,
    };

    render(<HomeDashboard initialData={emptyData} />);
    expect(screen.getByText("Mulai dengan Istighfar")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Mulai/i })).toHaveAttribute(
      "href",
      "/counter/istighfar"
    );
  });
});
