import { memo, useState, type MouseEvent } from "react";
import {
  Edit2,
  Trash2,
  ExternalLink,
  Wallet,
  Star,
  Eye,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Airdrop } from "@/types";
import { cn } from "@/lib/utils";
import { getXProfileUrl } from "@/lib/project-classification";
import { getEcosystemById } from "@/lib/ecosystems";

interface DesktopProjectTableProps {
  airdrops: Airdrop[];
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

const formatProjectDate = (value?: string) => {
  if (!value) return "--";

  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T00:00:00`
    : value;
  const parsed = new Date(normalized);

  if (Number.isNaN(parsed.getTime())) return value;

  return parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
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
    `inline-flex h-6 max-w-full items-center rounded-full border px-2.5 text-[11px] font-semibold leading-none`,
    tone.bg,
    tone.text,
    tone.border
  );

const badgeStyle = (tone: Tone) => ({
  color: tone.color,
  backgroundColor: tone.background,
  borderColor: tone.borderColor,
});

function ProjectAvatar({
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
      className="flex h-8 w-8 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)]"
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
        <span className="text-[13px] font-semibold text-[var(--text)]">
          {airdrop.projectName[0]?.toUpperCase()}
        </span>
      )}
    </div>
  );
}

function ActionButton({
  label,
  onClick,
  disabled,
  children,
  danger,
  active,
}: {
  label: string;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  children: React.ReactNode;
  danger?: boolean;
  active?: boolean;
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
        "h-8 w-8 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] shadow-none transition-[background,border-color,color,transform] duration-150 hover:bg-[var(--surface-2)] hover:text-[var(--text)] disabled:cursor-not-allowed disabled:opacity-40",
        danger && "hover:border-[color-mix(in_srgb,_var(--danger)_40%,_var(--border)_60%)] hover:bg-[color-mix(in_srgb,_var(--danger)_12%,_transparent)] hover:text-[var(--danger)]",
        active && "border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent)]"
      )}
    >
      {children}
    </Button>
  );
}

export function DesktopProjectTable({
  airdrops,
  logoError,
  setLogoError,
  onEdit,
  onDelete,
  onPriority,
}: DesktopProjectTableProps) {
  return (
    <div className="card rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1040px] table-fixed border-separate border-spacing-0 min-[1600px]:min-w-[1540px] min-[1920px]:min-w-[1760px]">
          <colgroup>
            <col className="w-[220px] min-[1600px]:w-[250px] min-[1920px]:w-[280px]" />
            <col className="w-[120px] min-[1600px]:w-[140px]" />
            <col className="w-[120px] min-[1600px]:w-[140px]" />
            <col className="w-[116px] min-[1600px]:w-[124px]" />
            <col className="w-[116px] min-[1600px]:w-[128px]" />
            <col className="w-[116px] min-[1600px]:w-[128px]" />
            <col className="w-[128px] min-[1600px]:w-[146px]" />
            <col className="w-[150px] min-[1600px]:w-[178px] min-[1920px]:w-[210px]" />
            <col className="hidden w-[150px] min-[1600px]:table-column min-[1920px]:w-[180px]" />
            <col className="hidden w-[190px] min-[1600px]:table-column min-[1920px]:w-[240px]" />
            <col className="hidden w-[108px] min-[1600px]:table-column" />
            <col className="w-[228px]" />
          </colgroup>
          <thead>
            <tr className="sticky top-0 z-30 h-11 bg-[var(--bg)]">
              {[
                "Project",
                "Ecosystem",
                "Category",
                "Status",
                "Potential",
                "Priority",
                "Funding",
                "Wallet",
                "Strategy",
                "Email",
                "Waitlist",
                "Actions",
              ].map((heading, index) => (
                <th
                  key={heading}
                  className={cn(
                    "border-b border-[var(--border)] px-4 text-left text-[13px] font-semibold leading-none text-[var(--muted)]",
                    index === 0 && "sticky left-0 z-40 border-r border-[var(--border)] bg-[var(--bg)]",
                    index >= 7 && index <= 9 && "hidden min-[1600px]:table-cell",
                    index === 10 && "text-center"
                  )}
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {airdrops.map((airdrop, index) => (
              <DesktopTableRow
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
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface DesktopTableRowProps {
  airdrop: Airdrop;
  index: number;
  logoError: Record<string, boolean>;
  setLogoError: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  onEdit: (airdrop: Airdrop) => void;
  onDelete: (airdrop: Airdrop) => void;
  onPriority: (airdrop: Airdrop) => void;
}

const DesktopTableRow = memo(function DesktopTableRow({
  airdrop,
  index,
  logoError,
  setLogoError,
  onEdit,
  onDelete,
  onPriority,
}: DesktopTableRowProps) {
  const isPriority = Boolean(airdrop.isPriority || airdrop.is_priority);
  const status = statusMeta(airdrop.status);
  const potential = potentialMeta(airdrop.potential);
  const priority = priorityMeta(airdrop.priority);
  const officialLink = airdrop.platformLink?.trim();
  const xLink = getXProfileUrl(airdrop.twitterUsername);
  const wallet = airdrop.walletAddress?.trim();
  const funding = airdrop.funding?.trim();
  const ecosystem = airdrop.ecosystemId ? getEcosystemById(airdrop.ecosystemId)?.name : undefined;
  const category = airdrop.projectCategory ?? "Other";
  const strategy = airdrop.farmingStrategy ?? "Unknown";
  const email = airdrop.email?.trim();

  return (
    <tr
      className={cn(
        "group h-10 border-b border-[var(--border)] transition-colors duration-150 hover:bg-[var(--surface-2)]",
        index % 2 === 1 && "bg-[var(--surface-2)]"
      )}
    >
      <td className="sticky left-0 z-20 border-b border-r border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 transition-colors duration-150 group-hover:bg-[var(--surface-2)]">
        <div className="flex min-w-0 items-center gap-2">
          <ProjectAvatar
            airdrop={airdrop}
            logoError={logoError}
            setLogoError={setLogoError}
          />
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-2">
              <p className="truncate text-[13px] font-semibold leading-5 text-[var(--text)]" title={airdrop.projectName}>
                {airdrop.projectName}
              </p>
              {isPriority && <Star className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'var(--danger)', fill: 'var(--danger)' }} />}
            </div>
            <p className="truncate text-[11px] leading-4 text-[var(--muted)]" title={airdrop.twitterUsername || undefined}>
              {airdrop.twitterUsername ? `@${airdrop.twitterUsername.replace("@", "")}` : formatProjectDate(airdrop.deadline ?? airdrop.createdAt)}
            </p>
            <p className="truncate text-[10px] leading-4 text-[var(--muted)]" title="Tanggal dan waktu dibuat">
              {formatProjectDateTime(airdrop.createdAt)}
            </p>
          </div>
        </div>
      </td>

      <td className="border-b border-[var(--border)] px-4 py-2">
        <span className="block truncate text-[12px] font-semibold text-[var(--text)]" title={ecosystem}>
          {ecosystem || "--"}
        </span>
      </td>

      <td className="border-b border-[var(--border)] px-4 py-2">
        <Badge
          variant="outline"
          title={category}
          className="max-w-full truncate border-[var(--border)] bg-[var(--surface-2)] text-[11px] font-semibold text-[var(--muted)]"
        >
          {category}
        </Badge>
      </td>

      <td className="border-b border-[var(--border)] px-4 py-2">
        <span className={badgeClass(status.tone)} style={badgeStyle(status.tone)} title={airdrop.status}>
          {status.label}
        </span>
      </td>

      <td className="border-b border-[var(--border)] px-4 py-2">
        <span className={badgeClass(potential.tone)} style={badgeStyle(potential.tone)} title={airdrop.potential ?? "No potential set"}>
          {potential.label}
        </span>
      </td>

      <td className="border-b border-[var(--border)] px-4 py-2">
        <span className={badgeClass(priority.tone)} style={badgeStyle(priority.tone)} title={airdrop.priority ?? "No priority set"}>
          {priority.label}
        </span>
      </td>

      <td className="border-b border-[var(--border)] px-4 py-2">
        <span className="block truncate text-[13px] font-semibold tabular-nums text-[var(--text)]" title={funding || undefined}>
          {funding || "--"}
        </span>
      </td>

      <td className="border-b border-[var(--border)] px-4 py-2">
        {wallet ? (
          <span className="flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-[var(--text)]" title={wallet}>
            <Wallet className="h-3.5 w-3.5 flex-shrink-0 text-[var(--muted)]" />
            <span className="truncate">{formatWallet(wallet)}</span>
          </span>
        ) : (
          <span className="text-[12px] text-[var(--muted)]">--</span>
        )}
      </td>

      <td className="hidden border-b border-[var(--border)] px-4 py-2 min-[1600px]:table-cell">
        <Badge
          variant="outline"
          title={strategy}
          className="max-w-full truncate border-[var(--border)] bg-[var(--surface-2)] text-[11px] font-semibold text-[var(--muted)]"
        >
          {strategy}
        </Badge>
      </td>

      <td className="hidden border-b border-[var(--border)] px-4 py-2 min-[1600px]:table-cell">
        {email ? (
          <span className="flex min-w-0 items-center gap-1.5 text-[12px] text-[var(--text)]" title={email}>
            <Mail className="h-3.5 w-3.5 flex-shrink-0 text-[var(--muted)]" />
            <span className="truncate">{email}</span>
          </span>
        ) : (
          <span className="text-[12px] text-[var(--muted)]">--</span>
        )}
      </td>

      <td className="hidden border-b border-[var(--border)] px-4 py-2 min-[1600px]:table-cell">
        <span className="text-[13px] font-semibold tabular-nums text-[var(--text)]">
          {airdrop.waitlistCount != null ? airdrop.waitlistCount : "--"}
        </span>
      </td>

      <td className="border-b border-[var(--border)] px-4 py-2">
        <div className="flex items-center justify-center gap-1.5">
          <ActionButton
            label="View"
            onClick={() => onEdit(airdrop)}
          >
            <Eye className="h-3.5 w-3.5" />
          </ActionButton>
          <ActionButton
            label={isPriority ? "Remove from priority" : "Add to priority"}
            active={isPriority}
            onClick={(event) => {
              event.stopPropagation();
              onPriority(airdrop);
            }}
          >
            <Star className="h-3.5 w-3.5" style={isPriority ? { color: 'var(--danger)', fill: 'var(--danger)' } : undefined} />
          </ActionButton>
          <ActionButton label="Edit" onClick={() => onEdit(airdrop)}>
            <Edit2 className="h-3.5 w-3.5" />
          </ActionButton>
          <ActionButton label="Delete" danger onClick={() => onDelete(airdrop)}>
            <Trash2 className="h-3.5 w-3.5" />
          </ActionButton>
          <ActionButton
            label="Open X profile"
            disabled={!xLink}
            onClick={() => {
              if (xLink) window.open(xLink, "_blank", "noopener,noreferrer");
            }}
          >
            <span className="text-[13px] font-semibold leading-none" aria-hidden="true">𝕏</span>
          </ActionButton>
          <ActionButton
            label="Open Link"
            disabled={!officialLink}
            onClick={() => {
              if (officialLink) window.open(officialLink, "_blank", "noopener,noreferrer");
            }}
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </ActionButton>
        </div>
      </td>
    </tr>
  );
});
