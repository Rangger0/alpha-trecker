// ALPHA TRECKER - Airdrop Modal (Add/Edit)
import { useState, useEffect } from 'react';
import {
  DialogClose,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, X, Loader2, Calendar, Flag } from 'lucide-react';
import { useI18n } from '@/contexts/LanguageContext';
import type { Airdrop, AirdropType, AirdropStatus, Task, PriorityLevel, ProjectCategory, FarmingStrategy } from '@/types';
import { FARMING_STRATEGIES, PROJECT_CATEGORIES } from '@/types';
import { PREDEFINED_ECOSYSTEMS } from '@/lib/ecosystems';
import { generateId } from '@/services/crypto';

const AIRDROP_STATUSES: AirdropStatus[] = ['Planning', 'Ongoing', 'Done', 'Dropped'];
const PRIORITY_LEVELS: PriorityLevel[] = ['Low', 'Medium', 'High'];

const LEGACY_TYPE_BY_STRATEGY: Partial<Record<FarmingStrategy, AirdropType>> = {
  Testnet: 'Testnet',
  Retroactive: 'Retroactive',
  Quest: 'Quest',
  'Daily Check-in': 'Daily',
  Waitlist: 'Waitlist',
  Node: 'Node',
};

const LEGACY_TYPE_BY_CATEGORY: Partial<Record<ProjectCategory, AirdropType>> = {
  AI: 'AI',
  DeFi: 'DeFi',
  DePIN: 'Depin',
  GameFi: 'GameFi',
  NFT: 'NFT',
};

const getLegacyType = (category: ProjectCategory, strategy: FarmingStrategy): AirdropType =>
  LEGACY_TYPE_BY_STRATEGY[strategy] ?? LEGACY_TYPE_BY_CATEGORY[category] ?? 'Quest';

const getCategoryFromLegacyType = (type?: AirdropType): ProjectCategory => {
  if (type === 'AI') return 'AI';
  if (type === 'DeFi') return 'DeFi';
  if (type === 'Depin') return 'DePIN';
  if (type === 'GameFi') return 'GameFi';
  if (type === 'NFT' || type === 'Deploy NFT') return 'NFT';
  return 'Other';
};

const getStrategyFromLegacyType = (type?: AirdropType): FarmingStrategy => {
  if (type === 'Testnet') return 'Testnet';
  if (type === 'Retroactive') return 'Retroactive';
  if (type === 'Quest') return 'Quest';
  if (type === 'Daily' || type === 'Daily Quest') return 'Daily Check-in';
  if (type === 'Waitlist') return 'Waitlist';
  if (type === 'Node') return 'Node';
  return 'Unknown';
};

interface AirdropModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Airdrop, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<void> | void;
  mode: 'add' | 'edit';
  airdrop?: Airdrop | null;
  isDark?: boolean;
  scope?: 'project' | 'nft';
  isDuplicate?: (data: Pick<Airdrop, 'projectName' | 'platformLink' | 'twitterUsername'>) => boolean;
}

const getTodayDateInputValue = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const normalizeDateInputValue = (value?: string) => {
  if (!value) return getTodayDateInputValue();
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return getTodayDateInputValue();

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export function AirdropModal({ isOpen, onClose, onSubmit, mode, airdrop, scope = 'project', isDuplicate }: AirdropModalProps) {
  const { t, translateOption } = useI18n();
  const [isLoading, setIsLoading] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectLogo, setProjectLogo] = useState('');
  const [platformLink, setPlatformLink] = useState('');
  const [twitterUsername, setTwitterUsername] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [email, setEmail] = useState('');
  const [ecosystemId, setEcosystemId] = useState('');
  const [projectCategory, setProjectCategory] = useState<ProjectCategory>('Other');
  const [farmingStrategy, setFarmingStrategy] = useState<FarmingStrategy>('Unknown');
  const [status, setStatus] = useState<AirdropStatus>('Planning');
  const [notes, setNotes] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const [priority, setPriority] = useState<PriorityLevel>('Low');
  const [deadline, setDeadline] = useState<string>(getTodayDateInputValue());
  const [waitlistCount, setWaitlistCount] = useState<number | ''>('');
  const [funding, setFunding] = useState('');
  const [potential, setPotential] = useState<PriorityLevel>('Medium');
  const [airdropConfirmed, setAirdropConfirmed] = useState(false);
  const [isPriority, setIsPriority] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    if (mode === 'edit' && airdrop) {
      setProjectName(airdrop.projectName ?? '');
      setProjectLogo(airdrop.projectLogo ?? '');
      setPlatformLink(airdrop.platformLink ?? '');
      setTwitterUsername(airdrop.twitterUsername ?? '');
      setWalletAddress(airdrop.walletAddress ?? '');
      setEmail(airdrop.email ?? '');
      setEcosystemId(airdrop.ecosystemId ?? '');
      setProjectCategory(airdrop.projectCategory ?? getCategoryFromLegacyType(airdrop.type));
      setFarmingStrategy(airdrop.farmingStrategy ?? getStrategyFromLegacyType(airdrop.type));
      setStatus(airdrop.status ?? 'Planning');
      setNotes(airdrop.notes ?? '');
      setTasks(airdrop.tasks ?? []);
      setPriority(airdrop.priority ?? 'Low');
      setDeadline(normalizeDateInputValue(airdrop.deadline ?? airdrop.createdAt));
      setWaitlistCount(airdrop.waitlistCount ?? '');
      setFunding(airdrop.funding ?? '');
      setPotential(airdrop.potential ?? 'Medium');
      setAirdropConfirmed(Boolean(airdrop.airdropConfirmed));
      setIsPriority(airdrop.isPriority ?? airdrop.is_priority ?? false);
    } else {
      resetForm();
      if (scope === 'nft') {
        setProjectCategory('NFT');
        setFarmingStrategy('Waitlist');
      }
    }
  }, [isOpen, mode, airdrop]);

  const resetForm = () => {
    setProjectName('');
    setProjectLogo('');
    setPlatformLink('');
    setTwitterUsername('');
    setWalletAddress('');
    setEmail('');
    setEcosystemId('');
    setProjectCategory('Other');
    setFarmingStrategy('Unknown');
    setStatus('Planning');
    setNotes('');
    setTasks([]);
    setNewTaskTitle('');
    setPriority('Low');
    setDeadline(getTodayDateInputValue());
    setWaitlistCount('');
    setFunding('');
    setPotential('Medium');
    setAirdropConfirmed(false);
    setIsPriority(false);
    setSubmitError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName?.trim()) return;

    const identity = {
      projectName: projectName.trim(),
      platformLink: platformLink.trim(),
      twitterUsername: twitterUsername.trim(),
    };
    if (isDuplicate?.(identity)) {
      setSubmitError('Project dengan nama atau link yang sama sudah ada.');
      return;
    }

    const selectedCategory = scope === 'nft' ? 'NFT' : projectCategory;
    const selectedStrategy = scope === 'nft' ? 'Waitlist' : farmingStrategy;

    const submitData = {
      ...identity,
      projectLogo: projectLogo.trim(),
      walletAddress: walletAddress.trim(),
      email: email.trim(),
      ecosystemId: ecosystemId || undefined,
      type: getLegacyType(selectedCategory, selectedStrategy),
      projectCategory: selectedCategory,
      farmingStrategy: selectedStrategy,
      status,
      notes: notes.trim(),
      tasks,
      priority,
      deadline: deadline || undefined,
      waitlistCount: typeof waitlistCount === 'number' ? waitlistCount : undefined,
      funding: funding.trim() || undefined,
      potential,
      airdropConfirmed,
      isPriority,
    };

    setIsLoading(true);
    try {
      await Promise.resolve(onSubmit(submitData));
      resetForm();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal menyimpan project. Silakan coba lagi.';
      setSubmitError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddTask = () => {
    if (!newTaskTitle.trim()) return;

    const newTask: Task = {
      id: generateId(),
      airdropId: airdrop?.id || '',
      title: newTaskTitle.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setTasks([...tasks, newTask]);
    setNewTaskTitle('');
  };

  const handleRemoveTask = (taskId: string) => {
    setTasks(tasks.filter(t => t.id !== taskId));
  };

  const handleToggleTask = (taskId: string) => {
    setTasks(tasks.map(t =>
      t.id === taskId ? { ...t, completed: !t.completed } : t
    ));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-6rem)] max-w-[min(1200px,94vw)] overflow-y-auto border-0 bg-transparent p-0 shadow-none sm:!max-w-[min(1200px,94vw)]"
      >
        <div className="card glossy relative p-6 sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <DialogHeader className="flex-1 gap-0 text-left">
              <DialogTitle className="text-xl font-semibold text-[var(--text)]">
                {mode === 'add' ? t('airdropModal.addTitle') : t('airdropModal.editTitle')}
              </DialogTitle>
              <DialogDescription className="mt-1 text-sm text-[var(--muted)]">
                {mode === 'add'
                  ? t('airdropModal.addDescription')
                  : t('airdropModal.editDescription')}
              </DialogDescription>
            </DialogHeader>

            <div className="flex shrink-0 items-center gap-2">
              <Button
                form="airdrop-form"
                type="submit"
                disabled={isLoading || !projectName.trim()}
                className="btn-primary"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {mode === 'add' ? t('airdropModal.adding') : t('airdropModal.updating')}
                  </>
                ) : mode === 'add' ? t('airdropModal.addAction') : t('airdropModal.editAction')}
              </Button>

              <DialogClose asChild>
                <button
                  type="button"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-[background-color,color,border-color] duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)]"
                  aria-label={t('common.close')}
                >
                  <X className="h-4 w-4" />
                </button>
              </DialogClose>
            </div>
          </div>

          {submitError ? (
            <p className="mt-4 rounded-[10px] border border-[var(--danger)]/30 bg-[var(--danger)]/10 px-3.5 py-2.5 text-sm font-medium text-[var(--danger)]" role="alert">
              {submitError}
            </p>
          ) : null}

          <form id="airdrop-form" onSubmit={handleSubmit} className="mt-8 space-y-10">

            {/* INFORMASI DASAR */}
            <section className="space-y-6">
              <div className="flex items-center gap-3">
                <h4 className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
                  {t('airdropModal.section.basic')}
                </h4>
                <div className="h-px flex-1 bg-[var(--border)]" />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="projectName" className="text-[13px] font-medium text-[var(--text)]">
                    {t('airdropModal.projectName')} <span className="text-[var(--danger)]">*</span>
                  </Label>
                  <Input
                    id="projectName"
                    placeholder={t('airdropModal.projectNamePlaceholder')}
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    required
                    className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="projectLogo" className="text-[13px] font-medium text-[var(--text)]">
                    {t('airdropModal.projectLogo')}
                  </Label>
                  <Input
                    id="projectLogo"
                    placeholder="https://..."
                    value={projectLogo}
                    onChange={(e) => setProjectLogo(e.target.value)}
                    className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="projectCategory" className="text-[13px] font-medium text-[var(--text)]">
                    Project Category <span className="text-[var(--danger)]">*</span>
                  </Label>
                  <Select value={projectCategory} onValueChange={(v) => setProjectCategory(v as ProjectCategory)} disabled={scope === 'nft'}>
                    <SelectTrigger className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]">
                      {(scope === 'nft' ? ['NFT'] : PROJECT_CATEGORIES.filter((category) => category !== 'NFT')).map((category) => (
                        <SelectItem
                          key={category}
                          value={category}
                        >
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="farmingStrategy" className="text-[13px] font-medium text-[var(--text)]">
                    Farming Strategy <span className="text-[var(--danger)]">*</span>
                  </Label>
                  <Select value={farmingStrategy} onValueChange={(v) => setFarmingStrategy(v as FarmingStrategy)} disabled={scope === 'nft'}>
                    <SelectTrigger className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]">
                      {(scope === 'nft' ? ['Waitlist'] : FARMING_STRATEGIES.filter((strategy) => strategy !== 'Waitlist')).map((strategy) => (
                        <SelectItem
                          key={strategy}
                          value={strategy}
                        >
                          {strategy}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ecosystem" className="text-[13px] font-medium text-[var(--text)]">
                    Ecosystem
                  </Label>
                  <Select value={ecosystemId || 'none'} onValueChange={(value) => setEcosystemId(value === 'none' ? '' : value)}>
                    <SelectTrigger id="ecosystem" className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]">
                      <SelectValue placeholder="Pilih ecosystem" />
                    </SelectTrigger>
                    <SelectContent className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]">
                      <SelectItem value="none">No ecosystem</SelectItem>
                      {PREDEFINED_ECOSYSTEMS.map((ecosystem) => (
                        <SelectItem key={ecosystem.id} value={ecosystem.id}>
                          {ecosystem.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status" className="text-[13px] font-medium text-[var(--text)]">
                    {t('airdropModal.status')} <span className="text-[var(--danger)]">*</span>
                  </Label>
                  <Select value={status} onValueChange={(v) => setStatus(v as AirdropStatus)}>
                    <SelectTrigger className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]">
                      {AIRDROP_STATUSES.map(s => (
                        <SelectItem
                          key={s}
                          value={s}
                        >
                          {translateOption('airdropStatus', s)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="waitlistCount" className="text-[13px] font-medium text-[var(--text)]">
                    Waitlist
                  </Label>
                  <Input
                    id="waitlistCount"
                    type="number"
                    placeholder="Enter waitlist count"
                    value={waitlistCount}
                    onChange={(e) => setWaitlistCount(e.target.value ? Number(e.target.value) : '')}
                    className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                    min={0}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="funding" className="text-[13px] font-medium text-[var(--text)]">
                    Funding
                  </Label>
                  <Input
                    id="funding"
                    placeholder="$120K"
                    value={funding}
                    onChange={(e) => setFunding(e.target.value)}
                    className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="potential" className="text-[13px] font-medium text-[var(--text)]">
                    Potential Level
                  </Label>
                  <Select value={potential} onValueChange={(v) => setPotential(v as PriorityLevel)}>
                    <SelectTrigger className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]">
                      {PRIORITY_LEVELS.map((level) => (
                        <SelectItem key={level} value={level}>
                          {level}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-[13px] font-medium text-[var(--text)]">
                    <Flag className="h-4 w-4" />
                    {t('airdropModal.tier')}
                  </Label>
                  <Select value={priority} onValueChange={(v) => setPriority(v as PriorityLevel)}>
                    <SelectTrigger className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]">
                      {PRIORITY_LEVELS.map(p => (
                        <SelectItem
                          key={p}
                          value={p}
                        >
                          {translateOption('priority', p)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deadline" className="flex items-center gap-2 text-[13px] font-medium text-[var(--text)]">
                    <Calendar className="h-4 w-4" />
                    {t('airdropModal.date')}
                  </Label>
                  <Input
                    id="deadline"
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex min-h-10 items-center gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
                  <Checkbox
                    id="airdropConfirmed"
                    checked={airdropConfirmed}
                    onCheckedChange={(checked) => setAirdropConfirmed(Boolean(checked))}
                  />
                  <Label htmlFor="airdropConfirmed" className="cursor-pointer text-[13px] font-medium text-[var(--text)]">
                    Airdrop Confirmed
                  </Label>
                </div>

                <div className="flex min-h-10 items-center gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
                  <Checkbox
                    id="isPriority"
                    checked={isPriority}
                    onCheckedChange={(checked) => setIsPriority(checked as boolean)}
                  />
                  <Label htmlFor="isPriority" className="cursor-pointer text-[13px] font-medium text-[var(--text)]">
                    {t('airdropModal.priorityToggle')}
                  </Label>
                </div>
              </div>
            </section>

            {/* TAUTAN */}
            <section className="space-y-6">
              <div className="flex items-center gap-3">
                <h4 className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
                  {t('airdropModal.section.links')}
                </h4>
                <div className="h-px flex-1 bg-[var(--border)]" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="platformLink" className="text-[13px] font-medium text-[var(--text)]">
                  {t('airdropModal.platformLink')}
                </Label>
                <Input
                  id="platformLink"
                  placeholder="https://..."
                  value={platformLink}
                  onChange={(e) => setPlatformLink(e.target.value)}
                  className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="twitterUsername" className="text-[13px] font-medium text-[var(--text)]">
                    X Link
                  </Label>
                  <Input
                    id="twitterUsername"
                    placeholder="https://x.com/project"
                    value={twitterUsername}
                    onChange={(e) => setTwitterUsername(e.target.value)}
                    className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="walletAddress" className="text-[13px] font-medium text-[var(--text)]">
                    {t('airdropModal.walletAddress')}
                  </Label>
                  <Input
                    id="walletAddress"
                    placeholder="0x..."
                    value={walletAddress}
                    onChange={(e) => setWalletAddress(e.target.value)}
                    className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="projectEmail" className="text-[13px] font-medium text-[var(--text)]">
                  Email
                </Label>
                <Input
                  id="projectEmail"
                  type="email"
                  placeholder="Masukkan email yang digunakan project ini"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                />
              </div>
            </section>

            {/* TUGAS */}
            <section className="space-y-6">
              <div className="flex items-center gap-3">
                <h4 className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
                  {t('airdropModal.section.tasks')}
                </h4>
                <div className="h-px flex-1 bg-[var(--border)]" />
              </div>

              <div className="flex gap-2">
                <Input
                  placeholder={t('airdropModal.addTask')}
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTask())}
                  className="border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                />
                <Button
                  type="button"
                  onClick={handleAddTask}
                  variant="outline"
                  className={`inline-flex h-10 items-center justify-center gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text)] transition-colors duration-150 hover:bg-[var(--surface-2)]`}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {tasks.length > 0 && (
                <div className="space-y-2">
                  {tasks.map(task => (
                    <div
                      key={task.id}
                      className="flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleTask(task.id)}
                        className={`h-4 w-4 rounded border border-[var(--border)] ${task.completed ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]' : ''}`}
                      >
                        {task.completed && (
                          <svg viewBox="0 0 24 24" fill="none" className={`w-full h-full`}>
                            <path d="M5 12l5 5L20 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                      </button>
                      <span className={`flex-1 text-sm ${task.completed ? 'line-through text-[var(--muted)]' : 'text-[var(--text)]'}`}>
                        {task.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTask(task.id)}
                        className={`transition-colors text-[var(--muted)] hover:text-[var(--danger)]`}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* CATATAN */}
            <section className="space-y-6">
              <div className="flex items-center gap-3">
                <h4 className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
                  {t('airdropModal.notes')}
                </h4>
                <div className="h-px flex-1 bg-[var(--border)]" />
              </div>
              <Textarea
                id="notes"
                aria-label={t('airdropModal.notes')}
                placeholder={t('airdropModal.notesPlaceholder')}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className="min-h-[108px] border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              />
            </section>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
