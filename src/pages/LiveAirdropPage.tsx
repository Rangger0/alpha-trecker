import { useDeferredValue, useMemo, useState, type ChangeEvent } from 'react';
import { ArrowUpRight, Link2, Radio, Search } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAirdropNews } from '@/hooks/use-airdrop-news';
import type { EligibilityEntry } from '@/lib/eligibility-directory';

const formatPublishedAt = (value: string) => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;

  return parsed.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export function LiveAirdropPage() {
  const [query, setQuery] = useState('');
  const [logoError, setLogoError] = useState<Record<string, boolean>>({});
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const { items, loading, error, sourceUrl } = useAirdropNews();

  const liveAirdrops = useMemo<EligibilityEntry[]>(() => {
    return items.slice(0, 12).map((item, index) => ({
      id: `airdrops-io-${index}-${item.id}`,
      name: item.title.replace(/\s+».*$/, '').replace(/\s+\|\s+.*$/, '').slice(0, 54),
      chain: item.source || 'Airdrops.io',
      category: item.tag || 'Airdrop',
      status: 'Live',
      accent: 'var(--info)',
      logo: item.image || '/logos/airdrops.png',
      portalUrl: item.link,
      sourceUrl: item.link,
      summary: item.title,
      note: item.summary || 'Update live dari feed publik Airdrops.io.',
      verifiedAt: item.publishedAt || new Date().toISOString(),
    }));
  }, [items]);

  const filteredAirdrops = useMemo(() => {
    if (!deferredQuery) return liveAirdrops;

    return liveAirdrops.filter((entry) => {
      return (
        entry.name.toLowerCase().includes(deferredQuery) ||
        entry.chain.toLowerCase().includes(deferredQuery) ||
        entry.category.toLowerCase().includes(deferredQuery) ||
        entry.summary.toLowerCase().includes(deferredQuery) ||
        entry.note.toLowerCase().includes(deferredQuery)
      );
    });
  }, [deferredQuery, liveAirdrops]);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };

  return (
    <DashboardLayout disableMonochrome>
      <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                <Radio className="h-3.5 w-3.5" />
                Live Airdrop
              </div>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--text)] mt-3">Live Airdrop</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)] mt-2">
                Feed peluang airdrop terbaru dari Airdrops.io, dipisah dari halaman check eligibility.
              </p>
            </div>

            <label className="flex h-12 w-full items-center gap-3 rounded-[1rem] border border-[var(--border-strong)] bg-[var(--surface)] px-4 lg:max-w-[360px]">
              <Search className="h-4 w-4 text-[var(--muted)]" />
              <input
                value={query}
                onChange={handleSearchChange}
                placeholder="Cari airdrop..."
                className="w-full border-0 bg-transparent p-0 text-[15px] text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
              />
            </label>
          </div>
        </div>

        <section className="mt-5">
          <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text)]">Airdrop live</h2>
              <p className="text-sm text-[var(--muted)]">
                Daftar campaign dan guide terbaru. Official checker tetap ada di menu Check Eligibility.
              </p>
            </div>
            <a
              href={sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex text-sm font-medium text-[var(--muted)] underline-offset-4 hover:text-[var(--text)] hover:underline"
            >
              Source Airdrops.io
            </a>
          </div>

          {loading && liveAirdrops.length === 0 ? (
            <div className="mb-3 grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="card glossy rounded-[1.15rem] p-4 shadow-none">
                  <div className="flex gap-4">
                    <div className="h-16 w-16 rounded-[1rem] bg-[var(--surface-2)]" />
                    <div className="flex-1">
                      <div className="h-4 w-2/3 rounded-full bg-[var(--surface-2)]" />
                      <div className="mt-3 h-3 w-1/2 rounded-full bg-[var(--surface-2)]" />
                      <div className="mt-4 h-3 w-full rounded-full bg-[var(--surface-2)]" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {error && liveAirdrops.length === 0 ? (
            <div className="mb-3 rounded-[1rem] border border-[color-mix(in_srgb,var(--danger)_42%,var(--border)_58%)] bg-[color-mix(in_srgb,var(--danger)_12%,transparent)] px-4 py-3 text-sm text-[var(--danger)]">
              Live airdrop dari Airdrops.io sedang gagal dimuat.
            </div>
          ) : null}

          <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
            {filteredAirdrops.map((entry) => {
              const showLogo = Boolean(entry.logo) && !logoError[entry.id];

              return (
                <article
                  key={entry.id}
                  className="card glossy group rounded-[1.15rem] p-4 shadow-none"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[1rem] border border-[var(--border-strong)] bg-[var(--surface)]"
                      style={{ boxShadow: 'none' }}
                    >
                      {showLogo ? (
                        <img
                          src={entry.logo}
                          alt={`${entry.name} logo`}
                          loading="lazy"
                          className="h-11 w-11 object-contain"
                          onError={() => setLogoError((current) => ({ ...current, [entry.id]: true }))}
                        />
                      ) : (
                        <span className="text-lg font-bold text-[var(--text)]">
                          {entry.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h2 className="truncate text-lg font-semibold text-[var(--text)]">{entry.name}</h2>
                          <p className="mt-1 text-sm text-[var(--muted)]">{entry.chain} / {entry.category}</p>
                        </div>
                        <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-medium text-[var(--muted)]">
                          {entry.category}
                        </span>
                      </div>

                      <p className="mt-3 line-clamp-2 text-sm leading-6 text-[var(--muted)]">
                        {entry.note || entry.summary}
                      </p>
                      <p className="mt-2 text-xs text-[var(--muted)]">
                        Update {formatPublishedAt(entry.verifiedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <a
                      href={entry.portalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-primary inline-flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-sm"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                      Open airdrop
                    </a>
                    <a
                      href={entry.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-ghost inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm"
                    >
                      <Link2 className="h-4 w-4" />
                      Source
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredAirdrops.length === 0 && !loading ? (
            <div className="card mt-4 flex min-h-[180px] items-center justify-center p-6">
              <p className="text-sm text-[var(--muted)]">Tidak ada airdrop yang cocok dengan kata kunci ini.</p>
            </div>
          ) : null}
        </section>
      </div>
    </DashboardLayout>
  );
}
