import { useCurrencyRate } from '@/hooks/use-currency-rate';
import { ArrowRightLeft } from 'lucide-react';

interface CurrencyConverterProps {
  isDark: boolean;
}

export function CurrencyConverter({ isDark }: CurrencyConverterProps) {
  const { rate, loading, error, lastUpdated } = useCurrencyRate();

  const formatRate = (value: number) => {
    if (value >= 1) {
      return value.toFixed(0);
    }
    return value.toFixed(6);
  };

  return (
    <section className={`relative overflow-hidden rounded-[1.1rem] border p-3 shadow-none h-full ${
      isDark 
        ? 'border-[var(--border)] bg-[var(--surface-2)]' 
        : 'border-[var(--border)] bg-[var(--surface-2)]'
    }`}>
      <div className="relative h-full flex flex-col">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[0.8rem] border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)]">
              <ArrowRightLeft className="h-3 w-3" />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] uppercase tracking-[0.2em] text-[var(--muted)]">Exchange</p>
              <h3 className="text-[12px] font-semibold leading-none text-[var(--text)]">IDR / USD</h3>
            </div>
          </div>

          <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 text-[8px] uppercase tracking-[0.18em] text-[var(--accent)] flex-shrink-0">
            Live
          </span>
        </div>

        {loading && !rate ? (
          <div className="mt-2 flex-1 space-y-2">
            <div className="h-8 rounded-lg bg-[var(--border)]" />
            <div className="h-8 rounded-lg bg-[var(--border)]" />
          </div>
        ) : error || !rate ? (
          <p className="mt-2 text-[9px] text-[var(--muted)]">{error || 'Unable to load'}</p>
        ) : (
          <div className="mt-2 flex-1 space-y-1.5">
            <div className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5">
              <div>
                <p className="text-[8px] uppercase tracking-[0.18em] text-[var(--muted)]">1 USD</p>
                <p className="text-[12px] font-semibold tabular-nums text-[var(--text)]">{formatRate(rate.usdToIdr)} IDR</p>
              </div>
              <span className="text-[9px] text-[var(--muted)]">≈ Rp {Math.round(rate.usdToIdr).toLocaleString('id-ID')}</span>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5">
              <div>
                <p className="text-[8px] uppercase tracking-[0.18em] text-[var(--muted)]">1 IDR</p>
                <p className="text-[12px] font-semibold tabular-nums text-[var(--text)]">${formatRate(rate.idrToUsd)}</p>
              </div>
              <span className="text-[9px] text-[var(--muted)]">{rate.idrToUsd.toFixed(7)}</span>
            </div>

            <p className="text-[8px] text-[var(--muted)] px-1">
              {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}` : ''}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
