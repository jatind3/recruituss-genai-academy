"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BrainCircuit, CheckCircle2, CircleHelp, Flame, LockKeyhole, Sparkles, Trophy, Zap } from "lucide-react";

type Props = { title:string; code:string; objective:string|null; content:string|null; minutes:number; completed:boolean };

export default function LessonExperience({title,code,objective,content,minutes,completed}:Props) {
  const [answer,setAnswer]=useState<string|null>(null);
  const [showMission,setShowMission]=useState(false);
  const [xp,setXp]=useState(completed?100:0);
  const sections=useMemo(()=> {
    const raw=(content||"").split(/(?=^##? )/m).filter(Boolean);
    return raw.map((part,i)=> {
      const lines=part.trim().split("\n");
      const heading=lines[0].replace(/^#{1,2}\s*/,"").trim();
      const body=lines.slice(1).join("\n").trim();
      return {heading:heading||"Lesson",body,index:i};
    });
  },[content]);
  const correct=answer==="model";
  return <main className="min-h-screen overflow-hidden bg-[#090711] text-white">
    <div className="pointer-events-none fixed inset-0 -z-0 opacity-70" style={{background:"radial-gradient(ellipse at 70% 0%,rgba(124,58,237,.22),transparent 42%),radial-gradient(ellipse at 0% 60%,rgba(79,70,229,.10),transparent 38%)"}}/>
    <div className="relative mx-auto max-w-6xl px-5 py-7 md:px-9">
      <motion.header initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><div className="text-[10px] font-bold uppercase tracking-[.22em] text-violet-300">RecruitUSS · Field training</div><div className="mt-2 flex items-center gap-2 text-xs text-[#aaa0bd]"><span>{code}</span><span>·</span><span>{minutes} min</span><span>·</span><span>Foundation level</span></div></div>
          <div className="flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/[.07] px-3 py-2 text-xs text-amber-200"><Flame size={14}/> {xp} XP</div>
        </div>
        <h1 className="mt-5 max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">{title}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-[#b9b0c8]">{objective}</p>
        <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/[.08]"><motion.div initial={{width:completed?"100%":"8%"}} animate={{width:completed?"100%":answer?"58%":"22%"}} transition={{duration:.8,ease:"easeOut"}} className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400"/></div>
        <div className="mt-2 flex justify-between text-[10px] text-[#81768f]"><span>MISSION PROGRESS</span><span>{completed?"Mastered":answer?"Checkpoint reached":"In progress"}</span></div>
      </motion.header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-4">
          <motion.div initial={{opacity:0,scale:.98}} animate={{opacity:1,scale:1}} className="relative overflow-hidden rounded-3xl border border-violet-300/15 bg-gradient-to-br from-[#211638] via-[#171124] to-[#100d19] p-6 md:p-8">
            <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-violet-500/15 blur-3xl"/>
            <div className="relative flex items-center gap-3"><div className="rounded-2xl border border-violet-200/20 bg-violet-400/10 p-3"><BrainCircuit className="text-violet-200" size={25}/></div><div><div className="text-[10px] font-bold uppercase tracking-[.2em] text-violet-300">Live concept briefing</div><div className="mt-1 text-lg font-semibold">Think like an AI engineer</div></div></div>
            <p className="relative mt-5 max-w-2xl text-sm leading-7 text-[#ded7e9]">Don't just learn what AI means. Trace the path from a real-world input to a decision, then ask what evidence supports that decision.</p>
            <div className="relative mt-5 flex flex-wrap gap-2">{["Observe the input","Inspect the decision","Challenge the output"].map((x,i)=><span key={x} className="rounded-full border border-white/10 bg-white/[.04] px-3 py-2 text-[10px] text-[#c9bfd7]">{String(i+1).padStart(2,"0")} · {x}</span>)}</div>
          </motion.div>

          <div className="space-y-3">{sections.map((s,i)=><motion.section key={s.index} initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.15}} transition={{delay:Math.min(i*.04,.2)}} className="rounded-2xl border border-white/[.08] bg-[#15111f]/90 p-5 md:p-6">
            <div className="mb-3 flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/15 text-[10px] font-bold text-violet-200">{String(i+1).padStart(2,"0")}</span><h2 className="text-sm font-semibold md:text-base">{s.heading}</h2></div>
            <div className="whitespace-pre-wrap text-xs leading-7 text-[#c6bdD2] md:text-sm">{s.body}</div>
          </motion.section>)}</div>

          <motion.section layout className="overflow-hidden rounded-3xl border border-fuchsia-300/20 bg-gradient-to-br from-[#261538] to-[#15101f] p-6 md:p-8">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.2em] text-fuchsia-200"><Sparkles size={14}/> Engineering mission · decision lab</div>
            <h2 className="mt-3 text-xl font-semibold">A payment platform is flagging suspicious transactions.</h2>
            <p className="mt-3 text-sm leading-6 text-[#c7bdd2]">The system learns patterns from labelled historical transactions and estimates a risk score for each new payment. What is the key reason this is a machine-learning approach?</p>
            <div className="mt-5 grid gap-2">
              {[
                {id:"rules",label:"A developer manually writes every threshold and condition."},
                {id:"model",label:"A model learns patterns from examples and generalizes to new transactions."},
                {id:"random",label:"The platform randomly blocks payments to reduce processing time."}
              ].map(o=><button key={o.id} onClick={()=>{setAnswer(o.id);if(o.id==="model")setXp(100);else setXp(20)}} className={`rounded-xl border p-4 text-left text-xs leading-6 transition ${answer===o.id?(o.id==="model"?"border-emerald-300/50 bg-emerald-400/10":"border-rose-300/40 bg-rose-400/[.07]"):"border-white/10 bg-black/10 hover:border-violet-300/40 hover:bg-white/[.04]"}`}><span className="mr-2 font-bold text-violet-200">{o.id==="rules"?"A":o.id==="model"?"B":"C"}.</span>{o.label}</button>)}
            </div>
            <AnimatePresence>{answer&&<motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:"auto"}} exit={{opacity:0,height:0}} className="mt-4 overflow-hidden"><div className={`rounded-xl p-4 text-xs leading-6 ${correct?"bg-emerald-400/10 text-emerald-100":"bg-amber-300/10 text-amber-100"}`}>{correct?"Strong engineering reasoning. The model's decision patterns are learned from examples rather than fully specified as hand-written rules. You earned 100 XP.":"Not quite. Focus on where the decision behaviour comes from: explicitly coded conditions, learned parameters, or randomness. Try again."}</div></motion.div>}</AnimatePresence>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><span className="text-[10px] text-[#9c90ad]">One attempt is not mastery. Explain your reasoning before moving on.</span><button onClick={()=>{setAnswer(null);setXp(completed?100:0)}} className="text-[10px] font-semibold text-violet-200">Reset challenge ↻</button></div>
          </motion.section>
        </div>

        <aside className="space-y-3">
          <div className="rounded-2xl border border-white/[.08] bg-[#15111f]/90 p-5"><div className="flex items-center gap-2 text-xs font-semibold"><Trophy size={15} className="text-amber-200"/> Mission status</div><div className="mt-4 text-3xl font-semibold">{completed?"100%":answer==="model"?"80%":"25%"}</div><div className="mt-1 text-[10px] text-[#94899f]">Concept checkpoint progress</div><div className="mt-4 flex items-center gap-2 text-[10px] text-violet-200"><Zap size={13}/> {xp} experience points earned</div></div>
          <div className="rounded-2xl border border-white/[.08] bg-[#15111f]/90 p-5"><div className="text-xs font-semibold">Your learning route</div><div className="mt-4 space-y-4">{[{name:"Concept briefing",done:true},{name:"Decision lab",done:answer==="model"},{name:"Knowledge review",done:false},{name:"Next mission",done:false}].map((x,i)=><div key={x.name} className="flex items-center gap-3 text-xs"><span className={`flex h-6 w-6 items-center justify-center rounded-full ${x.done?"bg-emerald-400/15 text-emerald-200":"bg-white/[.06] text-[#766c83]"}`}>{x.done?<CheckCircle2 size={13}/>:i===2?<CircleHelp size={13}/>:<LockKeyhole size={12}/>}</span><span className={x.done?"text-[#d9d0e5]":"text-[#8c819a]"}>{x.name}</span></div>)}</div></div>
          <div className="rounded-2xl border border-violet-300/15 bg-violet-500/[.07] p-5"><div className="text-xs font-semibold text-violet-100">Engineer mindset</div><p className="mt-2 text-xs leading-6 text-[#b9aec9]">A good engineer does not ask only, “Can we use AI?” They ask, “Does AI solve this problem better than a simpler, safer system?”</p></div>
        </aside>
      </div>
    </div>
  </main>;
}
