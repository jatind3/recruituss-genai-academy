import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { submitAcademyLab } from "../actions";
import WorkspaceHero from "../../workspace-hero";

export const dynamic = "force-dynamic";

type Example = { input?: string; output?: string; explanation?: string };
type TestCase = { name?: string; input?: string; expected?: string };

export default async function PracticalLabDetail({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ submitted?: string }>;
}) {
  const [{ slug }, resolvedSearchParams] = await Promise.all([params, searchParams]);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: lab } = await supabase.from("academy_labs").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
  if (!lab) notFound();

  const { data: tasks, error } = await supabase
    .from("academy_lab_tasks")
    .select("id,title,prompt,task_type,options,points,position,difficulty,code_language,function_signature,constraints_text,examples,test_cases,hints")
    .eq("lab_id", lab.id)
    .order("position");

  const { data: attempts } = await supabase.from("academy_lab_attempts")
    .select("id,status,score,max_score,feedback,submitted_at")
    .eq("lab_id", lab.id).eq("user_id", user.id)
    .order("submitted_at", { ascending: false }).limit(5);

  const latest = attempts?.[0];
  const codeTasks = (tasks || []).filter((task) => task.task_type === "code");
  const hasManual = (tasks || []).some((task) => task.task_type !== "quiz");

  return (
    <main className="ambient min-h-screen px-5 py-9 md:px-10">
      <div className="mx-auto max-w-6xl">
        <Link href="/practice-lab" className="text-xs text-violet-600">← All practical labs</Link>
        <WorkspaceHero variant="labs" moduleCode={lab.category.slice(0, 3)} eyebrow={lab.category + " · " + lab.difficulty} title={lab.title} description={lab.summary} tag="Solve problems, test edge cases and submit your solutions" stats={[lab.language, lab.duration_minutes + " minutes", (tasks || []).length + " problems"]} />

        {resolvedSearchParams.submitted === "1" && <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">Your solutions have been saved. Coding and written responses are queued for instructor review.</div>}
        {latest && <div className="mb-5 rounded-xl border border-indigo-100 bg-indigo-50 p-4"><div className="text-xs font-semibold text-indigo-900">Latest attempt · {latest.status}</div><p className="mt-1 text-sm text-indigo-800">{latest.score !== null ? "Score: " + latest.score + " / " + latest.max_score : "Your work is awaiting instructor review."}</p>{latest.feedback && <p className="mt-2 text-xs leading-5 text-indigo-800">{latest.feedback}</p>}</div>}
        {error && <p className="mb-4 text-sm text-rose-600">{error.message}</p>}

        <div className="mb-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4"><div className="text-xs text-slate-500">Problems</div><div className="mt-1 text-2xl font-semibold text-slate-900">{tasks?.length || 0}</div></div>
          <div className="rounded-xl border border-slate-200 bg-white p-4"><div className="text-xs text-slate-500">Coding challenges</div><div className="mt-1 text-2xl font-semibold text-slate-900">{codeTasks.length}</div></div>
          <div className="rounded-xl border border-slate-200 bg-white p-4"><div className="text-xs text-slate-500">Total points</div><div className="mt-1 text-2xl font-semibold text-slate-900">{(tasks || []).reduce((sum, task) => sum + task.points, 0)}</div></div>
        </div>

        <form action={submitAcademyLab} className="space-y-5">
          <input type="hidden" name="lab_id" value={lab.id} />
          <input type="hidden" name="slug" value={lab.slug} />
          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-7">
            <h2 className="text-lg font-semibold text-slate-900">Problem set instructions</h2>
            <div className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">{lab.instructions || "Solve each problem and submit your work."}</div>
            {lab.starter_code && <div className="mt-5"><div className="mb-2 text-xs font-semibold text-slate-700">Starter template</div><pre className="overflow-auto rounded-xl bg-slate-950 p-4 text-xs leading-6 text-slate-100">{lab.starter_code}</pre></div>}
          </section>

          {(tasks || []).map((task, index) => {
            const examples = (Array.isArray(task.examples) ? task.examples : []) as Example[];
            const tests = (Array.isArray(task.test_cases) ? task.test_cases : []) as TestCase[];
            const hints = Array.isArray(task.hints) ? task.hints : [];
            const options = Array.isArray(task.options) ? task.options : [];
            return (
              <article key={task.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
                  <div><div className="text-[10px] font-bold uppercase tracking-wider text-violet-700">Problem {index + 1} · {task.task_type}</div><h2 className="mt-1 text-lg font-semibold text-slate-900">{task.title}</h2></div>
                  <div className="flex gap-2 text-[10px]"><span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">{task.difficulty || lab.difficulty}</span><span className="rounded-full bg-violet-50 px-3 py-1 text-violet-700">{task.points} points</span></div>
                </div>
                <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(300px,.85fr)] md:p-6">
                  <div className="min-w-0">
                    <div className="whitespace-pre-wrap text-sm leading-7 text-slate-700">{task.prompt}</div>
                    {task.function_signature && <div className="mt-4"><div className="mb-2 text-xs font-semibold text-slate-500">Function signature</div><pre className="overflow-auto rounded-lg bg-slate-950 p-3 text-xs text-emerald-300">{task.function_signature}</pre></div>}
                    {task.constraints_text && <div className="mt-4 rounded-xl bg-amber-50 p-4"><div className="text-xs font-semibold text-amber-900">Constraints</div><p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-amber-900">{task.constraints_text}</p></div>}
                    {examples.length > 0 && <div className="mt-4"><h3 className="text-xs font-semibold text-slate-800">Examples</h3><div className="mt-2 space-y-2">{examples.map((example, i) => <div key={i} className="rounded-xl bg-slate-50 p-3 text-xs"><div className="font-semibold text-slate-700">Example {i + 1}</div><p className="mt-2 text-slate-600">Input: {example.input}</p><p className="mt-1 text-slate-600">Output: {example.output}</p>{example.explanation && <p className="mt-1 text-slate-500">{example.explanation}</p>}</div>)}</div></div>}
                    {tests.length > 0 && <details className="mt-4 rounded-xl border border-slate-200 p-3"><summary className="cursor-pointer text-xs font-semibold text-slate-700">Sample test cases ({tests.length})</summary><div className="mt-3 space-y-2">{tests.map((test, i) => <div key={i} className="rounded-lg bg-slate-50 p-3 text-xs"><div className="font-semibold text-slate-700">{test.name || "Test " + (i + 1)}</div><p className="mt-1 text-slate-600">Input: {test.input}</p><p className="mt-1 text-slate-600">Expected: {test.expected}</p></div>)}</div></details>}
                    {hints.length > 0 && <details className="mt-4 rounded-xl border border-violet-100 bg-violet-50/50 p-3"><summary className="cursor-pointer text-xs font-semibold text-violet-800">Need a hint? ({hints.length})</summary><ol className="mt-3 list-decimal space-y-2 pl-5 text-xs leading-5 text-violet-900">{hints.map((hint: string, i: number) => <li key={i}>{hint}</li>)}</ol></details>}
                  </div>
                  <div className="min-w-0">
                    {task.task_type === "quiz" ? <div className="space-y-2">{options.map((option: any) => <label key={option.id} className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700"><input required type="radio" name={"answer_" + task.id} value={option.id} className="mt-1 accent-violet-600" /><span>{option.label}</span></label>)}</div> :
                    <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0b1020]">
                      <div className="flex items-center justify-between border-b border-slate-700 px-4 py-3"><div className="text-xs font-semibold text-slate-100">Code editor</div><span className="rounded bg-slate-800 px-2 py-1 text-[10px] uppercase text-emerald-300">{task.code_language || "python"}</span></div>
                      <textarea name={"code_" + task.id} rows={15} maxLength={30000} spellCheck={false} aria-label={"Solution editor for " + task.title} className="w-full resize-y bg-transparent p-4 font-mono text-xs leading-6 text-slate-100 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-inset focus:ring-violet-500" placeholder={"# Write your solution here\n# Function: " + (task.function_signature || "solve(input_data)") + "\n"} />
                      <div className="border-t border-slate-700 px-4 py-2 text-[10px] text-slate-400">Write your solution and include test cases. Code is saved for review; execution is not enabled in this version.</div>
                    </div>}
                  </div>
                </div>
              </article>
            );
          })}
          {hasManual && <label className="block rounded-2xl border border-slate-200 bg-white p-5 text-sm font-semibold text-slate-800">Engineering notes / complexity analysis<textarea name="code_submission" rows={5} maxLength={50000} className="mt-2 w-full rounded-xl border border-slate-300 bg-slate-50 p-4 text-xs leading-6" placeholder="Explain your approach, correctness, time complexity, space complexity and any assumptions." /></label>}
          {(tasks || []).length === 0 && <p className="text-sm text-slate-500">This lab has no tasks configured yet.</p>}
          <button disabled={!tasks?.length} className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white disabled:opacity-40">Submit solutions for review →</button>
        </form>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-semibold text-slate-900">Attempt history</h2><div className="mt-3 space-y-2">{(attempts || []).map((attempt) => <div key={attempt.id} className="flex flex-wrap justify-between gap-2 border-b border-slate-100 py-2 text-xs"><span className="text-slate-600">{new Date(attempt.submitted_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span><span className="font-semibold text-slate-800">{attempt.score !== null ? attempt.score + "/" + attempt.max_score : attempt.status}</span></div>)}</div></section>
      </div>
    </main>
  );
}
