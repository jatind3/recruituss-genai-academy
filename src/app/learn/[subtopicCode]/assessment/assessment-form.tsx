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

type Stage={label:string;detail:string};
function QuestionTypeLab({type}:{type:string}) {
  const value=(type||"").toLowerCase();
  const stages:Stage[]=value.includes("code")||value.includes("program")
    ? [{label:"Plan",detail:"Identify inputs, outputs, assumptions and edge cases before writing code."},{label:"Implement",detail:"Write a complete, readable solution. Keep the approach deterministic and explain key decisions."},{label:"Test",detail:"Check normal, boundary and failure cases. Include expected outputs."},{label:"Review",detail:"Explain complexity, limitations and how you would validate the solution in production."}]
    : value.includes("scenario")||value.includes("case")
    ? [{label:"Context",detail:"Extract the business objective, constraints, stakeholders and available evidence."},{label:"Decision",detail:"State the recommended engineering decision and explain why it fits."},{label:"Implementation",detail:"Describe components, data flow, controls and operational ownership."},{label:"Validation",detail:"Define success metrics, failure cases, rollback and human escalation."}]
    : value.includes("design")||value.includes("architecture")
    ? [{label:"Requirements",detail:"Separate functional, non-functional and scale requirements."},{label:"Components",detail:"Identify services, data stores, model endpoints and integration boundaries."},{label:"Data flow",detail:"Trace the request path, state transitions and evidence movement."},{label:"Security",detail:"Cover identity, authorization, secrets, privacy and auditability."},{label:"Reliability",detail:"Explain retries, idempotency, fallbacks, monitoring and disaster recovery."}]
    : value.includes("short")
    ? [{label:"Answer",detail:"State the direct answer in one or two sentences."},{label:"Reason",detail:"Give the key technical reason behind your answer."},{label:"Example",detail:"Add one concise real-world example if it improves clarity."}]
    : [{label:"Concept",detail:"Define the concept precisely and distinguish it from adjacent concepts."},{label:"Mechanism",detail:"Explain how it works, including the important steps or components."},{label:"Trade-off",detail:"Identify limitations, risks and situations where another approach is better."},{label:"Example",detail:"Connect the explanation to a practical engineering scenario."}];
  const [active,setActive]=useState(0);
  return <div className="question-type-lab mt-4 rounded-xl border border-violet-200 bg-violet-50/80 p-3">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><span className="text-[9px] font-black uppercase tracking-[.16em] text-violet-700">Response builder</span><span className="text-[9px] text-slate-500">Step {active+1} of {stages.length}</span></div>
    <div className="flex flex-wrap gap-1.5">{stages.map((stage,index)=><button type="button" key={stage.label} onClick={()=>setActive(index)} className={`rounded-lg border px-2.5 py-1.5 text-[9px] font-semibold transition ${active===index?"border-violet-500 bg-violet-600 text-white":"border-violet-200 bg-white text-violet-700 hover:bg-violet-100"}`}>{stage.label}</button>)}</div>
    <p className="mt-3 text-[10px] leading-5 text-violet-900">{stages[active].detail}</p>
    <div className="mt-3 h-1 overflow-hidden rounded-full bg-violet-200"><div className="h-full rounded-full bg-violet-600 transition-all" style={{width:((active+1)/stages.length*100)+"%"}}/></div>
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
        <div className="mt-4 rounded-xl border border-violet-100 bg-violet-50/80 p-3 text-[11px] leading-5 text-violet-800"><Sparkles size={13} className="mr-2 inline"/> {experience.hint}</div>\n        <QuestionTypeLab type={q.question_type}/>
        <textarea name={q.id} required minLength={5} maxLength={10000} rows={experience.rows} placeholder={experience.label==="Implementation task"?"# Write your solution here\n\n# Explain your approach and edge cases...":"Write your response here..."} className={`mt-4 w-full rounded-xl border border-slate-200 bg-white p-4 text-xs leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100 ${experience.style}`} />
        <div className="mt-2 flex justify-between text-[9px] text-slate-500"><span>{q.question_code}</span><span>Instructor-reviewed · answer key remains private</span></div>
      </motion.section>;
    })}
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-50 to-fuchsia-50 p-5"><p className="max-w-xl text-xs leading-5 text-slate-600">Your responses are submitted for instructor review. Scores and feedback appear after an administrator grades the attempt. Private answer keys are never sent to the learner browser.</p><SubmitButton /></div>
  </form>;
}
