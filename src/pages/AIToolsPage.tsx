import { useTheme } from "@/contexts/ThemeContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ArrowUpRight, Bot, Brain, Code, Sparkles, Terminal } from "lucide-react";
import type { CSSProperties } from "react";

type AITool = {
  name: string;
  description: string;
  url: string;
  logo?: string;
  accent: string;
  tags?: string[];
};

const codingAI: AITool[] = [
  {
    name: "ChatGPT",
    description: "General-purpose copilot for coding, debugging, planning, and quick product thinking.",
    url: "https://chatgpt.com",
    logo: "/logos/chatgpt.png",
    accent: "var(--text)",
    tags: ["coding", "reasoning"],
  },
  {
    name: "Claude",
    description: "Strong long-context assistant for refactors, writing specs, and code review.",
    url: "https://claude.ai",
    logo: "/logos/claude.png",
    accent: "var(--accent-strong)",
    tags: ["context", "review"],
  },
  {
    name: "Kimi AI",
    description: "Fast analysis assistant with strong document digestion for research-heavy work.",
    url: "https://kimi.moonshot.cn",
    logo: "/logos/kimi.png",
    accent: "var(--text)",
    tags: ["docs", "analysis"],
  },
  {
    name: "Cursor",
    description: "AI-first editor for codebase chat, edits, and workflow inside the IDE.",
    url: "https://cursor.com",
    logo: "/logos/cursor.png",
    accent: "var(--text)",
    tags: ["editor", "ide"],
  },
  {
    name: "GitHub Copilot",
    description: "Pair programmer for inline completion, chat, and everyday coding assist.",
    url: "https://github.com/features/copilot",
    logo: "/logos/github.png",
    accent: "var(--text)",
    tags: ["autocomplete", "pairing"],
  },
  {
    name: "Windsurf",
    description: "Code editor with agent-style flows for planning, edits, and execution loops.",
    url: "https://windsurf.com/editor",
    logo: "/logos/windsurf.png",
    accent: "var(--text)",
    tags: ["editor", "agentic"],
  },
  {
    name: "Codeium",
    description: "Fast free autocomplete and chat assistant for multi-language dev work.",
    url: "https://codeium.com",
    logo: "/logos/code.png",
    accent: "var(--text)",
    tags: ["free", "autocomplete"],
  },
  {
    name: "Replit AI",
    description: "Browser-first coding assistant for prototypes, apps, and quick product shipping.",
    url: "https://replit.com/ai",
    logo: "/logos/replit.png",
    accent: "var(--accent-strong)",
    tags: ["browser", "prototype"],
  },
];

const researchAI: AITool[] = [
  {
    name: "DeepSeek",
    description: "Useful for dense reasoning, market reading, and rough technical synthesis.",
    url: "https://www.deepseek.com",
    logo: "/logos/deepseek.png",
    accent: "var(--accent-soft)",
    tags: ["reasoning", "market"],
  },
  {
    name: "Perplexity",
    description: "Research engine with web grounding for fast fact-finding and exploration.",
    url: "https://www.perplexity.ai",
    logo: "/logos/perplexity.png",
    accent: "var(--muted)",
    tags: ["web", "research"],
  },
  {
    name: "NotebookLM",
    description: "Source-grounded workspace for studying docs, notes, transcripts, and summaries.",
    url: "https://notebooklm.google.com",
    logo: "/logos/note.png",
    accent: "var(--text)",
    tags: ["notes", "source-grounded"],
  },
  {
    name: "Grok",
    description: "Fast real-time assistant that is useful for broad search and current-event context.",
    url: "https://grok.com",
    logo: "/logos/grok.png",
    accent: "var(--text)",
    tags: ["realtime", "search"],
  },
  {
    name: "Phind",
    description: "Developer search assistant for debugging paths, libraries, and code explanations.",
    url: "https://phind.com",
    logo: "/logos/phind.png",
    accent: "var(--accent)",
    tags: ["developer", "search"],
  },
  {
    name: "You.com",
    description: "Search-centric assistant with privacy angle and multiple answer modes.",
    url: "https://you.com",
    logo: "/logos/you.png",
    accent: "var(--accent-strong)",
    tags: ["privacy", "search"],
  },
  {
    name: "Exa",
    description: "Search API and research workflow focused on high-signal web retrieval.",
    url: "https://exa.ai",
    logo: "/logos/exa.png",
    accent: "var(--accent-soft)",
    tags: ["retrieval", "api"],
  },
  {
    name: "Elicit",
    description: "Research assistant for reading papers, comparing evidence, and synthesis.",
    url: "https://elicit.com",
    logo: "/logos/elicit.png",
    accent: "var(--accent-soft)",
    tags: ["papers", "evidence"],
  },
];

const agentAI: AITool[] = [
  {
    name: "OpenHands",
    description: "Agent platform for code tasks that can inspect, edit, and iterate on repos.",
    url: "https://openhands.dev",
    logo: "/logos/openhands.png",
    accent: "var(--accent-soft)",
    tags: ["coding agent", "automation"],
  },
  {
    name: "AutoGPT",
    description: "Autonomous workflow runner for long-horizon tasks and chained actions.",
    url: "https://agpt.co",
    logo: "/logos/auto.png",
    accent: "var(--muted)",
    tags: ["autonomous", "task loop"],
  },
  {
    name: "CrewAI",
    description: "Multi-agent orchestration layer for role-based teams and repeatable flows.",
    url: "https://www.crewai.com",
    logo: "/logos/crew.png",
    accent: "var(--accent)",
    tags: ["multi-agent", "orchestration"],
  },
  {
    name: "LangChain",
    description: "Framework for building LLM applications, tools, memory, and chains.",
    url: "https://www.langchain.com",
    logo: "/logos/langchain.png",
    accent: "var(--accent-soft)",
    tags: ["framework", "llm apps"],
  },
  {
    name: "LangGraph",
    description: "Graph-based runtime for stateful multi-step and multi-agent execution.",
    url: "https://www.langchain.com/langgraph",
    logo: "/logos/lang.png",
    accent: "var(--accent-soft)",
    tags: ["stateful", "graph"],
  },
  {
    name: "AutoGen",
    description: "Microsoft framework for agent conversations, tooling, and structured execution.",
    url: "https://microsoft.github.io/autogen/stable/",
    logo: "/logos/ag.png",
    accent: "var(--accent-soft)",
    tags: ["framework", "microsoft"],
  },
  {
    name: "Flowise",
    description: "Visual builder for chatflows, agent graphs, and internal AI automation.",
    url: "https://flowiseai.com",
    logo: "/logos/flowise.png",
    accent: "var(--accent-soft)",
    tags: ["visual", "builder"],
  },
  {
    name: "Dify",
    description: "Platform to ship AI apps, workflows, agents, and internal copilots faster.",
    url: "https://dify.ai",
    logo: "/logos/dify.png",
    accent: "var(--accent-soft)",
    tags: ["workflow", "app platform"],
  },
];

const getToolInitials = (name: string) => {
  const parts = name
    .replace(/[^a-zA-Z0-9 ]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return "AI";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const getAccentGlow = (accent: string) => `color-mix(in srgb, ${accent} 14%, transparent)`;

const aiSections = [
  {
    key: "coding",
    title: "Coding & Development",
    note: "Editors, copilots, dan assistants buat ngoding lebih cepat dan lebih rapi.",
    icon: Code,
    iconClassName: "border border-[var(--border)] bg-[var(--surface-2)] text-[var(--accent)]",
    tools: codingAI,
  },
  {
    key: "research",
    title: "Research & Analysis",
    note: "Stack buat cari context, baca source, dan bantu screening project lebih cepat.",
    icon: Brain,
    iconClassName: "border border-[var(--border)] bg-[var(--surface-2)] text-[var(--accent)]",
    tools: researchAI,
  },
  {
    key: "agents",
    title: "AI Agents",
    note: "Framework dan platform agentic buat workflow yang lebih otomatis dan repeatable.",
    icon: Terminal,
    iconClassName: "border border-[var(--border)] bg-[var(--surface-2)] text-[var(--accent)]",
    tools: agentAI,
  },
] as const;

export function AIToolsPage() {
  const { theme } = useTheme();
  const isDark = theme !== "cream";
  const totalTools = aiSections.reduce((sum, section) => sum + section.tools.length, 0);

  const renderToolCard = (tool: AITool, index: number) => (
    <a
      key={tool.name}
      href={tool.url}
      target="_blank"
      rel="noreferrer"
      style={
        {
          borderLeft: `3px solid ${tool.accent}`,
          "--mac-delay": `${index * 24}ms`,
        } as CSSProperties
      }
      className={`
        card  group relative block min-h-[136px] overflow-hidden rounded-[1.35rem] p-4
        transition-all duration-200 ease-out
        ${isDark
          ? "bg-[var(--surface)] border-[var(--border)] hover:border-[var(--border-strong)]"
          : "bg-[var(--surface)] border-[var(--border)] hover:border-[var(--border-strong)]"}
      `}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        style={{ background: getAccentGlow(tool.accent) }}
      />

      <div className="relative z-10 flex h-full flex-col">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border text-sm font-semibold uppercase tracking-[0.18em] ${
              isDark
                ? "border-[var(--border)] bg-[var(--surface-2)]"
                : "border-[var(--border)] bg-[var(--surface-2)]"
            }`}
            style={{ color: tool.accent }}
          >
            {tool.logo ? (
              <img
                src={tool.logo}
                alt={tool.name}
                className="h-6 w-6 object-contain"
                onError={(event) => {
                  const target = event.currentTarget;
                  target.style.display = "none";
                  const fallback = target.nextElementSibling as HTMLSpanElement | null;
                  if (fallback) fallback.style.display = "flex";
                }}
              />
            ) : null}
            <span
              className={`${tool.logo ? "hidden" : "flex"} h-6 w-6 items-center justify-center text-[11px] font-bold`}
              style={{ color: tool.accent }}
            >
              {getToolInitials(tool.name)}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="truncate text-[15px] font-semibold text-[var(--text)]">{tool.name}</h3>
              <ArrowUpRight
                className="mt-0.5 h-4 w-4 flex-shrink-0 opacity-0 transition-all duration-200 group-group-hover:translate-x-0.5 group-hover:opacity-100"
                style={{ color: tool.accent }}
              />
            </div>
            <p className="mt-1.5 line-clamp-2 text-[12px] leading-5 text-[var(--muted)]">{tool.description}</p>
          </div>
        </div>

        <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
          {(tool.tags ?? []).slice(0, 2).map((tag) => (
            <span
              key={tag}
              className={`rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] ${
                "border-[var(--border)] bg-[var(--surface-2)]"
              } text-[var(--muted)]`}
            >
              {tag}
            </span>
          ))}
        </div>

        <div
          className="absolute bottom-0 left-0 h-[2px] w-0 transition-all duration-200 group-hover:w-full"
          style={{ background: tool.accent }}
        />
      </div>
    </a>
  );

  return (
    <DashboardLayout disableMonochrome>
      <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        <section className="mb-6">
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                <Brain className="h-3.5 w-3.5" />
                AI Stack
              </div>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--text)]">AI Tools</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
                Stack AI yang lebih lengkap buat coding, research, dan workflow agentic. Saya isi section-nya
                biar nggak ada slot kosong dan lebih enak dipakai sebagai command center harian.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="card glossy rounded-[1.2rem] px-4 py-3">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">Total tools</p>
                <p className="mt-2 text-[1.55rem] font-semibold text-[var(--text)]">{totalTools}</p>
              </div>
              <div className="card glossy rounded-[1.2rem] px-4 py-3">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">Categories</p>
                <p className="mt-2 text-[1.55rem] font-semibold text-[var(--text)]">{aiSections.length}</p>
              </div>
              <div className="card glossy rounded-[1.2rem] px-4 py-3">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">Coding stack</p>
                <p className="mt-2 text-[1.55rem] font-semibold text-[var(--text)]">{codingAI.length}</p>
              </div>
              <div className="card glossy rounded-[1.2rem] px-4 py-3">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">Agent builders</p>
                <p className="mt-2 text-[1.55rem] font-semibold text-[var(--text)]">{agentAI.length}</p>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-8 space-y-8">
          {aiSections.map((section, sectionIndex) => {
            const SectionIcon = section.icon;

            return (
              <section key={section.key}>
                <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                  <div className="flex items-start gap-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${section.iconClassName}`}>
                      <SectionIcon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[var(--accent)]">
                          {section.title}
                        </h2>
                        <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
                          {section.tools.length} tools
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-[var(--muted)]">{section.note}</p>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">
                    <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                    Curated stack
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                  {section.tools.map((tool, index) =>
                    renderToolCard(
                      tool,
                      index + sectionIndex * 20
                    )
                  )}
                </div>
              </section>
            );
          })}
        </div>

        <section className="mt-8">
          <div className="card glossy flex flex-col gap-3 rounded-[1.4rem] p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[color:color-mix(in_srgb,var(--accent)_42%,var(--border)_58%)] bg-[var(--accent-soft)] text-[var(--accent)]">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">Workflow note</p>
                <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                  Pakai kombinasi satu editor AI, satu research engine, dan satu agent framework biar halaman ini
                  jadi stack operasional, bukan cuma bookmark list.
                </p>
              </div>
            </div>
            <span className="rounded-full border border-[color:color-mix(in_srgb,var(--accent)_42%,var(--border)_58%)] bg-[var(--accent-soft)] px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[var(--accent)]">
              Ready to use
            </span>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
