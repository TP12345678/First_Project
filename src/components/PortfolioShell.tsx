"use client";

import { useEffect, useMemo, useState } from "react";
import { Reveal } from "./Reveal";

export type ExperienceRecord = {
  id: string;
  role: string;
  organization: string;
  start_date: string;
  end_date: string | null;
  description: string | null;
};

export type AchievementRecord = {
  id: string;
  title: string;
  summary: string | null;
  achieved_on: string | null;
  link: string | null;
};

function formatDate(dateStr: string | null) {
  if (!dateStr) return null;
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function classifyItem(
  item: AchievementRecord
): "projects" | "awards" | "certifications" {
  const text = `${item.title} ${item.summary ?? ""}`.toLowerCase();
  if (
    text.includes("thesis") ||
    text.includes("mywatt") ||
    text.includes("pddl") ||
    text.includes("robotics") ||
    text.includes("project")
  ) {
    return "projects";
  }
  if (
    text.includes("ielts") ||
    text.includes("certified") ||
    text.includes("azure") ||
    text.includes("simulation")
  ) {
    return "certifications";
  }
  return "awards";
}

export function ScrollProgressNavbar({
  fullName,
  initials,
  cvUrl,
}: {
  fullName: string;
  initials: string;
  cvUrl: string | null;
}) {
  const [progress, setProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(scrollTop > 12);
      setProgress(docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b border-blue-100/90 bg-white/85 shadow-[0_6px_24px_-16px_rgba(29,78,216,0.28)] backdrop-blur-xl"
          : "border-b border-transparent bg-white/60 backdrop-blur-md"
      }`}
    >
      <div
        aria-hidden="true"
        className="h-[2px] bg-gradient-to-r from-blue-600 via-sky-500 to-blue-700 transition-[width] duration-150 ease-out"
        style={{ width: `${progress}%` }}
      />
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <a href="#" className="group flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 text-xs font-bold tracking-wider text-white shadow-sm transition-transform duration-300 group-hover:scale-105">
            {initials}
          </span>
          <span className="text-sm font-semibold tracking-tight text-slate-900">
            {fullName}
          </span>
        </a>

        <div className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          {[
            { label: "Work", href: "#work" },
            { label: "Experience", href: "#experience" },
            { label: "Education", href: "#education" },
            { label: "Skills", href: "#skills" },
            { label: "Now", href: "#learning" },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 transition-colors hover:text-blue-700 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:rounded-full after:bg-blue-600 after:transition-all after:duration-300 hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </div>

        {cvUrl ? (
          <a
            href={cvUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md"
          >
            Resume
            <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <a
            href="#work"
            className="inline-flex items-center rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Explore
          </a>
        )}
      </div>
    </nav>
  );
}

export function WorkShowcase({ items }: { items: AchievementRecord[] }) {
  const [activeTab, setActiveTab] = useState<
    "all" | "projects" | "awards" | "certifications"
  >("all");

  const thesis = useMemo(
    () =>
      items.find((i) => i.title.toLowerCase().includes("thesis")) ?? null,
    [items]
  );

  const rest = useMemo(
    () => items.filter((i) => i.id !== thesis?.id),
    [items, thesis]
  );

  const filtered = useMemo(() => {
    if (activeTab === "all") return rest;
    return rest.filter((item) => classifyItem(item) === activeTab);
  }, [rest, activeTab]);

  const tabs: {
    id: "all" | "projects" | "awards" | "certifications";
    label: string;
  }[] = [
    { id: "all", label: "All Highlights" },
    { id: "projects", label: "Projects" },
    { id: "awards", label: "Awards & Leadership" },
    { id: "certifications", label: "Certifications & Grades" },
  ];

  return (
    <div className="space-y-10">
      {/* Featured Bachelor's Thesis Spotlight */}
      {thesis && (
        <Reveal>
          <article className="group relative overflow-hidden rounded-3xl border border-blue-200/80 bg-gradient-to-br from-blue-700 via-blue-700 to-blue-900 p-7 sm:p-10 text-white shadow-[0_24px_60px_-24px_rgba(29,78,216,0.45)] transition-transform duration-300 hover:-translate-y-1">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-sky-400/20 blur-3xl transition-transform duration-700 group-hover:scale-125"
            />
            <div className="relative grid gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:items-center">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-blue-50 backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />
                  Featured Research · Honours Thesis
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
                  Feature Fusion for Eczema &amp; Psoriasis Skin Detection
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-blue-100/95">
                  A dual-stream hybrid deep learning framework combining{" "}
                  <span className="font-semibold text-white">ResNet-101</span>{" "}
                  spatial representations with{" "}
                  <span className="font-semibold text-white">ARLCP</span>{" "}
                  handcrafted texture descriptors, fused into a{" "}
                  <span className="font-semibold text-white">1D CNN</span>{" "}
                  classifier for fine-grained dermatological diagnosis.
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {["ResNet-101", "ARLCP Texture", "1D CNN", "Computer Vision"].map(
                    (tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-blue-50"
                      >
                        {tag}
                      </span>
                    )
                  )}
                </div>

                {thesis.link && (
                  <div className="pt-2">
                    <a
                      href={thesis.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-blue-800 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-50"
                    >
                      Read Full Paper (PDF)
                      <span
                        aria-hidden="true"
                        className="transition-transform group-hover:translate-x-0.5"
                      >
                        →
                      </span>
                    </a>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md space-y-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-blue-200">
                    Classification Accuracy
                  </p>
                  <p className="mt-1 text-4xl font-bold tracking-tight text-white">
                    82.46%
                  </p>
                </div>
                <div className="h-px bg-white/15" />
                <p className="text-xs leading-relaxed text-blue-100">
                  Outperformed baseline and compared state-of-the-art models
                  across ablation studies on the Eczema &amp; Psoriasis Skin
                  dataset.
                </p>
              </div>
            </div>
          </article>
        </Reveal>
      )}

      {/* Calm Filter Tabs */}
      {rest.length > 0 && (
        <div className="space-y-6">
          <div
            role="tablist"
            aria-label="Filter highlights"
            className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-blue-100 bg-white p-1.5 shadow-xs"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                    active
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {filtered.map((item, idx) => (
              <Reveal key={item.id} delay={Math.min(idx * 60, 240)}>
                <article className="group flex h-full flex-col justify-between rounded-2xl border border-blue-100/90 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-[0_16px_40px_-24px_rgba(29,78,216,0.35)]">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                        {classifyItem(item) === "projects"
                          ? "Project"
                          : classifyItem(item) === "certifications"
                          ? "Credential"
                          : "Award & Leadership"}
                      </span>
                      {item.achieved_on && (
                        <span className="text-xs font-medium text-slate-400">
                          {formatDate(item.achieved_on)}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                      {item.title}
                    </h3>
                    {item.summary && (
                      <p className="text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                        {item.summary}
                      </p>
                    )}
                  </div>

                  {item.link && (
                    <div className="mt-5 pt-4 border-t border-slate-100">
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:text-blue-800"
                      >
                        {item.link.toLowerCase().endsWith(".pdf")
                          ? "Read Paper (PDF)"
                          : "View on GitHub"}
                        <span
                          aria-hidden="true"
                          className="transition-transform group-hover:translate-x-1"
                        >
                          →
                        </span>
                      </a>
                    </div>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ExperienceList({ items }: { items: ExperienceRecord[] }) {
  const [expandedId, setExpandedId] = useState<string | null>(
    items[0]?.id ?? null
  );

  return (
    <div className="divide-y divide-blue-100 rounded-3xl border border-blue-100 bg-white overflow-hidden shadow-xs">
      {items.map((item, idx) => {
        const isOpen = expandedId === item.id;
        return (
          <Reveal key={item.id} delay={Math.min(idx * 50, 200)}>
            <div
              className={`transition-colors duration-200 ${
                isOpen ? "bg-blue-50/35" : "hover:bg-slate-50/70"
              }`}
            >
              <button
                type="button"
                onClick={() => setExpandedId(isOpen ? null : item.id)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 sm:px-8 text-left"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base sm:text-lg font-semibold text-slate-900">
                      {item.role}
                    </h3>
                    <span className="text-sm font-medium text-blue-700">
                      · {item.organization}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-500">
                    {formatDate(item.start_date)} –{" "}
                    {item.end_date ? formatDate(item.end_date) : "Present"}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-blue-100 bg-white text-blue-600 transition-transform duration-300 ${
                    isOpen ? "rotate-180 bg-blue-600 text-white border-blue-600" : ""
                  }`}
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m19.5 8.25-7.5 7.5-7.5-7.5"
                    />
                  </svg>
                </span>
              </button>

              <div
                className={`grid transition-all duration-300 ease-out ${
                  isOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  {item.description && (
                    <div className="px-6 pb-6 sm:px-8 text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                      {item.description}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}
