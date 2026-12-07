import { startTransition, useDeferredValue, useMemo, useState, type CSSProperties } from 'react';
import { ArrowUpRight, Globe, Link2, Plus, Rocket, Search, Sparkles, Trash2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { chainDirectoryMap } from '@/lib/chain-directory';
import {
  deployToolsDirectory,
  type DeployAssetType,
  type DeployEnvironment,
  type DeployToolEntry,
} from '@/lib/deploy-tools-directory';
import { normalizeLogoUrl } from '@/lib/utils';
import { cn } from '@/lib/utils';

type AssetFilter = 'All' | DeployAssetType;
type EnvironmentFilter = 'All' | DeployEnvironment;
type PricingFilter = DeployToolEntry['pricing'];
type ModeFilter = DeployToolEntry['mode'];
type MacDelayStyle = CSSProperties & {
  '--mac-delay': string;
};
type CustomDeployTool = DeployToolEntry & {
  isCustom: true;
};

const assetFilters: AssetFilter[] = ['All', 'Token', 'NFT', 'Contract'];
const environmentFilters: EnvironmentFilter[] = ['All', 'Mainnet', 'Testnet'];
const deployModes: ModeFilter[] = ['No-code', 'Low-code', 'Builder docs'];
const deployPricing: PricingFilter[] = ['Free', 'Free tier'];
const createToolBadge = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((chunk) => chunk[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'MW';

const defaultManualDeployForm = {
  name: '',
  url: '',
  sourceUrl: '',
  logo: '',
  note: '',
  assetType: 'Token' as DeployAssetType,
  environment: 'Mainnet' as DeployEnvironment,
  chainId: 'ethereum',
  mode: 'No-code' as ModeFilter,
  pricing: 'Free tier' as PricingFilter,
};

export function DeployToolsPage() {
  const [query, setQuery] = useState('');
  const [assetFilter, setAssetFilter] = useState<AssetFilter>('All');
  const [environmentFilter, setEnvironmentFilter] = useState<EnvironmentFilter>('All');
  const [chainFilter, setChainFilter] = useState('All');
  const [logoError, setLogoError] = useState<Record<string, boolean>>({});
  const [customTools, setCustomTools] = useState<CustomDeployTool[]>([]);
  const [manualForm, setManualForm] = useState(defaultManualDeployForm);
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const allTools = useMemo(() => [...customTools, ...deployToolsDirectory], [customTools]);
  const manualLogoPreview = normalizeLogoUrl(manualForm.logo);
  const manualChainLogo = chainDirectoryMap[manualForm.chainId]?.logo;
  const manualPreviewLogo = manualLogoPreview || manualChainLogo;

  const updateManualForm = <K extends keyof typeof defaultManualDeployForm>(
    key: K,
    value: (typeof defaultManualDeployForm)[K]
  ) => {
    setManualForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleAddManualTool = () => {
    const trimmedName = manualForm.name.trim();
    const trimmedUrl = manualForm.url.trim();

    if (!trimmedName || !trimmedUrl) {
      return;
    }

    const selectedChain = chainDirectoryMap[manualForm.chainId];
    const normalizedLogo = normalizeLogoUrl(manualForm.logo);
    const customEntry: CustomDeployTool = {
      id: `manual-${Date.now()}`,
      name: trimmedName,
      accent: selectedChain?.accent ?? 'var(--accent)',
      badge: createToolBadge(trimmedName),
      logo: normalizedLogo || selectedChain?.logo,
      description: `${trimmedName} ditambah manual untuk flow deploy ${manualForm.assetType.toLowerCase()} yang belum ada di directory utama.`,
      mode: manualForm.mode,
      pricing: manualForm.pricing,
      assetTypes: [manualForm.assetType],
      environments: [manualForm.environment],
      chainIds: [manualForm.chainId],
      url: trimmedUrl,
      sourceUrl: manualForm.sourceUrl.trim() || trimmedUrl,
      note:
        manualForm.note.trim() ||
        `Manual entry untuk ${selectedChain?.name ?? 'custom chain'} supaya kamu bisa simpan tool deploy tambahan di workspace ini.`,
      isCustom: true,
    };

    setCustomTools([customEntry, ...customTools]);
    setManualForm(defaultManualDeployForm);
  };

  const handleRemoveManualTool = (toolId: string) => {
    if (!window.confirm('Hapus manual deploy tool ini?')) {
      return;
    }

    const nextTools = customTools.filter((entry) => entry.id !== toolId);
    setCustomTools(nextTools);
  };

  const filteredTools = useMemo(() => {
    return allTools.filter((entry) => {
      const matchesAsset = assetFilter === 'All' || entry.assetTypes.includes(assetFilter);
      const matchesEnvironment =
        environmentFilter === 'All' || entry.environments.includes(environmentFilter);
      const matchesChain = chainFilter === 'All' || entry.chainIds.includes(chainFilter);
      const matchesQuery =
        deferredQuery.length === 0 ||
        entry.name.toLowerCase().includes(deferredQuery) ||
        entry.description.toLowerCase().includes(deferredQuery) ||
        entry.note.toLowerCase().includes(deferredQuery);

      return matchesAsset && matchesEnvironment && matchesChain && matchesQuery;
    });
  }, [allTools, assetFilter, chainFilter, deferredQuery, environmentFilter]);

  const stats = useMemo(() => {
    const chainCoverage = new Set(allTools.flatMap((entry) => entry.chainIds)).size;
    const freeOnly = allTools.filter((entry) => entry.pricing === 'Free').length;
    const manualCount = allTools.filter((entry) => entry.isCustom).length;

    return {
      total: allTools.length,
      freeOnly,
      freeTier: allTools.length - freeOnly,
      chainCoverage,
      manualCount,
    };
  }, [allTools]);

  return (
    <DashboardLayout disableMonochrome>
      <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
            <Rocket className="h-3.5 w-3.5" />
            Deploy deck
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
            <div>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--text)]">Deploy Token / NFT</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
                Halaman internal untuk kumpulan tool deploy token, NFT, dan contract yang gratis atau punya free tier,
                lengkap dengan cakupan chain dan mode no-code sampai builder docs.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-2">
              {[
                { label: 'Tools', value: stats.total },
                { label: 'Free only', value: stats.freeOnly },
                { label: 'Manual', value: stats.manualCount },
                { label: 'Chain cover', value: stats.chainCoverage },
              ].map((stat, index) => (
                <div
                  key={stat.label}
                  className="card glossy rounded-[1.35rem] px-4 py-3"
                  style={{ '--mac-delay': `${index * 40}ms` } as MacDelayStyle}
                >
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[var(--muted)]">{stat.label}</p>
                  <p className="mt-2 text-2xl font-bold text-[var(--text)]">{stat.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-5 flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {assetFilters.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setAssetFilter(filter)}
                className={`rounded-full border px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.22em] transition-colors duration-150 ${
                  assetFilter === filter
                    ? 'border-[color:color-mix(in_srgb,var(--accent)_42%,var(--border)_58%)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-wrap gap-2">
              {environmentFilters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setEnvironmentFilter(filter)}
                  className={`rounded-full border px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.22em] transition-colors duration-150 ${
                    environmentFilter === filter
                      ? 'border-[color:color-mix(in_srgb,var(--accent)_42%,var(--border)_58%)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row xl:max-w-[620px]">
              <label className="flex flex-1 items-center gap-3 rounded-[1.2rem] border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
                <Search className="h-4 w-4 text-[var(--muted)]" />
                <input
                  value={query}
                  onChange={(event) => {
                    const value = event.target.value;
                    startTransition(() => setQuery(value));
                  }}
                  placeholder="Cari tool deploy, docs, atau flow token/NFT..."
                  className="w-full border-0 bg-transparent p-0 text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
                />
              </label>

              <select
                value={chainFilter}
                onChange={(event) => setChainFilter(event.target.value)}
                className="rounded-[1.2rem] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)] outline-none"
              >
                <option value="All">All chains</option>
                {Object.values(chainDirectoryMap).map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
          <section>
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--accent)]" />
              <h2 className="text-xs font-mono uppercase tracking-[0.24em] text-[var(--muted)]">Deploy tools</h2>
            </div>

            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {filteredTools.map((entry, index) => {
                const primaryChainLogo = chainDirectoryMap[entry.chainIds[0]]?.logo;
                const logoSrc = entry.logo || primaryChainLogo;
                const showLogo = logoSrc && !logoError[entry.id];

                return (
                  <article
                    key={entry.id}
                    className="card group rounded-[1.7rem] p-4"
                    style={{ '--mac-delay': `${index * 26}ms` } as MacDelayStyle}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[1rem] border border-[var(--border)] bg-[var(--surface-2)] text-sm font-semibold"
                          style={{
                            boxShadow: `inset 0 1px 0 color-mix(in srgb, ${entry.accent} 16%, transparent)`,
                            color: entry.accent,
                          }}
                        >
                          {showLogo ? (
                            <img
                              src={logoSrc}
                              alt={entry.name}
                              className="h-full w-full object-cover"
                              loading="lazy"
                              onError={() => setLogoError((prev) => ({ ...prev, [entry.id]: true }))}
                            />
                          ) : (
                            entry.badge
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-base font-semibold text-[var(--text)]">{entry.name}</p>
                          <p className="truncate text-[11px] uppercase tracking-[0.22em] text-[var(--muted)]">
                            {entry.mode}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {entry.isCustom ? (
                          <span className="inline-flex rounded-full border border-[color:color-mix(in_srgb,var(--accent)_42%,var(--border)_58%)] bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent)]">
                            Manual
                          </span>
                        ) : null}
                        <span
                          className="inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium"
                          style={{
                            borderColor: `color-mix(in srgb, ${entry.accent} 48%, var(--border))`,
                            backgroundColor: `color-mix(in srgb, ${entry.accent} 14%, transparent)`,
                            color: entry.accent,
                          }}
                        >
                          {entry.pricing}
                        </span>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-6 text-[var(--text)]">{entry.description}</p>

                    <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-[var(--muted)]">
                      {entry.assetTypes.map((type) => (
                        <span
                          key={type}
                          className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5"
                        >
                          {type}
                        </span>
                      ))}
                      {entry.environments.map((type) => (
                        <span
                          key={type}
                          className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5"
                        >
                          {type}
                        </span>
                      ))}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {entry.chainIds.map((chainId) => {
                        const chain = chainDirectoryMap[chainId];
                        if (!chain) {
                          return null;
                        }

                        return (
                          <span
                            key={`${entry.id}-${chainId}`}
                            className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] text-[var(--muted)]"
                          >
                            <img src={chain.logo} alt={chain.name} className="h-3.5 w-3.5 object-contain" />
                            {chain.name}
                          </span>
                        );
                      })}
                    </div>

                    <p className="mt-4 text-[12px] leading-5 text-[var(--muted)]">{entry.note}</p>

                    <div className="mt-4 flex items-center gap-2">
                      <a
                        href={entry.url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-primary inline-flex flex-1 items-center justify-center gap-2 px-3 py-2 text-sm"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                        Open tool
                      </a>
                      <a
                        href={entry.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-ghost inline-flex items-center justify-center gap-2 px-3 py-2 text-sm"
                      >
                        <Link2 className="h-4 w-4" />
                        Source
                      </a>
                      {entry.isCustom ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveManualTool(entry.id)}
                          className="btn-ghost h-10 w-10 shrink-0"
                          aria-label={`Delete ${entry.name}`}
                        >
                          <Trash2 className="h-4 w-4 text-[var(--danger)]" />
                        </Button>
                      ) : null}
                    </div>
                  </article>
                );
              })}

              {filteredTools.length === 0 ? (
                <div className="card flex min-h-[200px] items-center justify-center p-6 md:col-span-2 2xl:col-span-3">
                  <p className="text-sm text-[var(--muted)]">
                    Tidak ada tool deploy yang cocok. Coba ubah chain, asset type, atau keyword.
                  </p>
                </div>
              ) : null}
            </div>
          </section>

          <aside className="space-y-4">
            <section className="card glossy rounded-[1.7rem] p-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10px] uppercase tracking-[0.24em] text-[var(--muted)]">
                <Plus className="h-3.5 w-3.5 text-[var(--accent)]" />
                Manual entry
              </div>

              <h3 className="mt-3 text-lg font-semibold text-[var(--text)]">Tambah deploy tool manual</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                Simpan tool deploy tambahan dengan nama web, link, dan logo sendiri. Data ini disimpan lokal di browser kamu.
              </p>

              <div className="mt-4 space-y-3">
                <div className="space-y-1.5">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">Nama web</p>
                  <Input
                    value={manualForm.name}
                    onChange={(event) => updateManualForm('name', event.target.value)}
                    placeholder="Contoh: Mintlify Studio"
                    className="input"
                  />
                </div>

                <div className="space-y-1.5">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">Link tool</p>
                  <Input
                    value={manualForm.url}
                    onChange={(event) => updateManualForm('url', event.target.value)}
                    placeholder="https://..."
                    className="input"
                  />
                </div>

                <div className="space-y-1.5">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">Link source / docs</p>
                  <Input
                    value={manualForm.sourceUrl}
                    onChange={(event) => updateManualForm('sourceUrl', event.target.value)}
                    placeholder="Optional. Kalau kosong, pakai link tool."
                    className="input"
                  />
                </div>

                <div className="space-y-1.5">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">Logo web</p>
                  <Input
                    value={manualForm.logo}
                    onChange={(event) => updateManualForm('logo', event.target.value)}
                    placeholder="/logos/custom.png atau https://..."
                    className="input"
                  />
                </div>

                    <div className="rounded-[1rem] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-[0.9rem] border border-[var(--border)] bg-[var(--surface)]">
                      {manualPreviewLogo ? (
                        <img
                          src={manualPreviewLogo}
                          alt={manualForm.name || 'Manual logo preview'}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Globe className="h-4 w-4 text-[var(--muted)]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--text)]">
                        {manualForm.name.trim() || 'Preview deploy tool'}
                      </p>
                      <p className="truncate text-[11px] text-[var(--muted)]">
                        {manualForm.url.trim() || 'Link tool akan tampil di sini'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">Asset</p>
                    <select
                      value={manualForm.assetType}
                      onChange={(event) => updateManualForm('assetType', event.target.value as DeployAssetType)}
                      className="input w-full text-sm text-[var(--text)] outline-none"
                    >
                      {assetFilters.filter((filter): filter is DeployAssetType => filter !== 'All').map((filter) => (
                        <option key={filter} value={filter}>{filter}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">Chain</p>
                    <select
                      value={manualForm.chainId}
                      onChange={(event) => updateManualForm('chainId', event.target.value)}
                      className="input w-full text-sm text-[var(--text)] outline-none"
                    >
                      {Object.values(chainDirectoryMap).map((entry) => (
                        <option key={entry.id} value={entry.id}>{entry.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">Environment</p>
                    <select
                      value={manualForm.environment}
                      onChange={(event) => updateManualForm('environment', event.target.value as DeployEnvironment)}
                      className="input w-full text-sm text-[var(--text)] outline-none"
                    >
                      {environmentFilters.filter((filter): filter is DeployEnvironment => filter !== 'All').map((filter) => (
                        <option key={filter} value={filter}>{filter}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">Pricing</p>
                    <select
                      value={manualForm.pricing}
                      onChange={(event) => updateManualForm('pricing', event.target.value as PricingFilter)}
                      className="input w-full text-sm text-[var(--text)] outline-none"
                    >
                      {deployPricing.map((entry) => (
                        <option key={entry} value={entry}>{entry}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">Mode</p>
                  <div className="flex flex-wrap gap-2">
                    {deployModes.map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => updateManualForm('mode', mode)}
                        className={cn(
                          'rounded-full border px-3 py-1.5 text-[11px] font-mono transition-colors duration-150',
                          manualForm.mode === mode
                            ? 'border-[color:color-mix(in_srgb,var(--accent)_42%,var(--border)_58%)] bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]'
                        )}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">Catatan</p>
                  <Textarea
                    value={manualForm.note}
                    onChange={(event) => updateManualForm('note', event.target.value)}
                    placeholder="Opsional. Misal: deploy token cepat tanpa wallet extension tertentu."
                    className="input min-h-[96px]"
                  />
                </div>

                <Button
                  type="button"
                  onClick={handleAddManualTool}
                  disabled={!manualForm.name.trim() || !manualForm.url.trim()}
                  className="btn-primary w-full justify-center"
                >
                  <Plus className="h-4 w-4" />
                  Simpan manual tool
                </Button>
              </div>
            </section>

            <section className="card glossy rounded-[1.7rem] p-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10px] uppercase tracking-[0.24em] text-[var(--muted)]">
                <Rocket className="h-3.5 w-3.5 text-[var(--accent)]" />
                Suggested flow
              </div>

              <h3 className="mt-3 text-lg font-semibold text-[var(--text)]">Stack yang paling praktis</h3>
              <div className="mt-4 space-y-3">
                <div className="rounded-[1rem] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-3">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--muted)]">Fast no-code</p>
                  <p className="mt-2 text-sm text-[var(--text)]">thirdweb Dashboard untuk deploy cepat di banyak chain EVM.</p>
                </div>
                <div className="rounded-[1rem] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-3">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--muted)]">Safer contract template</p>
                  <p className="mt-2 text-sm text-[var(--text)]">
                    OpenZeppelin Wizard + Remix buat generate dan deploy contract yang lebih jelas.
                  </p>
                </div>
                <div className="rounded-[1rem] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-3">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--muted)]">Chain-specific</p>
                  <p className="mt-2 text-sm text-[var(--text)]">
                    Kalau target kamu Solana atau Sui, langsung mulai dari docs resmi supaya flow deploy-nya tidak salah.
                  </p>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </DashboardLayout>
  );
}
