import { useEffect, type CSSProperties, type ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/LanguageContext";
import { useTheme, type Theme } from "@/contexts/ThemeContext";
import { isFeedbackInboxOwner } from "@/lib/feedback-access";
import {
  ArrowLeftRight,
  Bot,
  Calculator,
  ClipboardList,
  Droplets,
  Flame,
  Inbox,
  Info,
  LayoutDashboard,
  Languages,
  List,
  Image,
  LogIn,
  LogOut,
  Palette,
  Radio,
  Rocket,
  Search,
  Settings2,
  ShieldCheck,
  Star,
  Trophy,
  Users,
  Wallet,
  WalletCards,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  isDesktop: boolean;
  /** On desktop, an open sidebar is docked in-flow (pushes content aside)
      instead of floating over it. On mobile it stays an overlay drawer. */
  docked: boolean;
}

interface PreferenceButtonProps {
  active: boolean;
  icon?: LucideIcon;
  label: string;
  onClick: () => void;
}

interface PreferenceGroupProps {
  icon: LucideIcon;
  label: string;
  value: string;
  children: ReactNode;
}

const THEME_OPTIONS: { id: Theme; label: string }[] = [
  { id: "mocha", label: "Mocha" },
  { id: "black", label: "Black" },
  { id: "cream", label: "Cream" },
  { id: "matcha", label: "Matcha" },
  { id: "matcha-dark", label: "Matcha Dark" },
  { id: "bloomberg", label: "Bloomberg" },
  { id: "mono", label: "Monochrome" },
  { id: "pink", label: "Pink" },
  { id: "red", label: "Red" },
];

function PreferenceButton({ active, icon: Icon, label, onClick }: PreferenceButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-[11px] font-semibold transition-colors duration-150"
      style={{
        borderColor: active ? "transparent" : "var(--border)",
        background: active ? "var(--accent)" : "var(--surface-2)",
        color: active ? "var(--on-accent)" : "var(--text)",
      }}
    >
      {Icon ? <Icon className="h-3.5 w-3.5" /> : null}
      <span>{label}</span>
    </button>
  );
}

function PreferenceGroup({ icon: Icon, label, value, children }: PreferenceGroupProps) {
  return (
    <div
      className="rounded-[10px] border p-3"
      style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
    >
      <div className="mb-3 flex items-center gap-3">
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
          style={{ borderColor: "var(--border)", background: "var(--surface-3)" }}
        >
          <Icon className="h-4 w-4" style={{ color: "var(--text)" }} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold" style={{ color: "var(--text)" }}>{label}</p>
          <p className="text-[11px]" style={{ color: "var(--muted)" }}>{value}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">{children}</div>
    </div>
  );
}

export function Sidebar({ open, onClose, isDesktop, docked }: SidebarProps) {
  const { logout, isAuthenticated, session } = useAuth();
  const { theme, setTheme } = useTheme();
  const { language, setLanguage, t } = useI18n();
  const location = useLocation();
  const showFeedbackInbox = isFeedbackInboxOwner(session?.user?.email);

  const sections = [
    {
      id: "workspace",
      title: t("sidebar.section.workspace"),
      links: [
        { to: "/dashboard", icon: LayoutDashboard, label: t("sidebar.link.dashboard") },
        { to: "/project-list", icon: List, label: t("sidebar.link.projectList") },
        { to: "/nft-waitlist", icon: Image, label: t("sidebar.link.nftWaitlist") },
        { to: "/priority-projects", icon: Star, label: t("sidebar.link.priority") },
        { to: "/ecosystem", icon: Wallet, label: t("sidebar.link.ecosystem") },
      ],
    },
    {
      id: "research",
      title: t("sidebar.section.research"),
      links: [
        { to: "/screening", icon: Search, label: t("sidebar.link.screening") },
        { to: "/check-eligibility", icon: ShieldCheck, label: t("sidebar.link.eligibility") },
        { to: "/live-airdrop", icon: Radio, label: t("sidebar.link.liveAirdrop") },
      ],
    },
    {
      id: "execution",
      title: t("sidebar.section.execution"),
      links: [
        { to: "/faucet", icon: Droplets, label: t("sidebar.link.faucet") },
        { to: "/multiple-account", icon: Users, label: t("sidebar.link.multiAccount") },
        { to: "/reward-vault", icon: Trophy, label: t("sidebar.link.rewardVault") },
        { to: "/live-gas-fee", icon: Flame, label: t("sidebar.link.liveGasFee") },
      ],
    },
    {
      id: "finance",
      title: t("sidebar.section.finance"),
      links: [
        { to: "/portfolio-manager", icon: WalletCards, label: t("sidebar.link.portfolioManager") },
        { to: "/trading-plan", icon: ClipboardList, label: t("sidebar.link.tradingPlan") },
        { to: "/calculator", icon: Calculator, label: t("sidebar.link.calculator") },
        { to: "/swap-bridge", icon: ArrowLeftRight, label: t("sidebar.link.swapBridge") },
      ],
    },
    {
      id: "tools",
      title: t("sidebar.section.tools"),
      links: [
        { to: "/tools", icon: Wrench, label: t("sidebar.link.tools") },
        { to: "/deploy", icon: Rocket, label: t("sidebar.link.deploy") },
        { to: "/ai-tools", icon: Bot, label: t("sidebar.link.aiTools") },
      ],
    },
    ...(showFeedbackInbox
      ? [
          {
            id: "operator",
            title: t("sidebar.section.operator"),
            links: [{ to: "/feedback-inbox", icon: Inbox, label: t("sidebar.link.feedbackInbox") }],
          },
        ]
      : []),
  ];

  const isLinkActive = (to: string) =>
    location.pathname === to || (to !== "/" && location.pathname.startsWith(`${to}/`));

  const currentThemeLabel =
    THEME_OPTIONS.find((option) => option.id === theme)?.label ?? "Mocha";
  const currentLanguageLabel = language.toUpperCase();

  useEffect(() => {
    if (!open) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose, open]);

  useEffect(() => {
    // prevent body from scrolling while the sidebar is open
    const prev = document.body.style.overflow;
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = prev || '';
    }

    return () => {
      document.body.style.overflow = prev || '';
    };
  }, [open]);

  // Docked (desktop, open): the sidebar is an in-flow flex item that pushes
  // the content aside instead of floating over it. Its top edge aligns with
  // the main content card (64px fixed top bar + 16px content padding = 80px).
  // Otherwise it stays a fixed overlay drawer (mobile, or desktop closed).
  const panelStyle: CSSProperties = docked
    ? {
        position: "relative",
        width: 264,
        flexShrink: 0,
        alignSelf: "stretch",
        marginTop: 80,
        marginBottom: 16,
        marginLeft: 16,
        transform: "none",
        opacity: 1,
      }
    : isDesktop
    ? {
        top: 16,
        left: 16,
        bottom: 16,
        width: 264,
        transform: open ? "translateX(0)" : "translateX(calc(-100% - 20px))",
        opacity: open ? 1 : 0,
      }
    : {
        top: 12,
        left: 12,
        bottom: 12,
        width: "min(340px, calc(100vw - 24px))",
        transform: open ? "translateX(0)" : "translateX(calc(-100% - 16px))",
        opacity: open ? 1 : 0,
      };

  return (
    <>
      {/* Dismissible backdrop — mobile drawer only. On desktop the sidebar
          is docked in-flow when open, so there is nothing to dismiss and
          the content stays fully interactive. */}
      {!isDesktop ? (
        <div
          aria-hidden={!open}
          onClick={open ? onClose : undefined}
          className={`fixed inset-0 z-[40] transition-opacity duration-200 ${
            open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
          }`}
          style={{ background: "var(--overlay)" }}
        />
      ) : null}

      <aside
        className={`card flex flex-col overflow-hidden transition-[transform,opacity] duration-200 ease-out ${
          docked
            ? "relative z-auto pointer-events-auto"
            : `fixed z-[50] ${open ? "pointer-events-auto" : "pointer-events-none"}`
        }`}
        style={panelStyle}
      >
        <div
          className="flex h-16 flex-shrink-0 items-center justify-between border-b px-4"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-extrabold"
              style={{ background: "var(--accent)", color: "var(--on-accent)" }}
              aria-hidden="true"
            >
              A
            </span>
            <span className="text-[1.05rem] font-bold tracking-[-0.04em]" style={{ color: "var(--text)" }}>
              ALPHA<span style={{ color: "var(--muted)" }}>_TRACKER</span>
            </span>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 transition-colors duration-150"
            style={{ color: "var(--text)" }}
            type="button"
            aria-label={t("common.close")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3">
          <div className="space-y-1">
            {sections.map((section, sectionIndex) => (
              <div key={section.id} className="space-y-0.5">
                {sectionIndex > 0 ? (
                  <div className="my-3 border-t" style={{ borderColor: "var(--border)" }} />
                ) : null}

                <p
                  className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.22em]"
                  style={{ color: "var(--accent)" }}
                >
                  {section.title}
                </p>

                {section.links.map((link) => {
                  const isActive = isLinkActive(link.to);

                  return (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      onClick={onClose}
                      className={`flex min-h-10 items-center gap-3 rounded-[10px] border px-3 py-2.5 text-[14px] font-semibold tracking-[-0.005em] transition-colors duration-150 ${
                        isActive
                          ? "border-[color:var(--accent)] bg-[color:var(--accent-soft)] text-[color:var(--accent)]"
                          : "border-transparent text-[color:var(--muted)] hover:bg-[color:var(--surface-2)] hover:text-[color:var(--text)]"
                      }`}
                    >
                      <link.icon
                        className={`h-[17px] w-[17px] ${
                          isActive ? "text-[color:var(--accent)]" : ""
                        }`}
                      />
                      <span>{link.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="my-4 border-t" style={{ borderColor: "var(--border)" }} />

          <NavLink
            to="/about"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-[10px] px-3 py-3 text-[15px] font-semibold tracking-[-0.015em] transition-colors duration-150 ${
                isActive
                  ? "bg-[color:var(--accent)] text-[color:var(--on-accent)]"
                  : "text-[color:var(--text)] hover:bg-[color:var(--surface-2)]"
              }`
            }
          >
            <Info className="h-[17px] w-[17px]" />
            <span>{t("sidebar.link.about")}</span>
          </NavLink>

          {isAuthenticated ? (
            <button
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-[10px] px-3 py-3 text-[15px] font-semibold tracking-[-0.015em] text-[color:var(--danger)] transition-colors duration-150 hover:bg-[color:var(--surface-2)]"
              type="button"
            >
              <LogOut className="h-[17px] w-[17px]" />
              <span>{t("sidebar.link.logout")}</span>
            </button>
          ) : (
            <NavLink
              to="/login"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-[10px] px-3 py-3 text-[15px] font-semibold tracking-[-0.015em] transition-colors duration-150 ${
                  isActive
                    ? "bg-[color:var(--accent)] text-[color:var(--on-accent)]"
                    : "text-[color:var(--text)] hover:bg-[color:var(--surface-2)]"
                }`
              }
            >
              <LogIn className="h-[17px] w-[17px]" />
              <span>{t("sidebar.link.login")}</span>
            </NavLink>
          )}

          <div
            className="mt-5 rounded-[10px] border p-3.5"
            style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
          >
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border"
                style={{ borderColor: "var(--border)", background: "var(--surface-3)" }}
              >
                <Settings2 className="h-4 w-4" style={{ color: "var(--text)" }} />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.24em]" style={{ color: "var(--muted)" }}>
                  {t("sidebar.section.preferences")}
                </p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>
                  {currentLanguageLabel} · {currentThemeLabel}
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-3">
              <PreferenceGroup
                icon={Languages}
                label={t("sidebar.preference.languageLabel")}
                value={currentLanguageLabel}
              >
                <PreferenceButton active={language === "id"} label="ID" onClick={() => setLanguage("id")} />
                <PreferenceButton active={language === "en"} label="EN" onClick={() => setLanguage("en")} />
              </PreferenceGroup>

              <PreferenceGroup
                icon={Palette}
                label={t("sidebar.preference.themeLabel")}
                value={currentThemeLabel}
              >
                {THEME_OPTIONS.map((option) => (
                  <PreferenceButton
                    key={option.id}
                    active={theme === option.id}
                    label={option.label}
                    onClick={() => setTheme(option.id)}
                  />
                ))}
              </PreferenceGroup>
            </div>
          </div>
        </nav>
      </aside>
    </>
  );
}
