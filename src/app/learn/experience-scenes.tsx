"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, AudioLines, Braces, Check, ChevronRight, Database, FileText, Image as ImageIcon, LockKeyhole, Network, Search, ShieldCheck, Sparkles, Workflow } from "lucide-react";

type Props={moduleCode:string;topicCode:string;title:string;objective:string|null};
const catalogue:Record<string,{name:string;intro:string}>={
M01:{name:"AI foundations",intro:"Compare deterministic rules, machine learning and deep learning."},
M02:{name:"Prompt engineering",intro:"Compose role, context, examples and output contracts."},
M03:{name:"Python and API integration",intro:"Trace a reliable request from client to validated response."},
M04:{name:"Embeddings and search",intro:"Explore semantic retrieval, metadata filters and ranking."},
M05:{name:"Retrieval-augmented generation",intro:"Move source evidence through a grounded RAG pipeline."},
M06:{name:"Agents and orchestration",intro:"Operate a stateful workflow with tools and approval gates."},
M07:{name:"Evaluation and observability",intro:"Inspect quality, latency, cost and regression signals."},
M08:{name:"Knowledge systems",intro:"Explore connected entities and multi-hop retrieval."},
M09:{name:"Fine-tuning and adaptation",intro:"Choose between prompting, RAG and fine-tuning."},
M10:{name:"Multimodal GenAI",intro:"Route image, audio and video inputs through model stages."},
M11:{name:"Advanced agent systems",intro:"Coordinate specialist agents under a supervisor."},
M12:{name:"Production architecture",intro:"Trace secure, observable production inference."},
M13:{name:"AI security and governance",intro:"Apply identity, safety and policy checks before actions."},
M14:{name:"GenAI operations",intro:"Balance token use, latency, reliability and cost."}
};
const stages={
M03:[["Client","HTTP request"],["Gateway","Auth + quota"],["Validate","Schema check"],["Model","Bounded call"],["Parse","Validate output"],["Respond","Typed result"]],
M05:[["Ingest","PDF · HTML · DOCX"],["Chunk","Structure-aware"],["Embed","Vector + metadata"],["Retrieve","Top-k evidence"],["Rerank","Relevance order"],["Generate","Answer + citations"]],
M06:[["Plan","Select action"],["Tool","Scoped call"],["Observe","Read result"],["Validate","Check state"],["Approve","Human gate"]],
M12:[["Identity","Tenant + TLS"],["Gateway","Quota + routing"],["Queue","Retry + idempotency"],["Model","Cache + fallback"],["Telemetry","Trace + audit"]]
};
function Panel({children,label,description}:{children:React.ReactNode;label:string;description:string}) {
return <motion.section initial={{opacity:0,y:22}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.15}} transition={{duration:.5}} className="experience-frame my-7 overflow-hidden rounded-[28px] border border-violet-200 bg-white p-5 text-slate-900 shadow-[0_24px_80px_rgba(72,52,150,.10)] md:p-7"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.2em] text-violet-700"><Sparkles size={14}/>{label}</div><p className="mt-2 max-w-2xl text-xs leading-6 text-slate-600">{description}</p></div><span className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-violet-700">Live simulation</span></div><div className="mt-6">{children}</div></motion.section>;
}
function SelectNode({title,detail,active,onClick}:{title:string;detail:string;active:boolean;onClick:()=>void}) {
return <button type="button" onClick={onClick} className={`w-full rounded-2xl border p-3 text-left transition-all ${active?"border-violet-500 bg-violet-100 shadow-lg shadow-violet-200/60":"border-slate-200 bg-white hover:-translate-y-0.5 hover:border-violet-300"}`}><span className="block text-[11px] font-bold text-slate-900">{title}</span><span className="mt-1 block text-[10px] leading-5 text-slate-500">{detail}</span></button>;
}
function FlowScene({code}:{code:string}) {
const items=stages[code as keyof typeof stages]||stages.M05;const [step,setStep]=useState(0);
const descriptions:Record<string,string[]>={M03:["Send a request with a stable contract and authenticated identity.","Verify identity, permissions and rate limits before work begins.","Reject invalid payloads early with useful validation feedback.","Apply timeouts, bounded retries and safe failure handling.","Treat model output as untrusted until parsed and checked.","Return a predictable response without leaking internal details."],M05:["Preserve source identity, versions and access permissions.","Choose chunk boundaries that preserve meaning and structure.","Version embedding models and retain source references.","Apply ACL filters before evidence reaches the model.","Use reranking only when measured quality justifies added latency.","Cite evidence and abstain when the source does not support an answer."],M06:["Select one bounded next action from the current state.","Invoke only a permitted tool with validated arguments.","Append the tool observation to state; do not blindly trust it.","Validate output, retry policy and idempotency before continuing.","Require explicit human approval for sensitive external side effects."],M12:["Establish identity, encryption and tenant boundaries.","Validate requests and route to approved model endpoints.","Use durable queues and idempotency keys for safe retries.","Use model routing, cache and controlled fallback policies.","Capture traces, quality signals, token usage and security events."]};
return <Panel label="Interactive system flow" description="Select each stage to inspect the engineering responsibility and control."><div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">{items.map((x,i)=><div key={x[0]} className="flex items-center gap-2"><SelectNode title={x[0]} detail={x[1]} active={step===i} onClick={()=>setStep(i)}/>{i<items.length-1&&<ChevronRight size={14} className="hidden text-violet-400 lg:block"/>}</div>)}</div><AnimatePresence mode="wait"><motion.div key={step} initial={{opacity:0,x:12}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-12}} className="mt-4 rounded-2xl bg-slate-950 p-5 text-white"><div className="text-[10px] uppercase tracking-wider text-violet-300">Stage {step+1} · {items[step][0]}</div><p className="mt-2 text-sm leading-6 text-slate-200">{descriptions[code]?.[step]||items[step][1]}</p></motion.div></AnimatePresence><div className="mt-4 flex justify-between"><button onClick={()=>setStep(Math.max(0,step-1))} className="rounded-lg border border-slate-200 px-4 py-2 text-xs">Previous</button><button onClick={()=>setStep((step+1)%items.length)} className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white">Next stage <ArrowRight size={13} className="ml-1 inline"/></button></div></Panel>;
}
function Foundations() {
const [mode,setMode]=useState("ML");const options=[["Rules","Explicit conditions written by a developer","IF amount > limit THEN review"],["ML","Patterns learned from labelled examples","Predicted risk score · evaluated on unseen data"],["Deep learning","Layered neural representations","Input → hidden layers → output"]];
const current=options.find(x=>x[0]===mode)!;
return <Panel label="AI decision engine" description="Switch the approach to see how the same business problem is solved differently."><div className="grid gap-3 md:grid-cols-3">{options.map(x=><SelectNode key={x[0]} title={x[0]} detail={x[1]} active={mode===x[0]} onClick={()=>setMode(x[0])}/>)}</div><div className="mt-4 rounded-2xl bg-slate-950 p-5 text-white"><div className="text-[10px] uppercase tracking-wider text-cyan-300">Selected system output</div><div className="mt-2 text-2xl font-semibold">{current[0]}</div><p className="mt-2 text-xs text-slate-300">{current[2]}</p></div></Panel>;
}
function PromptScene() {
const [role,setRole]=useState("Act as a careful AI engineer.");const [context,setContext]=useState("Use only the supplied evidence.");const [format,setFormat]=useState("JSON with answer and sources");
return <Panel label="Prompt composition studio" description="Edit the instruction layers and inspect the prompt contract."><div className="grid gap-4 lg:grid-cols-2"><div className="space-y-3"><label className="block text-[10px] font-bold text-slate-600">ROLE / INSTRUCTION<input value={role} onChange={e=>setRole(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800"/></label><label className="block text-[10px] font-bold text-slate-600">CONTEXT<textarea value={context} onChange={e=>setContext(e.target.value)} rows={3} className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800"/></label><label className="block text-[10px] font-bold text-slate-600">OUTPUT FORMAT<select value={format} onChange={e=>setFormat(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800"><option>JSON with answer and sources</option><option>Markdown with numbered steps</option><option>One-paragraph explanation</option></select></label></div><pre className="whitespace-pre-wrap rounded-2xl bg-slate-950 p-5 text-[11px] leading-6 text-slate-200">{"[ROLE]\n"+role+"\n\n[CONTEXT]\n"+context+"\n\n[OUTPUT CONTRACT]\n"+format}</pre></div></Panel>;
}
function RetrievalScene() {
const [query,setQuery]=useState("How do I reset a password?");const [filter,setFilter]=useState("All");
const docs=[["Password reset policy",.94,"Policy"],["Account recovery guide",.88,"Guide"],["MFA enrollment",.71,"Guide"],["Laptop return checklist",.18,"Other"]];
return <Panel label="Semantic retrieval explorer" description="Change the query and metadata filter to inspect candidate ranking."><div className="flex flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={query} onChange={e=>setQuery(e.target.value)} className="w-full rounded-xl border border-slate-200 py-3 pl-9 pr-3 text-xs text-slate-800"/></div><select value={filter} onChange={e=>setFilter(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800"><option>All</option><option>Policy</option><option>Guide</option><option>Other</option></select></div><div className="mt-4 grid gap-2 md:grid-cols-2">{docs.filter(x=>filter==="All"||x[2]===filter).map(x=><div key={String(x[0])} className="rounded-xl border border-slate-200 p-3"><div className="flex justify-between text-xs font-semibold text-slate-800"><span>{x[0]}</span><span className="text-violet-700">{Number(x[1]).toFixed(2)}</span></div><div className="mt-2 h-2 rounded-full bg-slate-100"><motion.div animate={{width:(Number(x[1])*100)+"%"}} className="h-2 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"/></div></div>)}</div><p className="mt-3 text-[10px] text-slate-500">Illustrative retrieval scores; this simulation does not call a live embedding provider.</p></Panel>;
}
function AdaptationScene() {
const [choice,setChoice]=useState("RAG");const rows=[["Prompting","Steer behavior through instructions and examples.","No weight updates; limited by context."],["RAG","Supply current, attributable knowledge at inference.","Requires ingestion, retrieval and ACL controls."],["Fine-tuning","Adapt task behavior from curated examples.","Requires dataset quality, evaluation and maintenance."]];
const chosen=rows.find(x=>x[0]===choice)!;
return <Panel label="Model adaptation decision lab" description="Choose a strategy and compare when it fits and what it costs."><div className="grid gap-3 md:grid-cols-3">{rows.map(x=><SelectNode key={x[0]} title={x[0]} detail={x[1]} active={choice===x[0]} onClick={()=>setChoice(x[0])}/>)}</div><div className="mt-4 rounded-2xl bg-slate-950 p-5 text-white"><div className="text-xl font-semibold">{chosen[0]}</div><p className="mt-2 text-xs text-slate-300">{chosen[1]}</p><p className="mt-3 rounded-xl bg-amber-300/10 p-3 text-xs text-amber-100">Trade-off: {chosen[2]}</p></div></Panel>;
}
function MultimodalScene() {
const [mode,setMode]=useState("Image");const options=[["Image",ImageIcon,"Vision encoder extracts regions and visual features."],["Audio",AudioLines,"Speech or acoustic input is transcribed or encoded."],["Video",Workflow,"Frames and temporal signals are sampled and aligned."]];
const current=options.find(x=>x[0]===mode)!;const Icon=current[1] as typeof ImageIcon;
return <Panel label="Multimodal routing studio" description="Switch modalities and inspect the processing path and validation needs."><div className="flex flex-wrap gap-2">{options.map(x=><button key={String(x[0])} onClick={()=>setMode(String(x[0]))} className={`rounded-xl border px-4 py-3 text-xs font-semibold ${mode===x[0]?"border-violet-500 bg-violet-100 text-violet-800":"border-slate-200 text-slate-600"}`}>{String(x[0])}</button>)}</div><div className="mt-4 grid gap-3 sm:grid-cols-3"><div className="rounded-2xl bg-slate-950 p-4 text-white"><Icon size={22}/><div className="mt-3 text-sm font-semibold">{mode} input</div></div><SelectNode title="Encoder" detail={String(current[2])} active={false} onClick={()=>{}}/><SelectNode title="Model output" detail="Structured response + confidence / evidence" active={false} onClick={()=>{}}/></div></Panel>;
}
function SecurityScene() {
const [checks,setChecks]=useState([true,true,false,true]);const labels=["Identity and role verified","Retrieved content screened","Sensitive action approved","Audit event recorded"];const passed=checks.every(Boolean);
return <Panel label="Trust and policy control room" description="Toggle controls and see whether a sensitive operation is permitted."><div className="grid gap-3 md:grid-cols-[1fr_.7fr]"><div className="space-y-2">{labels.map((x,i)=><button key={x} onClick={()=>setChecks(v=>v.map((b,j)=>i===j?!b:b))} className="flex w-full items-center justify-between rounded-xl border border-slate-200 p-4 text-left text-xs text-slate-700"><span>{x}</span>{checks[i]?<Check className="text-emerald-600"/>:<LockKeyhole className="text-rose-600"/>}</button>)}</div><div className={`rounded-2xl p-5 text-white ${passed?"bg-emerald-950":"bg-rose-950"}`}><ShieldCheck size={25}/><div className="mt-3 text-xl font-semibold">{passed?"Policy satisfied":"Action blocked"}</div><p className="mt-2 text-xs leading-6 opacity-80">{passed?"All required controls are present.":"Resolve every missing control before allowing the action."}</p></div></div></Panel>;
}
function OperationsScene() {
const [tokens,setTokens]=useState(1200);const [cache,setCache]=useState(35);const cost=tokens*.000002*(1-cache/100);
return <Panel label="Inference operations tuner" description="Adjust workload assumptions to explore the relationship between tokens and cache efficiency."><div className="grid gap-4 md:grid-cols-2"><label className="rounded-2xl border border-slate-200 p-4 text-xs text-slate-700">Tokens per request: {tokens}<input type="range" min="200" max="6000" step="100" value={tokens} onChange={e=>setTokens(+e.target.value)} className="mt-4 w-full accent-violet-600"/></label><label className="rounded-2xl border border-slate-200 p-4 text-xs text-slate-700">Cache hit: {cache}%<input type="range" min="0" max="90" value={cache} onChange={e=>setCache(+e.target.value)} className="mt-4 w-full accent-violet-600"/></label></div><div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-2xl bg-slate-950 p-4 text-white"><div className="text-[10px] text-slate-400">Illustrative cost</div><div className="mt-2 text-2xl font-semibold">${cost.toFixed(4)}</div></div><div className="rounded-2xl bg-slate-950 p-4 text-white"><div className="text-[10px] text-slate-400">Cache efficiency</div><div className="mt-2 text-2xl font-semibold">{cache}%</div></div></div><p className="mt-3 text-[10px] text-slate-500">Illustrative model only; not a provider price quote or live production metric.</p></Panel>;
}
function DefaultScene({title}:{title:string}) {
const [step,setStep]=useState(0);const items=["Understand the concept","Inspect the mechanism","Apply it to a scenario","Check the trade-off"];
return <Panel label="Concept exploration lab" description={title+" · Explore the learning sequence and reveal the engineering takeaway at each stage."}><div className="grid gap-2 sm:grid-cols-4">{items.map((x,i)=><SelectNode key={x} title={x} detail={"Stage "+(i+1)} active={step===i} onClick={()=>setStep(i)}/>)}</div><div className="mt-4 rounded-2xl bg-slate-950 p-5 text-sm text-slate-200">{"Learning stage "+(step+1)+": "+items[step]+". Connect the idea to a real system, identify assumptions and validate the outcome."}</div></Panel>;
}
export default function LearningExperienceScene({moduleCode,topicCode,title,objective}:Props) {
const module=catalogue[moduleCode]||catalogue.M01;
let scene;
if(moduleCode==="M01")scene=<Foundations/>;
else if(moduleCode==="M02")scene=<PromptScene/>;
else if(moduleCode==="M03"||moduleCode==="M05"||moduleCode==="M06"||moduleCode==="M12")scene=<FlowScene code={moduleCode}/>;
else if(moduleCode==="M04"||moduleCode==="M08")scene=<RetrievalScene/>;
else if(moduleCode==="M09")scene=<AdaptationScene/>;
else if(moduleCode==="M10")scene=<MultimodalScene/>;
else if(moduleCode==="M13")scene=<SecurityScene/>;
else if(moduleCode==="M14")scene=<OperationsScene/>;
else scene=<DefaultScene title={title}/>;
return <div className="experience-world my-8"><div className="mb-3 flex flex-wrap items-center justify-between gap-3"><div><div className="text-[10px] font-black uppercase tracking-[.2em] text-violet-600">{moduleCode} · {module.name}</div><h2 className="mt-1 text-xl font-semibold text-slate-900">Explore it, don't just read it.</h2><p className="mt-1 text-xs text-slate-600">{objective||module.intro}</p></div><span className="rounded-full bg-slate-900 px-3 py-1.5 text-[9px] font-bold tracking-wider text-white">{topicCode} · FIELD LAB</span></div>{scene}</div>;
}
