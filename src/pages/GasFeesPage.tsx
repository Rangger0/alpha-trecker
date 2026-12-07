import { Activity, Flame, RefreshCw, Signal } from "lucide-react";
import type { CSSProperties } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { GasFeesPanel } from "@/components/dashboard/GasFeesPanel";
import { useGasFees } from "@/hooks/use-gas-fees";

const gasPageStats = [
  {
    label: "Refresh",
    value: "75s",
    meta: "auto cycle",
    icon: RefreshCw,
    accent: "var(--accent)",
  },
  {
    label: "Tx basis",
    value: "21k",
    meta: "basic gas units",
    icon: Activity,
    accent: "var(--accent)",
  },
  {
    label: "Mode",
    value: "Live",
    meta: "multi-chain board",
    icon: Flame,
    accent: "var(--warning)",
  },
] as const;

export function GasFeesPage() {
  const { source, items } = useGasFees();
  const modeLabel = source === "live" ? "Live" : "Reference";

  return (
    <DashboardLayout disableMonochrome>
      <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        <section className="mb-6">
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                <Signal className="h-3.5 w-3.5" />
                Watchoor board
              </div>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--text)]">Live Gas Fee</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
                Monitor snapshot biaya transaksi multi-chain dalam layout Alpha Tracker yang tetap ringkas, jadi lebih gampang scan lane yang lagi murah, stabil, atau mulai mahal.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
                  {items.length} chain monitor
                </span>
                <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
                  Basic transaction baseline
                </span>
                <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
                  {modeLabel} mode
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 xl:grid-cols-1">
              {gasPageStats.map((stat, index) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="card glossy rounded-[1.2rem] px-4 py-3"
                    style={{ "--mac-delay": `${index * 40}ms` } as CSSProperties}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--muted)]">{stat.label}</p>
                      <Icon className="h-4 w-4" style={{ color: stat.accent }} />
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-[var(--text)]">
                      {stat.label === "Mode" ? modeLabel : stat.value}
                    </p>
                    <p className="mt-1 text-[11px] text-[var(--muted)]">{stat.meta}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <GasFeesPanel variant="page" showHeader={false} />
      </div>
    </DashboardLayout>
  );
}
