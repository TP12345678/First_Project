import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

async function PortfolioContent() {
  const supabase = await createClient();

  const [expRes, achRes, skillsRes, learningRes] = await Promise.all([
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
    expRes.error || achRes.error || skillsRes.error || learningRes.error;
  const experience = expRes.data ?? [];
  const achievements = achRes.data ?? [];
  const skills = skillsRes.data ?? [];
  const learning = learningRes.data ?? [];

  return (
    <>
      <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs font-medium">
        <span
          className={`h-2 w-2 rounded-full ${
            dbError ? "bg-amber-400" : "bg-emerald-400"
          }`}
        />
        {dbError
          ? `Supabase check: ${dbError.message}`
          : "Connected to Supabase & deployed on Vercel"}
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Experience</h2>
        {experience.length === 0 ? (
          <p className="rounded-lg border border-dashed border-zinc-800 p-4 text-sm text-zinc-500">
            No experience entries yet. Add rows to the{" "}
            <code className="text-zinc-300">experience</code> table in Supabase
            and refresh.
          </p>
        ) : (
          <div className="space-y-3">
            {experience.map((item) => (
              <article
                key={item.id}
                className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-medium text-zinc-100">{item.role}</h3>
                  <span className="text-xs text-zinc-400">
                    {item.start_date} – {item.end_date ?? "Present"}
                  </span>
                </div>
                <p className="text-sm text-zinc-400">{item.organization}</p>
                {item.description && (
                  <p className="mt-2 text-sm text-zinc-300">
                    {item.description}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Achievements</h2>
        {achievements.length === 0 ? (
          <p className="rounded-lg border border-dashed border-zinc-800 p-4 text-sm text-zinc-500">
            No achievements yet. Add rows to the{" "}
            <code className="text-zinc-300">achievements</code> table in
            Supabase.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {achievements.map((item) => (
              <article
                key={item.id}
                className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 space-y-1"
              >
                <h3 className="font-medium text-zinc-100">{item.title}</h3>
                {item.summary && (
                  <p className="text-sm text-zinc-400">{item.summary}</p>
                )}
                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-xs text-emerald-400 hover:underline"
                  >
                    View details →
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">
          Skills &amp; What I&apos;ve Learned
        </h2>
        {skills.length === 0 ? (
          <p className="rounded-lg border border-dashed border-zinc-800 p-4 text-sm text-zinc-500">
            No skills yet. Add rows to the{" "}
            <code className="text-zinc-300">skills</code> table in Supabase.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {skills.map((item) => (
              <span
                key={item.id}
                className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-sm text-zinc-200"
              >
                {item.name}
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">
          Currently Learning &amp; Interests
        </h2>
        {learning.length === 0 ? (
          <p className="rounded-lg border border-dashed border-zinc-800 p-4 text-sm text-zinc-500">
            No topics yet. Add rows to the{" "}
            <code className="text-zinc-300">learning_and_interests</code> table
            in Supabase.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {learning.map((item) => (
              <article
                key={item.id}
                className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-medium text-zinc-100">{item.topic}</h3>
                  <span className="rounded bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300">
                    {item.status.replaceAll("_", " ")}
                  </span>
                </div>
                {item.notes && (
                  <p className="text-sm text-zinc-400">{item.notes}</p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-4xl px-6 py-16 space-y-12">
        <header className="space-y-4 border-b border-zinc-800 pb-8">
          <h1 className="text-4xl font-bold tracking-tight">My Portfolio</h1>
          <p className="max-w-2xl text-zinc-400">
            Achievements, experience, what I&apos;ve learned, and what I&apos;m
            currently exploring — powered by Next.js, Supabase, and automatic
            GitHub → Vercel deployments.
          </p>
        </header>

        <Suspense
          fallback={
            <p className="text-sm text-zinc-500">Loading portfolio data...</p>
          }
        >
          <PortfolioContent />
        </Suspense>
      </div>
    </main>
  );
}
