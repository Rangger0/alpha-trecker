import { useDeferredValue, useMemo, useState, type ChangeEvent } from 'react';
import { ArrowUpRight, Link2, Search, ShieldCheck } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { eligibilityDirectory } from '@/lib/eligibility-directory';

export function CheckEligibilityPage() {
  const [query, setQuery] = useState('');
  const [logoError, setLogoError] = useState<Record<string, boolean>>({});
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const filteredEntries = useMemo(() => {
    if (!deferredQuery) return eligibilityDirectory;

    return eligibilityDirectory.filter((entry) => {
      return (
        entry.name.toLowerCase().includes(deferredQuery) ||
        entry.chain.toLowerCase().includes(deferredQuery) ||
        entry.category.toLowerCase().includes(deferredQuery) ||
        entry.summary.toLowerCase().includes(deferredQuery) ||
        entry.note.toLowerCase().includes(deferredQuery)
      );
    });
  }, [deferredQuery]);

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
                <ShieldCheck className="h-3.5 w-3.5" />
                Eligibility
              </div>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--text)] mt-3">Check Eligibility</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)] mt-2">
                Direktori official checker untuk cek wallet, claim portal, dan rewards tanpa campur feed live airdrop.
              </p>
            </div>

            <label className="flex h-12 w-full items-center gap-3 rounded-[1rem] border border-[var(--border-strong)] bg-[var(--surface)] px-4 lg:max-w-[360px]">
              <Search className="h-4 w-4 text-[var(--muted)]" />
              <input
                value={query}
                onChange={handleSearchChange}
                placeholder="Cari project..."
                className="w-full border-0 bg-transparent p-0 text-[15px] text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
              />
            </label>
          </div>
        </div>

        <section className="mt-5">
          <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text)]">Official checker</h2>
              <p className="text-sm text-[var(--muted)]">
                Hanya link resmi untuk cek eligibility, claim, dan rewards project.
              </p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
            {filteredEntries.map((entry) => {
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
                          {entry.status}
                        </span>
                      </div>

                      <p className="mt-3 line-clamp-2 text-sm leading-6 text-[var(--muted)]">
                        {entry.note || entry.summary}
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
                      Open checker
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

          {filteredEntries.length === 0 ? (
            <div className="card mt-4 flex min-h-[180px] items-center justify-center p-6">
              <p className="text-sm text-[var(--muted)]">Tidak ada checker yang cocok dengan kata kunci ini.</p>
            </div>
          ) : null}
        </section>
      </div>
    </DashboardLayout>
  );
}
