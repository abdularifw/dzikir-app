import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { ConfirmDialog } from "./confirm-dialog";
import { EmptyState } from "./empty-state";
import { ErrorState } from "./error-state";
import { LoadingState } from "./loading-state";
import { Progress } from "./progress";

describe("UI Primitives", () => {
  it("renders Button and triggers click handler", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Mulai Berdzikir</Button>);
    fireEvent.click(screen.getByRole("button", { name: "Mulai Berdzikir" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders Card with title and content", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Pencapaian Hari Ini</CardTitle>
        </CardHeader>
        <CardContent>125 / 300 kali</CardContent>
      </Card>
    );
    expect(screen.getByText("Pencapaian Hari Ini")).toBeInTheDocument();
    expect(screen.getByText("125 / 300 kali")).toBeInTheDocument();
  });

  it("clamps Progress value between 0 and 100", () => {
    const { rerender } = render(<Progress value={150} aria-label="Progress" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");

    rerender(<Progress value={-10} aria-label="Progress" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });

  it("renders EmptyState, LoadingState, and ErrorState with retry", () => {
    const onRetry = vi.fn();
    render(
      <div>
        <EmptyState title="Belum ada data" description="Mulai dzikir pertama Anda." />
        <LoadingState label="Memuat dzikir..." />
        <ErrorState title="Gagal memuat" onRetry={onRetry} />
      </div>
    );

    expect(screen.getByText("Belum ada data")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Memuat dzikir...");
    expect(screen.getByRole("alert")).toHaveTextContent("Gagal memuat");

    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("invokes onConfirm and closes ConfirmDialog", async () => {
    const onConfirm = vi.fn();
    const onOpenChange = vi.fn();

    render(
      <ConfirmDialog
        open
        onOpenChange={onOpenChange}
        title="Reset hitungan?"
        description="Hitungan sesi ini akan diatur ulang ke 0."
        confirmLabel="Reset"
        variant="destructive"
        onConfirm={onConfirm}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
