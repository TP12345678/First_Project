import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { Reveal } from "@/components/Reveal";
import {
  ExperienceList,
  ScrollProgressNavbar,
  WorkShowcase,
  type AchievementRecord,
  type ExperienceRecord,
} from "@/components/PortfolioShell";

type ProfileItem = {
  id: string;
  full_name: string;
  headline: string;
  bio: string;
  location: string | null;
  email: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  cv_url: string | null;
};

type EducationItem = {
  id: string;
  institution: string;
  degree: string;
  location: string | null;
  graduation_date: string;
  highlights: string | null;
};

type SkillItem = {
  id: string;
  name: string;
  category: string;
  notes: string | null;
};

type LearningItem = {
  id: string;
  topic: string;
  status: "currently_learning" | "interested_in" | "completed";
  notes: string | null;
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "TP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function SectionHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <Reveal className="max-w-2xl space-y-2">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
        {eyebrow}
      </p>
      <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
        {title}
      </h2>
      <p className="text-sm sm:text-base leading-relaxed text-slate-600">
        {description}
      </p>
    </Reveal>
  );
}

async function PortfolioPageContent() {
  const supabase = await createClient();

  const [profileRes, eduRes, expRes, achRes, skillsRes, learningRes] =
    await Promise.all([
      supabase.from("profile").select("*").limit(1).maybeSingle(),
      supabase
        .from("education")
        .select("id, institution, degree, location, graduation_date, highlights")
        .order("sort_order", { ascending: true }),
      supabase
        .from("experience")
        .select("*")
        .order("start_date", { ascending: false }),
      supabase
        .from("achievements")
        .select("*")
        .order("achieved_on", { ascending: false }),
      supabase.from("skills").select("*").order("category", { ascending: true }),
      supabase
        .from("learning_and_interests")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

  const profile = (profileRes.data as ProfileItem | null) ?? {
    id: "default",
    full_name: "Tushitha Prakash",
    headline:
      "Graduate Student at Hochschule Heilbronn · BSc (Hons) First Class in Computer Science (AI)",
    bio: "Currently pursuing graduate studies at Hochschule Heilbronn in Germany (Sep 2026 – 2028) after graduating with First-Class Honours in Computer Science (Artificial Intelligence) from Heriot-Watt University.",
    location: "Heilbronn, Germany",
    email: "tushithaprakash@gmail.com",
    github_url: "https://github.com/TP12345678",
    linkedin_url: "https://www.linkedin.com/in/tushitha-prakash-039633248",
    cv_url: null,
  };

  const education = (eduRes.data ?? []) as EducationItem[];
  const experience = (expRes.data ?? []) as ExperienceRecord[];
  const achievements = (achRes.data ?? []) as AchievementRecord[];
  const skills = (skillsRes.data ?? []) as SkillItem[];
  const learning = (learningRes.data ?? []) as LearningItem[];

  const groupedSkills = skills.reduce<Record<string, SkillItem[]>>(
    (acc, skill) => {
      const key = skill.category?.trim() || "General";
      if (!acc[key]) acc[key] = [];
      acc[key].push(skill);
      return acc;
    },
    {}
  );

  const initials = getInitials(profile.full_name);

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <ScrollProgressNavbar
        fullName={profile.full_name}
        initials={initials}
        cvUrl={profile.cv_url}
      />

      {/* Editorial Hero Section */}
      <header className="relative overflow-hidden border-b border-blue-100/80 bg-white hero-mesh">
        <div
          aria-hidden="true"
          className="dot-pattern pointer-events-none absolute inset-0 opacity-60"
        />
        <div
          aria-hidden="true"
          className="animate-orb-drift pointer-events-none absolute -top-24 right-8 h-72 w-72 rounded-full bg-blue-300/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="animate-orb-drift pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-sky-200/35 blur-3xl"
        />

        <div className="relative mx-auto max-w-5xl px-6 py-20 sm:py-28">
          <div className="grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:items-center">
            <div className="space-y-6">
              <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-blue-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-xs">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-600" />
                </span>
                {profile.location ?? "Heilbronn, Germany"} · Open to
                opportunities
              </div>

              <h1 className="animate-fade-up delay-100 text-4xl sm:text-6xl font-bold tracking-tight text-slate-950 leading-[1.06]">
                {profile.full_name}
                <span className="block mt-2 bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 bg-clip-text text-transparent text-2xl sm:text-3xl font-semibold tracking-tight">
                  AI, Backend Engineering &amp; Applied Research
                </span>
              </h1>

              <p className="animate-fade-up delay-200 max-w-xl text-base sm:text-lg leading-relaxed text-slate-600">
                {profile.bio}
              </p>

              <div className="animate-fade-up delay-300 flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#work"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(37,99,235,0.8)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700"
                >
                  View Featured Work
                  <span aria-hidden="true">→</span>
                </a>
                {profile.cv_url && (
                  <a
                    href={profile.cv_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400 hover:bg-blue-50/60"
                  >
                    Download CV
                  </a>
                )}
              </div>

              <div className="animate-fade-up delay-400 flex flex-wrap items-center gap-5 pt-2 text-sm font-medium text-slate-500">
                {profile.github_url && (
                  <a
                    href={profile.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="transition hover:text-blue-700"
                  >
                    GitHub ↗
                  </a>
                )}
                {profile.linkedin_url && (
                  <a
                    href={profile.linkedin_url}
                    target="_blank"
                    rel="noreferrer"
                    className="transition hover:text-blue-700"
                  >
                    LinkedIn ↗
                  </a>
                )}
                {profile.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="transition hover:text-blue-700"
                  >
                    {profile.email}
                  </a>
                )}
              </div>
            </div>

            {/* Clean Architectural At-a-Glance Card */}
            <div className="animate-fade-up delay-200">
              <div className="animate-float-slow rounded-3xl border border-blue-100 bg-white/90 p-7 shadow-[0_24px_60px_-28px_rgba(29,78,216,0.28)] backdrop-blur-md space-y-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-600">
                  Snapshot
                </p>

                <dl className="space-y-4 text-sm">
                  <div className="border-b border-blue-50 pb-3.5">
                    <dt className="text-xs text-slate-500">Currently</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">
                      Hochschule Heilbronn, Germany
                    </dd>
                    <dd className="text-xs text-blue-700">Sep 2026 – 2028</dd>
                  </div>

                  <div className="border-b border-blue-50 pb-3.5">
                    <dt className="text-xs text-slate-500">Undergraduate</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">
                      BSc (Hons) CS &amp; AI · First Class
                    </dd>
                    <dd className="text-xs text-slate-500">
                      Heriot-Watt University
                    </dd>
                  </div>

                  <div className="border-b border-blue-50 pb-3.5">
                    <dt className="text-xs text-slate-500">
                      Industry Background
                    </dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">
                      IDC Technologies &amp; FlyDubai
                    </dd>
                    <dd className="text-xs text-slate-500">
                      Backend, Applied AI &amp; Data Engineering
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs text-slate-500">English</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">
                      IELTS Academic 8.0 (CEFR C1)
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Band 1: Featured Research & Filtered Highlights */}
        <section id="work" className="scroll-mt-20 bg-[#f4f8ff] py-20 sm:py-24">
          <div className="mx-auto max-w-5xl px-6 space-y-12">
            <SectionHeader
              eyebrow="Selected Work & Recognition"
              title="Research, Projects & Achievements"
              description="My Honours dissertation alongside technical projects, competitions, leadership, and certifications."
            />
            <WorkShowcase items={achievements} />
          </div>
        </section>

        {/* Band 2: Clean Accordion Experience */}
        <section
          id="experience"
          className="scroll-mt-20 border-t border-blue-100/70 bg-white py-20 sm:py-24"
        >
          <div className="mx-auto max-w-5xl px-6 space-y-12">
            <SectionHeader
              eyebrow="Career"
              title="Experience"
              description="Click any role to expand details of what I built and delivered."
            />
            <ExperienceList items={experience} />
          </div>
        </section>

        {/* Band 3: Minimalist Architectural Education List */}
        <section
          id="education"
          className="scroll-mt-20 border-t border-blue-100/70 bg-[#f4f8ff] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-5xl px-6 space-y-12">
            <SectionHeader
              eyebrow="Academics"
              title="Education"
              description="My academic path across Computer Science, Artificial Intelligence, and graduate studies."
            />

            <div className="space-y-4">
              {education.map((edu, idx) => (
                <Reveal key={edu.id} delay={idx * 70}>
                  <article className="group flex flex-col justify-between gap-4 rounded-2xl border border-blue-100 bg-white p-6 sm:flex-row sm:items-center sm:px-8 transition-all duration-300 hover:border-blue-300 hover:shadow-[0_14px_34px_-24px_rgba(29,78,216,0.35)]">
                    <div className="space-y-1 max-w-2xl">
                      <h3 className="text-lg font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                        {edu.institution}
                      </h3>
                      <p className="text-sm font-medium text-blue-700">
                        {edu.degree}
                      </p>
                      {edu.highlights && (
                        <p className="pt-1 text-sm leading-relaxed text-slate-600">
                          {edu.highlights}
                        </p>
                      )}
                    </div>
                    <div className="shrink-0 sm:text-right space-y-1">
                      <span className="inline-flex rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
                        {edu.graduation_date}
                      </span>
                      {edu.location && (
                        <p className="text-xs font-medium text-slate-500">
                          {edu.location}
                        </p>
                      )}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Band 4: Calm Two-Column Skills & Currently Learning */}
        <section
          id="skills"
          className="scroll-mt-20 border-t border-blue-100/70 bg-white py-20 sm:py-24"
        >
          <div className="mx-auto max-w-5xl px-6 grid gap-16 lg:grid-cols-[1.15fr_0.85fr]">
            {/* Skills */}
            <div className="space-y-8">
              <SectionHeader
                eyebrow="Toolkit"
                title="Skills & Credentials"
                description="Languages, frameworks, analytics tools, and certifications."
              />

              <div className="space-y-6">
                {Object.entries(groupedSkills).map(([category, items], idx) => (
                  <Reveal key={category} delay={idx * 60}>
                    <div className="space-y-3">
                      <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">
                        {category}
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {items.map((skill) => (
                          <span
                            key={skill.id}
                            title={skill.notes ?? undefined}
                            className="inline-flex items-center rounded-full border border-blue-100 bg-[#f4f8ff] px-3.5 py-1.5 text-sm font-medium text-slate-800 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400 hover:bg-blue-600 hover:text-white"
                          >
                            {skill.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>

            {/* Currently Learning & Interests */}
            <div id="learning" className="scroll-mt-24 space-y-8">
              <SectionHeader
                eyebrow="Now & Next"
                title="Currently Exploring"
                description="Topics I am actively learning and curious about."
              />

              <div className="space-y-4">
                {learning.map((item, idx) => (
                  <Reveal key={item.id} delay={idx * 70}>
                    <article className="rounded-2xl border border-blue-100 bg-[#f8fbff] p-5 transition-all duration-200 hover:border-blue-300 hover:bg-white hover:shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-sm font-semibold text-slate-900">
                          {item.topic}
                        </h3>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            item.status === "currently_learning"
                              ? "bg-blue-600 text-white"
                              : item.status === "completed"
                              ? "bg-slate-900 text-white"
                              : "border border-blue-200 bg-white text-blue-700"
                          }`}
                        >
                          {item.status === "currently_learning"
                            ? "Learning"
                            : item.status === "completed"
                            ? "Completed"
                            : "Interested"}
                        </span>
                      </div>
                      {item.notes && (
                        <p className="mt-2 text-xs leading-relaxed text-slate-600">
                          {item.notes}
                        </p>
                      )}
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-blue-100 bg-[#f4f8ff]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-6 py-10 text-xs text-slate-500 sm:flex-row">
          <p className="font-medium text-slate-700">
            © {new Date().getFullYear()} {profile.full_name}
          </p>
          <div className="flex items-center gap-6">
            {profile.github_url && (
              <a
                href={profile.github_url}
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-blue-700"
              >
                GitHub
              </a>
            )}
            {profile.linkedin_url && (
              <a
                href={profile.linkedin_url}
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-blue-700"
              >
                LinkedIn
              </a>
            )}
            {profile.email && (
              <a
                href={`mailto:${profile.email}`}
                className="transition hover:text-blue-700"
              >
                Email
              </a>
            )}
            {profile.cv_url && (
              <a
                href={profile.cv_url}
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-blue-700"
              >
                CV (PDF)
              </a>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

function PortfolioSkeleton() {
  return (
    <div className="min-h-screen bg-white p-8 animate-pulse">
      <div className="mx-auto max-w-5xl space-y-8 pt-10">
        <div className="h-10 w-56 rounded-xl bg-blue-50" />
        <div className="h-64 rounded-3xl bg-blue-50/70" />
        <div className="h-44 rounded-3xl bg-blue-50/50" />
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<PortfolioSkeleton />}>
      <PortfolioPageContent />
    </Suspense>
  );
}
