// PriorityProjectsPage.tsx
import { useState, useMemo, useEffect } from 'react';
import { isLightTheme, useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  ArrowRight, 
  Star, 
  Flag, 
  Clock, 
  Wallet,
  X,
  ArrowUpRight,
  Activity,
  CheckCircle2,
  DatabaseZap,
} from 'lucide-react';
import { useAirdrops } from '@/hooks/use-airdrops';
import { useWallets } from '@/hooks/use-wallets';
import type { Airdrop, PriorityLevel } from '@/types';
import { AirdropModal } from '@/components/modals/AirdropModal';
import { DeleteConfirmModal } from '@/components/modals/DeleteConfirmModal';
import { supabase } from '@/lib/supabase';
import { emitAirdropsSync, invalidateAirdropsCache } from '@/lib/airdrops-store';

interface PriorityProject {
  id: string;
  name: string;
  icon: string;
  logo?: string;
  link: string;
  status: string;
  completed: boolean;
  priorityScore: number;
  walletCount: number;
  deadline?: string;
  priority: PriorityLevel;
  rawAirdrop: Airdrop;
}

const getAccentColor = (priority: PriorityLevel) => {
  switch(priority) {
    case 'High': return 'var(--danger)';
    case 'Medium': return 'var(--warning)';
    case 'Low': return 'var(--accent)';
    default: return 'var(--accent)';
  }
};

const formatDeadline = (value?: string) => {
  if (!value) return 'No deadline';
  const parsed = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
  if (Number.isNaN(parsed.getTime())) return value;

  return parsed.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export function PriorityProjectsPage() {
  const { theme } = useTheme();
  const { session } = useAuth();
  const isDark = !isLightTheme(theme);
  const { airdrops, refetch } = useAirdrops();
  const { wallets } = useWallets();
  const [searchQuery, setSearchQuery] = useState('');
  const [logoError, setLogoError] = useState<Record<string, boolean>>({});
  
  const [selectedAirdrop, setSelectedAirdrop] = useState<Airdrop | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isRemoveModalOpen, setIsRemoveModalOpen] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    refetch();
  }, [refetch]);

  // build map of projectId -> walletCount
  const walletCountMap: Record<string, number> = useMemo(() => {
    const map: Record<string, number> = {};
    if (!Array.isArray(wallets)) return map;
    wallets.forEach((wallet: any) => {
      // support multiple naming conventions (projectId or project_id) to avoid mismatch
      const pid = wallet.projectId ?? wallet.project_id ?? wallet.project_id?.toString() ?? wallet.project?.id;
      if (!pid) return;
      map[pid] = (map[pid] || 0) + 1;
    });
    return map;
  }, [wallets]);

  // total wallets derived from walletCountMap (keeps numbers in sync with per-project counts)
  const totalWallets = useMemo(() => {
    return Object.values(walletCountMap).reduce((sum, n) => sum + (n || 0), 0);
  }, [walletCountMap]);

  const priorityProjects: PriorityProject[] = useMemo(() => {
    const filtered = airdrops.filter((a: Airdrop) => a.isPriority === true);
    return filtered.map((airdrop: Airdrop) => {
      const wCount = walletCountMap[airdrop.id] || 0;
      let priorityScore = 0;
      
      if (airdrop.priority === 'High') priorityScore += 30;
      else if (airdrop.priority === 'Medium') priorityScore += 20;
      else if (airdrop.priority === 'Low') priorityScore += 10;
      else priorityScore += 5;
      
      if (airdrop.isPriority) priorityScore += 10;
      if (wCount > 1) priorityScore += wCount * 5;
      if (airdrop.status === 'Ongoing') priorityScore += 5;
      else if (airdrop.status === 'Planning') priorityScore += 3;
      
      if (airdrop.deadline) {
        const daysUntil = Math.ceil((new Date(airdrop.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        if (daysUntil > 0 && daysUntil <= 3) priorityScore += 20;
        else if (daysUntil > 3 && daysUntil <= 7) priorityScore += 15;
        else if (daysUntil > 7 && daysUntil <= 30) priorityScore += 8;
      }

      return {
        id: airdrop.id,
        name: airdrop.projectName,
        icon: airdrop.projectName[0].toUpperCase(),
        logo: airdrop.projectLogo,
        link: airdrop.platformLink || '#',
        status: airdrop.status === 'Done' ? 'Completed' : 'Active',
        completed: airdrop.status === 'Done',
        priorityScore,
        walletCount: wCount,
        deadline: airdrop.deadline,
        priority: airdrop.priority || 'Low',
        rawAirdrop: airdrop
      };
    }).sort((a: PriorityProject, b: PriorityProject) => b.priorityScore - a.priorityScore);
  }, [airdrops, walletCountMap]);

  const filteredProjects = priorityProjects.filter((p: PriorityProject) => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLogoError = (id: string) => {
    setLogoError(prev => ({ ...prev, [id]: true }));
  };

  const handleViewDetails = (project: PriorityProject) => {
    setSelectedAirdrop(project.rawAirdrop);
    setIsEditModalOpen(true);
  };

  const handleRemoveClick = (e: React.MouseEvent, project: PriorityProject) => {
    e.stopPropagation();
    setRemovingId(project.id);
    setIsRemoveModalOpen(true);
  };

  const confirmRemove = async () => {
    if (!removingId) return;
    try {
      const { error } = await supabase
        .from('airdrops')
        .update({ is_priority: false, priority: 'Low' })
        .eq('id', removingId);
      if (error) throw error;
      if (session?.user?.id) {
        invalidateAirdropsCache(session.user.id);
        emitAirdropsSync({ userId: session.user.id });
      }
      await refetch();
      setIsRemoveModalOpen(false);
      setRemovingId(null);
    } catch (error) {
      console.error('Failed to remove:', error);
    }
  };

  const handleModalClose = () => {
    setIsEditModalOpen(false);
    setSelectedAirdrop(null);
    if (session?.user?.id) {
      invalidateAirdropsCache(session.user.id);
      emitAirdropsSync({ userId: session.user.id });
    }
    refetch();
  };

  const removingProject = priorityProjects.find(p => p.id === removingId);
  const completedCount = priorityProjects.filter((project) => project.completed).length;
  const activeCount = priorityProjects.length - completedCount;
  const averageScore = priorityProjects.length > 0
    ? Math.round(priorityProjects.reduce((sum, project) => sum + project.priorityScore, 0) / priorityProjects.length)
    : 0;
  const walletCoverage = priorityProjects.length > 0
    ? Math.round((priorityProjects.filter((project) => project.walletCount > 0).length / priorityProjects.length) * 100)
    : 0;

  return (
    <DashboardLayout disableMonochrome>
      <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6">
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px] xl:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                <Star className="h-3.5 w-3.5" />
                Alpha Tracker priority desk
              </div>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--text)]">Priority Projects</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
                Fokus ke project yang paling perlu dieksekusi: score diurutkan dari priority, deadline, status aktif, dan jumlah wallet yang tersambung.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
                  {activeCount} active lanes
                </span>
                <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
                  {walletCoverage}% wallet coverage
                </span>
              </div>
            </div>

            <div className="rounded-[1.2rem] border border-[var(--border)] bg-[var(--surface-2)] p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--muted)]">Alpha focus score</p>
                <Activity className="h-4 w-4 text-[var(--accent)]" />
              </div>
              <p className="mt-2 text-3xl font-semibold text-[var(--text)]">{averageScore}</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full border border-[var(--border)] bg-[var(--surface)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)]"
                  style={{ width: `${Math.min(100, averageScore)}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-[var(--muted)]">
                Real-time dari {priorityProjects.length} project prioritas, bukan angka demo.
              </p>
            </div>
          </div>
        </div>

        <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="card rounded-[1rem] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 flex items-center gap-3">
            <Star className="w-5 h-5 text-[var(--accent)]" />
            <div>
              <p className="text-xs font-mono text-[var(--muted)]">Priority Projects</p>
              <p className="text-xl font-bold font-mono text-[var(--text)]">{priorityProjects.length}</p>
            </div>
          </div>
          <div className="card rounded-[1rem] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 flex items-center gap-3">
            <Wallet className="w-5 h-5 text-[var(--info)]" />
            <div>
              <p className="text-xs font-mono text-[var(--muted)]">Total Wallets</p>
              <p className="text-xl font-bold font-mono text-[var(--text)]">{totalWallets}</p>
            </div>
          </div>
          <div className="card rounded-[1rem] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 flex items-center gap-3">
            <DatabaseZap className="w-5 h-5 text-[var(--warning)]" />
            <div>
              <p className="text-xs font-mono text-[var(--muted)]">Avg Score</p>
              <p className="text-xl font-bold font-mono text-[var(--text)]">{averageScore}</p>
            </div>
          </div>
          <div className="card rounded-[1rem] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-[var(--success)]" />
            <div>
              <p className="text-xs font-mono text-[var(--muted)]">Completed</p>
              <p className="text-xl font-bold font-mono text-[var(--text)]">{completedCount}</p>
            </div>
          </div>
        </div>

        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="relative max-w-md group flex-1">
            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${isDark ? 'text-[var(--muted)] group-focus-within:text-[var(--accent)]' : 'text-[var(--muted)] group-focus-within:text-[var(--accent)]'}`} />
            <Input
              placeholder="Search Alpha priority..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`pl-10 font-mono border-2 transition-all duration-200 ${isDark 
                ? 'bg-[var(--bg)] border-[var(--border)] text-[var(--text)] focus:border-[var(--accent)]' 
                : 'bg-[var(--surface-2)] border-[var(--border)] text-[var(--text)] focus:border-[var(--accent)]'
              }`}
            />
          </div>
          
          <Button
            variant="outline"
            className={`font-mono border-2 transition-all duration-200 ${isDark 
              ? 'border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent-soft)]' 
              : 'border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent-soft)]'
            }`}
            onClick={() => window.location.href = '/dashboard'}
          >
            Sync Dashboard
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="card py-16 text-center">
            <Star className={`w-16 h-16 mx-auto mb-4 ${isDark ? 'text-[var(--text)]' : 'text-[var(--text)]'}`} />
            <h3 className={`font-mono font-bold mb-2 ${isDark ? 'text-[var(--text)]' : 'text-[var(--text)]'}`}>
              No Priority Projects
            </h3>
            <p className={`font-mono text-sm mb-4 ${isDark ? 'text-[var(--muted)]' : 'text-[var(--muted)]'}`}>
              Mark projects as priority or set High/Medium priority level to see them here.
            </p>
            <Button
              onClick={() => window.location.href = '/dashboard'}
              className={`font-mono border-2 ${
                isDark 
                  ? 'bg-[var(--accent)] text-[var(--on-accent)] border-[var(--accent)]' 
                  : 'bg-[var(--accent)] text-[var(--on-accent)] border-[var(--accent)]'
              }`}
            >
              Go to Dashboard
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {filteredProjects.map((project, index) => {
              const accent = getAccentColor(project.priority);
              
              return (
                <div
                  key={project.id}
                  className={`
                    card relative p-4 overflow-hidden group cursor-pointer
                    transition-all duration-200 ease-out
                    transform 
                    ${isDark
                      ? "bg-[var(--surface)] border-[var(--border)] hover:border-[var(--border-strong)]"
                      : "bg-[var(--surface)] border-[var(--border)] hover:border-[var(--border-strong)]"}
                  `}
                  style={{ borderLeft: `3px solid ${accent}`, ['--mac-delay' as any]: `${index * 26}ms` }}
                >
                  {/* Remove button */}
                  <button
                    onClick={(e) => handleRemoveClick(e, project)}
                    className={`absolute top-2 right-2 z-20 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 ${
                      isDark 
                        ? 'bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--danger)]' 
                        : 'bg-[var(--surface-2)] text-[var(--muted)] hover:text-[var(--danger)]'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>

                  <div className="relative flex h-full flex-col">
                    <div className="flex items-start gap-3 mb-3">
                      <div 
                        className="w-12 h-12 rounded-xl overflow-hidden border flex-shrink-0 transition-transform duration-200 flex items-center justify-center"
                        style={{
                          background: isDark ? 'var(--bg)' : 'var(--surface-2)',
                          borderColor: 'var(--border)',
                        }}
                      >
                        {project.logo && !logoError[project.id] ? (
                          <img 
                            src={project.logo} 
                            alt={project.name}
                            className="w-full h-full object-cover"
                            onError={() => handleLogoError(project.id)}
                          />
                        ) : (
                          <div 
                            className="w-full h-full flex items-center justify-center font-bold text-lg"
                            style={{ color: accent }}
                          >
                            {project.icon}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className={`font-mono font-bold text-sm transition-colors truncate ${isDark ? 'text-[var(--text)]' : 'text-[var(--text)]'}`}>
                          {project.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span 
                            className="text-[10px] font-mono px-1.5 py-0.5 rounded border flex items-center gap-1"
                            style={{ color: accent, borderColor: `${accent}40`, background: `${accent}10` }}
                          >
                            <Flag className="w-2.5 h-2.5" />
                            {project.priority}
                          </span>
                          {project.walletCount > 0 && (
                            <span className={`text-[10px] font-mono flex items-center gap-1 ${isDark ? 'text-[var(--muted)]' : 'text-[var(--muted)]'}`}>
                              <Wallet className="w-2.5 h-2.5" />
                              {project.walletCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="mb-3 grid grid-cols-3 gap-2">
                      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-2">
                        <p className="text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">Score</p>
                        <p className="mt-1 text-sm font-semibold text-[var(--text)]">{project.priorityScore}</p>
                      </div>
                      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-2">
                        <p className="text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">Status</p>
                        <p className="mt-1 truncate text-sm font-semibold text-[var(--text)]">{project.completed ? 'Done' : 'Active'}</p>
                      </div>
                      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-2">
                        <p className="text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">Wallet</p>
                        <p className="mt-1 text-sm font-semibold text-[var(--text)]">{project.walletCount}</p>
                      </div>
                    </div>

                    <div className="mb-3 flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: project.completed ? 'var(--success)' : 'var(--warning)' }} />
                      <span className="text-[10px] font-mono flex-1 text-[var(--muted)]">
                        {project.completed ? 'Completed lane' : 'Execution lane'}
                      </span>
                      <span className="text-[10px] font-mono flex items-center gap-1 text-[var(--muted)]">
                        <Clock className="w-2.5 h-2.5" />
                        {formatDeadline(project.deadline)}
                      </span>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      className={`w-full font-mono text-[10px] border transition-all duration-200 ${isDark 
                        ? 'border-[var(--border)] text-[var(--text)] hover:bg-[var(--accent-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)]' 
                        : 'border-[var(--border)] text-[var(--text)] hover:bg-[var(--accent-soft)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                      }`}
                      onClick={() => handleViewDetails(project)}
                    >
                      View Details
                      <ArrowUpRight className="w-3 h-3 ml-1" />
                    </Button>
                  </div>

                  {/* Bottom accent line */}
                  <div 
                    className="absolute bottom-0 left-0 h-[2px] w-0 group-hover:w-full transition-all duration-200"
                    style={{ background: accent }}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AirdropModal
        isOpen={isEditModalOpen}
        onClose={handleModalClose}
        onSubmit={() => { setTimeout(() => refetch(), 500); handleModalClose(); }}
        mode="edit"
        airdrop={selectedAirdrop}
        isDark={isDark}
      />

      <DeleteConfirmModal
        isOpen={isRemoveModalOpen}
        onClose={() => { setIsRemoveModalOpen(false); setRemovingId(null); }}
        onConfirm={confirmRemove}
        projectName={removingProject?.name || 'this project'}
        isDark={isDark}
        title="Remove from Priority"
        description="This will remove the project from your priority list, but it will remain in your dashboard."
        confirmLabel="Remove"
        variant="remove"
      />
    </DashboardLayout>
  );
}
