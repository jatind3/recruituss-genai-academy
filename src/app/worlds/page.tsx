"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Award, BriefcaseBusiness, Check, ChevronRight, Database, GitBranch, Globe2, Lightbulb, LockKeyhole, Play, RefreshCw, Send, ShieldCheck, Sparkles, Target, Terminal, Workflow } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import LearningOrb from "../learn/learning-orb";

type World = "knowledge_universe" | "challenge_arena" | "digital_twin_lab" | "job_simulator";
type Mode = "independent" | "mentor" | "assessment";
const worlds = [
 {code:"knowledge_universe" as World,name:"Knowledge Universe",tag:"Explore the connections",desc:"Navigate SQL concepts and their prerequisites.",icon:Globe2,verb:"Explore"},
 {code:"challenge_arena" as World,name:"Challenge Arena",tag:"Prove what you know",desc:"Solve prediction, debugging and reasoning challenges.",icon:Target,verb:"Solve"},
 {code:"digital_twin_lab" as World,name:"Digital Twin Laboratory",tag:"Experiment without risk",desc:"Operate a simulated retail database and inspect results.",icon:Database,verb:"Experiment"},
 {code:"job_simulator" as World,name:"Job Simulator",tag:"Work like an engineer",desc:"Investigate a company ticket and submit a professional handoff.",icon:BriefcaseBusiness,verb:"Perform"}
];
const concepts = [
 {id:"tables",name:"Tables & rows",detail:"Tables store records in rows and attributes in columns.",group:"Foundations"},
 {id:"keys",name:"Primary & foreign keys",detail:"A primary key identifies a row. A foreign key references a key in another table.",group:"Relationships"},
 {id:"joins",name:"SQL JOIN",detail:"JOIN combines related rows using a relationship between tables.",group:"Relationships"},
 {id:"aggregation",name:"Aggregation",detail:"GROUP BY reduces rows into summaries such as revenue by month.",group:"Analysis"},
 {id:"windows",name:"Window functions",detail:"Window functions calculate across related rows without collapsing the result set.",group:"Advanced SQL"}
];
const rows = [
 {id:1001,customer:"Aarav",city:"Bengaluru",status:"Shipped",amount:12500},
 {id:1002,customer:"Meera",city:"Mumbai",status:"Pending",amount:8400},
 {id:1003,customer:"Kabir",city:"Bengaluru",status:"Shipped",amount:21900},
 {id:1004,customer:"Isha",city:"Pune",status:"Returned",amount:5600},
 {id:1005,customer:"Rohan",city:"Mumbai",status:"Pending",amount:17300}
];

export default function LearningWorldsPage() {
 const [world,setWorld]=useState<World>("knowledge_universe");
 const [mode,setMode]=useState<Mode>("independent");
 const [difficulty,setDifficulty]=useState("foundation");
 const [expertEligible,setExpertEligible]=useState(false);
 const [concept,setConcept]=useState("tables");
 const [challengeId,setChallengeId]=useState("relationship");
 const [answer,setAnswer]=useState("");
 const [submitted,setSubmitted]=useState(false);
 const [hint,setHint]=useState(false);
 const [filter,setFilter]=useState("All");
 const [cityFilter,setCityFilter]=useState("All");
 const [amountFloor,setAmountFloor]=useState("0");
 const [predictedRows,setPredictedRows]=useState("");
 const [ran,setRan]=useState(false);
 const [ticket,setTicket]=useState("");
 const [sqlPlan,setSqlPlan]=useState("");
 const [sqlQuery,setSqlQuery]=useState("SELECT o.order_id, SUM(oi.line_total) AS revenue\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.status NOT IN ('cancelled', 'returned')\n  AND o.invoice_posting_date >= DATE '2026-01-01'\n  AND o.invoice_posting_date < DATE '2026-02-01'\nGROUP BY o.order_id;");
 const [sqlReview,setSqlReview]=useState<{passed:number;total:number;checks:{name:string;ok:boolean;detail:string}[]}|null>(null);
 const [stakeholderUpdate,setStakeholderUpdate]=useState("confirm_dates");
 const [criteria,setCriteria]=useState([false,false,false,false]);
 const [notice,setNotice]=useState("");
 const [saving,setSaving]=useState(false);
 const [count,setCount]=useState(0);
 const [adaptiveReason,setAdaptiveReason]=useState("Foundation is the default until reviewed evidence is available.");
 const [twinSql,setTwinSql]=useState("SELECT order_id, customer, city, status, amount\\nFROM orders\\nWHERE status = 'Shipped' AND amount >= 10000\\nORDER BY amount DESC\\nLIMIT 10;");
 const [twinResult,setTwinResult]=useState<{columns:string[];rows:Record<string,unknown>[];error:string|null;duration:string}|null>(null);

 useEffect(()=>{let alive=true;async function recommend(){const supabase=createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return;const {data}=await supabase.from("learner_skill_mastery").select("mastery_score,evidence_count").eq("user_id",user.id);if(!alive)return;const items=data||[];const evidence=items.reduce((n,x)=>n+Number(x.evidence_count||0),0);const avg=items.length?items.reduce((n,x)=>n+Number(x.mastery_score||0),0)/items.length:0;if(evidence>=3&&avg>=80){setExpertEligible(true);setDifficulty("expert");setAdaptiveReason("Expert recommended from "+evidence+" graded evidence items (average mastery "+Math.round(avg)+"%).");}else{setExpertEligible(false);setDifficulty("foundation");setAdaptiveReason("Foundation recommended. "+evidence+" graded evidence item(s) recorded; expert mode unlocks as mastery evidence grows.");}}void recommend();return()=>{alive=false;};},[]);
 const selected=worlds.find(w=>w.code===world)!;
 const selectedConcept=concepts.find(c=>c.id===concept)!;
 const filtered=useMemo(()=>rows.filter(r=>(filter==="All"||r.status===filter)&&(cityFilter==="All"||r.city===cityFilter)&&r.amount>=Number(amountFloor||0)),[filter,cityFilter,amountFloor]);
 const challengeMissions = [
  {id:"relationship",code:"SQL-CH-001",type:"Data relationships",title:"Connect orders to customers",prompt:"Which relationship correctly connects every order to the customer who placed it?",options:[{v:"a",t:"orders.customer_id references customers.id"},{v:"b",t:"customers.id references orders.amount"},{v:"c",t:"orders.order_id references customers.name"}],correct:"a",hint:"Look for the foreign key on the many-side of a one-to-many relationship.",explain:"orders.customer_id is the foreign key that references the unique customers.id."},
  {id:"debugging",code:"SQL-CH-002",type:"Debugging mission",title:"Find the revenue inflation bug",prompt:"A report joins orders to order_items and then sums orders.order_total. An order with three line items is counted three times. What is the safest first correction?",options:[{v:"a",t:"Use DISTINCT on every selected column"},{v:"b",t:"Aggregate order_items to one row per order before joining, or sum line amounts at line grain"},{v:"c",t:"Remove the customer join"}],correct:"b",hint:"Identify the grain of each table. A one-to-many join changes the number of rows.",explain:"Aggregate at a consistent grain before summing order-level values, or calculate revenue from line-level amounts."},
  {id:"prediction",code:"SQL-CH-003",type:"Query prediction",title:"Predict the filtered result",prompt:"The orders table has 120 rows. A WHERE status = 'Shipped' filter matches 45 rows. How many rows should the query return before any joins or aggregation?",options:[{v:"a",t:"45 rows"},{v:"b",t:"75 rows"},{v:"c",t:"120 rows"}],correct:"a",hint:"A WHERE predicate keeps only rows that satisfy the condition.",explain:"The filter returns the 45 matching shipped orders; it does not group or multiply rows."}
 ];
 const activeChallenge=challengeMissions.find(x=>x.id===challengeId)!;
 const correct=answer===activeChallenge.correct;

 async function save(worldCode:World,activity:string,response:Record<string,unknown>) {
  setSaving(true);setNotice("");
  try {
   const supabase=createClient();
   const {data:{user},error:authError}=await supabase.auth.getUser();
   if(authError||!user){window.location.assign("/login");return;}
   const {error}=await supabase.from("learning_world_attempts").insert({user_id:user.id,world_code:worldCode,activity_code:activity,mode,difficulty,response,status:"submitted"});
   if(error)throw error;
   setCount(v=>v+1);setNotice("Evidence submitted to your learning record. Official mastery is pending evaluation.");
  } catch(e) {setNotice(e instanceof Error?e.message:"Could not save this attempt. Please try again.");}
  finally {setSaving(false);}
 }
 function submitChallenge(){if(!answer)return;setSubmitted(true);void save("challenge_arena","SQL-CH-001",{question:"Orders to customers relationship",answer,localFeedback:correct?"correct":"review"});}
 function runTwinSql(){
  const started=performance.now();
  const raw=twinSql.trim().replace(/;\s*$/,"");
  if(!/^select\s+/i.test(raw)||/\b(insert|update|delete|drop|alter|create|truncate|grant|revoke|copy|call|execute)\b/i.test(raw)){
   setTwinResult({columns:[],rows:[],error:"Only read-only SELECT statements are supported in this sandbox.",duration:"0 ms"});return;
  }
  const match=raw.match(/^select\s+(.+?)\s+from\s+(?:retail\.)?orders(?:\s+(?:as\s+)?o)?(?:\s+where\s+(.+?))?(?:\s+order\s+by\s+(\w+)(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d+))?$/i);
  if(!match){setTwinResult({columns:[],rows:[],error:"Supported syntax: SELECT columns FROM orders [WHERE conditions] [ORDER BY column ASC|DESC] [LIMIT n].",duration:"0 ms"});return;}
  const [,projection,where,sortColumn,sortDirection,limitText]=match;
  const allowed=["order_id","customer","city","status","amount"];
  const selected=projection.trim()==="*" ? allowed : projection.split(",").map(x=>(x.trim().split(/\s+as\s+/i)[0] ?? "").split(".").pop()?.trim() ?? "");
  if(selected.some(x=>!allowed.includes(x))){setTwinResult({columns:[],rows:[],error:"Unknown column. Available columns: "+allowed.join(", ")+".",duration:"0 ms"});return;}
  let result=[...rows];
  if(where){
   const clauses=where.split(/\s+and\s+/i);
   for(const clause of clauses){
    const condition=clause.trim().match(/^(?:o\.)?(order_id|customer|city|status|amount)\s*(=|!=|<>|>=|<=|>|<|like)\s*(?:'([^']*)'|"([^"]*)"|(\d+(?:\.\d+)?))$/i);
    if(!condition){setTwinResult({columns:[],rows:[],error:"Unsupported WHERE condition: "+clause+". Use AND with =, !=, <, >, <=, >= or LIKE.",duration:"0 ms"});return;}
    const [,column,operator,single,double,numeric]=condition;
    const expected=numeric!==undefined?Number(numeric):(single??double??"");
    result=result.filter(row=>{
     const actual=row[column as keyof typeof row];
     if(operator.toLowerCase()==="like")return String(actual).toLowerCase().includes(String(expected).replace(/%/g,"").toLowerCase());
     if(operator==="=")return String(actual).toLowerCase()===String(expected).toLowerCase();
     if(operator==="!="||operator==="<>")return String(actual).toLowerCase()!==String(expected).toLowerCase();
     if(operator===">")return Number(actual)>Number(expected);
     if(operator==="<")return Number(actual)<Number(expected);
     if(operator===">=")return Number(actual)>=Number(expected);
     return Number(actual)<=Number(expected);
    });
   }
  }
  if(sortColumn){if(!allowed.includes(sortColumn)){setTwinResult({columns:[],rows:[],error:"ORDER BY column is not available.",duration:"0 ms"});return;}result.sort((a,b)=>{const av=a[sortColumn as keyof typeof a],bv=b[sortColumn as keyof typeof b];const cmp=typeof av==="number"&&typeof bv==="number"?av-bv:String(av).localeCompare(String(bv));return sortDirection?.toLowerCase()==="desc"?-cmp:cmp;});}
  const limit=Math.min(100,Math.max(0,Number(limitText||100)));
  result=result.slice(0,limit);
  const output=result.map(row=>Object.fromEntries(selected.map(key=>[key,row[key as keyof typeof row]])));
  setTwinResult({columns:selected,rows:output,error:null,duration:(performance.now()-started).toFixed(2)+" ms"});
  void save("digital_twin_lab","SQL-QUERY-001",{query:raw,row_count:output.length,columns:selected,read_only:true});
 }
 function reviewIncidentSql(){
  const q=sqlQuery.toLowerCase().replace(/\s+/g," ");
  const checks=[
   {name:"Join uses the order key",ok:/join\s+order_items\s+\w*\s*on\s+\w+\.order_id\s*=\s*\w+\.order_id/.test(q),detail:"Join order_items to orders on order_id to preserve the business relationship."},
   {name:"Revenue is aggregated from line grain",ok:/sum\s*\(\s*\w+\.line_total\s*\)/.test(q),detail:"Sum line-level amounts rather than repeating an order-level total after a one-to-many join."},
   {name:"Cancelled and returned orders are excluded",ok:/status\s+not\s+in\s*\([^)]*cancelled[^)]*returned|status\s*<>\s*['"]cancelled['"]/.test(q)&&/returned/.test(q),detail:"Apply the agreed status exclusions before aggregating revenue."},
   {name:"Invoice posting date is bounded",ok:/invoice_posting_date/.test(q)&&/(>=|between)/.test(q)&&/(<|<=|between)/.test(q),detail:"Use the finance posting date and a bounded reporting period."},
   {name:"Aggregation grain is explicit",ok:/group\s+by\s+[^;]*order_id/.test(q),detail:"Declare the grain explicitly so each order is represented once in the result."}
  ];
  const passed=checks.filter(x=>x.ok).length;
  setSqlReview({passed,total:checks.length,checks});
  setNotice(passed===checks.length?"All static SQL checks passed. Submit the query with your incident handoff for administrator review.":"Static review found "+(checks.length-passed)+" issue(s). Use the review notes to revise your SQL.");
 }
 function submitTicket(){if(ticket.trim().length<30){setNotice("Please add at least 30 characters of investigation notes.");return;}if(sqlPlan.trim().length<20){setNotice("Add a SQL validation plan of at least 20 characters.");return;}if(!sqlReview||sqlReview.passed!==sqlReview.total){setNotice("Run the SQL static review and pass all checks before submitting.");return;}if(criteria.some(v=>!v)){setNotice("Complete all four acceptance criteria before submitting the handoff.");return;}void save("job_simulator","SQL-TICKET-001",{ticket:"REV-2041",diagnosis:ticket.trim(),sql_validation_plan:sqlPlan.trim(),sql_query:sqlQuery,sql_static_review:sqlReview,stakeholder_update:stakeholderUpdate,acceptance_criteria:{join_cardinality:criteria[0],status_exclusions:criteria[1],invoice_posting_date:criteria[2],ledger_reconciliation:criteria[3]},system:"retail_orders"});}

 return <main className="ambient zone-worlds min-h-screen text-[#F8F7FC]"><div className="pointer-events-none fixed inset-0 animated-grid opacity-60"/><div className="relative mx-auto max-w-[1500px] px-4 py-6 md:px-8 md:py-9">
  <a href="/" className="mb-7 inline-flex items-center gap-2 text-xs text-[#a99fbb] hover:text-white"><ArrowLeft size={14}/> Back to Academy dashboard</a>
  <div className="mb-8 flex flex-col justify-between gap-5 xl:flex-row xl:items-end"><div><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.22em] text-violet-300"><Sparkles size={13}/> RecruitUSS · Adaptive Learning Universe</div><h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">One platform. <span className="gradient-text">Four learning worlds.</span></h1><p className="mt-3 max-w-2xl text-sm leading-6 text-[#a99fbb]">One connected SQL journey: explore a concept, solve a challenge, operate a simulated system, then perform a real-world job mission.</p></div>
   <LearningOrb moduleCode="M06" className="h-40 w-40 shrink-0"/>
   <div className="glass flex flex-wrap items-center gap-3 rounded-2xl p-3"><label className="text-[10px] text-[#a99fbb]">Mode</label><select value={mode} onChange={e=>{setMode(e.target.value as Mode);setNotice("");}} className="rounded-lg border border-white/10 bg-[#211832] px-3 py-2 text-xs"><option value="independent">Independent · No AI</option><option value="mentor">Mentor · Hints after attempt</option><option value="assessment">Assessment · No hints</option></select><label className="ml-1 text-[10px] text-[#a99fbb]">Level</label><select value={difficulty} onChange={e=>setDifficulty(e.target.value)} className="rounded-lg border border-white/10 bg-[#211832] px-3 py-2 text-xs"><option value="foundation">Foundation</option><option value="expert" disabled={!expertEligible}>Expert{expertEligible?" · unlocked":" · locked until mastery evidence"}</option></select></div>
  </div>
  <div className="mb-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{worlds.map((w,i)=>{const Icon=w.icon;return <button key={w.code} onClick={()=>{setWorld(w.code);setNotice("");}} className={"motion-card rounded-2xl border p-4 text-left "+(world===w.code?"border-violet-300/40 bg-violet-500/10":"border-white/[.08] bg-[#151120]/85 hover:border-violet-300/20")}><div className="flex items-center justify-between"><span className="text-[10px] font-bold tracking-[.2em] text-violet-300">WORLD 0{i+1}</span><Icon size={19} className="text-violet-200"/></div><div className="mt-4 text-sm font-semibold">{w.name}</div><div className="mt-1 text-[10px] text-violet-200">{w.tag}</div><p className="mt-3 min-h-[42px] text-[11px] leading-5 text-[#9389a4]">{w.desc}</p><div className="mt-4 flex items-center justify-between border-t border-white/[.07] pt-3 text-[10px] text-[#9f95b0]"><span>SQL · Learning path</span>{world===w.code?<span className="text-violet-200">Selected</span>:<ChevronRight size={14}/>}</div></button>})}</div>
  <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]"><section className="glass min-w-0 rounded-[26px] p-5 md:p-7"><div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><div className="text-[10px] font-bold uppercase tracking-[.2em] text-violet-300">{selected.name}</div><h2 className="mt-2 text-xl font-semibold">{selected.tag}</h2></div><span className="rounded-full border border-emerald-300/15 bg-emerald-300/[.06] px-3 py-1.5 text-[10px] text-emerald-200">SQL Engineer journey</span></div>

  {world==="knowledge_universe"&&<div><div className="mb-5 flex items-center gap-2 text-xs text-[#a99fbb]"><GitBranch size={15} className="text-violet-300"/> Concept map · prerequisite navigation</div><div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(240px,.85fr)]"><div className="space-y-2">{concepts.map((c,i)=><button key={c.id} onClick={()=>setConcept(c.id)} className={"flex w-full items-center gap-3 rounded-xl border p-3 text-left "+(concept===c.id?"border-violet-300/40 bg-violet-500/10":"border-white/[.07] bg-white/[.02] hover:bg-white/[.04]")}><span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-500/15 text-[10px] font-bold text-violet-200">0{i+1}</span><span className="min-w-0 flex-1"><span className="block text-xs font-semibold">{c.name}</span><span className="mt-1 block text-[10px] text-[#857b98]">{c.group}</span></span><ChevronRight size={14}/></button>)}</div><div className="rounded-2xl border border-violet-300/15 bg-gradient-to-br from-violet-500/[.10] to-transparent p-5"><div className="text-[10px] font-bold uppercase tracking-[.18em] text-violet-300">Concept detail</div><h3 className="mt-3 text-lg font-semibold">{selectedConcept.name}</h3><p className="mt-3 text-xs leading-6 text-[#b6acc6]">{selectedConcept.detail}</p><div className="mt-6 border-t border-white/[.08] pt-4"><div className="text-[10px] text-[#857b98]">NEXT IN THE SQL PATH</div><div className="mt-1 text-xs font-semibold">{concepts[(concepts.findIndex(c=>c.id===concept)+1)%concepts.length].name}</div></div><button onClick={()=>setWorld("challenge_arena")} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-violet-500 px-4 py-2.5 text-xs font-semibold text-white">Go to challenge <ArrowRight size={14}/></button></div></div></div>}

  {world==="challenge_arena"&&<div><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2 text-xs text-[#a99fbb]"><Target size={15} className="text-fuchsia-300"/> Challenge Arena · SQL mission board</div><span className="text-[10px] text-violet-200">{challengeMissions.length} missions available</span></div>
   <div className="mb-4 grid gap-2 md:grid-cols-3">{challengeMissions.map((mission,index)=><button key={mission.id} onClick={()=>{setChallengeId(mission.id);setAnswer("");setSubmitted(false);setHint(false);setNotice("");}} className={"rounded-xl border p-3 text-left "+(challengeId===mission.id?"border-violet-300/40 bg-violet-500/10":"border-white/[.08] bg-white/[.02] hover:bg-white/[.04]")}><div className="text-[9px] font-bold tracking-wider text-violet-300">MISSION 0{index+1} · {mission.code}</div><div className="mt-2 text-xs font-semibold">{mission.title}</div><div className="mt-1 text-[10px] text-[#857b98]">{mission.type}</div></button>)}</div>
   <div className="rounded-2xl border border-white/[.08] bg-white/[.025] p-5"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-[10px] text-violet-300">{activeChallenge.code} · {activeChallenge.type}</span><span className="text-[10px] text-[#857b98]">{difficulty==="foundation"?"Foundation":"Expert"} · {mode==="assessment"?"No hints":mode==="mentor"?"Mentor hints":"Independent"}</span></div><h3 className="mt-3 text-base font-semibold">{activeChallenge.title}</h3><p className="mt-2 text-xs leading-6 text-[#b6acc6]">{activeChallenge.prompt}</p><div className="mt-4 space-y-2">{activeChallenge.options.map(o=><button key={o.v} disabled={submitted} onClick={()=>setAnswer(o.v)} className={"w-full rounded-xl border p-3 text-left text-xs disabled:opacity-60 "+(answer===o.v?"border-violet-300/40 bg-violet-500/10":"border-white/[.08] hover:bg-white/[.04]")}>{o.t}</button>)}</div>
   {mode==="mentor"&&!submitted&&Boolean(answer)&&<button onClick={()=>setHint(true)} className="mt-4 inline-flex items-center gap-2 text-[10px] text-violet-200"><Lightbulb size={13}/> Reveal a pre-authored hint</button>}{hint&&mode==="mentor"&&<p className="mt-3 rounded-lg bg-violet-500/[.08] p-3 text-[11px] leading-5 text-violet-100">Hint: {activeChallenge.hint}</p>}
   {submitted&&<div className={"mt-4 rounded-xl p-4 text-xs "+(correct?"bg-emerald-500/10 text-emerald-200":"bg-amber-500/10 text-amber-100")}>{mode==="assessment"?"Response submitted. Your answer will be reviewed; the answer key is not shown in assessment mode.":correct?"Correct. "+activeChallenge.explain:"Not quite. "+activeChallenge.explain} Official mastery is pending administrator evaluation.</div>}
   <button disabled={!answer||submitted||saving} onClick={()=>{setSubmitted(true);void save("challenge_arena",activeChallenge.code,{challenge:activeChallenge.title,answer,localFeedback:correct?"correct":"review",mode,difficulty});}} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-3 text-xs font-semibold disabled:opacity-40">{saving?"Submitting…":"Submit mission"} <Send size={13}/></button>
   </div></div>}

  {world==="digital_twin_lab"&&<div><div className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[#a99fbb]"><Database size={15} className="text-cyan-300"/> Retail operations · SQL query sandbox</div>
   <div className="overflow-hidden rounded-2xl border border-cyan-300/15"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[.08] bg-[#211832] px-4 py-3"><div className="flex items-center gap-2 text-xs font-semibold"><Terminal size={14} className="text-cyan-200"/> retail.orders</div><span className="text-[10px] text-[#857b98]">5 sample records · SELECT-only sandbox</span></div>
    <div className="p-4"><div className="mb-2 flex items-center justify-between"><label className="text-[10px] font-semibold text-cyan-100">SQL editor</label><span className="text-[9px] text-[#857b98]">Supported: SELECT · WHERE · AND · ORDER BY · LIMIT</span></div><textarea spellCheck={false} value={twinSql} onChange={e=>setTwinSql(e.target.value)} rows={7} className="w-full rounded-xl border border-cyan-300/10 bg-[#090d14] p-4 font-mono text-[11px] leading-6 text-cyan-50 outline-none focus:border-cyan-300/40"/><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><span className="text-[9px] text-[#857b98]">Read-only execution against an isolated in-memory dataset. No production connection.</span><button disabled={saving} onClick={runTwinSql} className="inline-flex items-center gap-2 rounded-lg bg-cyan-400/15 px-4 py-2.5 text-[10px] font-semibold text-cyan-100 disabled:opacity-40"><Play size={12}/> Run SQL</button></div>
    {twinResult&&<div className="mt-4 rounded-xl border border-white/[.08] bg-black/20 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-semibold">Query results</span><span className="text-[9px] text-[#857b98]">{twinResult.error?"Execution blocked":twinResult.rows.length+" row(s) · "+twinResult.duration}</span></div>{twinResult.error?<p className="mt-3 text-xs text-rose-200">{twinResult.error}</p>:<div className="mt-3 overflow-x-auto"><table className="w-full min-w-[420px] text-left text-[10px]"><thead><tr>{twinResult.columns.map(col=><th key={col} className="border-b border-white/[.08] px-3 py-2 text-cyan-200">{col}</th>)}</tr></thead><tbody>{twinResult.rows.map((row,i)=><tr key={i} className="border-b border-white/[.04]">{twinResult.columns.map(col=><td key={col} className="px-3 py-2 text-[#cfc5dc]">{String(row[col]??"NULL")}</td>)}</tr>)}</tbody></table></div>}</div>}
   </div></div><div className="mt-4 rounded-xl border border-cyan-300/10 bg-cyan-500/[.05] p-4"><div className="text-xs font-semibold text-cyan-100">Safe SQL practice</div><p className="mt-2 text-[11px] leading-5 text-[#9d92b0]">Try filtering Bengaluru orders, sorting by amount, or limiting the result. Unsupported syntax and all write/DDL statements are rejected. This is a deliberately small SQL teaching interpreter, not PostgreSQL.</p></div></div>}


    {world==="job_simulator"&&<div>
   <div className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[#a99fbb]"><BriefcaseBusiness size={15} className="text-amber-300"/> Company simulation · Retail analytics engineering team</div>
   <div className="overflow-hidden rounded-2xl border border-amber-300/15">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[.08] bg-amber-500/[.06] p-4"><div><div className="text-[10px] font-bold tracking-[.18em] text-amber-200">TICKET REV-2041 · SPRINT 18</div><h3 className="mt-1 text-sm font-semibold">Monthly revenue report is overstated</h3></div><span className="rounded-full bg-amber-400/10 px-3 py-1 text-[10px] text-amber-200">Priority · High</span></div>
    <div className="grid gap-4 p-5 md:grid-cols-2"><div><div className="text-[10px] font-bold uppercase tracking-[.16em] text-[#857b98]">Stakeholder request</div><p className="mt-2 text-xs leading-6 text-[#b6acc6]">Finance reports the monthly revenue dashboard is 18% higher than the finance ledger. Investigate likely causes and propose a SQL validation plan before changing production logic.</p><div className="mt-4 rounded-xl border border-white/[.07] p-4"><div className="text-[10px] font-bold uppercase tracking-[.16em] text-[#857b98]">Definition of done</div><p className="mt-2 text-[11px] leading-5 text-[#b6acc6]">Provide reproducible checks, identify the correct aggregation grain and explain how Finance can validate the corrected result.</p></div></div>
     <div className="rounded-xl bg-white/[.025] p-4"><div className="text-[10px] font-bold uppercase tracking-[.16em] text-[#857b98]">Evidence provided</div><ul className="mt-3 space-y-2 text-[11px] leading-5 text-[#b6acc6]"><li>• Report aggregates order line amounts.</li><li>• Returned and cancelled orders may be included.</li><li>• One order can contain multiple line items.</li><li>• Finance ledger is grouped by invoice posting date.</li></ul><div className="mt-4 border-t border-white/[.07] pt-3 text-[10px] text-amber-100">Environment: retail_warehouse · Read-only investigation</div></div></div>
    <div className="border-t border-white/[.07] p-5"><div className="text-xs font-semibold">1. Acceptance criteria checklist</div><p className="mt-1 text-[10px] text-[#857b98]">Mark each validation you have addressed in your proposed solution.</p><div className="mt-3 grid gap-2 md:grid-cols-2">{["Check join cardinality and prevent order-level revenue duplication","Exclude returned and cancelled orders using agreed business rules","Reconcile invoice posting date with the finance reporting period","Reconcile the final aggregate to the finance ledger and document variance"].map((label,i)=><label key={i} className="flex items-start gap-3 rounded-xl border border-white/[.07] bg-white/[.02] p-3 text-[11px] leading-5 text-[#c8bdd8]"><input type="checkbox" checked={criteria[i]} onChange={e=>setCriteria(prev=>prev.map((v,j)=>j===i?e.target.checked:v))} className="mt-1 accent-violet-400"/>{label}</label>)}</div>
     <label className="mt-5 block text-xs font-semibold">2. SQL validation plan<textarea value={sqlPlan} onChange={e=>setSqlPlan(e.target.value)} rows={5} placeholder="Describe the SQL checks you would run. Include the table grain, join keys, status predicates, posting-date filter and reconciliation query..." className="mt-3 w-full rounded-xl border border-white/10 bg-black/20 p-4 text-xs leading-6 outline-none focus:border-amber-300/40"/></label>
     <div className="mt-6 rounded-xl border border-cyan-300/15 bg-cyan-500/[.035] p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><div className="text-xs font-semibold text-cyan-100">3. SQL incident workbench</div><p className="mt-1 text-[10px] text-[#8f9eaa]">Edit the query, then run deterministic static checks against the ticket requirements.</p></div><span className="rounded-full bg-cyan-300/10 px-2.5 py-1 text-[9px] text-cyan-100">Read-only · no live DB</span></div><textarea spellCheck={false} value={sqlQuery} onChange={e=>{setSqlQuery(e.target.value);setSqlReview(null);}} rows={10} className="mt-4 w-full rounded-xl border border-cyan-300/10 bg-[#090d14] p-4 font-mono text-[11px] leading-6 text-cyan-50 outline-none focus:border-cyan-300/40" /><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><span className="text-[10px] text-[#857b98]">5 required checks · query text is not executed</span><button onClick={reviewIncidentSql} className="rounded-lg bg-cyan-400/15 px-4 py-2.5 text-[10px] font-semibold text-cyan-100">Run static SQL review</button></div>{sqlReview&&<div className="mt-4 rounded-xl border border-white/[.07] bg-black/20 p-4"><div className="flex items-center justify-between"><span className="text-xs font-semibold">Code review result</span><span className={sqlReview.passed===sqlReview.total?"text-[11px] text-emerald-200":"text-[11px] text-amber-200"}>{sqlReview.passed}/{sqlReview.total} checks passed</span></div><div className="mt-3 space-y-3">{sqlReview.checks.map((item,i)=><div key={i} className="flex items-start gap-2 text-[10px]"><span className={item.ok?"text-emerald-300":"text-amber-300"}>{item.ok?"✓":"!"}</span><div><div className="font-semibold text-[#d8d0e2]">{item.name}</div><p className="mt-1 leading-5 text-[#857b98]">{item.detail}</p></div></div>)}</div><p className="mt-3 border-t border-white/[.07] pt-3 text-[9px] leading-5 text-[#857b98]">This checks required SQL patterns, not syntax validity, query plans, data correctness or runtime performance. A human reviewer still evaluates the complete submission.</p></div>}</div>
     <label className="mt-5 block text-xs font-semibold">4. Investigation notes and proposed fix<textarea value={ticket} onChange={e=>setTicket(e.target.value)} rows={5} placeholder="Explain your suspected root cause, how you would isolate the 18% variance, the fix you recommend and any production safeguards..." className="mt-3 w-full rounded-xl border border-white/10 bg-black/20 p-4 text-xs leading-6 outline-none focus:border-amber-300/40"/></label>
     <label className="mt-5 block text-xs font-semibold">5. Stakeholder update<select value={stakeholderUpdate} onChange={e=>setStakeholderUpdate(e.target.value)} className="mt-2 block w-full rounded-lg border border-white/10 bg-[#211832] px-3 py-3 text-[11px]"><option value="confirm_dates">Ask Finance to confirm invoice posting-date rules</option><option value="confirm_status">Ask Finance to confirm excluded order statuses</option><option value="share_variance">Share quantified variance and request ledger sample</option><option value="ready_for_review">Send validation evidence for Finance review</option></select></label>
     <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-4"><span className="text-[10px] text-[#857b98]">{criteria.filter(Boolean).length}/4 criteria · {sqlReview?sqlReview.passed+"/5 SQL checks":"SQL review pending"} · {ticket.trim().length} diagnosis characters</span><button onClick={submitTicket} disabled={saving||ticket.trim().length<30||sqlPlan.trim().length<20||!sqlReview||sqlReview.passed!==sqlReview.total||criteria.some(v=>!v)} className="inline-flex items-center gap-2 rounded-xl bg-amber-500/15 px-4 py-3 text-xs font-semibold text-amber-100 disabled:opacity-40">{saving?"Submitting handoff…":"Submit engineering handoff"} <Send size={13}/></button></div>
    </div></div></div>}
  {notice&&<div role="status" className="mt-5 rounded-xl border border-violet-300/15 bg-violet-500/[.07] p-3 text-[11px] leading-5 text-violet-100">{notice}</div>}
  </section>
  <aside className="space-y-4"><div className="glass rounded-2xl p-5"><div className="flex items-center gap-2 text-xs font-semibold"><Workflow size={15} className="text-violet-300"/> Connected learning journey</div><div className="mt-4 space-y-3">{worlds.map((w,i)=>{const Icon=w.icon;return <button key={w.code} onClick={()=>setWorld(w.code)} className="flex w-full items-center gap-3 text-left"><span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-500/10 text-violet-200"><Icon size={15}/></span><span className="min-w-0 flex-1"><span className="block text-[11px] font-semibold">{w.name}</span><span className="block text-[9px] text-[#857b98]">{w.verb}</span></span>{world===w.code?<Check size={14} className="text-emerald-300"/>:<ChevronRight size={13}/>}</button>})}</div></div>
   <div className="glass rounded-2xl p-5"><div className="flex items-center gap-2 text-xs font-semibold"><ShieldCheck size={15} className="text-emerald-300"/> Assessment integrity</div><p className="mt-3 text-[11px] leading-5 text-[#948aa5]">Assessment mode disables hints. Submitted work is stored as evidence; official mastery is awarded only after trusted evaluation.</p><div className="mt-4 flex items-center gap-2 text-[10px] text-emerald-200"><LockKeyhole size={12}/> No answer keys exposed in learner UI</div></div>
   <div className="glass rounded-2xl p-5"><div className="flex items-center gap-2 text-xs font-semibold"><Award size={15} className="text-violet-300"/> Evidence submitted</div><div className="mt-3 text-2xl font-semibold">{count}</div><p className="mt-1 text-[10px] text-[#857b98]">Attempts in this session</p></div>
   <button onClick={()=>{setAnswer("");setSubmitted(false);setHint(false);setChallengeId("relationship");setTicket("");setSqlPlan("");setSqlQuery("SELECT o.order_id, SUM(oi.line_total) AS revenue\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.status NOT IN ('cancelled', 'returned')\n  AND o.invoice_posting_date >= DATE '2026-01-01'\n  AND o.invoice_posting_date < DATE '2026-02-01'\nGROUP BY o.order_id;");setSqlReview(null);setStakeholderUpdate("confirm_dates");setCriteria([false,false,false,false]);setRan(false);setFilter("All");setCityFilter("All");setAmountFloor("0");setPredictedRows("");setNotice("");}} className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/[.08] px-4 py-3 text-[10px] text-[#a99fbb] hover:bg-white/[.04]"><RefreshCw size={13}/> Reset this session</button>
  </aside></div>
  <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-5 text-[10px] text-[#756b85]"><span>RecruitUSS Adaptive Learning Universe · SQL Engineer pathway</span><span>Learn deeply · Build intelligently · Engineer the future</span></div>
 </div></main>;
}
