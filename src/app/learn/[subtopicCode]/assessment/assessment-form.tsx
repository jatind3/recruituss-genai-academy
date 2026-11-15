"use client";

import { useFormStatus } from "react-dom";
import { submitAssessment } from "./actions";

type Question = { id: string; question_code: string; category: string; difficulty: string; prompt: string; points: number; question_type: string };

function SubmitButton() {
  const { pending } = useFormStatus();
  return <button disabled={pending} className="rounded-xl bg-violet-500 px-5 py-3 text-xs font-semibold text-white disabled:opacity-50">{pending ? "Submitting..." : "Submit assessment for review"}</button>;
}

export default function AssessmentForm({ code, questions }: { code: string; questions: Question[] }) {
  return <form action={submitAssessment.bind(null, code, questions.map(q => q.id))} className="space-y-4">
    {questions.map((q, index) => <section key={q.id} className="glass rounded-2xl p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-violet-200"><span>{index + 1}. {q.category} · {q.difficulty}</span><span>{q.points} points</span></div>
      <h2 className="mt-3 text-sm font-semibold leading-6 text-white">{q.prompt}</h2>
      <textarea name={q.id} required minLength={5} maxLength={10000} rows={q.question_type === "short_answer" ? 3 : 5} placeholder="Write your answer with reasoning and relevant examples..." className="mt-4 w-full rounded-xl border border-white/10 bg-black/20 p-4 text-xs leading-6 text-white outline-none placeholder:text-[#796f8b] focus:border-violet-300/40" />
    </section>)}
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-300/15 bg-violet-500/[.06] p-5"><p className="max-w-xl text-xs leading-5 text-[#b9aec8]">Your answers are submitted for instructor review. Scores and feedback appear here after an administrator grades the attempt. Answer keys are never sent to the learner browser.</p><SubmitButton /></div>
  </form>;
}
