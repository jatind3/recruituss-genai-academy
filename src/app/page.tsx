"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Activity, ArrowUpRight, Award, BookOpen, BrainCircuit, CheckCircle2,
  ChevronLeft, ChevronRight, CircleHelp, Code2, Compass, Cpu, Flame,
  GraduationCap, LayoutDashboard, LockKeyhole, Menu, PanelLeftClose,
  PanelLeftOpen, Play, Search, Settings2, Sparkles, Target, Trophy,
  Users, Zap
} from "lucide-react";

const modules = [
  ["M01","AI, Machine Learning and Deep Learning Foundations","Build a clear foundation in AI and implement your first ML workflows.","12 units","Foundations",true],
  ["M02","LLMs and Prompt Engineering","Understand language models and design reliable prompts.","In development","Foundations",false],
  ["M03","Python, APIs and LLM Integration","Connect applications to models using Python and APIs.","In development","Foundations",false],
  ["M04","Embeddings, Vector Databases and Search","Turn information into searchable semantic representations.","In development","Application",false],
  ["M05","Retrieval-Augmented Generation (RAG)","Build grounded generation systems over trusted knowledge.","In development","Application",false],
  ["M06","Agents and Workflow Orchestration","Coordinate tools, state and multi-step AI workflows.","In development","Application",false],
  ["M07","Evaluation, RAGAS and Observability","Measure quality, trace behavior and improve reliability.","In development","Application",false],
  ["M08","Advanced RAG and Knowledge Systems","Design advanced retrieval and knowledge architectures.","In development","Advanced",false],
  ["M09","Fine-Tuning and Model Adaptation","Adapt foundation models to domain-specific needs.","In development","Advanced",false],
  ["M10","Multimodal GenAI","Work with models that understand and generate across modalities.","In development","Advanced",false],
  ["M11","Advanced Agent Systems","Engineer robust agentic systems and collaborative workflows.","In development","Advanced",false],
  ["M12","Production GenAI Architecture","Design scalable, secure production GenAI platforms.","In development","Production",false],
  ["M13","AI Security, Governance and Responsible AI","Manage risk, privacy, safety and responsible deployment.","In development","Production",false],
  ["M14","GenAI Operations and Cost Optimization","Monitor, optimize and operate GenAI systems efficiently.","In development","Production",false]
] as const;

const levels = [
  {name:"Level 1 · Foundations",desc:"Start with the essential building blocks",range:"M01 – M03",color:"from-violet-500/20"},
  {name:"Level 2 · Application Engineering",desc:"Build practical AI applications",range:"M04 – M07",color:"from-fuchsia-500/15"},
  {name:"Level 3 · Advanced Systems",desc:"Engineer complex GenAI systems",range:"M08 – M11",color:"from-indigo-500/20"},
  {name:"Level 4 · Production & Expert Practice",desc:"Ship, govern and optimize at scale",range:"M12 – M14",color:"from-purple-500/15"}
];

export default function Home() {
  const [collapsed,setCollapsed] = useState(false);
  const [active,setActive] = useState("Overview");
  const [query,setQuery] = useState("");
  const [showAll,setShowAll] = useState(false);
  const filtered = modules.filter(m => (m[0]+" "+m[1]+" "+m[2]).toLowerCase().includes(query.toLowerCase()));
  const nav = [
    {label:"LEARN",items:[["Overview",LayoutDashboard],["Learning paths",Compass],["My learning",BookOpen],["Practice lab",Code2]]},
    {label:"PROGRESS",items:[["Achievements",Trophy],["Skill progress",Activity],["Leaderboard",Users]]}
  ];
  return (
    <main className="ambient min-h-screen overflow-hidden">
      <div className="pointer-events-none fixed inset-0 grid-glow opacity-70" />
      <div className="relative flex min-h-screen">
        <aside className={`glass fixed inset-y-0 left-0 z-30 flex flex-col border-y-0 border-l-0 transition-all duration-300 ${collapsed?"w-[82px]":"w-[264px]"} `}>
          <div className="flex h-[82px] items-center gap-3 border-b border-white/[.07] px-5">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-glow"><BrainCircuit size={22}/></div>
            {!collapsed && <div className="min-w-0"><div className="text-sm font-bold tracking-wide">RecruitUSS</div><div className="text-[10px] font-semibold uppercase tracking-[.2em] text-violet-300">GenAI Academy</div></div>}
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-6">
            {nav.map(group=><div key={group.label} className="mb-7">
              {!collapsed && <div className="mb-3 px-3 text-[10px] font-bold tracking-[.2em] text-[#786d8e]">{group.label}</div>}
              {group.items.map(([label,Icon])=><button key={label as string} onClick={()=>setActive(label as string)} title={collapsed?label as string:undefined} className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[13px] transition ${active===label?"bg-violet-500/15 text-violet-200 ring-1 ring-violet-400/20":"text-[#a99fbb] hover:bg-white/[.04] hover:text-white"}`}>
                <Icon size={18}/>{!collapsed&&<span>{label as string}</span>}
              </button>)}
            </div>)}
            <div className="mb-3 flex items-center justify-between px-3">
              {!collapsed&&<div className="text-[10px] font-bold tracking-[.2em] text-[#786d8e]">YOUR ACADEMY</div>}
              {!collapsed&&<span className="rounded-md bg-violet-500/15 px-2 py-0.5 text-[10px] text-violet-300">14</span>}
            </div>
            {modules.map(m=><button key={m[0]} title={collapsed?m[1]:undefined} onClick={()=>setActive(m[0])} className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs transition ${active===m[0]?"bg-violet-500/15 text-violet-200":"text-[#9288a5] hover:bg-white/[.04] hover:text-white"}`}>
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/[.045] text-[9px] font-bold text-violet-300">{m[0]}</span>{!collapsed&&<><span className="min-w-0 flex-1 truncate">{m[1]}</span>{!m[5]&&<LockKeyhole size={11} className="text-[#665c78]"/>}</>}
            </button>)}
          </div>
          <div className="border-t border-white/[.07] p-3">
            <button onClick={()=>setActive("Settings")} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#a99fbb] hover:bg-white/[.04]"><Settings2 size={18}/>{!collapsed&&"Settings"}</button>
            <button onClick={()=>setCollapsed(!collapsed)} className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#a99fbb] hover:bg-white/[.04]">{collapsed?<PanelLeftOpen size={18}/>:<><PanelLeftClose size={18}/>Collapse sidebar</>}</button>
          </div>
        </aside>

        <section className={`min-w-0 flex-1 transition-all duration-300 ${collapsed?"ml-[82px]":"ml-[264px]"}`}>
          <header className="glass sticky top-0 z-20 flex h-[82px] items-center justify-between border-x-0 border-t-0 px-8">
            <div><div className="text-xs text-[#8e849f]">RecruitUSS GenAI Academy <span className="px-1 text-violet-400">/</span> {active}</div><div className="mt-1 text-sm font-semibold">{active==="Overview"?"Your learning command center":active}</div></div>
            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-xl border border-white/[.08] bg-white/[.025] px-3 py-2 md:flex"><Search size={15} className="text-[#8e849f]"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search modules..." className="w-36 bg-transparent text-xs outline-none placeholder:text-[#716780]"/></div>
              <div className="flex items-center gap-2 rounded-xl border border-orange-400/15 bg-orange-400/[.07] px-3 py-2 text-xs text-orange-200"><Flame size={15}/> 0 day streak</div>
              <div className="grid h-9 w-9 place-items-center rounded-full border border-violet-300/30 bg-violet-500/20 text-xs font-bold text-violet-100">JD</div>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] px-6 py-8 md:px-9">
            <motion.div initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.6}} className="relative mb-8 overflow-hidden rounded-[28px] border border-violet-300/15 bg-gradient-to-br from-[#25183d] via-[#191329] to-[#151120] p-7 shadow-glow md:p-10">
              <div className="pointer-events-none absolute -right-20 -top-36 h-[430px] w-[430px] rounded-full border border-violet-300/10"><div className="absolute inset-10 rounded-full border border-violet-300/10"><div className="absolute inset-10 rounded-full border border-violet-300/10"/></div></div>
              <div className="absolute right-16 top-10 hidden h-40 w-40 items-center justify-center rounded-full border border-violet-300/15 bg-violet-400/[.04] md:flex"><div className="absolute h-28 w-28 rounded-full border border-dashed border-violet-300/30"/><BrainCircuit size={54} className="text-violet-300 drop-shadow-[0_0_24px_rgba(167,139,250,.55)]"/></div>
              <div className="relative max-w-2xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/[.08] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.18em] text-violet-200"><Sparkles size={13}/> The future is a skill</div>
                <h1 className="text-3xl font-semibold leading-tight tracking-tight md:text-[42px]">Master the future of AI.<br/><span className="bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent">Build what comes next.</span></h1>
                <p className="mt-4 max-w-xl text-sm leading-6 text-[#b8aec9]">Learn deeply. Build intelligently. Engineer the future. Follow a structured path from AI foundations to production-grade GenAI systems.</p>
                <button onClick={()=>document.getElementById("curriculum")?.scrollIntoView({behavior:"smooth"})} className="mt-7 inline-flex items-center gap-2 rounded-xl bg-violet-500 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-violet-950/50 transition hover:-translate-y-0.5 hover:bg-violet-400">Explore curriculum <ArrowUpRight size={15}/></button>
              </div>
              <div className="relative mt-9 grid max-w-2xl grid-cols-3 gap-3 border-t border-white/[.08] pt-5">
                {[["14","Learning modules"],["4","Progressive levels"],["01","First module ready"]].map(([v,l])=><div key={l}><div className="text-2xl font-semibold">{v}</div><div className="mt-1 text-[10px] text-[#9d92b0]">{l}</div></div>)}
              </div>
            </motion.div>

            <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[{label:"Learning progress",value:"Getting started",sub:"Your journey begins here",Icon:Target},{label:"Modules available",value:"01 / 14",sub:"M01 · Foundations",Icon:BookOpen},{label:"Skills to master",value:"14 domains",sub:"From fundamentals to production",Icon:Zap},{label:"Achievements",value:"Ready to earn",sub:"Milestones track real progress",Icon:Award}].map((s,i)=><motion.div key={s.label} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:i*.07}} className="glass rounded-2xl p-5 transition hover:-translate-y-1 hover:border-violet-300/25"><div className="flex items-center justify-between"><span className="text-xs text-[#a99fbb]">{s.label}</span><s.Icon size={17} className="text-violet-300"/></div><div className="mt-4 text-xl font-semibold">{s.value}</div><div className="mt-1 text-[11px] text-[#827891]">{s.sub}</div></motion.div>)}
            </div>

            <div className="mb-5 flex items-end justify-between gap-4" id="curriculum"><div><div className="text-[10px] font-bold uppercase tracking-[.2em] text-violet-300">Your learning journey</div><h2 className="mt-2 text-2xl font-semibold tracking-tight">Explore the curriculum</h2><p className="mt-1 text-xs text-[#948aa5]">A structured progression from first principles to production expertise.</p></div><button onClick={()=>setShowAll(!showAll)} className="hidden items-center gap-1 text-xs text-violet-300 hover:text-violet-200 sm:flex">{showAll?"Show levels":"View all modules"} <ChevronRight size={14}/></button></div>

            <div className="space-y-7">
              {levels.map((level,idx)=>{
                const group=filtered.filter(m=>m[4]===(idx===0?"Foundations":idx===1?"Application":idx===2?"Advanced":"Production"));
                if(!group.length)return null;
                return <div key={level.name}>
                  <div className="mb-3 flex items-center justify-between"><div><div className="text-sm font-semibold">{level.name}</div><div className="mt-1 text-[11px] text-[#857b98]">{level.desc}</div></div><span className="text-[10px] font-medium text-[#786d8e]">{level.range}</span></div>
                  <div className="grid gap-3 lg:grid-cols-2 2xl:grid-cols-3">
                    {group.map((m,i)=><motion.article key={m[0]} initial={{opacity:0,y:12}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*.04}} className={`group relative overflow-hidden rounded-2xl border p-5 transition duration-300 ${m[5]?"border-violet-400/25 bg-gradient-to-br from-[#211832] to-[#151120] shadow-[0_8px_35px_rgba(91,33,182,.09)] hover:-translate-y-1 hover:border-violet-300/50":"border-white/[.07] bg-[#151120]/75 hover:border-white/[.14]"}`}>
                      <div className="flex items-start justify-between"><div className={`grid h-10 w-10 place-items-center rounded-xl ${m[5]?"bg-violet-500/20 text-violet-200":"bg-white/[.05] text-[#8f83a5]"}`}>{m[5]?<BrainCircuit size={20}/>:<Cpu size={19}/>}</div>{m[5]?<span className="rounded-full border border-emerald-300/15 bg-emerald-300/[.07] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-emerald-200">Start here</span>:<span className="flex items-center gap-1 rounded-full bg-white/[.04] px-2.5 py-1 text-[9px] text-[#827891]"><LockKeyhole size={10}/> Coming soon</span>}</div>
                      <div className="mt-4 text-[10px] font-bold tracking-[.16em] text-violet-300">{m[0]}</div><h3 className="mt-1 min-h-[42px] text-sm font-semibold leading-5">{m[1]}</h3><p className="mt-2 min-h-[36px] text-[11px] leading-5 text-[#9389a4]">{m[2]}</p>
                      <div className="mt-4 flex items-center justify-between border-t border-white/[.07] pt-4"><span className="text-[10px] text-[#80768f]">{m[3]}</span><button disabled={!m[5]} onClick={()=>setActive(m[0])} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[10px] font-bold transition ${m[5]?"bg-violet-500/20 text-violet-200 hover:bg-violet-500/30":"cursor-not-allowed bg-white/[.04] text-[#716780]"}`}>{m[5]?"Open module":"Not yet available"} {m[5]&&<ArrowUpRight size={13}/>}</button></div>
                    </motion.article>)}
                  </div>
                </div>
              })}
              {filtered.length===0&&<div className="rounded-2xl border border-white/[.08] p-10 text-center text-sm text-[#948aa5]">No modules match “{query}”. Try another search.</div>}
            </div>

            <div className="mt-10 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
              <div className="glass rounded-2xl p-6"><div className="flex items-center gap-2 text-sm font-semibold"><GraduationCap size={18} className="text-violet-300"/> Learn by building</div><p className="mt-2 max-w-xl text-xs leading-5 text-[#9d92b0]">The academy is designed around practical understanding: guided lessons, hands-on labs, industry scenarios, interview preparation and projects. Progress will reflect completed learning—not just clicks.</p><div className="mt-5 flex flex-wrap gap-2">{["Concepts","Coding labs","Case studies","Assessments","Projects"].map(t=><span key={t} className="rounded-lg border border-white/[.08] bg-white/[.025] px-3 py-2 text-[10px] text-[#b7adc7]">{t}</span>)}</div></div>
              <div className="relative overflow-hidden rounded-2xl border border-violet-300/15 bg-gradient-to-br from-violet-500/15 to-[#171222] p-6"><div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-violet-500/10 blur-2xl"/><div className="relative flex items-center gap-2 text-sm font-semibold"><Trophy size={18} className="text-violet-300"/> Your milestones</div><p className="relative mt-2 text-xs leading-5 text-[#a99fbb]">Earn recognition as you complete meaningful learning milestones and demonstrate practical skills.</p><div className="relative mt-5 flex items-center gap-2 text-[10px] text-violet-200"><Sparkles size={13}/> Your first achievement is waiting</div></div>
            </div>
            <footer className="mt-10 flex flex-col justify-between gap-2 border-t border-white/[.07] py-6 text-[10px] text-[#6f657f] sm:flex-row"><span>© 2026 RecruitUSS GenAI Academy</span><span>Learn deeply · Build intelligently · Engineer the future</span></footer>
          </div>
        </section>
      </div>
    </main>
  );
}
