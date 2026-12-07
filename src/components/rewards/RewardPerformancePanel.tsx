import { useCallback, useMemo } from "react";
import { Coins, Sparkles, Trophy } from "lucide-react";
import { Sparkline } from "@/components/charts/Sparkline";
import { useI18n } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import type { AirdropReward } from "@/types";

interface RewardPerformancePanelProps {
  rewards: AirdropReward[];
  isDark: boolean;
  className?: string;
  title?: string;
  subtitle?: string;
  compact?: boolean;
  embedded?: boolean;
}

const getRewardTimelineDate = (reward: AirdropReward) => reward.claimedAt || reward.tgeDate || reward.createdAt;

export function RewardPerformancePanel({
  rewards,
  isDark,
  className,
  title,
  subtitle,
  compact = false,
  embedded = false,
}: RewardPerformancePanelProps) {
  const { t, formatCompactCurrency, formatCurrency, formatDate } = useI18n();
  const resolvedTitle = title ?? t("rewardVault.title");
  const resolvedSubtitle = subtitle ?? t("rewardVault.timelineSubtitle");

  const formatLabelDate = useCallback((value?: string | null) => {
    if (!value) return t("rewardPanel.noPayoutYet");
    return formatDate(value, { month: "short", day: "numeric" });
  }, [formatDate, t]);

  const claimedRewards = useMemo(
    () =>
      rewards
        .filter((reward) => reward.claimStatus === "Claimed" && reward.amountUsd > 0)
        .sort(
          (left, right) =>
            new Date(getRewardTimelineDate(left)).getTime() - new Date(getRewardTimelineDate(right)).getTime()
        ),
    [rewards]
  );

  const totalEarned = useMemo(
    () => claimedRewards.reduce((sum, reward) => sum + reward.amountUsd, 0),
    [claimedRewards]
  );

  const averageClaim = claimedRewards.length > 0 ? totalEarned / claimedRewards.length : 0;
  const bestReward = claimedRewards.reduce((best, reward) => (reward.amountUsd > best.amountUsd ? reward : best), claimedRewards[0]);
  const latestReward = claimedRewards[claimedRewards.length - 1];

  const chartData = useMemo(() => {
    return claimedRewards.slice(-8).reduce<Array<{
      label: string;
      fullDate: string;
      amount: number;
      trend: number;
      cumulative: number;
      token: string;
    }>>((timeline, reward, index, source) => {
      const previousTotal = timeline[timeline.length - 1]?.cumulative ?? 0;
      const cumulative = previousTotal + reward.amountUsd;
      const trendWindow = source.slice(Math.max(0, index - 2), index + 1);
      const trend = trendWindow.reduce((sum, item) => sum + item.amountUsd, 0) / trendWindow.length;

      timeline.push({
        label: formatLabelDate(getRewardTimelineDate(reward)),
        fullDate: getRewardTimelineDate(reward),
        amount: Number(reward.amountUsd.toFixed(2)),
        trend: Number(trend.toFixed(2)),
        cumulative: Number(cumulative.toFixed(2)),
        token: reward.tokenSymbol || t("rewardPanel.realizedPayout"),
      });

      return timeline;
    }, []);
  }, [claimedRewards, formatLabelDate, t]);

  const emptyState = claimedRewards.length === 0;
  const dashboardCompact = compact && embedded;
  const panelToneClass = isDark ? "text-[var(--text)]" : "text-[var(--text)]";
  const compactSummaryCards = [
    {
      label: t("rewardPanel.totalRealized"),
      value: formatCompactCurrency(totalEarned),
      meta: t("rewardPanel.recordedCount", { count: claimedRewards.length }),
      icon: Coins,
    },
    {
      label: t("rewardPanel.claimedProjects"),
      value: String(claimedRewards.length).padStart(2, "0"),
      meta: averageClaim > 0 ? t("rewardPanel.avgClaimMeta", { value: formatCompactCurrency(averageClaim) }) : t("rewardPanel.noClaimYet"),
      icon: Sparkles,
    },
    {
      label: t("rewardPanel.bestPayout"),
      value: bestReward ? formatCompactCurrency(bestReward.amountUsd) : formatCompactCurrency(0),
      meta: bestReward?.tokenSymbol ? bestReward.tokenSymbol : t("rewardPanel.waitingReward"),
      icon: Trophy,
    },
    {
      label: t("rewardPanel.latestRealized"),
      value: latestReward ? formatCurrency(latestReward.amountUsd) : formatCurrency(0),
      meta: latestReward
        ? `${formatLabelDate(getRewardTimelineDate(latestReward))}${latestReward.tokenSymbol ? ` • ${latestReward.tokenSymbol}` : ""}`
        : t("rewardPanel.noPayoutYet"),
      icon: Sparkles,
    },
  ];
  const chartTotal = chartData.reduce((sum, item) => sum + item.amount, 0);
  const chartAverage = chartData.length > 0 ? chartTotal / chartData.length : 0;
  const chartPeak = chartData.reduce((best, item) => (item.amount > best.amount ? item : best), chartData[0]);
  const previousWindowAverage =
    chartData.length > 1 ? chartData.slice(0, -1).reduce((sum, item) => sum + item.amount, 0) / (chartData.length - 1) : 0;
  const latestChartPoint = chartData[chartData.length - 1];
  const chartChange =
    previousWindowAverage > 0 && latestChartPoint
      ? ((latestChartPoint.amount - previousWindowAverage) / previousWindowAverage) * 100
      : 0;
  const chartChangeLabel = `${chartChange >= 0 ? "+" : ""}${chartChange.toFixed(1)}%`;
  const chartStats = [
    { label: t("rewardPanel.windowPayout"), value: formatCompactCurrency(chartTotal) },
    { label: t("rewardPanel.averageClaim"), value: formatCompactCurrency(chartAverage || 0) },
    { label: t("rewardPanel.peakReward"), value: chartPeak ? formatCompactCurrency(chartPeak.amount) : formatCompactCurrency(0) },
    { label: t("rewardPanel.latestReward"), value: latestChartPoint ? formatCompactCurrency(latestChartPoint.amount) : formatCompactCurrency(0) },
  ];

  return (
    <section
      className={cn(
        "relative overflow-hidden",
        embedded ? "p-0" : "card glossy",
        embedded ? "" : compact ? "p-4 sm:p-5" : "p-6 sm:p-7",
        embedded ? "" : "",
        !embedded && "shadow-none",
        panelToneClass,
        className
      )}
      style={embedded ? undefined : { backgroundImage: 'none' }}
    >
      <div className="relative">
        <div className={cn("flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between", compact && "gap-3")}>
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--muted)]" />
              {t("rewardPanel.badge")}
            </div>
            <h2 className={cn("font-semibold tracking-tight text-[var(--text)]", dashboardCompact ? "mt-3 text-[1.1rem]" : compact ? "mt-3 text-[1.5rem]" : "mt-4 text-2xl")}>{resolvedTitle}</h2>
            <p className={cn("max-w-2xl text-[var(--muted)]", dashboardCompact ? "mt-1.5 text-[12px] leading-5" : compact ? "mt-2 text-[12px] leading-5" : "mt-2 text-sm")}>{resolvedSubtitle}</p>
          </div>

          {!emptyState && !dashboardCompact && (
            <div className={cn("rounded-[1rem] border border-[var(--border)] bg-[var(--surface-2)] text-right", compact ? "px-4 py-3 lg:min-w-[152px]" : "px-4 py-3")}>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--muted)]">{t("rewardPanel.latestRealized")}</p>
              <p className={cn("mt-2 font-semibold text-[var(--text)]", compact ? "text-[15px]" : "text-lg")}>{formatCurrency(latestReward.amountUsd)}</p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                {formatLabelDate(getRewardTimelineDate(latestReward))}
                {latestReward.tokenSymbol ? ` • ${latestReward.tokenSymbol}` : ""}
              </p>
            </div>
          )}
        </div>

        {dashboardCompact ? (
          <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            {compactSummaryCards.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="flex min-h-[94px] flex-col justify-between rounded-[1rem] border border-[var(--border)] bg-[var(--surface)] p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">{card.label}</p>
                    <Icon className="h-3.5 w-3.5 text-[var(--muted)]" />
                  </div>
                  <p className="mt-3 text-[1.3rem] font-semibold leading-none text-[var(--text)]">{card.value}</p>
                  <p className="mt-1.5 text-[11px] text-[var(--muted)]">{card.meta}</p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className={cn("grid gap-3 sm:grid-cols-3", compact ? "mt-4" : "mt-6")}>
            <div className={cn("flex min-h-[112px] flex-col justify-between rounded-[1rem] border border-[var(--border)] bg-[var(--surface-2)]", compact ? "p-3" : "p-4")}>
              <div className="flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--muted)]">{t("rewardPanel.totalRealized")}</p>
                <Coins className="h-4 w-4 text-[var(--muted)]" />
              </div>
              <p className={cn("mt-3 font-semibold text-[var(--text)]", compact ? "text-[1.6rem]" : "text-3xl")}>{formatCompactCurrency(totalEarned)}</p>
            </div>

            <div className={cn("flex min-h-[112px] flex-col justify-between rounded-[1rem] border border-[var(--border)] bg-[var(--surface-2)]", compact ? "p-3" : "p-4")}>
              <div className="flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--muted)]">{t("rewardPanel.claimedProjects")}</p>
                <span className="text-xs font-semibold text-[var(--muted)]">{String(claimedRewards.length).padStart(2, "0")}</span>
              </div>
              <p className={cn("mt-3 font-semibold text-[var(--text)]", compact ? "text-[1.6rem]" : "text-3xl")}>{claimedRewards.length}</p>
            </div>

            <div className={cn("flex min-h-[112px] flex-col justify-between rounded-[1rem] border border-[var(--border)] bg-[var(--surface-2)]", compact ? "p-3" : "p-4")}>
              <div className="flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--muted)]">{t("rewardPanel.bestPayout")}</p>
                <Trophy className="h-4 w-4 text-[var(--muted)]" />
              </div>
              <p className={cn("mt-3 font-semibold text-[var(--text)]", compact ? "text-[1.6rem]" : "text-3xl")}>
                {bestReward ? formatCompactCurrency(bestReward.amountUsd) : formatCompactCurrency(0)}
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                {t("rewardPanel.avgClaimMeta", { value: formatCompactCurrency(averageClaim || 0) })}
              </p>
            </div>
          </div>
        )}

        {!dashboardCompact ? (
        <div className={cn("rounded-[1.15rem] border border-[var(--border)] bg-[var(--surface-2)]", compact ? "mt-4 p-3.5" : "mt-6 p-4")}>
          {emptyState ? (
            <div className={cn("flex flex-col items-center justify-center text-center", compact ? "h-[154px]" : "h-[220px]")}>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]">
                <Coins className="h-6 w-6" />
              </div>
              <p className="mt-4 text-lg font-medium text-[var(--text)]">{t("rewardPanel.emptyTitle")}</p>
              <p className="mt-2 max-w-md text-sm text-[var(--muted)]">
                {t("rewardPanel.emptyDescription")}
              </p>
            </div>
          ) : (
            <div>
              <div className="mb-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(320px,520px)] xl:items-end">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
                    {t("rewardPanel.analysis")}
                  </div>
                  <p className="mt-2 text-xs text-[var(--muted)]">
                    {t("rewardPanel.activeTimeline", { count: chartData.length })}
                  </p>
                  <div className="mt-4 flex flex-wrap items-end gap-3">
                    <p className="text-[2.2rem] font-semibold leading-none text-[var(--text)]">{formatCompactCurrency(chartTotal)}</p>
                    <span
                      className="inline-flex items-center rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent)]"
                    >
                      {chartChangeLabel}
                    </span>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {chartStats.map((stat) => (
                    <div key={stat.label} className="flex min-h-[84px] flex-col justify-between rounded-[1rem] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">{stat.label}</p>
                      <p className="mt-2.5 text-lg font-semibold text-[var(--text)]">{stat.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className={cn(compact ? "h-[220px]" : "h-[300px]", "flex flex-col")}>
                <Sparkline
                  values={chartData.map((item) => item.trend)}
                  area
                  height={56}
                  className="h-14 w-full shrink-0"
                  ariaLabel={t("rewardPanel.trendLine")}
                />
                <div className="mt-3 flex min-h-0 flex-1 gap-2">
                  {chartData.map((item) => {
                    const peakAmount = chartPeak?.amount ?? 0;
                    const heightPct = peakAmount > 0 ? Math.max(6, (item.amount / peakAmount) * 100) : 0;
                    return (
                      <div
                        key={item.label}
                        className="flex h-full min-w-0 flex-1 flex-col items-center gap-1.5"
                        title={`${formatLabelDate(item.fullDate)} • ${item.token}: ${formatCurrency(item.amount)}`}
                      >
                        <span className="truncate text-[10px] font-medium tabular-nums text-[var(--muted)]">
                          {formatCompactCurrency(item.amount)}
                        </span>
                        <div className="flex min-h-0 w-full flex-1 items-end justify-center">
                          <div
                            className="w-full max-w-[36px] rounded-t-[6px] bg-[var(--accent)] transition-[height] duration-200"
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-2 flex gap-2 border-t border-[var(--border)] pt-2">
                  {chartData.map((item) => (
                    <span key={item.label} className="min-w-0 flex-1 truncate text-center text-[10px] text-[var(--muted)]">
                      {item.label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-[var(--muted)]">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
                  {t("rewardPanel.realizedPayout")}
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-[2px] w-5 rounded-full bg-[var(--accent)]" />
                  {t("rewardPanel.trendLine")}
                </span>
                <span className="ml-auto">
                  {latestChartPoint ? t("rewardPanel.latestDate", { date: formatLabelDate(latestChartPoint.fullDate) }) : ""}
                </span>
              </div>
            </div>
          )}
        </div>
        ) : null}
      </div>
    </section>
  );
}
