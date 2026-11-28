import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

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
  document_url: string | null;
};

type ExperienceItem = {
  id: string;
  role: string;
  organization: string;
  start_date: string;
  end_date: string | null;
  description: string | null;
};

type AchievementItem = {
  id: string;
  title: string;
  summary: string | null;
  achieved_on: string | null;
  link: string | null;
  image_url: string | null;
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

function formatDate(dateStr: string | null) {
  if (!dateStr) return null;
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "TP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function StatusBadge({ status }: { status: LearningItem["status"] }) {
  if (status === "currently_learning") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-medium text-white shadow-xs">
        <span className="h-1.5 w-1.5 rounded-full bg-blue-200 animate-pulse" />
        Currently Learning
      </span>
    );
  }
  if (status === "completed") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-medium text-white">
        Completed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
      Interested In
    </span>
  );
}

function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">
        {eyebrow}
      </p>
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
        {title}
      </h2>
      <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
        {subtitle}
      </p>
    </div>
  );
}

function EmptyCard({
  table,
  message,
}: {
  table: string;
  message: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-blue-200 bg-white/80 p-8 text-center">
      <p className="text-sm font-medium text-slate-800">{message}</p>
      <p className="mt-1 text-xs text-slate-500">
        Add rows to the{" "}
        <code className="rounded bg-blue-50 px-1.5 py-0.5 font-mono text-blue-700">
          {table}
        </code>{" "}
        table in Supabase and refresh.
      </p>
    </div>
  );
}

async function PortfolioPageContent() {
  const supabase = await createClient();

  const [profileRes, eduRes, expRes, achRes, skillsRes, learningRes] =
    await Promise.all([
      supabase.from("profile").select("*").limit(1).maybeSingle(),
      supabase
        .from("education")
        .select("*")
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

  const dbError =
    profileRes.error ||
    eduRes.error ||
    expRes.error ||
    achRes.error ||
    skillsRes.error ||
    learningRes.error;

  const profile = (profileRes.data as ProfileItem | null) ?? {
    id: "default",
    full_name: "Tushitha Prakash",
    headline: "Associate Software Engineer & Computer Science (AI) Student",
    bio: "Building backend systems, applied AI solutions, and data-driven products.",
    location: "Dubai, UAE",
    email: "tushithaprakash@gmail.com",
    github_url: "https://github.com/TP12345678",
    linkedin_url: "https://www.linkedin.com/in/tushitha-prakash-039633248",
    cv_url: null,
  };

  const education = (eduRes.data ?? []) as EducationItem[];
  const experience = (expRes.data ?? []) as ExperienceItem[];
  const achievements = (achRes.data ?? []) as AchievementItem[];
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

  const stats = [
    { label: "Roles & Internships", value: experience.length, href: "#experience" },
    {
      label: "Achievements & Projects",
      value: achievements.length,
      href: "#achievements",
    },
    { label: "Skills & Certs", value: skills.length, href: "#skills" },
    {
      label: "Learning & Interests",
      value: learning.length,
      href: "#learning",
    },
  ];

  const initials = getInitials(profile.full_name);

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fbff] text-slate-900">
      {/* Sticky Navigation */}
      <nav className="sticky top-0 z-30 border-b border-blue-100/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <a href="#" className="flex items-center gap-2.5 group">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white shadow-xs transition group-hover:bg-blue-700">
              {initials}
            </span>
            <span className="text-sm font-semibold tracking-tight text-slate-900">
              {profile.full_name}
            </span>
          </a>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#experience" className="transition hover:text-blue-600">
              Experience
            </a>
            <a href="#education" className="transition hover:text-blue-600">
              Education
            </a>
            <a href="#achievements" className="transition hover:text-blue-600">
              Achievements
            </a>
            <a href="#skills" className="transition hover:text-blue-600">
              Skills
            </a>
            <a href="#learning" className="transition hover:text-blue-600">
              Learning
            </a>
          </div>

          {profile.cv_url ? (
            <a
              href={profile.cv_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
            >
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
                />
              </svg>
              Download CV
            </a>
          ) : (
            <a
              href="#experience"
              className="inline-flex items-center rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
            >
              Explore
            </a>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative overflow-hidden border-b border-blue-100 bg-white">
        <div
          aria-hidden="true"
          className="hero-grid absolute inset-0 opacity-70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-blue-200/45 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-sky-100/80 blur-3xl"
        />

        <div className="relative mx-auto max-w-5xl px-6 py-20 sm:py-24">
          <div className="max-w-3xl space-y-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/90 px-3.5 py-1 text-xs font-semibold text-blue-700">
                <span className="h-2 w-2 rounded-full bg-blue-600" />
                {profile.headline}
              </span>
              {profile.location && (
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-xs font-medium text-slate-600">
                  {profile.location}
                </span>
              )}
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12]">
              Hi, I&apos;m{" "}
              <span className="text-blue-600">{profile.full_name}</span>.
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-slate-600 max-w-2xl">
              {profile.bio}
            </p>

            {/* Primary Actions & Social Links */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {profile.cv_url && (
                <a
                  href={profile.cv_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                    />
                  </svg>
                  View / Download CV
                </a>
              )}
              {profile.github_url && (
                <a
                  href={profile.github_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-blue-400 hover:bg-blue-50/60"
                >
                  GitHub ↗
                </a>
              )}
              {profile.linkedin_url && (
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-3 text-sm font-semibold text-blue-700 transition hover:border-blue-400 hover:bg-blue-50/60"
                >
                  LinkedIn ↗
                </a>
              )}
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
                >
                  Email Me
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-16 space-y-20">
        {/* Live Overview Metrics */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {stats.map((stat) => (
              <a
                key={stat.label}
                href={stat.href}
                className="group rounded-2xl border border-blue-100 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
              >
                <p className="text-3xl font-bold tracking-tight text-blue-700 group-hover:text-blue-600">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-medium text-slate-600">
                  {stat.label}
                </p>
              </a>
            ))}
          </div>

          {dbError && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
              Database connection notice: {dbError.message}
            </div>
          )}
        </div>

        {/* Experience Section */}
        <section id="experience" className="scroll-mt-24 space-y-8">
          <SectionHeading
            eyebrow="Career & Internships"
            title="Experience"
            subtitle="Software engineering, AI, and data engineering roles."
          />

          {experience.length === 0 ? (
            <EmptyCard
              table="experience"
              message="No experience entries added yet"
            />
          ) : (
            <div className="relative space-y-6 border-l-2 border-blue-100 pl-6 sm:pl-8">
              {experience.map((item) => (
                <article
                  key={item.id}
                  className="relative rounded-2xl border border-blue-100/90 bg-white p-6 shadow-xs transition hover:border-blue-200 hover:shadow-md"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[33px] sm:-left-[41px] top-7 h-3.5 w-3.5 rounded-full border-2 border-white bg-blue-600 ring-4 ring-blue-50"
                  />
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">
                        {item.role}
                      </h3>
                      <p className="text-sm font-medium text-blue-700">
                        {item.organization}
                      </p>
                    </div>
                    <span className="inline-flex items-center rounded-full border border-blue-100 bg-blue-50/80 px-3 py-1 text-xs font-medium text-blue-800">
                      {formatDate(item.start_date)} –{" "}
                      {item.end_date ? formatDate(item.end_date) : "Present"}
                    </span>
                  </div>
                  {item.description && (
                    <p className="mt-4 text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                      {item.description}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Education Section */}
        <section id="education" className="scroll-mt-24 space-y-8">
          <SectionHeading
            eyebrow="Academic Background"
            title="Education"
            subtitle="Formal computer science and AI studies."
          />

          {education.length === 0 ? (
            <EmptyCard table="education" message="No education entries yet" />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {education.map((edu) => (
                <article
                  key={edu.id}
                  className="flex flex-col justify-between rounded-2xl border border-blue-100 bg-white p-6 shadow-xs transition hover:border-blue-300 hover:shadow-md"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-800">
                        {edu.graduation_date}
                      </span>
                      {edu.location && (
                        <span className="text-xs font-medium text-slate-500">
                          {edu.location}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-slate-900">
                      {edu.institution}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-blue-700">
                      {edu.degree}
                    </p>
                    {edu.highlights && (
                      <p className="mt-3 text-sm leading-relaxed text-slate-600">
                        {edu.highlights}
                      </p>
                    )}
                  </div>
                  {edu.document_url && (
                    <div className="mt-5 pt-4 border-t border-slate-100">
                      <a
                        href={edu.document_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition hover:text-blue-800"
                      >
                        View Degree Certificate (PDF) →
                      </a>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Achievements, Projects & Leadership Section */}
        <section id="achievements" className="scroll-mt-24 space-y-8">
          <SectionHeading
            eyebrow="Highlights"
            title="Achievements, Projects & Leadership"
            subtitle="Competitions, technical projects, certifications, and student leadership."
          />

          {achievements.length === 0 ? (
            <EmptyCard
              table="achievements"
              message="No achievements added yet"
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {achievements.map((item) => (
                <article
                  key={item.id}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-blue-100 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
                >
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400" />
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={1.75}
                          stroke="currentColor"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 0 0 7.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 0 0 2.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 0 1 2.916.52 6.003 6.003 0 0 1-5.395 4.972m0 0a6.726 6.726 0 0 1-2.749 1.35m0 0a6.772 6.772 0 0 1-3.044 0"
                          />
                        </svg>
                      </div>
                      {item.achieved_on && (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                          {formatDate(item.achieved_on)}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">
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
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition hover:text-blue-800"
                      >
                        {item.link.toLowerCase().endsWith(".pdf")
                          ? "Read Paper (PDF)"
                          : "View details"}
                        <span
                          aria-hidden="true"
                          className="transition group-hover:translate-x-0.5"
                        >
                          →
                        </span>
                      </a>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Skills Section */}
        <section id="skills" className="scroll-mt-24 space-y-8">
          <SectionHeading
            eyebrow="Knowledge Base"
            title="Skills & Certifications"
            subtitle="Languages, AI/backend tools, data analytics platforms, and credentials."
          />

          {skills.length === 0 ? (
            <EmptyCard table="skills" message="No skills added yet" />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {Object.entries(groupedSkills).map(([category, items]) => (
                <div
                  key={category}
                  className="rounded-2xl border border-blue-100 bg-white p-6 shadow-xs"
                >
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-blue-700">
                    {category}
                  </h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {items.map((skill) => (
                      <span
                        key={skill.id}
                        title={skill.notes ?? undefined}
                        className="inline-flex items-center rounded-full border border-blue-200/80 bg-blue-50/70 px-3.5 py-1.5 text-sm font-medium text-slate-800 transition hover:border-blue-400 hover:bg-blue-100/70"
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Currently Learning & Interests Section */}
        <section id="learning" className="scroll-mt-24 space-y-8">
          <SectionHeading
            eyebrow="Now & Next"
            title="Currently Learning & Interests"
            subtitle="Topics I'm actively building with right now and areas I'm exploring next."
          />

          {learning.length === 0 ? (
            <EmptyCard
              table="learning_and_interests"
              message="No learning topics added yet"
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {learning.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-blue-100 bg-white p-6 shadow-xs transition hover:border-blue-300 hover:shadow-md"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-900">
                      {item.topic}
                    </h3>
                    <StatusBadge status={item.status} />
                  </div>
                  {item.notes && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {item.notes}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-blue-100 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 py-8 text-xs text-slate-500 sm:flex-row">
          <p className="font-medium text-slate-700">
            {profile.full_name} · Built with Next.js, Supabase &amp; Vercel
          </p>
          <div className="flex items-center gap-4">
            {profile.github_url && (
              <a
                href={profile.github_url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-blue-600 transition"
              >
                GitHub
              </a>
            )}
            {profile.linkedin_url && (
              <a
                href={profile.linkedin_url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-blue-600 transition"
              >
                LinkedIn
              </a>
            )}
            {profile.cv_url && (
              <a
                href={profile.cv_url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-blue-600 transition"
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

function PortfolioPageSkeleton() {
  return (
    <div className="min-h-screen bg-[#f8fbff] p-8 animate-pulse">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="h-12 rounded-xl bg-white border border-blue-100" />
        <div className="h-64 rounded-2xl bg-white border border-blue-100" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-white border border-blue-100"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<PortfolioPageSkeleton />}>
      <PortfolioPageContent />
    </Suspense>
  );
}
