"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { submitAcademyLab } from "./actions";

type Task = {
  id: string; title: string; prompt: string; task_type: string; options: any[];
  points: number; position: number; difficulty?: string; code_language?: string;
  function_signature?: string; constraints_text?: string; examples?: any[];
  test_cases?: any[]; hints?: string[];
};

export default function LabWorkspaceClient({ lab, tasks, attempts, submitted }: {
  lab: any; tasks: Task[]; attempts: any[]; submitted: boolean;
}) {
  const [activeId, setActiveId] = useState(tasks[0]?.id || "");
  const [solutions, setSolutions] = useState<Record<string,string>>({});
  const [answers, setAnswers] = useState<Record<string,string>>({});
  const [notes, setNotes] = useState("");
  const [showHints, setShowHints] = useState(false);
  const active = tasks.find(t => t.id === activeId) || tasks[0];
  const codeTasks = useMemo(() => tasks.filter(t => t.task_type === "code"), [tasks]);
  const latest = attempts?.[0];
  const index = tasks.findIndex(t => t.id === active?.id);
  const updateCode = (value: string) => active && setSolutions(prev => ({...prev,[active.id]:value}));
  const examples = Array.isArray(active?.examples) ? active.examples : [];
  const tests = Array.isArray(active?.test_cases) ? active.test_cases : [];
  const hints = Array.isArray(active?.hints) ? active.hints : [];
  const options = Array.isArray(active?.options) ? active.options : [];

  return <main className="zone-labs min-h-screen bg-[#f4f7fc] px-3 py-5 md:px-6">
    <div className="mx-auto max-w-[1600px]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3"><Link href="/practice-lab" className="text-xs font-semibold text-blue-700">← Labs</Link><span className="text-xs text-slate-400">/</span><span className="text-xs font-semibold text-slate-700">{lab.title}</span></div>
        <Link href="/workbench" className="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-700">Open Universal Workbench ↗</Link>
      </div>
      <header className="mb-4 flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
        <div><div className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-700">{lab.category} · {lab.difficulty}</div><h1 className="mt-2 max-w-3xl text-2xl font-extrabold tracking-tight text-slate-950">{lab.title}</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{lab.summary}</p></div>
        <div className="flex gap-2 text-[10px]"><span className="rounded-lg bg-slate-100 px-3 py-2 text-slate-600">{tasks.length} problems</span><span className="rounded-lg bg-slate-100 px-3 py-2 text-slate-600">{codeTasks.length} coding</span><span className="rounded-lg bg-slate-100 px-3 py-2 text-slate-600">{lab.duration_minutes} min</span></div>
      </header>

      {submitted && <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">Submission saved. Your code and written responses are queued for instructor review.</div>}
      {latest && <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs text-blue-900"><span>Latest attempt · {latest.status} {latest.score !== null ? "· "+latest.score+" / "+latest.max_score : "· Awaiting review"}</span>{latest.feedback && <span>{latest.feedback}</span>}</div>}

      <form action={submitAcademyLab}>
        <input type="hidden" name="lab_id" value={lab.id}/><input type="hidden" name="slug" value={lab.slug}/>
        {tasks.map(t => <input key={t.id} type="hidden" name={"code_"+t.id} value={solutions[t.id] || ""}/>)}
        {tasks.filter(t=>t.task_type==="quiz").map(t=><input key={t.id} type="hidden" name={"answer_"+t.id} value={answers[t.id] || ""}/>)}
        <input type="hidden" name="code_submission" value={notes}/>
        <div className="grid items-start gap-4 xl:grid-cols-[245px_minmax(0,1fr)_minmax(390px,.95fr)]">
          <aside className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm xl:sticky xl:top-4">
            <div className="border-b border-slate-200 px-4 py-3"><div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Problem set</div><div className="mt-1 text-sm font-bold text-slate-900">{tasks.length} challenges</div></div>
            <nav className="max-h-[65vh] overflow-y-auto p-2">{tasks.map((task,i)=><button type="button" key={task.id} onClick={()=>{setActiveId(task.id);setShowHints(false);}} className={"mb-1 flex w-full items-start gap-3 rounded-lg px-3 py-3 text-left transition "+(active?.id===task.id?"bg-blue-50 ring-1 ring-blue-200":"hover:bg-slate-50")}><span className={"mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md text-[10px] font-bold "+(active?.id===task.id?"bg-blue-600 text-white":"bg-slate-100 text-slate-500")}>{i+1}</span><span className="min-w-0"><span className="block text-xs font-semibold leading-5 text-slate-800">{task.title}</span><span className="mt-1 block text-[9px] uppercase tracking-wide text-slate-400">{task.task_type} · {task.points} pts</span></span></button>)}</nav>
            <div className="border-t border-slate-200 p-3"><div className="mb-2 flex justify-between text-[10px] text-slate-500"><span>Problem navigation</span><span>{index+1}/{tasks.length}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{width:tasks.length?((index+1)/tasks.length*100)+"%":"0%"}}/></div></div>
          </aside>

          <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {active ? <>
              <div className="border-b border-slate-200 px-5 py-4"><div className="flex flex-wrap items-center gap-2"><span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">Problem {index+1}</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] capitalize text-slate-600">{active.difficulty || lab.difficulty}</span><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] text-emerald-700">{active.points} points</span></div><h2 className="mt-2 text-xl font-extrabold text-slate-950">{active.title}</h2></div>
              <div className="max-h-[75vh] overflow-y-auto p-5">
                <div className="whitespace-pre-wrap text-sm leading-7 text-slate-700">{active.prompt}</div>
                {active.function_signature && <div className="mt-5"><h3 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">Function signature</h3><pre className="overflow-x-auto rounded-lg bg-[#111b2d] p-3 font-mono text-xs text-emerald-300">{active.function_signature}</pre></div>}
                {active.constraints_text && <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4"><h3 className="text-[10px] font-bold uppercase tracking-wider text-amber-900">Constraints</h3><p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-amber-900">{active.constraints_text}</p></div>}
                {examples.length>0 && <div className="mt-5"><h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Examples</h3><div className="mt-2 space-y-2">{examples.map((ex:any,i:number)=><div key={i} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs"><div className="font-semibold text-slate-700">Example {i+1}</div><p className="mt-2 text-slate-600">Input: {ex.input}</p><p className="mt-1 text-slate-600">Output: {ex.output}</p>{ex.explanation&&<p className="mt-1 text-slate-500">{ex.explanation}</p>}</div>)}</div></div>}
                {tests.length>0 && <details className="mt-5 rounded-lg border border-slate-200 p-3"><summary className="cursor-pointer text-xs font-semibold text-slate-700">Sample test cases ({tests.length})</summary><div className="mt-3 space-y-2">{tests.map((test:any,i:number)=><div key={i} className="rounded-md bg-slate-50 p-3 text-xs"><b>{test.name||"Test "+(i+1)}</b><p className="mt-1 text-slate-600">Input: {test.input}</p><p className="mt-1 text-slate-600">Expected: {test.expected}</p></div>)}</div></details>}
                {hints.length>0 && <div className="mt-5"><button type="button" onClick={()=>setShowHints(v=>!v)} className="text-xs font-semibold text-blue-700">{showHints?"Hide hints":"Show hints"} ({hints.length})</button>{showHints&&<ol className="mt-3 list-decimal space-y-2 pl-5 text-xs leading-6 text-slate-600">{hints.map((h:string,i:number)=><li key={i}>{h}</li>)}</ol>}</div>}
                {active.task_type==="quiz" && <div className="mt-6 space-y-2"><div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Choose one answer</div>{options.map((option:any)=><label key={option.id} className={"flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-xs "+(answers[active.id]===option.id?"border-blue-400 bg-blue-50":"border-slate-200 hover:bg-slate-50")}><input type="radio" checked={answers[active.id]===option.id} onChange={()=>setAnswers(prev=>({...prev,[active.id]:option.id}))}/><span className="text-slate-700">{option.label}</span></label>)}</div>}
              </div>
              <div className="flex justify-between border-t border-slate-200 p-3"><button type="button" disabled={index<=0} onClick={()=>setActiveId(tasks[index-1]?.id)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 disabled:opacity-30">← Previous</button><button type="button" disabled={index>=tasks.length-1} onClick={()=>setActiveId(tasks[index+1]?.id)} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white disabled:opacity-30">Next problem →</button></div>
            </> : <div className="p-8 text-sm text-slate-500">No problems configured.</div>}
          </section>

          <aside className="min-w-0 overflow-hidden rounded-xl border border-slate-800 bg-[#0b1220] shadow-lg xl:sticky xl:top-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 bg-[#111b2d] px-4 py-3"><div><div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Code workspace</div><div className="mt-1 text-xs font-semibold text-white">{active?.code_language || (active?.task_type==="quiz"?"Quiz response":"Python 3")}</div></div><Link href="/workbench" className="rounded-md border border-slate-600 px-3 py-2 text-[10px] font-semibold text-slate-200 hover:bg-slate-700">Universal editor ↗</Link></div>
            {active?.task_type==="code" ? <><div className="flex items-center justify-between border-b border-slate-700 px-4 py-2"><span className="text-[10px] text-slate-400">solution.{(active.code_language||"python")==="sql"?"sql":"py"}</span><span className="text-[10px] text-slate-500">Saved on submission</span></div><textarea aria-label={"Code editor for "+active.title} spellCheck={false} value={solutions[active.id]||""} onChange={e=>updateCode(e.target.value)} placeholder={"# Write your "+(active.code_language||"Python")+" solution here\n# Include edge cases and complexity analysis"} className="min-h-[430px] w-full resize-y border-0 bg-[#0b1220] p-4 font-mono text-xs leading-6 text-slate-100 outline-none focus:ring-0 placeholder:text-slate-600"/><div className="border-t border-slate-700 bg-[#111b2d] px-4 py-3 text-[10px] leading-5 text-slate-400">This lab stores your solution for instructor review. Use the Universal Workbench for browser-based Python and SQL execution.</div></> : <div className="p-5 text-xs leading-6 text-slate-400">Select your answer in the problem statement. Your choice is retained as you navigate through the challenge.</div>}
            <div className="border-t border-slate-700 p-4"><label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Engineering notes</label><textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={4} placeholder="Approach, correctness, time complexity, space complexity…" className="mt-2 w-full rounded-lg border border-slate-700 bg-[#111b2d] p-3 text-xs leading-5 text-slate-100 placeholder:text-slate-500"/></div>
          </aside>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"><div><div className="text-sm font-bold text-slate-900">Ready to submit?</div><p className="mt-1 text-xs text-slate-500">Your selected answers, code solutions and engineering notes will be saved for review.</p></div><button type="submit" disabled={!tasks.length} className="rounded-lg bg-blue-600 px-6 py-3 text-xs font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-40">Submit all solutions →</button></div>
      </form>
      <section className="mt-5 rounded-xl border border-slate-200 bg-white p-4"><div className="text-xs font-bold text-slate-800">Attempt history</div><div className="mt-3 space-y-2">{attempts.map(a=><div key={a.id} className="flex flex-wrap justify-between gap-2 border-b border-slate-100 py-2 text-xs text-slate-500"><span>{new Date(a.submitted_at).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</span><span className="font-semibold text-slate-700">{a.score!==null?a.score+"/"+a.max_score:a.status}</span></div>)}</div></section>
    </div>
  </main>;
}
