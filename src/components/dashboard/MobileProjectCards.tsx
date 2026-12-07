import { memo, useState, type MouseEvent } from "react";
import {
  Edit2,
  Trash2,
  ExternalLink,
  Wallet,
  Mail,
  Star,
  ChevronDown,
  Eye,
  Layers3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Airdrop } from "@/types";
import { cn } from "@/lib/utils";
import { getXProfileUrl } from "@/lib/project-classification";
import { getEcosystemById } from "@/lib/ecosystems";

interface MobileProjectCardProps {
  airdrops: Airdrop[];
  isDark: boolean;
  logoError: Record<string, boolean>;
  setLogoError: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  onEdit: (airdrop: Airdrop) => void;
  onDelete: (airdrop: Airdrop) => void;
  onPriority: (airdrop: Airdrop) => void;
}

type Tone = { name: string; bg: string; text: string; border: string; color: string; background: string; borderColor: string };

const TONES = {
  green: {
    name: "green",
    bg: "bg-[color-mix(in_srgb,_var(--success)_12%,_transparent)]",
    text: "text-[var(--success)]",
    border: "border-[color-mix(in_srgb,_var(--success)_40%,_var(--border)_60%)]",
    color: "var(--success)", background: "color-mix(in srgb, var(--success) 12%, transparent)", borderColor: "color-mix(in srgb, var(--success) 40%, var(--border) 60%)",
  },
  yellow: {
    name: "yellow",
    bg: "bg-[color-mix(in_srgb,_var(--warning)_12%,_transparent)]",
    text: "text-[var(--warning)]",
    border: "border-[color-mix(in_srgb,_var(--warning)_40%,_var(--border)_60%)]",
    color: "var(--warning)", background: "color-mix(in srgb, var(--warning) 12%, transparent)", borderColor: "color-mix(in srgb, var(--warning) 40%, var(--border) 60%)",
  },
  red: {
    name: "red",
    bg: "bg-[color-mix(in_srgb,_var(--danger)_12%,_transparent)]",
    text: "text-[var(--danger)]",
    border: "border-[color-mix(in_srgb,_var(--danger)_40%,_var(--border)_60%)]",
    color: "var(--danger)", background: "color-mix(in srgb, var(--danger) 12%, transparent)", borderColor: "color-mix(in srgb, var(--danger) 40%, var(--border) 60%)",
  },
  gray: {
    name: "gray",
    bg: "bg-[var(--surface-2)]",
    text: "text-[var(--muted)]",
    border: "border-[var(--border-strong)]",
    color: "var(--muted)", background: "var(--surface-2)", borderColor: "var(--border-strong)",
  },
  orange: {
    name: "orange",
    bg: "bg-[var(--accent-soft)]",
    text: "text-[var(--accent)]",
    border: "border-[var(--border-strong)]",
    color: "var(--accent)", background: "var(--accent-soft)", borderColor: "var(--border-strong)",
  },
  teal: {
    name: "teal",
    bg: "bg-[color-mix(in_srgb,_var(--info)_12%,_transparent)]",
    text: "text-[var(--info)]",
    border: "border-[color-mix(in_srgb,_var(--info)_40%,_var(--border)_60%)]",
    color: "var(--info)", background: "color-mix(in srgb, var(--info) 12%, transparent)", borderColor: "color-mix(in srgb, var(--info) 40%, var(--border) 60%)",
  },
} satisfies Record<string, Tone>;

const twitterAvatarUrl = (username: string) =>
  `https://unavatar.io/twitter/${username.replace("@", "")}`;

const formatWallet = (address: string) => {
  if (!address) return "";
  if (address.length <= 14) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

const formatProjectDateTime = (value?: string) => {
  if (!value) return "--";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;

  return parsed.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const statusMeta = (status?: string) => {
  if (status === "Ongoing") return { label: "Active", tone: TONES.green };
  if (status === "Planning") return { label: "Planning", tone: TONES.yellow };
  if (status === "Done" || status === "Dropped") return { label: "Ended", tone: TONES.red };
  return { label: "Unknown", tone: TONES.gray };
};

const potentialMeta = (potential?: string) => {
  if (potential === "High") return { label: "S Tier", tone: TONES.orange };
  if (potential === "Medium") return { label: "A Tier", tone: TONES.teal };
  if (potential === "Low") return { label: "B Tier", tone: TONES.yellow };
  return { label: "C Tier", tone: TONES.gray };
};

const priorityMeta = (priority?: string) => {
  if (priority === "High") return { label: "High", tone: TONES.red };
  if (priority === "Medium") return { label: "Medium", tone: TONES.yellow };
  if (priority === "Low") return { label: "Low", tone: TONES.teal };
  return { label: "Unset", tone: TONES.gray };
};

const badgeClass = (tone: Tone) =>
  cn(
    `inline-flex h-6 items-center rounded-full border px-2.5 text-[11px] font-semibold leading-none`,
    tone.bg,
    tone.text,
    tone.border
  );

const badgeStyle = (tone: Tone) => ({
  color: tone.color,
  backgroundColor: tone.background,
  borderColor: tone.borderColor,
});

function ProjectCardAvatar({
  airdrop,
  logoError,
  setLogoError,
}: {
  airdrop: Airdrop;
  logoError: Record<string, boolean>;
  setLogoError: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
}) {
  const [twitterError, setTwitterError] = useState(false);
  const hasLogoError = (logoError && logoError[airdrop.id]) || !airdrop.projectLogo;
  const twitterUser = airdrop.twitterUsername?.replace("@", "");
  const showTwitter = hasLogoError && twitterUser && !twitterError;

  return (
    <div
      className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]"
      aria-hidden="true"
    >
      {!hasLogoError ? (
        <img
          src={airdrop.projectLogo}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain p-0.5"
          onError={() =>
            setLogoError((prev) => ({ ...prev, [airdrop.id]: true }))
          }
        />
      ) : showTwitter ? (
        <img
          src={twitterAvatarUrl(twitterUser)}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain p-0.5"
          onError={() => setTwitterError(true)}
        />
      ) : (
        <span className="text-lg font-semibold text-[var(--text)]">
          {airdrop.projectName[0]?.toUpperCase()}
        </span>
      )}
    </div>
  );
}

function IconAction({
  label,
  onClick,
  disabled,
  danger,
  active,
  children,
}: {
  label: string;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  danger?: boolean;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      disabled={disabled}
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "h-9 w-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] transition-all duration-150 hover:bg-[var(--surface-2)] hover:text-[var(--text)] disabled:opacity-40",
        danger && "hover:border-[color-mix(in_srgb,_var(--danger)_40%,_var(--border)_60%)] hover:bg-[color-mix(in_srgb,_var(--danger)_12%,_transparent)] hover:text-[var(--danger)]",
        active && "border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent)]"
      )}
    >
      {children}
    </Button>
  );
}

function MetaRow({
  label,
  value,
  icon,
  title,
}: {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  title?: string;
}) {
  return (
    <div className="min-w-0 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2">
      <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
        {icon}
        {label}
      </div>
      <div className="truncate text-[13px] font-semibold text-[var(--text)]" title={title}>
        {value}
      </div>
    </div>
  );
}

interface ProjectMobileCardProps {
  airdrop: Airdrop;
  index: number;
  logoError: Record<string, boolean>;
  setLogoError: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  onEdit: (airdrop: Airdrop) => void;
  onDelete: (airdrop: Airdrop) => void;
  onPriority: (airdrop: Airdrop) => void;
}

const ProjectMobileCard = memo(function ProjectMobileCard({
  airdrop,
  index,
  logoError,
  setLogoError,
  onEdit,
  onDelete,
  onPriority,
}: ProjectMobileCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isPriority = Boolean(airdrop.isPriority || airdrop.is_priority);
  const status = statusMeta(airdrop.status);
  const potential = potentialMeta(airdrop.potential);
  const priority = priorityMeta(airdrop.priority);
  const officialLink = airdrop.platformLink?.trim();
  const xLink = getXProfileUrl(airdrop.twitterUsername);
  const wallet = airdrop.walletAddress?.trim();
  const email = airdrop.email?.trim();
  const ecosystem = airdrop.ecosystemId ? getEcosystemById(airdrop.ecosystemId)?.name : undefined;

  return (
    <article
      className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)] transition-[border-color,transform,background] duration-200 hover:border-[var(--border-strong)]"
      style={{ animationDelay: `${Math.min(index, 6) * 24}ms` }}
    >
      <div className="space-y-3 p-3">
        <div className="flex items-start gap-3">
          <ProjectCardAvatar
            airdrop={airdrop}
            logoError={logoError}
            setLogoError={setLogoError}
          />
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-2">
              <h3 className="truncate text-[15px] font-semibold leading-5 text-[var(--text)]" title={airdrop.projectName}>
                {airdrop.projectName}
              </h3>
              {isPriority && (
                <Star className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'var(--danger)', fill: 'var(--danger)' }} />
              )}
            </div>
            <p className="mt-0.5 truncate text-[12px] text-[var(--muted)]" title={airdrop.twitterUsername || undefined}>
              {airdrop.twitterUsername ? `@${airdrop.twitterUsername.replace("@", "")}` : airdrop.projectCategory ?? "Other"}
            </p>
            <p className="mt-1 truncate text-[10px] text-[var(--muted)]" title="Tanggal dan waktu dibuat">
              {formatProjectDateTime(airdrop.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className={badgeClass(status.tone)} style={badgeStyle(status.tone)} title={airdrop.status}>
            {status.label}
          </span>
          <span className={badgeClass(potential.tone)} style={badgeStyle(potential.tone)} title={airdrop.potential ?? "No potential set"}>
            {potential.label}
          </span>
          <span className={badgeClass(priority.tone)} style={badgeStyle(priority.tone)} title={airdrop.priority ?? "No priority set"}>
            {priority.label}
          </span>
          <Badge
            variant="outline"
            className="h-6 max-w-full truncate border-[var(--border)] bg-[var(--surface-2)] text-[11px] font-semibold text-[var(--muted)]"
          >
            {airdrop.projectCategory ?? "Other"}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <MetaRow label="Ecosystem" value={ecosystem || "--"} />
          <MetaRow label="Funding" value={airdrop.funding?.trim() || "--"} title={airdrop.funding || undefined} />
          <MetaRow
            label="Wallet"
            value={wallet ? formatWallet(wallet) : "--"}
            title={wallet || undefined}
            icon={<Wallet className="h-3 w-3" />}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <IconAction label="View" onClick={() => onEdit(airdrop)}>
              <Eye className="h-3.5 w-3.5" />
            </IconAction>
            <IconAction
              label={isPriority ? "Remove from priority" : "Add to priority"}
              active={isPriority}
              onClick={(event) => {
                event.stopPropagation();
                onPriority(airdrop);
              }}
            >
              <Star className="h-3.5 w-3.5" style={isPriority ? { color: 'var(--danger)', fill: 'var(--danger)' } : undefined} />
            </IconAction>
            <IconAction label="Edit" onClick={() => onEdit(airdrop)}>
              <Edit2 className="h-3.5 w-3.5" />
            </IconAction>
            <IconAction label="Delete" danger onClick={() => onDelete(airdrop)}>
              <Trash2 className="h-3.5 w-3.5" />
            </IconAction>
            <IconAction
              label="Open X profile"
              disabled={!xLink}
              onClick={() => {
                if (xLink) window.open(xLink, "_blank", "noopener,noreferrer");
              }}
            >
              <span className="text-[13px] font-semibold leading-none" aria-hidden="true">𝕏</span>
            </IconAction>
            <IconAction
              label="Open Link"
              disabled={!officialLink}
              onClick={() => {
                if (officialLink) window.open(officialLink, "_blank", "noopener,noreferrer");
              }}
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </IconAction>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded((value) => !value)}
            aria-expanded={isExpanded}
            className="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[12px] font-semibold text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
          >
            More
            <ChevronDown
              className={cn(
                "ml-1.5 h-3.5 w-3.5 transition-transform duration-200",
                isExpanded && "rotate-180"
              )}
            />
          </Button>
        </div>
      </div>

      <div
        className="overflow-hidden border-t border-[var(--border)] transition-[max-height,opacity] duration-200"
        style={{ maxHeight: isExpanded ? 420 : 0, opacity: isExpanded ? 1 : 0 }}
      >
        <div className="grid gap-2 p-4 pt-3">
          <MetaRow
            label="Email"
            value={email || "--"}
            title={email || undefined}
            icon={<Mail className="h-3 w-3" />}
          />
          <MetaRow
            label="Strategy"
            value={airdrop.farmingStrategy ?? "Unknown"}
            title={airdrop.farmingStrategy ?? "Unknown"}
            icon={<Layers3 className="h-3 w-3" />}
          />
          <MetaRow
            label="Waitlist"
            value={airdrop.waitlistCount != null ? airdrop.waitlistCount : "--"}
          />
          <MetaRow
            label="Metadata"
            value={airdrop.deadline ? `Due ${airdrop.deadline}` : airdrop.airdropConfirmed ? "Airdrop confirmed" : "No extra metadata"}
            title={airdrop.notes || undefined}
          />
        </div>
      </div>
    </article>
  );
});

export function MobileProjectCards({
  airdrops,
  logoError,
  setLogoError,
  onEdit,
  onDelete,
  onPriority,
}: MobileProjectCardProps) {
  return (
    <div className="overflow-x-auto space-y-2 lg:hidden">
      {airdrops.map((airdrop, index) => (
        <ProjectMobileCard
          key={airdrop.id}
          airdrop={airdrop}
          index={index}
          logoError={logoError}
          setLogoError={setLogoError}
          onEdit={onEdit}
          onDelete={onDelete}
          onPriority={onPriority}
        />
      ))}
    </div>
  );
}
