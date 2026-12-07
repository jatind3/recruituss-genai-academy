"use client";

import { useMemo, useState } from "react";
import LearningExperienceScene from "./experience-scenes";
import WorkspaceHero from "../workspace-hero";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BrainCircuit, CheckCircle2, CircleHelp, Flame, LockKeyhole, Sparkles, Trophy, Zap, GitBranch, Network, TerminalSquare, ShieldCheck, Lightbulb, RotateCcw } from "lucide-react";

type Props = { title:string; code:string; objective:string|null; content:string|null; minutes:number; completed:boolean; onComplete:()=>Promise<void> };

type Challenge={title:string;prompt:string;options:{id:string;label:string}[];correct:string;success:string;retry:string};
const challenges:Record<string,Challenge>={
"M01-U01-S01":{title:"A payment platform flags suspicious transactions.",prompt:"The system learns patterns from labelled historical transactions and estimates a risk score for new payments. What makes this a machine-learning approach?",options:[{id:"rules",label:"A developer manually writes every threshold and condition."},{id:"model",label:"A model learns patterns from examples and generalizes to new transactions."},{id:"random",label:"The platform randomly blocks payments."}],correct:"model",success:"Correct. The model learns patterns from examples and applies them to unseen transactions. Its score still needs evaluation and a controlled decision policy.",retry:"Focus on where the decision behaviour comes from: hand-written rules, learned parameters or randomness."},
"M01-U01-S02":{title:"Choose the right approach for a safety interlock.",prompt:"A conveyor must stop whenever a protective guard is open. Which approach should be the primary control?",options:[{id:"rule",label:"A deterministic interlock that checks the guard state."},{id:"network",label:"A neural network that predicts whether the guard might be open."},{id:"llm",label:"A language model that generates a stop instruction."}],correct:"rule",success:"Correct. A deterministic interlock directly enforces a known safety condition. Probabilistic models should not replace hard safety controls.",retry:"For a known safety condition, prioritize predictable enforcement over probabilistic prediction or generated text."},
"M01-U01-S03":{title:"Trace a rule-based conclusion.",prompt:"Route 12 is closed. Shipment A is assigned to Route 12. A rule says that a shipment on a closed route must be flagged for rerouting review. What follows?",options:[{id:"review",label:"Shipment A is flagged for rerouting review."},{id:"delivered",label:"Shipment A has been delivered."},{id:"fraud",label:"Shipment A is fraudulent."}],correct:"review",success:"Correct. Both rule conditions are satisfied, so the system derives a rerouting-review flag—not a delivery or fraud conclusion.",retry:"Match the conclusion to the exact facts and rule conditions."},
"M01-U01-S04":{title:"Specify a warehouse robot.",prompt:"Which PEAS component describes the cameras and proximity sensors used by a warehouse robot?",options:[{id:"sensors",label:"Sensors"},{id:"actuators",label:"Actuators"},{id:"performance",label:"Performance measure"}],correct:"sensors",success:"Correct. Sensors collect observations. Actuators change the environment; performance measures define success.",retry:"Ask whether the component observes the environment, acts on it or measures success."},
"M01-U01-S05":{title:"Choose the right AI capability.",prompt:"A logistics team wants to estimate the number of minutes remaining until a shipment arrives. Which task family best fits?",options:[{id:"regression",label:"Regression / numerical prediction"},{id:"cluster",label:"Clustering"},{id:"generate",label:"Text generation"}],correct:"regression",success:"Correct. The target is a numeric quantity, so this is a regression or forecasting-style task depending on the time-series setup.",retry:"Focus on the output: a number, a group or newly generated content."},
"M01-U01-S06":{title:"Evaluate a claim about AGI.",prompt:"A company calls its assistant AGI because it answers questions, summarizes documents and writes code. What should an engineer ask?",options:[{id:"evidence",label:"Request broad, repeatable evidence across unfamiliar tasks and clear evaluation criteria."},{id:"agree",label:"Accept the claim because the interface supports several tasks."},{id:"speed",label:"Call it superintelligence if it responds quickly."}],correct:"evidence",success:"Correct. A broad interface is not evidence of AGI by itself. Claims need explicit definitions, representative evaluation and transparent limitations.",retry:"Separate product breadth and speed from evidence of robust general capability."},
"M01-U01-S07":{title:"Map a retail problem to an AI task.",prompt:"A retailer wants to estimate next month's demand for each product from historical sales. Which capability is the closest fit?",options:[{id:"forecast",label:"Time-series forecasting"},{id:"vision",label:"Image segmentation"},{id:"speech",label:"Speech recognition"}],correct:"forecast",success:"Correct. The task is estimating future numerical demand from historical observations.",retry:"Match the required business output—future demand—to the capability that predicts values over time."},
"M01-U01-S08":{title:"Separate a model score from a business decision.",prompt:"A fraud model returns a risk score. What should happen before a consequential action?",options:[{id:"policy",label:"Apply a validated decision policy, thresholds and review/escalation controls."},{id:"auto",label:"Treat every score as confirmed fraud."},{id:"ignore",label:"Remove monitoring and ignore the score."}],correct:"policy",success:"Correct. A model score is evidence, not a verdict. A controlled policy considers error costs, review capacity and escalation requirements.",retry:"Think about the controls that translate a probabilistic output into an accountable business action."},
"M01-U01-S09":{title:"Respond to a model quality incident.",prompt:"Production input data has shifted from training data and error rates are rising. What should the team do first?",options:[{id:"monitor",label:"Investigate drift, assess impact and use the defined fallback or rollback process."},{id:"hide",label:"Hide the metrics."},{id:"scale",label:"Increase traffic without further evaluation."}],correct:"monitor",success:"Correct. Investigate drift, contain impact, monitor outcomes and follow documented rollback or retraining criteria.",retry:"Prioritize detection, containment and evidence before increasing exposure."},
"M01-U01-S10":{title:"Design a policy assistant with trusted evidence.",prompt:"An employee assistant must answer questions using internal policy documents. Which design best reduces unsupported answers?",options:[{id:"rag",label:"Retrieve permitted policy passages, ground answers in them and escalate when evidence is insufficient."},{id:"guess",label:"Ask the model to answer from memory."},{id:"open",label:"Give the model unrestricted access to every company system."}],correct:"rag",success:"Correct. Permission-aware retrieval and source-grounded answers improve evidence access. Insufficient evidence should trigger abstention or escalation.",retry:"Consider where answer evidence comes from and how access permissions are enforced."}
};


function LessonSectionExplorer({heading,body,index}:{heading:string;body:string;index:number}) {
  const [selected,setSelected]=useState(0);
  const fragments=useMemo(()=>{
    const lines=body.split(String.fromCharCode(10)).map(x=>x.replace(/^[-*•]\s*/, "").trim()).filter(Boolean);
    const pieces=lines.length>1?lines:body.split(/(?<=[.!?])\\s+/).map(x=>x.trim()).filter(Boolean);
    return (pieces.length?pieces:[body]).slice(0,5);
  },[body]);
  const lower=heading.toLowerCase();
  const kind=/history|evolution|timeline|era/.test(lower)?"timeline":/architecture|workflow|process|pipeline|steps/.test(lower)?"flow":/risk|challenge|limitation|failure|threat/.test(lower)?"risk":/code|implementation|example|syntax|query/.test(lower)?"terminal":"concept";
  const Icon=kind==="timeline"?GitBranch:kind==="flow"?Network:kind==="risk"?ShieldCheck:kind==="terminal"?TerminalSquare:Lightbulb;
  const label=kind==="timeline"?"Explore the timeline":kind==="flow"?"Trace the system flow":kind==="risk"?"Inspect the engineering trade-offs":kind==="terminal"?"Open the implementation notes":"Explore the concept";
  return <div className="lesson-explorer mt-5 overflow-hidden rounded-2xl border p-4 md:p-5" style={{background:"linear-gradient(135deg,#f5f3ff 0%,#ffffff 55%,#fdf4ff 100%)",borderColor:"#d8ccff",color:"#18233b"}}>
    <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.16em]" style={{color:"#4933a5"}}><Icon size={14}/>{label}</div><span className="text-[9px] font-semibold" style={{color:"#596579"}}>INTERACTIVE FIELD NOTES</span></div>
    <div className={kind==="timeline"?"mt-5 flex gap-2 overflow-x-auto pb-2":kind==="flow"?"mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3":"mt-4 grid gap-2 sm:grid-cols-2"}>
      {fragments.map((item,i)=><button type="button" key={i} onClick={()=>setSelected(i)} aria-pressed={selected===i} className="lesson-choice group relative min-h-[76px] rounded-xl border p-3 text-left transition" style={{borderColor:selected===i?"#7660d8":"#ddd6fe",background:selected===i?"#ede9fe":"#ffffff",color:"#26334b",boxShadow:selected===i?"0 5px 16px rgba(91,65,180,.12)":"none"}}>
        <span className="flex items-center gap-2 text-[9px] font-black uppercase tracking-wider" style={{color:"#5140a5"}}><span className="grid h-5 w-5 place-items-center rounded-full text-white" style={{background:"#5946b8"}}>{String(i+1).padStart(2,"0")}</span>{kind==="timeline"?"Milestone":kind==="flow"?"System step":kind==="risk"?"Trade-off":"Key idea"}</span>
        <span className="mt-2 block text-[11px] leading-5" style={{color:"#3e4b61"}}>{item.length>115?item.slice(0,112)+"…":item}</span>
        {selected===i&&<motion.span layoutId={`section-active-${index}`} className="absolute inset-x-3 bottom-0 h-1 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400"/>}
      </button>)}
    </div>
    <AnimatePresence mode="wait"><motion.div key={selected} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-6}} transition={{duration:.22}} className="mt-3 rounded-xl border p-4" style={{borderColor:"#ddd6fe",background:"#ffffff",color:"#26334b"}}>
      <div className="text-[9px] font-bold uppercase tracking-[.16em]" style={{color:"#5140a5"}}>Focus point {selected+1} of {fragments.length}</div>
      <p className="mt-2 text-xs leading-6" style={{color:"#344258"}}>{fragments[selected]}</p>
    </motion.div></AnimatePresence>
  </div>;
}

const questionModes:Record<string,{label:string;hint:string;layout:string}>={
  S01:{label:"Scenario simulator",hint:"Read the business situation, then make the engineering call.",layout:"grid"},
  S02:{label:"Safety decision gate",hint:"Choose the control that should govern this situation.",layout:"gate"},
  S03:{label:"Logic trace",hint:"Follow the facts and select only the conclusion they support.",layout:"trace"},
  S04:{label:"System mapping",hint:"Map the real-world component to the correct agent element.",layout:"map"},
  S05:{label:"Capability selector",hint:"Match the required business output to the right AI capability.",layout:"map"},
  S06:{label:"Evidence review",hint:"Judge the claim by the strength of its supporting evidence.",layout:"evidence"},
  S07:{label:"Business task match",hint:"Start from the business outcome, not the technology label.",layout:"map"},
  S08:{label:"Policy control room",hint:"Separate model output from the accountable business decision.",layout:"gate"},
  S09:{label:"Incident response",hint:"Choose the first safe and evidence-led operational action.",layout:"trace"},
  S10:{label:"Architecture choice",hint:"Select the design that best protects grounding and permissions.",layout:"evidence"}
};

export default function LessonExperience({title,code,objective,content,minutes,completed,onComplete}:Props) {
  const [answer,setAnswer]=useState<string|null>(null);
  const [xp,setXp]=useState(completed?100:0);
  const [reflection,setReflection]=useState<string|null>(null);
  const sections=useMemo(()=> {
    const raw=(content||"").split(/(?=^##? )/m).filter(Boolean);
    return raw.map((part,i)=> {
      const lines=part.trim().split("\n");
      const heading=lines[0].replace(/^#{1,2}\s*/,"").trim();
      const body=lines.slice(1).join("\n").trim();
      return {heading:heading||"Lesson",body,index:i};
    });
  },[content]);
  const challenge=challenges[code];
  const correct=Boolean(challenge)&&answer===challenge?.correct;
  const questionMode=questionModes[code.slice(-3)]||{label:"Teach-back checkpoint",hint:"Connect this lesson to a real engineering decision in your own words.",layout:"reflection"};
  return <main className="lesson-shell lesson-redesign min-h-screen overflow-hidden">
    <div className="pointer-events-none fixed inset-0 -z-0 opacity-70" style={{background:"radial-gradient(ellipse at 85% 0%,rgba(191,219,254,.45),transparent 42%),radial-gradient(ellipse at 0% 55%,rgba(221,214,254,.28),transparent 40%)"}}/>
    <div className="relative mx-auto max-w-6xl px-5 py-7 md:px-9">
      <WorkspaceHero variant="studio" moduleCode={code.slice(0,3)} eyebrow={code+" · FIELD TRAINING"} title={title} description={objective||"Explore the concept, inspect its engineering trade-offs and prove your understanding through a practical checkpoint."} tag={completed?"Lesson mastered · revisit any concept":"Learn the concept · complete the checkpoint · unlock practical work"} stats={[minutes+" min",completed?"Completed":"In progress",xp+" XP"]}/>
      <div className="lesson-progress-panel mb-7 rounded-2xl border border-violet-200/20 bg-[#211b39]/90 p-4 text-violet-100 shadow-sm">
        <div className="progress-label flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-wider text-violet-100"><span>Mission progress</span><span>{completed?"Mastered":answer||reflection?"Checkpoint reached":"In progress"}</span></div>
        <div className="progress-track mt-3 h-2 overflow-hidden rounded-full bg-violet-100 dark:bg-white/10"><motion.div initial={{width:completed?"100%":"8%"}} animate={{width:completed?"100%":answer||reflection?"58%":"22%"}} transition={{duration:.8,ease:"easeOut"}} className="progress-fill h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400"/></div>
        <div className="mt-2 text-right text-[10px] font-semibold text-slate-300">{xp} XP earned</div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-4">
          <motion.div initial={{opacity:0,scale:.98}} animate={{opacity:1,scale:1}} className="lesson-briefing relative overflow-hidden rounded-3xl border border-violet-300/15 bg-gradient-to-br from-[#211638] via-[#171124] to-[#100d19] p-6 md:p-8">
            <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-violet-500/15 blur-3xl"/>
            <div className="relative flex items-center gap-3"><div className="briefing-icon rounded-2xl border border-violet-200/20 bg-violet-400/10 p-3"><BrainCircuit className="text-violet-200" size={25}/></div><div><div className="briefing-eyebrow text-[10px] font-bold uppercase tracking-[.2em] text-violet-300">Live concept briefing</div><div className="briefing-title mt-1 text-lg font-semibold text-white">Think like an AI engineer</div></div></div>
            <p className="briefing-copy relative mt-5 max-w-2xl text-sm leading-7 text-[#ded7e9]">Don't just learn what AI means. Trace the path from a real-world input to a decision, then ask what evidence supports that decision.</p>
            <div className="relative mt-5 flex flex-wrap gap-2">{["Observe the input","Inspect the decision","Challenge the output"].map((x,i)=><span key={x} className="briefing-step rounded-full border border-white/10 bg-white/[.04] px-3 py-2 text-[10px] text-[#c9bfd7]">{String(i+1).padStart(2,"0")} · {x}</span>)}</div>
          </motion.div>

          <LearningExperienceScene moduleCode={code.slice(0,3)} topicCode={code} title={title} objective={objective}/>

          <div className="space-y-3">{sections.map((s,i)=><motion.section id={`lesson-section-${i}`} key={s.index} initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.15}} transition={{delay:Math.min(i*.04,.2)}} className="lesson-surface rounded-2xl border border-white/[.08] bg-[#15111f]/90 p-5 md:p-6">
            <div className="mb-3 flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/15 text-[10px] font-bold text-violet-200">{String(i+1).padStart(2,"0")}</span><h2 className="text-sm font-semibold md:text-base">{s.heading}</h2></div>
            <div className="lesson-muted whitespace-pre-wrap text-xs leading-7 text-[#c6bdD2] md:text-sm">{s.body}</div><LessonSectionExplorer heading={s.heading} body={s.body} index={i}/>
          </motion.section>)}</div>

          <motion.section id="lesson-checkpoint" layout className="lesson-surface lesson-checkpoint overflow-hidden rounded-3xl border border-fuchsia-300/20 bg-gradient-to-br from-[#261538] to-[#15101f] p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3"><div className="checkpoint-label flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.2em] text-fuchsia-200"><Sparkles size={14}/> {questionMode.label}</div><span className="rounded-full bg-violet-100 px-3 py-1 text-[9px] font-bold text-violet-700">MISSION CHECKPOINT</span></div>
            <h2 className="mt-3 text-xl font-semibold">{challenge?.title||"Teach it back: your engineering checkpoint"}</h2>
            <p className="checkpoint-copy mt-3 text-sm leading-6 text-slate-200">{challenge?.prompt||objective||"Summarize the central idea of this lesson and connect it to a real engineering situation."}</p><div className="mt-4 flex items-start gap-2 rounded-xl border border-violet-200 bg-violet-50/80 p-3 text-[11px] leading-5 text-violet-800"><Sparkles size={14} className="mt-0.5 shrink-0"/>{questionMode.hint}</div>
            {challenge ? <div className={`mt-5 grid gap-3 ${questionMode.layout==="gate"?"md:grid-cols-2":questionMode.layout==="trace"?"grid-cols-1":questionMode.layout==="map"?"sm:grid-cols-2":questionMode.layout==="evidence"?"lg:grid-cols-2":"grid-cols-1"}` }>
              {challenge.options.map((o,i)=><button type="button" key={o.id} onClick={()=>{setAnswer(o.id);setXp(o.id===challenge.correct?100:20)}} aria-pressed={answer===o.id} className={`lesson-choice rounded-2xl border p-4 text-left text-xs leading-6 transition ${answer===o.id?(o.id===challenge.correct?"border-emerald-400 bg-emerald-50":"border-rose-300 bg-rose-50"):"border-violet-100 bg-white hover:border-violet-300 hover:bg-violet-50"}`}>
                <span className="mb-2 flex items-center justify-between"><span className="grid h-7 w-7 place-items-center rounded-lg bg-violet-100 text-[10px] font-black text-violet-700">{String.fromCharCode(65+i)}</span><span className="text-[9px] font-bold uppercase tracking-wider text-violet-500">{code.endsWith("S03")?"Inference":code.endsWith("S04")?"System element":code.endsWith("S09")?"Response":"Choose"}</span></span><span className="block text-slate-700">{o.label}</span>
              </button>)}
            </div> : <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[{id:"explain",label:"I can explain it",detail:"I can teach the concept and give an example."},{id:"apply",label:"I can apply it",detail:"I can choose when and how to use it."},{id:"revisit",label:"I need another pass",detail:"I should revisit the explanation before moving on."}].map(item=><button type="button" key={item.id} onClick={()=>setReflection(item.id)} className={`lesson-choice rounded-2xl border p-4 text-left transition ${reflection===item.id?"border-violet-500 bg-violet-100":"border-violet-100 bg-white"}`}><span className="block text-xs font-bold text-violet-700">{item.label}</span><span className="mt-2 block text-[10px] leading-5 text-slate-600">{item.detail}</span></button>)}
            </div>}
            <AnimatePresence>{answer&&challenge&&<motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:"auto"}} exit={{opacity:0,height:0}} className="mt-4 overflow-hidden"><div role="status" aria-live="polite" className={`rounded-xl p-4 text-xs leading-6 ${correct?"bg-emerald-50 text-emerald-800":"bg-amber-50 text-amber-800"}`}>{correct?challenge.success:challenge.retry}</div></motion.div>}</AnimatePresence>
            {reflection==="revisit"&&<p className="mt-3 text-xs text-amber-700">Revisit the concept notes, then return when you are ready.</p>}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><span className="text-[10px] text-slate-300">{challenge?"Pass the knowledge checkpoint to complete this lesson.":"Self-assessed teach-back; this is not an automatically scored exam."}</span><button type="button" onClick={()=>{setAnswer(null);setReflection(null);setXp(completed?100:0)}} className="checkpoint-reset inline-flex items-center gap-1 text-[10px] font-semibold text-violet-200"><RotateCcw size={12}/> Reset checkpoint</button></div>
            {((correct&&!completed)||(!challenge&&(reflection==="explain"||reflection==="apply")&&!completed))&&<form action={onComplete} className="mt-4"><button className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-xs font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-500">Finish learning and unlock lab <ArrowRight size={14}/></button></form>}
            {completed&&<div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-300/30 bg-emerald-50 p-3 text-xs text-emerald-800"><CheckCircle2 size={15}/> Learning checkpoint completed. Practical lab unlocked below.</div>}
          </motion.section>
        </div>

        <aside className="space-y-3">
          <div className="lesson-side-card rounded-2xl border border-white/[.08] bg-[#15111f]/90 p-5"><div className="side-title flex items-center gap-2 text-xs font-semibold text-violet-100"><Trophy size={15} className="text-amber-200"/> Mission status</div><div className="side-value mt-4 text-3xl font-semibold text-white">{completed?"100%":correct||reflection==="explain"||reflection==="apply"?"80%":"25%"}</div><div className="side-muted mt-1 text-[10px] text-[#94899f]">Concept checkpoint progress</div><div className="side-accent mt-4 flex items-center gap-2 text-[10px] text-violet-200"><Zap size={13}/> {xp} experience points earned</div></div>
          <div className="lesson-side-card rounded-2xl border border-white/[.08] bg-[#15111f]/90 p-5"><div className="side-title text-xs font-semibold text-violet-100">Your learning route</div><div className="mt-4 space-y-4">{[{name:"Concept briefing",done:true,target:"lesson-section-0"},{name:"Knowledge review",done:correct||reflection==="explain"||reflection==="apply",target:"lesson-checkpoint"},{name:"Practical lab",done:completed,target:"lesson-checkpoint"},{name:"Next mission",done:false,target:"lesson-checkpoint"}].map((x,i)=><button type="button" key={x.name} onClick={()=>document.getElementById(x.target)?.scrollIntoView({behavior:"smooth",block:"start"})} className="flex w-full items-center gap-3 rounded-lg p-2 text-left text-xs text-violet-100 transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"><span className={`flex h-6 w-6 items-center justify-center rounded-full ${x.done?"bg-emerald-400/15 text-emerald-700":"bg-violet-100 text-violet-700"}`}>{x.done?<CheckCircle2 size={13}/>:i===2?<CircleHelp size={13}/>:<LockKeyhole size={12}/>}</span><span className={`route-step-label ${x.done?"is-done":"is-pending"}`}>{x.name}</span></button>)}</div></div>
          <div className="lesson-side-card mindset-card rounded-2xl border border-violet-300/15 bg-violet-500/[.07] p-5"><div className="side-title text-xs font-semibold text-violet-100">Engineer mindset</div><p className="mt-2 text-xs leading-6 text-[#b9aec9]">A good engineer does not ask only, “Can we use AI?” They ask, “Does AI solve this problem better than a simpler, safer system?”</p></div>
        </aside>
      </div>
    </div>
  </main>;
}
