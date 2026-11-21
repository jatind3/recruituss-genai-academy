import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AssessmentForm from "./assessment-form";
import WorkspaceHero from "../../../workspace-hero";

export const dynamic = "force-dynamic";

export default async function LearnerAssessmentPage({ params, searchParams }: { params: Promise<{ subtopicCode: string }>; searchParams: Promise<{ submitted?: string }> }) {
  const {subtopicCode}=await params;
  const resolvedSearchParams=await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: topic } = await supabase.from("curriculum_subtopics")
    .select("id,subtopic_code,title").eq("subtopic_code", subtopicCode).eq("content_status", "published").maybeSingle();
  if (!topic) notFound();

  const [{ data: questions }, { data: attempts }] = await Promise.all([
    supabase.from("question_bank").select("id,question_code,category,difficulty,prompt,points,question_type")
      .eq("subtopic_id", topic.id).eq("review_status", "published").order("position").limit(12),
    supabase.from("curriculum_assessment_attempts").select("id,status,score,max_score,feedback,submitted_at,graded_at")
      .eq("user_id", user.id).eq("subtopic_id", topic.id).order("submitted_at", { ascending: false }).limit(10)
  ]);

  return <main className="ambient min-h-screen px-5 py-8 md:px-10"><div className="mx-auto max-w-4xl">
    <Link href={"/learn/" + subtopicCode} className="text-xs text-violet-300">← Back to lesson</Link>
    <WorkspaceHero variant="studio" moduleCode={subtopicCode.slice(0,3)} eyebrow={"ASSESSMENT · "+topic.subtopic_code} title={topic.title} description="Apply what you learned to reviewed questions. Written responses are assessed against the instructor rubric; scores and feedback are released after review." tag="Demonstrate understanding with evidence" stats={[(questions||[]).length+" reviewed questions",(attempts||[]).length+" previous attempts","Instructor-reviewed"]}/>
    {resolvedSearchParams.submitted === "1" && <div className="mb-5 rounded-xl border border-emerald-300/20 bg-emerald-500/[.07] p-4 text-xs text-emerald-100">Assessment submitted successfully. You can see its review status below.</div>}
    {attempts && attempts.length > 0 && <section className="mb-7 space-y-2"><h2 className="text-sm font-semibold">Your previous attempts</h2>{attempts.map(a=><article key={a.id} className="glass rounded-xl p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div className="text-xs">{new Date(a.submitted_at).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</div><div className="text-[10px] uppercase tracking-wider text-violet-200">{a.status}</div></div>{a.status==="graded" && <><div className="mt-2 text-lg font-semibold">{a.score} / {a.max_score}</div>{a.feedback && <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-[#b9aec8]">{a.feedback}</p>}</>}</article>)}</section>}
    {!questions || questions.length === 0 ? <section className="glass rounded-2xl p-8"><h2 className="text-lg font-semibold">Assessment not published yet</h2><p className="mt-2 text-sm leading-6 text-[#a99fbb]">The question bank for this lesson is still being reviewed. Your instructor will make the assessment available after the questions and answer rubrics pass review.</p></section> : <><div className="mb-4 text-[10px] text-[#9f94b0]">{questions.length} reviewed questions · Written submission · Instructor graded</div><AssessmentForm code={topic.subtopic_code} questions={questions as any} /></>}
  </div></main>;
}
