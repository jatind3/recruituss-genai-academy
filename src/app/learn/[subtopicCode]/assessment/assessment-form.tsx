"use client";

import { useFormStatus } from "react-dom";
import { useState } from "react";
import { motion } from "framer-motion";
import { Braces, FileText, Layers3, MessageSquareText, ShieldCheck, Sparkles } from "lucide-react";
import { submitAssessment } from "./actions";

type Question = { id: string; question_code: string; category: string; difficulty: string; prompt: string; points: number; question_type: string };

function SubmitButton() {
  const { pending } = useFormStatus();
  return <button disabled={pending} className="rounded-xl bg-violet-600 px-5 py-3 text-xs font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-500 disabled:opacity-50">{pending ? "Submitting..." : "Submit assessment for review"}</button>;
}

function QuestionTypeLab({type}:{type:string}) {
  const value=(type||"").toLowerCase();
  const [active,setActive]=useState(0);
  const [lens,setLens]=useState(0);
  const [language,setLanguage]=useState("Python");
  const [checked,setChecked]=useState([false,false,false,false]);
  const toggle=(i:number)=>setChecked(v=>v.map((x,j)=>j===i?!x:x));
  const isCode=value.includes("code")||value.includes("program");
  const isScenario=value.includes("scenario")||value.includes("case");
  const isInterview=value.includes("interview");
  const isLong=value.includes("long")||value.includes("essay");
  const stages=isCode
    ? ["Understand","Implement","Test","Explain"]
    : isScenario
    ? ["Business context","Options","Decision","Validation"]
    : isInterview
    ? ["Concept","Mechanism","Trade-off","Example"]
    : isLong
    ? ["Thesis","Evidence","Analysis","Conclusion"]
    : ["Direct answer","Reason","Example"];
  const guidance=isCode
    ? ["Extract input/output contracts and constraints.","Write a complete solution with clear names and deliberate control flow.","Test normal, boundary, duplicate, empty and invalid inputs.","Explain complexity, failure modes and production considerations."]
    : isScenario
    ? ["Identify the business goal, actors, constraints and impact.","Compare viable options against cost, risk, latency and maintainability.","Choose one approach and justify the trade-offs.","Define measurable success, monitoring, rollback and escalation."]
    : isInterview
    ? ["Define the concept precisely in your own words.","Explain the mechanism and the sequence of operations.","Discuss limitations and when an alternative is preferable.","Give a concrete example from a realistic engineering system."]
    : isLong
    ? ["State a clear thesis and scope.","Support it with accurate technical evidence and examples.","Compare alternatives, assumptions and limitations.","Synthesize the findings into a concise conclusion."]
    : ["Answer the exact question without unnecessary setup.","Give the core technical reason or mechanism.","Add one concise example if it improves clarity."];
  return <div className="question-type-lab mt-4 overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-violet-100 px-4 py-3"><span className="text-[9px] font-black uppercase tracking-[.17em] text-violet-700">{isCode?"Implementation workspace":isScenario?"Decision room":isInterview?"Interview response studio":isLong?"Technical writing studio":"Knowledge checkpoint"}</span><span className="rounded-full bg-white px-2.5 py-1 text-[9px] font-bold text-violet-700">{stages[active]} · {active+1}/{stages.length}</span></div>
    <div className="grid md:grid-cols-[.9fr_1.1fr]">
      <div className="border-b border-violet-100 p-4 md:border-b-0 md:border-r">
        <div className="mb-3 text-[9px] font-bold uppercase tracking-wider text-slate-500">Your thinking sequence</div>
        <div className="space-y-1.5">{stages.map((stage,index)=><button type="button" key={stage} onClick={()=>setActive(index)} className={`flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[10px] font-semibold transition ${active===index?"bg-violet-600 text-white shadow-md shadow-violet-200":"bg-white/80 text-slate-600 hover:bg-violet-100"}`}><span className={`grid h-5 w-5 place-items-center rounded-full text-[9px] ${active===index?"bg-white/20":"bg-violet-100 text-violet-700"}`}>{index+1}</span>{stage}</button>)}</div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-violet-100"><div className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 transition-all" style={{width:((active+1)/stages.length*100)+"%"}}/></div>
      </div>
      <div className="p-4">
        <div className="text-[9px] font-bold uppercase tracking-wider text-violet-600">Focus for this stage</div>
        <p className="mt-2 min-h-12 text-xs leading-6 text-slate-700">{guidance[active]}</p>
        {isCode&&<div className="mt-3"><div className="mb-2 flex flex-wrap gap-1.5">{["Python","SQL","JavaScript"].map(x=><button type="button" key={x} onClick={()=>setLanguage(x)} className={`rounded-lg border px-2.5 py-1.5 text-[9px] font-bold ${language===x?"border-violet-500 bg-violet-100 text-violet-800":"border-slate-200 bg-white text-slate-600"}`}>{x}</button>)}</div><div className="rounded-xl bg-slate-950 p-3 font-mono text-[10px] leading-5 text-slate-200"><div className="mb-2 text-[8px] uppercase tracking-widest text-cyan-300">{language} · solution checklist</div>{(language==="SQL"?["-- define source tables","-- write joins and filters","-- validate row counts","-- explain query plan"]:language==="Python"?["# define the function contract","# implement deterministic logic","# test edge cases","# explain time and space"]:["// define input and output","// implement the transformation","// test boundary cases","// explain complexity"]).map(x=><div key={x}>{x}</div>)}</div></div>}
        {isScenario&&<div className="mt-3 grid grid-cols-2 gap-2">{["Business impact","Technical fit","Risk & controls","Success metrics"].map((x,i)=><button type="button" key={x} onClick={()=>setLens(i)} className={`rounded-lg border p-2 text-left text-[9px] font-semibold ${lens===i?"border-violet-500 bg-violet-100 text-violet-800":"border-slate-200 bg-white text-slate-600"}`}>{x}</button>)}</div>}
        {isInterview&&<div className="mt-3 rounded-xl bg-slate-950 p-3 text-[10px] leading-5 text-slate-200"><span className="font-bold text-cyan-300">Answer quality</span><p className="mt-1">Be precise, explain the mechanism, name a trade-off and anchor the answer in a real implementation.</p></div>}
        {isLong&&<div className="mt-3 grid grid-cols-2 gap-2">{["Claim","Evidence","Counterpoint","Synthesis"].map((x,i)=><span key={x} className="rounded-lg border border-violet-100 bg-white px-2.5 py-2 text-[9px] font-semibold text-violet-700">{i+1}. {x}</span>)}</div>}
        {!isCode&&!isScenario&&!isInterview&&!isLong&&<div className="mt-3 rounded-xl bg-slate-950 p-3 text-[10px] leading-5 text-slate-200"><span className="font-bold text-cyan-300">Keep it focused</span><p className="mt-1">A clear answer, one reason and one relevant example are usually stronger than a long unstructured response.</p></div>}
      </div>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-violet-100 bg-white/70 px-4 py-3"><span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Before submitting</span><div className="flex flex-wrap gap-2">{["Complete","Accurate","Validated","Explained"].map((x,i)=><button type="button" key={x} onClick={()=>toggle(i)} className={`rounded-full border px-2.5 py-1 text-[9px] font-semibold ${checked[i]?"border-emerald-300 bg-emerald-50 text-emerald-700":"border-slate-200 bg-white text-slate-500"}`}>{checked[i]?"✓ ":"＋ "}{x}</button>)}</div></div>
  </div>;
}

function questionExperience(type:string) {
  const value=(type||"").toLowerCase();
  if(value.includes("code")||value.includes("program")) return {label:"Implementation task",hint:"Write a complete, readable solution. Include assumptions, edge cases and complexity where relevant.",rows:10,Icon:Braces,style:"font-mono"};
  if(value.includes("scenario")||value.includes("case")) return {label:"Real-world scenario",hint:"Structure your response as: context → decision → implementation → risks → validation.",rows:8,Icon:Layers3,style:""};
  if(value.includes("short")) return {label:"Focused response",hint:"Answer directly, then support the answer with one precise reason or example.",rows:3,Icon:MessageSquareText,style:""};
  if(value.includes("design")||value.includes("architecture")) return {label:"System design response",hint:"Cover components, data flow, interfaces, security, failure handling and observability.",rows:10,Icon:ShieldCheck,style:"font-mono"};
  return {label:"Explain and justify",hint:"Explain the concept in your own words and connect it to a practical engineering example.",rows:6,Icon:FileText,style:""};
}

export default function AssessmentForm({ code, questions }: { code: string; questions: Question[] }) {
  return <form action={submitAssessment.bind(null, code, questions.map(q => q.id))} className="space-y-5">
    {questions.map((q, index) => {
      const experience=questionExperience(q.question_type);
      const Icon=experience.Icon;
      return <motion.section key={q.id} initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.15}} transition={{delay:Math.min(index*.045,.3)}} className="glass assessment-question relative overflow-hidden rounded-2xl p-5 md:p-6">
        <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-violet-500 via-fuchsia-400 to-cyan-400"/>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]"><span className="font-bold uppercase tracking-[.15em] text-violet-700">Question {String(index+1).padStart(2,"0")} · {q.category}</span><span className="rounded-full bg-violet-100 px-3 py-1 font-semibold text-violet-700">{q.difficulty} · {q.points} pts</span></div>
        <div className="mt-4 flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[.16em] text-fuchsia-600"><Icon size={14}/>{experience.label}</div>
        <h2 className="mt-3 text-sm font-semibold leading-7 text-slate-900 md:text-base">{q.prompt}</h2>
        <div className="mt-4 rounded-xl border border-violet-100 bg-violet-50/80 p-3 text-[11px] leading-5 text-violet-800"><Sparkles size={13} className="mr-2 inline"/> {experience.hint}</div>
        <QuestionTypeLab type={q.question_type}/>
        <textarea name={q.id} required minLength={5} maxLength={10000} rows={experience.rows} placeholder={experience.label==="Implementation task"?"# Write your solution here\n\n# Explain your approach and edge cases...":"Write your response here..."} className={`mt-4 w-full rounded-xl border border-slate-200 bg-white p-4 text-xs leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100 ${experience.style}`} />
        <div className="mt-2 flex justify-between text-[9px] text-slate-500"><span>{q.question_code}</span><span>Instructor-reviewed · answer key remains private</span></div>
      </motion.section>;
    })}
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-50 to-fuchsia-50 p-5"><p className="max-w-xl text-xs leading-5 text-slate-600">Your responses are submitted for instructor review. Scores and feedback appear after an administrator grades the attempt. Private answer keys are never sent to the learner browser.</p><SubmitButton /></div>
  </form>;
}
