"use client";

import React, { useState } from "react";
import {
  Activity,
  Bot,
  Briefcase,
  Building2,
  Check,
  Cloud,
  Code2,
  Copy,
  Cpu,
  Database,
  FileText,
  Layers,
  Mail,
  MapPin,
  Server,
} from "lucide-react";
import { AppIconKey, AppId, PROFILE, ProjectWindowSpec } from "@/data/portfolio";

function ExternalArrow() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true">
      <path d="M3.5 2.5h6v6M9.5 2.5l-7 7" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true">
      <path d="m2.5 2.5 7 7m0-7-7 7" />
    </svg>
  );
}

const ICON_MAP: Record<
  AppIconKey,
  React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>
> = {
  briefcase: Briefcase,
  bot: Bot,
  layers: Layers,
  mappin: MapPin,
  database: Database,
  activity: Activity,
  building: Building2,
  notes: FileText,
};

export function AppGlyphIcon({
  bg,
  iconKey,
  iconSize = 32,
  className,
  dataMatch,
}: {
  bg: string;
  iconKey: AppIconKey;
  iconSize?: number;
  className?: string;
  dataMatch?: string;
}) {
  const Icon = ICON_MAP[iconKey];
  return (
    <div
      className={className}
      data-match={dataMatch}
      style={{
        background: bg,
        display: "grid",
        placeItems: "center",
        color: iconKey === "notes" ? "#1c1c1e" : "#fff",
        userSelect: "none",
      }}
    >
      <Icon size={iconSize} strokeWidth={2} aria-hidden="true" />
    </div>
  );
}

function ContactEmailCards() {
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const handleCopyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(email);
      window.setTimeout(() => {
        setCopiedEmail((prev) => (prev === email ? null : prev));
      }, 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {[
        { label: "Personal Email (Primary)", email: PROFILE.personalEmail },
        { label: "University Email (SRMIST)", email: PROFILE.universityEmail },
      ].map((item) => {
        const isCopied = copiedEmail === item.email;
        return (
          <div
            key={item.email}
            className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.045] px-4 py-3.5 transition-colors hover:bg-white/[0.07]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-white/10 text-white/90">
                <Mail size={16} strokeWidth={2} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <span className="block text-[11px] font-semibold tracking-wide text-white/55">
                  {item.label}
                </span>
                <a
                  href={`mailto:${item.email}`}
                  className="block truncate text-[13.5px] font-medium text-[#3d9bff] hover:underline"
                >
                  {item.email}
                </a>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyEmail(item.email)}
              aria-label={`Copy ${item.email}`}
              className="inline-flex flex-none items-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-2.5 py-1.5 text-[12px] font-medium text-white/90 transition-all duration-150 hover:bg-white/15 active:scale-[0.96]"
            >
              {isCopied ? (
                <>
                  <Check
                    size={13}
                    strokeWidth={2.4}
                    className="text-[#30d158]"
                    aria-hidden="true"
                  />
                  <span className="text-[#30d158]">Copied</span>
                </>
              ) : (
                <>
                  <Copy size={13} strokeWidth={2} aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}

const WORK_DOMAINS = [
  { icon: Server, label: "Backend & Distributed Systems", color: "#5ac8fa" },
  { icon: Cpu, label: "Applied AI & Agentic Runtimes", color: "#c792ff" },
  { icon: Cloud, label: "Cloud, DevOps & Observability", color: "#ff9f0a" },
  { icon: Code2, label: "Full-Stack Web Engineering", color: "#30d158" },
];

const CORE_STACK_GROUPS = [
  {
    group: "Languages",
    items: ["Python", "C++", "C", "TypeScript", "JavaScript", "SQL"],
  },
  {
    group: "Backend & Data",
    items: [
      "FastAPI",
      "Node.js",
      "NestJS",
      "PostgreSQL (PostGIS)",
      "MySQL",
      "Redis",
      "RabbitMQ",
      "FAISS",
    ],
  },
  {
    group: "AI / ML",
    items: [
      "LangGraph",
      "LangChain",
      "LightGBM",
      "Sentence-Transformers",
      "IsolationForest",
    ],
  },
  {
    group: "Frontend",
    items: ["Next.js", "React", "Angular", "Tailwind CSS"],
  },
  {
    group: "Infra & Auth",
    items: [
      "Docker",
      "Kubernetes",
      "Helm",
      "Jenkins",
      "AWS EC2",
      "Prometheus",
      "Grafana",
      "Keycloak",
    ],
  },
];

export function WorkHireView({ onClose }: { onClose: () => void }) {
  return (
    <article className="ipados-app" aria-labelledby="title-your-app">
      {/* Header */}
      <header className="ipados-app__header">
        <div className="ipados-app__identity">
          <AppGlyphIcon
            bg="linear-gradient(135deg, #2c2c34, #141418)"
            iconKey="briefcase"
            iconSize={26}
            className="ipados-app__icon"
          />
          <div className="ipados-app__title-wrap">
            <div className="ipados-app__title-row">
              <h1 id="title-your-app" tabIndex={-1}>
                Arjun Shanmugam
              </h1>
              <span className="ipados-badge ipados-badge--ok">
                Open to Full-Time · Class of 2027
              </span>
            </div>
            <p className="ipados-app__tagline">
              Software Engineer · Backend, Systems &amp; AI
            </p>
          </div>
        </div>
        <button
          className="ipados-app__close"
          type="button"
          onClick={onClose}
          aria-label="Close Work / Hire"
        >
          <CloseIcon />
        </button>
      </header>

      {/* Body with generous spacing */}
      <div className="ipados-app__body ipados-app__body--airy">
        {/* Domains I Work In (2x2 clean minimal tiles) */}
        <section className="ipados-section">
          <h2 className="ipados-section__label">Domains I Work In</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {WORK_DOMAINS.map((d) => {
              const Icon = d.icon;
              return (
                <div
                  key={d.label}
                  className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.045] px-4 py-3.5"
                >
                  <div
                    className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-white/[0.07]"
                    style={{ color: d.color }}
                  >
                    <Icon size={18} strokeWidth={2} aria-hidden="true" />
                  </div>
                  <span className="text-[14px] font-semibold tracking-[-0.01em] text-white/95">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Core Stack (Grouped compact pill rows) */}
        <section className="ipados-section">
          <h2 className="ipados-section__label">Core Stack</h2>
          <div className="flex flex-col gap-3.5">
            {CORE_STACK_GROUPS.map((row) => (
              <div
                key={row.group}
                className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-4"
              >
                <span className="w-32 flex-none text-[12px] font-semibold text-white/55">
                  {row.group}
                </span>
                <div className="ipados-pills">
                  {row.items.map((tech) => (
                    <span className="ipados-pill" key={tech}>
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Section */}
        <section className="ipados-section">
          <h2 className="ipados-section__label">Contact</h2>
          <ContactEmailCards />
        </section>
      </div>

      {/* Footer Actions */}
      <footer className="ipados-app__footer">
        <div className="ipados-app__actions">
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-get ipados-cta"
          >
            <span>GitHub</span>
            <ExternalArrow />
          </a>
          <a
            href={PROFILE.leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost ipados-cta"
          >
            <span>LeetCode</span>
            <ExternalArrow />
          </a>
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost ipados-cta"
          >
            <span>LinkedIn</span>
            <ExternalArrow />
          </a>
        </div>
        <span className="ipados-app__hint">Esc or swipe bar to close</span>
      </footer>
    </article>
  );
}

export function ProjectWindowView({
  project,
  onClose,
}: {
  project: ProjectWindowSpec;
  onClose: () => void;
}) {
  if (project.id === "your-app") {
    return <WorkHireView onClose={onClose} />;
  }

  const toneClass =
    project.statusTone === "ok"
      ? "ipados-badge--ok"
      : project.statusTone === "waiting"
      ? "ipados-badge--waiting"
      : "ipados-badge--accent";

  return (
    <article className="ipados-app" aria-labelledby={`title-${project.id}`}>
      {/* 1. Header Bar */}
      <header className="ipados-app__header">
        <div className="ipados-app__identity">
          <AppGlyphIcon
            bg={project.iconBg}
            iconKey={project.iconKey}
            iconSize={26}
            className="ipados-app__icon"
          />
          <div className="ipados-app__title-wrap">
            <div className="ipados-app__title-row">
              <h1 id={`title-${project.id}`} tabIndex={-1}>
                {project.title}
              </h1>
              <span className={`ipados-badge ${toneClass}`}>
                {project.statusBadge}
              </span>
            </div>
            <p className="ipados-app__tagline">{project.tagline}</p>
          </div>
        </div>
        <button
          className="ipados-app__close"
          type="button"
          onClick={onClose}
          aria-label={`Close ${project.title}`}
        >
          <CloseIcon />
        </button>
      </header>

      {/* Scrollable Body */}
      <div className="ipados-app__body">
        {/* 2. Overview Section */}
        <section className="ipados-section">
          <h2 className="ipados-section__label">Overview</h2>
          <p className="ipados-section__overview">{project.overview}</p>
        </section>

        {/* 3. Key Metrics Strip (Bento Cards) */}
        <section className="ipados-section">
          <h2 className="ipados-section__label">Key Metrics</h2>
          <div className="ipados-bento" role="list">
            {project.metrics.map((m) => (
              <div className="ipados-bento__card" role="listitem" key={m.label}>
                <span className="ipados-bento__label">{m.label}</span>
                <strong className="ipados-bento__value">{m.value}</strong>
                {m.sub && <span className="ipados-bento__sub">{m.sub}</span>}
              </div>
            ))}
          </div>
        </section>

        {/* 4. How It Works / Architecture */}
        <section className="ipados-section">
          <h2 className="ipados-section__label">How It Works &amp; Architecture</h2>
          <ul className="ipados-arch">
            {project.architecture.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        {/* 5. Tech Stack Pills */}
        <section className="ipados-section">
          <h2 className="ipados-section__label">Tech Stack</h2>
          <div className="ipados-pills">
            {project.techStack.map((tech) => (
              <span className="ipados-pill" key={tech}>
                {tech}
              </span>
            ))}
          </div>
        </section>
      </div>

      {/* 6. Footer Actions */}
      <footer className="ipados-app__footer">
        <div className="ipados-app__actions">
          {project.actions.map((act) => (
            <a
              key={act.label}
              href={act.href}
              target="_blank"
              rel="noopener noreferrer"
              className={act.primary ? "btn-get ipados-cta" : "btn-ghost ipados-cta"}
            >
              <span>{act.label}</span>
              <ExternalArrow />
            </a>
          ))}
        </div>
        <span className="ipados-app__hint">Esc or swipe bar to close</span>
      </footer>
    </article>
  );
}

export function AboutNotesView({
  noteDate,
  onClose,
  onOpenApp,
}: {
  noteDate: string;
  onClose: () => void;
  onOpenApp: (id: AppId) => void;
}) {
  return (
    <article className="ipados-app" aria-labelledby="title-about">
      <header className="ipados-app__header">
        <div className="ipados-app__identity">
          <AppGlyphIcon
            bg="linear-gradient(135deg, #ffd60a, #d99b00)"
            iconKey="notes"
            iconSize={26}
            className="ipados-app__icon ipados-app__icon--notes"
          />
          <div className="ipados-app__title-wrap">
            <div className="ipados-app__title-row">
              <h1 id="title-about" tabIndex={-1}>
                Notes · Arjun Shanmugam
              </h1>
              <span className="ipados-badge ipados-badge--waiting">
                Class of 2027
              </span>
            </div>
            <p className="ipados-app__tagline">
              {noteDate} · {PROFILE.location}
            </p>
          </div>
        </div>
        <button
          className="ipados-app__close"
          type="button"
          onClick={onClose}
          aria-label="Close Notes"
        >
          <CloseIcon />
        </button>
      </header>

      <div className="ipados-app__body">
        <div className="note ipados-note">
          <h1>Hi, I&apos;m Arjun 👋</h1>
          <p>{PROFILE.headline}.</p>
          <p>{PROFILE.bio}</p>

          <h2>Experience</h2>
          <p>
            <strong>AI &amp; ML Engineering Intern — Noblq</strong> (Salem, Dec 2025)
          </p>
          <ul>
            <li>
              Containerized course recommendation backend using FastAPI and MySQL.
            </li>
            <li>
              LightGBM ranking, Sentence-Transformers embeddings, and FAISS semantic search.
            </li>
            <li>
              Redis caching, JWT authentication, and Prometheus metrics instrumentation.
            </li>
          </ul>

          <h2>Systems &amp; Projects</h2>
          <ul>
            <li>
              <button
                type="button"
                className="underline decoration-[#ffd60a] text-[#ffd60a] underline-offset-3"
                onClick={() => onOpenApp("agentos-lite")}
              >
                AgentOS Lite
              </button>{" "}
              — 3-agent event-driven runtime (100% fault recovery, 1.4s–2.5s MTTR, 82 tests).
            </li>
            <li>
              <button
                type="button"
                className="underline decoration-[#ffd60a] text-[#ffd60a] underline-offset-3"
                onClick={() => onOpenApp("techvisk-ims")}
              >
                Techvisk IMS
              </button>{" "}
              — Distributed inventory backend with PostgreSQL row-level locking, Redis, 7-queue RabbitMQ, Keycloak, and LightGBM/IsolationForest.
            </li>
            <li>
              <button
                type="button"
                className="underline decoration-[#ffd60a] text-[#ffd60a] underline-offset-3"
                onClick={() => onOpenApp("civic-geo")}
              >
                Civic Geo
              </button>{" "}
              — Geo-aware incident reporting with React Leaflet, OpenStreetMap, FastAPI, Supabase, PostGIS, Redis, and WebSockets.
            </li>
            <li>
              <button
                type="button"
                className="underline decoration-[#ffd60a] text-[#ffd60a] underline-offset-3"
                onClick={() => onOpenApp("lsm-engine")}
              >
                C++ LSM-Tree KV
              </button>{" "}
              — C++17/20 storage engine with syscall-recording VFS crash-consistency harness.
            </li>
            <li>
              <button
                type="button"
                className="underline decoration-[#ffd60a] text-[#ffd60a] underline-offset-3"
                onClick={() => onOpenApp("emofinsense")}
              >
                EmoFinSense+
              </button>{" "}
              — Emotion-aware market sentiment framework (IEEE ICCWN 2026).
            </li>
          </ul>
        </div>
      </div>

      <footer className="ipados-app__footer">
        <div className="ipados-app__actions">
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-get ipados-cta"
          >
            <span>GitHub</span>
            <ExternalArrow />
          </a>
          <a
            href={PROFILE.leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost ipados-cta"
          >
            <span>LeetCode</span>
            <ExternalArrow />
          </a>
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost ipados-cta"
          >
            <span>LinkedIn</span>
            <ExternalArrow />
          </a>
        </div>
        <span className="ipados-app__hint">Esc or swipe bar to close</span>
      </footer>
    </article>
  );
}
