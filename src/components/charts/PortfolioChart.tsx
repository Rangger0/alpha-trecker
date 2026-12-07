import React from 'react';
import { isLightTheme, useTheme } from '@/contexts/ThemeContext';
import { Card, CardContent } from '@/components/ui/card';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  PieChart,
  Activity
} from 'lucide-react';

interface PortfolioData {
  totalValue: number;
  totalChange: number;
  changePercentage: number;
  distribution: {
    name: string;
    value: number;
    percentage: number;
    color: string;
  }[];
  history: {
    date: string;
    value: number;
  }[];
}

const MOCK_PORTFOLIO_DATA: PortfolioData = {
  totalValue: 12500.50,
  totalChange: 1250.75,
  changePercentage: 11.12,
  distribution: [
    { name: 'Ethereum', value: 5000, percentage: 40, color: 'var(--info)' },
    { name: 'BSC', value: 3000, percentage: 24, color: 'var(--accent)' },
    { name: 'Polygon', value: 2500, percentage: 20, color: 'var(--warning)' },
    { name: 'Arbitrum', value: 2000, percentage: 16, color: 'var(--success)' },
  ],
  history: [
    { date: '2024-01', value: 10000 },
    { date: '2024-02', value: 10500 },
    { date: '2024-03', value: 11200 },
    { date: '2024-04', value: 12500 },
  ]
};

export const PortfolioChart: React.FC = () => {
  const { theme } = useTheme();
  const data = MOCK_PORTFOLIO_DATA;

  const isDark = !isLightTheme(theme);

  const maxValue = Math.max(...data.history.map(h => h.value));
  const minValue = Math.min(...data.history.map(h => h.value));

  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className={`border ${
          isDark ? 'bg-[var(--surface)] border-[var(--border)]' : 'bg-[var(--surface)] border-[var(--border)]'
        }`}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-xs font-mono mb-1 ${
                  isDark ? 'text-[var(--muted)]' : 'text-[var(--muted)]'
                }`}>TOTAL_VALUE</p>
                <p className={`text-2xl font-bold font-mono ${
                  isDark ? 'text-[var(--text)]' : 'text-[var(--text)]'
                }`}>
                  ${data.totalValue.toLocaleString()}
                </p>
              </div>
              <div className={`w-10 h-10 rounded flex items-center justify-center ${
                isDark ? 'bg-[var(--accent-soft)] border border-[var(--border-strong)]' : 'bg-[var(--accent-soft)] border border-[var(--border-strong)]'
              }`}>
                <DollarSign className={`w-5 h-5 ${isDark ? 'text-[var(--accent)]' : 'text-[var(--accent)]'}`} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={`border ${
          isDark ? 'bg-[var(--surface)] border-[var(--border)]' : 'bg-[var(--surface)] border-[var(--border)]'
        }`}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-xs font-mono mb-1 ${
                  isDark ? 'text-[var(--muted)]' : 'text-[var(--muted)]'
                }`}>24H_CHANGE</p>
                <div className="flex items-center gap-2">
                  <p className={`text-2xl font-bold font-mono ${
                    data.totalChange >= 0 
                      ? (isDark ? 'text-[var(--accent)]' : 'text-[var(--accent)]')
                      : (isDark ? 'text-[var(--danger)]' : 'text-[var(--danger)]')
                  }`}>
                    {data.totalChange >= 0 ? '+' : ''}{data.totalChange.toLocaleString()}
                  </p>
                  {data.totalChange >= 0 ? (
                    <TrendingUp className={`w-5 h-5 ${isDark ? 'text-[var(--accent)]' : 'text-[var(--accent)]'}`} />
                  ) : (
                    <TrendingDown className={`w-5 h-5 ${isDark ? 'text-[var(--danger)]' : 'text-[var(--danger)]'}`} />
                  )}
                </div>
              </div>
              <div className={`w-10 h-10 rounded flex items-center justify-center ${
                data.totalChange >= 0
                  ? (isDark ? 'bg-[var(--accent-soft)] border border-[var(--border-strong)]' : 'bg-[var(--accent-soft)] border border-[var(--border-strong)]')
                  : (isDark ? 'bg-[color-mix(in_srgb,_var(--danger)_12%,_transparent)] border border-[color-mix(in_srgb,_var(--danger)_40%,_var(--border)_60%)]' : 'bg-[color-mix(in_srgb,_var(--danger)_12%,_transparent)] border border-[color-mix(in_srgb,_var(--danger)_40%,_var(--border)_60%)]')
              }`}>
                <Activity className={`w-5 h-5 ${
                  data.totalChange >= 0
                    ? (isDark ? 'text-[var(--accent)]' : 'text-[var(--accent)]')
                    : (isDark ? 'text-[var(--danger)]' : 'text-[var(--danger)]')
                }`} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={`border ${
          isDark ? 'bg-[var(--surface)] border-[var(--border)]' : 'bg-[var(--surface)] border-[var(--border)]'
        }`}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-xs font-mono mb-1 ${
                  isDark ? 'text-[var(--muted)]' : 'text-[var(--muted)]'
                }`}>CHANGE_%</p>
                <p className={`text-2xl font-bold font-mono ${
                  data.changePercentage >= 0 
                    ? (isDark ? 'text-[var(--accent)]' : 'text-[var(--accent)]')
                    : (isDark ? 'text-[var(--danger)]' : 'text-[var(--danger)]')
                }`}>
                  {data.changePercentage >= 0 ? '+' : ''}{data.changePercentage.toFixed(2)}%
                </p>
              </div>
              <div className={`w-10 h-10 rounded flex items-center justify-center ${
                isDark ? 'bg-[color-mix(in_srgb,_var(--info)_12%,_transparent)] border border-[color-mix(in_srgb,_var(--info)_40%,_var(--border)_60%)]' : 'bg-[color-mix(in_srgb,_var(--info)_12%,_transparent)] border border-[color-mix(in_srgb,_var(--info)_40%,_var(--border)_60%)]'
              }`}>
                <PieChart className={`w-5 h-5 ${isDark ? 'text-[var(--info)]' : 'text-[var(--info)]'}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Distribution Chart */}
      <Card className={`border ${
        isDark ? 'bg-[var(--surface)] border-[var(--border)]' : 'bg-[var(--surface)] border-[var(--border)]'
      }`}>
        <CardContent className="p-4">
          <h3 className={`font-mono font-bold mb-4 ${
            isDark ? 'text-[var(--text)]' : 'text-[var(--text)]'
          }`}>
            {isDark ? '> PORTFOLIO_DISTRIBUTION' : 'Portfolio Distribution'}
          </h3>
          
          <div className="space-y-3">
            {data.distribution.map((item, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className={`font-mono text-sm ${
                      isDark ? 'text-[var(--text)]' : 'text-[var(--text)]'
                    }`}>{item.name}</span>
                    <span className={`font-mono text-sm ${
                      isDark ? 'text-[var(--muted)]' : 'text-[var(--muted)]'
                    }`}>
                      ${item.value.toLocaleString()} ({item.percentage}%)
                    </span>
                  </div>
                  <div className={`h-2 rounded-full overflow-hidden ${
                    isDark ? 'bg-[var(--bg)]' : 'bg-[var(--surface-2)]'
                  }`}>
                    <div 
                      className="h-full rounded-full transition-all duration-200"
                      style={{ 
                        width: `${item.percentage}%`,
                        backgroundColor: item.color
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Simple Bar Chart History */}
      <Card className={`border ${
        isDark ? 'bg-[var(--surface)] border-[var(--border)]' : 'bg-[var(--surface)] border-[var(--border)]'
      }`}>
        <CardContent className="p-4">
          <h3 className={`font-mono font-bold mb-4 ${
            isDark ? 'text-[var(--text)]' : 'text-[var(--text)]'
          }`}>
            {isDark ? '> VALUE_HISTORY' : 'Value History'}
          </h3>
          
          <div className="flex items-end gap-2 h-32">
            {data.history.map((item, idx) => {
              const height = ((item.value - minValue) / (maxValue - minValue)) * 100;
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full flex items-end justify-center h-24">
                    <div 
                      className={`w-full max-w-[40px] rounded-t transition-all duration-200 ${
                        isDark ? 'bg-[var(--accent-strong)]' : 'bg-[var(--accent-strong)]'
                      }`}
                      style={{ height: `${Math.max(height, 10)}%` }}
                    />
                  </div>
                  <span className={`font-mono text-xs ${
                    isDark ? 'text-[var(--muted)]' : 'text-[var(--muted)]'
                  }`}>
                    {item.date}
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
