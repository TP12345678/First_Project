import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const [prof, edu, exp, ach, skl, lrn] = await Promise.all([
      supabase.from("profile").select("id", { count: "exact", head: true }),
      supabase.from("education").select("id", { count: "exact", head: true }),
      supabase.from("experience").select("id", { count: "exact", head: true }),
      supabase.from("achievements").select("id", { count: "exact", head: true }),
      supabase.from("skills").select("id", { count: "exact", head: true }),
      supabase
        .from("learning_and_interests")
        .select("id", { count: "exact", head: true }),
    ]);

    const firstError =
      prof.error || edu.error || exp.error || ach.error || skl.error || lrn.error;
    if (firstError) {
      return NextResponse.json(
        { status: "error", supabase: "query_failed", error: firstError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      status: "ok",
      supabase: "connected",
      counts: {
        profile: prof.count ?? 0,
        education: edu.count ?? 0,
        experience: exp.count ?? 0,
        achievements: ach.count ?? 0,
        skills: skl.count ?? 0,
        learning_and_interests: lrn.count ?? 0,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: "error",
        supabase: "disconnected",
        error: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
