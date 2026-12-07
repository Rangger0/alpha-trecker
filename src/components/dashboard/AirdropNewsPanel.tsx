import type { CSSProperties } from "react";
import { ArrowUpRight, Newspaper, RefreshCw } from "lucide-react";
import { useAirdropNews } from "@/hooks/use-airdrop-news";

interface AirdropNewsPanelProps {
  isDark: boolean;
}

const formatPublishedAt = (value: string) => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;

  return parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const tagStyles: Record<string, string> = {
  Waitlist: "border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]",
  Potential: "border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]",
  "Claim Live": "border-[var(--border-strong)] bg-[var(--surface-2)] text-[var(--text)]",
  Farming: "border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]",
  Guide: "border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]",
  Airdrop: "border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]",
};

export function AirdropNewsPanel({ isDark }: AirdropNewsPanelProps) {
  const { items, loading, error } = useAirdropNews();
  const visibleItems = items.slice(0, 3);
  const surfaceClassName = isDark
    ? "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)]"
    : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)]";

  return (
    <section className="card glossy relative overflow-hidden p-4 shadow-none">
      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
              <Newspaper className="h-3.5 w-3.5 text-[var(--muted)]" />
              Airdrop wire
            </div>
            <h3 className="mt-3 text-[16px] font-semibold text-[var(--text)]">Live airdrop news</h3>
            <p className="mt-1 text-[12px] leading-5 text-[var(--muted)]">Headline ringkas buat quick scan.</p>
          </div>

          <div className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[var(--muted)]" />
              {items.length > 0 ? `${visibleItems.length} stories` : "Live"}
            </span>
          </div>
        </div>

        {loading ? (
          <div className="mt-4 space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="rounded-[0.95rem] border border-[var(--border)] bg-[var(--surface)] px-3 py-3"
              >
                <div className="h-3 w-20 rounded-full bg-[var(--border)]" />
                <div className="mt-3 h-4 w-4/5 rounded-full bg-[var(--border)]" />
                <div className="mt-2 h-3 w-3/5 rounded-full bg-[var(--border)]" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-4 rounded-[1rem] border border-[color-mix(in_srgb,_var(--danger)_40%,_var(--border)_60%)] bg-[color-mix(in_srgb,_var(--danger)_12%,_transparent)] px-4 py-4 text-sm text-[var(--danger)]">
            Gagal memuat news feed live sekarang. Coba refresh lagi nanti.
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            {visibleItems.length > 0 ? (
              visibleItems.map((item, index) => (
                <a
                  key={item.id}
                  href={item.link}
                  target="_blank"
                  rel="noreferrer"
                  className={`group flex items-start gap-3 rounded-[0.95rem] border px-3 py-3 transition-[transform,border-color,background-color] duration-150 ${surfaceClassName}`}
                  style={{ '--mac-delay': `${index * 22}ms` } as CSSProperties}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.08em] ${tagStyles[item.tag] || tagStyles.Airdrop}`}>
                        {item.tag}
                      </span>
                      <span className="text-[10px] text-[var(--muted)]">{formatPublishedAt(item.publishedAt)}</span>
                    </div>
                    <h4 className="mt-2 line-clamp-2 text-[13px] font-semibold leading-5 text-[var(--text)] group-hover:text-[var(--text)]">
                      {item.title}
                    </h4>
                    <p className="mt-1.5 line-clamp-2 text-[11px] leading-5 text-[var(--muted)]">
                      {item.summary}
                    </p>
                  </div>
                  <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--muted)] transition-colors group-hover:text-[var(--text)]" />
                </a>
              ))
            ) : (
              <div className="rounded-[0.95rem] border border-dashed border-[var(--border)] bg-[var(--surface)] px-4 py-6 text-sm text-[var(--muted)]">
                Belum ada headline yang bisa ditampilkan sekarang.
              </div>
            )}
          </div>
        )}

        <div className="mt-3 flex items-center justify-between text-[10px] text-[var(--muted)]">
          <span className="inline-flex items-center gap-2">
            <RefreshCw className="h-3.5 w-3.5" />
            Auto refresh every 15 min
          </span>
          <span>Source: AirdropAlert RSS</span>
        </div>
      </div>
    </section>
  );
}
