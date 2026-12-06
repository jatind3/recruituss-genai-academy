"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Award, BriefcaseBusiness, Check, ChevronRight, Database, GitBranch, Globe2, Lightbulb, LockKeyhole, Play, RefreshCw, Send, ShieldCheck, Sparkles, Target, Terminal, Workflow } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import LearningOrb from "../learn/learning-orb";
import { PageHeader } from "@/components/ui";
import { submitWorldChallenge } from "./actions";

type World = "knowledge_universe" | "challenge_arena" | "digital_twin_lab" | "job_simulator";
type Mode = "independent" | "mentor" | "assessment";
declare global {
 interface Window { initSqlJs?: (options?: Record<string, unknown>) => Promise<any>; }
}
async function loadWorldSqlRuntime() {
 const src="https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-wasm.js";
 await new Promise<void>((resolve,reject)=>{
  const existing=document.querySelector('script[data-world-sql="true"]') as HTMLScriptElement|null;
  if(existing?.dataset.loaded==="true")return resolve();
  if(existing){existing.addEventListener("load",()=>resolve(),{once:true});existing.addEventListener("error",()=>reject(new Error("SQL runtime could not be loaded.")),{once:true});return;}
  const script=document.createElement("script");script.src=src;script.async=true;script.dataset.worldSql="true";
  script.onload=()=>{script.dataset.loaded="true";resolve();};script.onerror=()=>reject(new Error("Could not load the SQL runtime. Check your network connection."));
  document.head.appendChild(script);
 });
}
const worlds = [
 {code:"knowledge_universe" as World,name:"Knowledge Universe",tag:"Explore the connections",desc:"Navigate SQL concepts and their prerequisites.",icon:Globe2,verb:"Explore"},
 {code:"challenge_arena" as World,name:"Challenge Arena",tag:"Prove what you know",desc:"Solve prediction, debugging and reasoning challenges.",icon:Target,verb:"Solve"},
 {code:"digital_twin_lab" as World,name:"Digital Twin Laboratory",tag:"Experiment without risk",desc:"Operate a simulated retail database and inspect results.",icon:Database,verb:"Experiment"},
 {code:"job_simulator" as World,name:"Job Simulator",tag:"Work like an engineer",desc:"Investigate a company ticket and submit a professional handoff.",icon:BriefcaseBusiness,verb:"Perform"}
];
const concepts = [
 {id:"tables",name:"Tables & rows",detail:"A relational table represents one entity or event at a defined grain. Rows are records; columns are attributes. Always identify what one row represents before joining or aggregating.",group:"Foundations",prerequisite:"None",outcome:"Identify table grain and select the correct columns."},
 {id:"types",name:"Data types & NULL",detail:"SQL types determine valid operations and comparisons. NULL represents an unknown or missing value; use IS NULL, COALESCE and three-valued logic deliberately.",group:"Foundations",prerequisite:"Tables & rows",outcome:"Handle missing values and type-safe predicates."},
 {id:"keys",name:"Primary & foreign keys",detail:"A primary key uniquely identifies a row. A foreign key references a candidate key in another table and expresses a relationship.",group:"Relationships",prerequisite:"Tables & rows",outcome:"Trace parent-child relationships without guessing."},
 {id:"joins",name:"JOINs & cardinality",detail:"INNER JOIN keeps matching rows; LEFT JOIN preserves every left-side row. One-to-many joins multiply rows, so validate cardinality before summing measures.",group:"Relationships",prerequisite:"Primary & foreign keys",outcome:"Choose the correct join and protect metric grain."},
 {id:"aggregation",name:"Aggregation & GROUP BY",detail:"GROUP BY changes the result grain. COUNT, SUM, AVG, MIN and MAX summarize groups. Every selected non-aggregate expression must be grouped or functionally dependent.",group:"Analysis",prerequisite:"JOINs & cardinality",outcome:"Build accurate summaries at an explicit grain."},
 {id:"subqueries",name:"Subqueries & CTEs",detail:"Subqueries and common table expressions decompose complex transformations into named, testable steps. They improve readability and help isolate intermediate grains.",group:"Analysis",prerequisite:"Aggregation & GROUP BY",outcome:"Structure multi-step SQL transformations."},
 {id:"windows",name:"Window functions",detail:"Window functions calculate across related rows without collapsing the result set. PARTITION BY defines groups; ORDER BY defines sequence; frames define the rows included.",group:"Advanced SQL",prerequisite:"Aggregation & GROUP BY",outcome:"Rank, compare and calculate running metrics."},
 {id:"performance",name:"Query plans & performance",detail:"Indexes, predicate selectivity, join order, data volume and execution plans affect query cost. Measure before optimizing and verify that the plan matches the access pattern.",group:"Advanced SQL",prerequisite:"Subqueries & CTEs; Window functions",outcome:"Diagnose slow queries with evidence."}
];
const rows = [
 {id:1001,customer:"Aarav",city:"Bengaluru",status:"Shipped",amount:12500},
 {id:1002,customer:"Meera",city:"Mumbai",status:"Pending",amount:8400},
 {id:1003,customer:"Kabir",city:"Bengaluru",status:"Shipped",amount:21900},
 {id:1004,customer:"Isha",city:"Pune",status:"Returned",amount:5600},
 {id:1005,customer:"Rohan",city:"Mumbai",status:"Pending",amount:17300},
 {id:1006,customer:"Aarav",city:"Bengaluru",status:"Shipped",amount:9800},
 {id:1007,customer:"Meera",city:"Mumbai",status:"Shipped",amount:14600},
 {id:1008,customer:"Kabir",city:"Bengaluru",status:"Cancelled",amount:3200}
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
 const [challengeFeedback,setChallengeFeedback]=useState<{correct:boolean;explanation:string}|null>(null);
 const [hint,setHint]=useState(false);
 const [filter,setFilter]=useState("All");
 const [cityFilter,setCityFilter]=useState("All");
 const [amountFloor,setAmountFloor]=useState("0");
 const [ran,setRan]=useState(false);
 const [ticket,setTicket]=useState("");
 const [sqlPlan,setSqlPlan]=useState("");
 const [sqlQuery,setSqlQuery]=useState("SELECT o.order_id, SUM(oi.line_total) AS revenue\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.status NOT IN ('cancelled', 'returned')\n  AND o.invoice_posting_date >= DATE '2026-01-01'\n  AND o.invoice_posting_date < DATE '2026-02-01'\nGROUP BY o.order_id;");
 const [sqlReview,setSqlReview]=useState<{passed:number;total:number;checks:{name:string;ok:boolean;detail:string}[]}|null>(null);
 const [stakeholderUpdate,setStakeholderUpdate]=useState("confirm_dates");
 const [criteria,setCriteria]=useState([false,false,false,false]);
 const [notice,setNotice]=useState("");
 const [saving,setSaving]=useState(false);
 const [recentAttempts,setRecentAttempts]=useState<{id:string;world_code:string;activity_code:string;mode:string;difficulty:string;status:string;score:number|null;max_score:number|null;feedback:string|null;submitted_at:string}[]>([]);
 const [adaptiveReason,setAdaptiveReason]=useState("Foundation is the default until reviewed evidence is available.");
 const [twinSql,setTwinSql]=useState("SELECT o.order_id, c.customer_name AS customer, c.city, o.status, o.amount\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nWHERE o.status = 'Shipped' AND o.amount >= 10000\nORDER BY o.amount DESC\nLIMIT 10;");
 const [twinResult,setTwinResult]=useState<{columns:string[];rows:Record<string,unknown>[];error:string|null;duration:string}|null>(null);
 const [sqlRunning,setSqlRunning]=useState(false);
 const [sqlRuntimeReady,setSqlRuntimeReady]=useState(false);
 const twinDbRef=useRef<any>(null);

 useEffect(()=>{let alive=true;async function loadLearnerEvidence(){const supabase=createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return;const [masteryResult,attemptResult]=await Promise.all([supabase.from("learner_skill_mastery").select("mastery_score,evidence_count").eq("user_id",user.id),supabase.from("learning_world_attempts").select("id,world_code,activity_code,mode,difficulty,status,score,max_score,feedback,submitted_at").eq("user_id",user.id).order("submitted_at",{ascending:false}).limit(8)]);if(!alive)return;const items=masteryResult.data||[];const evidence=items.reduce((n,x)=>n+Number(x.evidence_count||0),0);const avg=items.length?items.reduce((n,x)=>n+Number(x.mastery_score||0),0)/items.length:0;if(evidence>=3&&avg>=80){setExpertEligible(true);setDifficulty("expert");setAdaptiveReason("Expert recommended from "+evidence+" graded evidence items (average mastery "+Math.round(avg)+"%).");}else{setExpertEligible(false);setDifficulty("foundation");setAdaptiveReason("Foundation recommended. "+evidence+" graded evidence item(s) recorded; expert mode unlocks as mastery evidence grows.");}setRecentAttempts(attemptResult.data||[]);}void loadLearnerEvidence();return()=>{alive=false;};},[]);
 const selected=worlds.find(w=>w.code===world)!;
 const selectedConcept=concepts.find(c=>c.id===concept)!;
 const filtered=useMemo(()=>rows.filter(r=>(filter==="All"||r.status===filter)&&(cityFilter==="All"||r.city===cityFilter)&&r.amount>=Number(amountFloor||0)),[filter,cityFilter,amountFloor]);
 const challengeMissions = [
  {id:"relationship",code:"SQL-CH-001",type:"Data relationships",title:"Connect orders to customers",prompt:"Which relationship correctly connects every order to the customer who placed it?",options:[{v:"a",t:"orders.customer_id references customers.id"},{v:"b",t:"customers.id references orders.amount"},{v:"c",t:"orders.order_id references customers.name"}],hint:"Look for the foreign key on the many-side of a one-to-many relationship."},
  {id:"debugging",code:"SQL-CH-002",type:"Debugging mission",title:"Find the revenue inflation bug",prompt:"A report joins orders to order_items and then sums orders.order_total. An order with three line items is counted three times. What is the safest first correction?",options:[{v:"a",t:"Use DISTINCT on every selected column"},{v:"b",t:"Aggregate order_items to one row per order before joining, or sum line amounts at line grain"},{v:"c",t:"Remove the customer join"}],hint:"Identify the grain of each table. A one-to-many join changes the number of rows."},
  {id:"prediction",code:"SQL-CH-003",type:"Query prediction",title:"Predict the filtered result",prompt:"The orders table has 120 rows. A WHERE status = 'Shipped' filter matches 45 rows. How many rows should the query return before any joins or aggregation?",options:[{v:"a",t:"45 rows"},{v:"b",t:"75 rows"},{v:"c",t:"120 rows"}],hint:"A WHERE predicate keeps only rows that satisfy the condition."},
  {id:"aggregation",code:"SQL-CH-004",type:"Aggregation mission",title:"Choose the correct revenue grain",prompt:"You need monthly revenue by city. orders has one row per order; order_items has one row per purchased line. Which measure should you aggregate after joining?",options:[{v:"a",t:"SUM(orders.order_total) after joining every line"},{v:"b",t:"SUM(order_items.line_total), grouped by month and city"},{v:"c",t:"COUNT(DISTINCT orders.customer_id) as revenue"}],hint:"Revenue is represented at the order-line grain in this dataset."},
  {id:"window",code:"SQL-CH-005",type:"Window function",title:"Rank customers by spend",prompt:"You need the top three customers by lifetime spend, while retaining each customer's spend total. Which SQL pattern fits best?",options:[{v:"a",t:"ROW_NUMBER() OVER (ORDER BY total_spend DESC) after aggregating by customer"},{v:"b",t:"GROUP BY every order column"},{v:"c",t:"LIMIT 3 before calculating spend"}],hint:"First calculate one row per customer, then rank those customer rows."},
  {id:"nulls",code:"SQL-CH-006",type:"Data quality",title:"Handle missing values safely",prompt:"A customer table contains NULL values in email. Which predicate correctly finds rows with no email?",options:[{v:"a",t:"email = NULL"},{v:"b",t:"email IS NULL"},{v:"c",t:"email == 'NULL'"}],hint:"NULL is not equal to any value, including itself."}
 ];
 const activeChallenge=challengeMissions.find(x=>x.id===challengeId)!;


 async function save(worldCode:World,activity:string,response:Record<string,unknown>) {
  setSaving(true);setNotice("");
  try {
   const supabase=createClient();
   const {data:{user},error:authError}=await supabase.auth.getUser();
   if(authError||!user){window.location.assign("/login");return;}
   const {data:saved,error}=await supabase.from("learning_world_attempts").insert({user_id:user.id,world_code:worldCode,activity_code:activity,mode,difficulty,response,status:"submitted"}).select("id,world_code,activity_code,mode,difficulty,status,score,max_score,feedback,submitted_at").single();
   if(error)throw error;
   if(saved)setRecentAttempts(previous=>[saved,...previous].slice(0,8));
   setNotice("Evidence submitted to your learning record. Official mastery is pending evaluation.");
  } catch(e) {setNotice(e instanceof Error?e.message:"Could not save this attempt. Please try again.");}
  finally {setSaving(false);}
 }
 async function submitChallenge(){
  if(!answer||submitted||saving)return;
  setSaving(true);setNotice("");
  try{
   const result=await submitWorldChallenge({activityCode:activeChallenge.code,selectedOption:answer,mode,difficulty:difficulty as "foundation"|"expert"});
   setSubmitted(true);
   setChallengeFeedback(result.feedback);
   setRecentAttempts(previous=>[result.attempt,...previous].slice(0,8));
   setNotice("Challenge evidence saved. Official mastery is pending administrator evaluation.");
  }catch(error){setNotice(error instanceof Error?error.message:"Could not submit this challenge.");}
  finally{setSaving(false);}
 }
 async function runTwinSql(){
  if(sqlRunning)return;
  setSqlRunning(true);
  const started=performance.now();
  const raw=twinSql.trim();
  const normalized=raw.replace(/--[^\n]*/g,"").trim();
  const statements=normalized.split(";").map(x=>x.trim()).filter(Boolean);
  const forbidden=/\b(insert|update|delete|drop|alter|create|truncate|grant|revoke|copy|call|execute|attach|detach|pragma|vacuum|replace|reindex|trigger|transaction|begin|commit|rollback)\b/i;
  if(statements.length!==1||!/^\s*(select|with)\b/i.test(normalized)||forbidden.test(normalized)){
   setTwinResult({columns:[],rows:[],error:"Only one read-only SELECT or WITH…SELECT statement is allowed. Write, DDL and database-control statements are blocked.",duration:"0 ms"});
   setSqlRunning(false);return;
  }
  try{
   if(!twinDbRef.current){
    if(!window.initSqlJs)await loadWorldSqlRuntime();
    if(!window.initSqlJs)throw new Error("SQLite runtime did not initialize.");
    const SQL=await window.initSqlJs({locateFile:(file:string)=>"https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/"+file});
    const db=new SQL.Database();
    const setup=[
     "PRAGMA foreign_keys = ON;",
     "CREATE TABLE customers(id INTEGER PRIMARY KEY, customer_name TEXT NOT NULL, city TEXT NOT NULL);",
     "INSERT INTO customers VALUES (1,'Aarav','Bengaluru'),(2,'Meera','Mumbai'),(3,'Kabir','Bengaluru'),(4,'Isha','Pune'),(5,'Rohan','Mumbai');",
     "CREATE TABLE orders(order_id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id), status TEXT NOT NULL, amount REAL NOT NULL, order_date TEXT NOT NULL);",
     "INSERT INTO orders VALUES (1001,1,'Shipped',12500,'2026-01-05'),(1002,2,'Pending',8400,'2026-01-08'),(1003,3,'Shipped',21900,'2026-01-12'),(1004,4,'Returned',5600,'2026-01-15'),(1005,5,'Pending',17300,'2026-01-19'),(1006,1,'Shipped',9800,'2026-02-02'),(1007,2,'Shipped',14600,'2026-02-11'),(1008,3,'Cancelled',3200,'2026-02-14');",
     "CREATE TABLE order_items(item_id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(order_id), product TEXT NOT NULL, quantity INTEGER NOT NULL, unit_price REAL NOT NULL, line_total REAL NOT NULL);",
     "INSERT INTO order_items VALUES (1,1001,'Keyboard',1,4500,4500),(2,1001,'Mouse',2,4000,8000),(3,1002,'Monitor',1,8400,8400),(4,1003,'Laptop',1,21900,21900),(5,1004,'Headset',1,5600,5600),(6,1005,'Dock',1,17300,17300),(7,1006,'Keyboard',2,4900,9800),(8,1007,'Monitor',1,14600,14600),(9,1008,'Cable',2,1600,3200);",
     "CREATE INDEX idx_orders_customer ON orders(customer_id);",
     "CREATE INDEX idx_order_items_order ON order_items(order_id);"
    ].join("\n");
    db.exec(setup);
    twinDbRef.current=db;
    setSqlRuntimeReady(true);
   }
   const result=twinDbRef.current.exec(raw);
   const first=result[0];
   const output=first?first.values.map((values:unknown[])=>Object.fromEntries(first.columns.map((column:string,index:number)=>[column,values[index]]))):[];
   const columns=first?.columns||[];
   setTwinResult({columns,rows:output,error:null,duration:(performance.now()-started).toFixed(2)+" ms"});
   setRan(true);
   void save("digital_twin_lab","SQL-QUERY-001",{query:raw,row_count:output.length,columns,read_only:true});
  }catch(error){
   setTwinResult({columns:[],rows:[],error:error instanceof Error?error.message:"SQL execution failed.",duration:(performance.now()-started).toFixed(2)+" ms"});
  }finally{setSqlRunning(false);}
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
  <div className="mb-8 flex flex-col justify-between gap-5 xl:flex-row xl:items-end"><div><PageHeader className="worlds-page-header" eyebrow={<span className="inline-flex items-center gap-2"><Sparkles size={13}/> RecruitUSS · Adaptive Learning Universe</span>} title={<>One platform. <span className="gradient-text">Four learning worlds.</span></>} description="One connected engineering journey: explore a concept, solve a challenge, operate a simulated system, then perform a real-world job mission." actions={<a href="/worlds/workspace" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-violet-300/25 bg-violet-500/10 px-4 py-3 text-xs font-semibold text-violet-700 transition hover:bg-violet-500/20"><span>Enter Nexora company workspace</span><ArrowRight size={14}/></a>} /></div>
   <LearningOrb moduleCode="M06" className="h-40 w-40 shrink-0"/>
   <div className="glass flex flex-wrap items-center gap-3 rounded-2xl p-3"><label htmlFor="world-mode" className="text-[11px] text-[#a99fbb]">Mode</label><select id="world-mode" value={mode} onChange={e=>{setMode(e.target.value as Mode);setNotice("");}} className="rounded-lg border border-white/10 bg-[#211832] px-3 py-2 text-xs"><option value="independent">Independent · No AI</option><option value="mentor">Mentor · Hints after attempt</option><option value="assessment">Assessment · No hints</option></select><label htmlFor="world-level" className="ml-1 text-[11px] text-[#a99fbb]">Level</label><select id="world-level" value={difficulty} onChange={e=>setDifficulty(e.target.value)} className="rounded-lg border border-white/10 bg-[#211832] px-3 py-2 text-xs"><option value="foundation">Foundation</option><option value="expert" disabled={!expertEligible}>Expert{expertEligible?" · unlocked":" · locked until mastery evidence"}</option></select><span title={adaptiveReason} className="hidden max-w-[220px] text-[11px] leading-4 text-[#857b98] lg:inline">{adaptiveReason}</span></div>
  </div>
  <div className="mb-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{worlds.map((w,i)=>{const Icon=w.icon;return <button key={w.code} onClick={()=>{setWorld(w.code);setNotice("");}} className={"motion-card rounded-2xl border p-4 text-left "+(world===w.code?"border-violet-300/40 bg-violet-500/10":"border-white/[.08] bg-[#151120]/85 hover:border-violet-300/20")}><div className="flex items-center justify-between"><span className="text-[11px] font-bold tracking-[.2em] text-violet-300">WORLD 0{i+1}</span><Icon size={19} className="text-violet-200"/></div><div className="mt-4 text-sm font-semibold">{w.name}</div><div className="mt-1 text-[11px] text-violet-200">{w.tag}</div><p className="mt-3 min-h-[42px] text-[11px] leading-5 text-[#9389a4]">{w.desc}</p><div className="mt-4 flex items-center justify-between border-t border-white/[.07] pt-3 text-[11px] text-[#9f95b0]"><span>SQL · Learning path</span>{world===w.code?<span className="text-violet-200">Selected</span>:<ChevronRight size={14}/>}</div></button>})}</div>
  <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]"><section className="glass min-w-0 rounded-[26px] p-5 md:p-7"><div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><div className="text-[11px] font-bold uppercase tracking-[.2em] text-violet-300">{selected.name}</div><h2 className="mt-2 text-xl font-semibold">{selected.tag}</h2></div><span className="rounded-full border border-emerald-300/15 bg-emerald-300/[.06] px-3 py-1.5 text-[11px] text-emerald-200">SQL Engineer journey</span></div>

  {world==="knowledge_universe"&&<div><div className="mb-5 flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2 text-xs text-[#a99fbb]"><GitBranch size={15} className="text-violet-300"/> Concept map · prerequisite navigation</div><span className="rounded-full bg-violet-500/10 px-3 py-1.5 text-[11px] text-violet-200">{concepts.length} connected concepts · SQL foundations</span></div><div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(240px,.85fr)]"><div className="space-y-2">{concepts.map((c,i)=><button key={c.id} onClick={()=>setConcept(c.id)} aria-pressed={concept===c.id} className={"relative flex w-full items-center gap-3 rounded-xl border p-3 text-left transition "+(concept===c.id?"border-violet-300/40 bg-violet-500/10":"border-white/[.07] bg-white/[.02] hover:bg-white/[.04]")}><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-violet-500/15 text-[11px] font-bold text-violet-200">{String(i+1).padStart(2,"0")}</span><span className="min-w-0 flex-1"><span className="block text-xs font-semibold">{c.name}</span><span className="mt-1 block text-[11px] text-[#857b98]">{c.group} · Prereq: {c.prerequisite}</span></span><ChevronRight size={14}/></button>)}</div><div className="rounded-2xl border border-violet-300/15 bg-gradient-to-br from-violet-500/[.10] to-transparent p-5"><div className="text-[11px] font-bold uppercase tracking-[.18em] text-violet-300">Concept detail</div><h3 className="mt-3 text-lg font-semibold">{selectedConcept.name}</h3><p className="mt-3 text-xs leading-6 text-[#b6acc6]">{selectedConcept.detail}</p><div className="mt-6 space-y-3 border-t border-white/[.08] pt-4"><div><div className="text-[11px] text-[#857b98]">PREREQUISITE</div><div className="mt-1 text-xs font-semibold">{selectedConcept.prerequisite}</div></div><div><div className="text-[11px] text-[#857b98]">WHAT YOU SHOULD BE ABLE TO DO</div><div className="mt-1 text-xs leading-5">{selectedConcept.outcome}</div></div><div><div className="text-[11px] text-[#857b98]">NEXT IN THE SQL PATH</div><div className="mt-1 text-xs font-semibold">{concepts[(concepts.findIndex(c=>c.id===concept)+1)%concepts.length].name}</div></div></div><button onClick={()=>setWorld("challenge_arena")} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-violet-500 px-4 py-2.5 text-xs font-semibold text-white">Go to challenge <ArrowRight size={14}/></button></div></div></div>}

  {world==="challenge_arena"&&<div><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2 text-xs text-[#a99fbb]"><Target size={15} className="text-fuchsia-300"/> Challenge Arena · SQL mission board</div><span className="text-[11px] text-violet-200">{challengeMissions.length} missions available</span></div>
   <div className="mb-4 grid gap-2 md:grid-cols-3">{challengeMissions.map((mission,index)=><button key={mission.id} onClick={()=>{setChallengeId(mission.id);setAnswer("");setSubmitted(false);setChallengeFeedback(null);setHint(false);setNotice("");}} className={"rounded-xl border p-3 text-left "+(challengeId===mission.id?"border-violet-300/40 bg-violet-500/10":"border-white/[.08] bg-white/[.02] hover:bg-white/[.04]")}><div className="text-[11px] font-bold tracking-wider text-violet-300">MISSION 0{index+1} · {mission.code}</div><div className="mt-2 text-xs font-semibold">{mission.title}</div><div className="mt-1 text-[11px] text-[#857b98]">{mission.type}</div></button>)}</div>
   <div className="rounded-2xl border border-white/[.08] bg-white/[.025] p-5"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-[11px] text-violet-300">{activeChallenge.code} · {activeChallenge.type}</span><span className="text-[11px] text-[#857b98]">{difficulty==="foundation"?"Foundation":"Expert"} · {mode==="assessment"?"No hints":mode==="mentor"?"Mentor hints":"Independent"}</span></div><h3 className="mt-3 text-base font-semibold">{activeChallenge.title}</h3><p className="mt-2 text-xs leading-6 text-[#b6acc6]">{activeChallenge.prompt}</p><div className="mt-4 space-y-2">{activeChallenge.options.map(o=><button key={o.v} disabled={submitted} onClick={()=>setAnswer(o.v)} className={"w-full rounded-xl border p-3 text-left text-xs disabled:opacity-60 "+(answer===o.v?"border-violet-300/40 bg-violet-500/10":"border-white/[.08] hover:bg-white/[.04]")}>{o.t}</button>)}</div>
   {mode==="mentor"&&!submitted&&Boolean(answer)&&<button onClick={()=>setHint(true)} className="mt-4 inline-flex items-center gap-2 text-[11px] text-violet-200"><Lightbulb size={13}/> Reveal a pre-authored hint</button>}{hint&&mode==="mentor"&&<p className="mt-3 rounded-lg bg-violet-500/[.08] p-3 text-[11px] leading-5 text-violet-100">Hint: {activeChallenge.hint}</p>}
   {submitted&&<div className={"mt-4 rounded-xl p-4 text-xs "+(mode==="assessment"?"bg-violet-500/10 text-violet-800":challengeFeedback?.correct?"bg-emerald-500/10 text-emerald-800":"bg-amber-500/10 text-amber-800")}>{mode==="assessment"?"Response submitted. The answer key is withheld until administrator review.":challengeFeedback?(challengeFeedback.correct?"Correct. ":"Not quite. ")+challengeFeedback.explanation:"Response saved for review."} Official mastery is pending administrator evaluation.</div>}
   <button disabled={!answer||submitted||saving} onClick={()=>void submitChallenge()} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-3 text-xs font-semibold disabled:opacity-40">{saving?"Submitting…":"Submit mission"} <Send size={13}/></button>
   </div></div>}

  {world==="digital_twin_lab"&&<div><div className="mb-5 flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2 text-xs text-[#a99fbb]"><Database size={15} className="text-cyan-300"/> Retail operations · SQL query sandbox</div><span className="rounded-full bg-cyan-500/10 px-3 py-1.5 text-[11px] text-cyan-800">Synthetic dataset · read only</span></div>
   <div className="mb-4 rounded-2xl border border-cyan-300/15 bg-white/[.025] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><div className="text-xs font-semibold">Retail data explorer</div><p className="mt-1 text-[11px] text-[#857b98]">Inspect the source rows before writing your query. These controls scope the sandbox preview.</p></div><span className="text-[11px] text-cyan-700">{filtered.length} of {rows.length} rows</span></div><div className="mt-3 grid gap-3 sm:grid-cols-3"><label className="text-[11px] text-[#857b98]">Order status<select value={filter} onChange={e=>setFilter(e.target.value)} className="mt-1 block w-full rounded-lg border border-white/10 bg-[#211832] px-3 py-2 text-xs"><option>All</option><option>Shipped</option><option>Pending</option><option>Returned</option></select></label><label className="text-[11px] text-[#857b98]">Customer city<select value={cityFilter} onChange={e=>setCityFilter(e.target.value)} className="mt-1 block w-full rounded-lg border border-white/10 bg-[#211832] px-3 py-2 text-xs"><option>All</option><option>Bengaluru</option><option>Mumbai</option><option>Pune</option></select></label><label className="text-[11px] text-[#857b98]">Minimum order amount<input type="number" min="0" value={amountFloor} onChange={e=>setAmountFloor(e.target.value)} className="mt-1 block w-full rounded-lg border border-white/10 bg-[#211832] px-3 py-2 text-xs"/></label></div><div className="mt-3 overflow-x-auto"><table className="w-full min-w-[520px] text-left text-[11px]"><thead><tr>{["order_id","customer","city","status","amount"].map(col=><th key={col} className="border-b border-white/[.08] px-3 py-2 text-cyan-700">{col}</th>)}</tr></thead><tbody>{filtered.map(row=><tr key={row.id} className="border-b border-white/[.04]"><td className="px-3 py-2">{row.id}</td><td className="px-3 py-2">{row.customer}</td><td className="px-3 py-2">{row.city}</td><td className="px-3 py-2">{row.status}</td><td className="px-3 py-2">₹{row.amount.toLocaleString("en-IN")}</td></tr>)}</tbody></table>{filtered.length===0&&<p className="p-3 text-[11px] text-[#857b98]">No rows match these preview filters.</p>}</div></div>
   <div className="overflow-hidden rounded-2xl border border-cyan-300/15"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[.08] bg-[#211832] px-4 py-3"><div className="flex items-center gap-2 text-xs font-semibold"><Terminal size={14} className="text-cyan-200"/> retail.orders</div><span className="text-[11px] text-[#857b98]">8 orders · 9 order lines · SQLite sandbox</span></div>
    <div className="p-4"><div className="mb-2 flex items-center justify-between"><label className="text-[11px] font-semibold text-cyan-100">SQL editor</label><span className="text-[11px] text-[#857b98]">{sqlRuntimeReady?"SQLite runtime ready":"SQLite loads on first run"} · SELECT · JOIN · GROUP BY · CTE · ORDER BY · LIMIT</span></div><textarea spellCheck={false} value={twinSql} onChange={e=>setTwinSql(e.target.value)} rows={7} className="w-full rounded-xl border border-cyan-300/10 bg-[#090d14] p-4 font-mono text-[11px] leading-6 text-cyan-50 outline-none focus:border-cyan-300/40"/><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><span className="text-[11px] text-[#857b98]">Actual SQLite execution via WebAssembly against an isolated synthetic database. Preview filters do not alter the SQL database. No production connection.</span><button disabled={sqlRunning||saving} onClick={()=>void runTwinSql()} className="inline-flex items-center gap-2 rounded-lg bg-cyan-400/15 px-4 py-2.5 text-[11px] font-semibold text-cyan-100 disabled:opacity-40"><Play size={12}/> {sqlRunning?"Running…":"Run SQL"}</button></div>
    {twinResult&&<div className="mt-4 rounded-xl border border-white/[.08] bg-black/20 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-semibold">Query results</span><span className="text-[11px] text-[#857b98]">{twinResult.error?"Execution blocked":twinResult.rows.length+" row(s) · "+twinResult.duration}</span></div>{twinResult.error?<p className="mt-3 text-xs text-rose-200">{twinResult.error}</p>:<div className="mt-3 overflow-x-auto"><table className="w-full min-w-[420px] text-left text-[11px]"><thead><tr>{twinResult.columns.map(col=><th key={col} className="border-b border-white/[.08] px-3 py-2 text-cyan-200">{col}</th>)}</tr></thead><tbody>{twinResult.rows.map((row,i)=><tr key={i} className="border-b border-white/[.04]">{twinResult.columns.map(col=><td key={col} className="px-3 py-2 text-[#cfc5dc]">{String(row[col]??"NULL")}</td>)}</tr>)}</tbody></table></div>}</div>}
   </div></div><div className="mt-4 rounded-xl border border-cyan-300/10 bg-cyan-500/[.05] p-4"><div className="text-xs font-semibold text-cyan-100">Safe SQL practice</div><p className="mt-2 text-[11px] leading-5 text-[#9d92b0]">Try filtering Bengaluru orders, sorting by amount, or limiting the result. Unsupported syntax and all write/DDL statements are rejected. This is SQLite in WebAssembly, not a production PostgreSQL or Azure SQL connection.</p></div></div>}


    {world==="job_simulator"&&<div>
   <div className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[#a99fbb]"><BriefcaseBusiness size={15} className="text-amber-300"/> Company simulation · Retail analytics engineering team</div>
   <div className="overflow-hidden rounded-2xl border border-amber-300/15">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[.08] bg-amber-500/[.06] p-4"><div><div className="text-[11px] font-bold tracking-[.18em] text-amber-200">TICKET REV-2041 · SPRINT 18</div><h3 className="mt-1 text-sm font-semibold">Monthly revenue report is overstated</h3></div><span className="rounded-full bg-amber-400/10 px-3 py-1 text-[11px] text-amber-200">Priority · High</span></div>
    <div className="grid gap-4 p-5 md:grid-cols-2"><div><div className="text-[11px] font-bold uppercase tracking-[.16em] text-[#857b98]">Stakeholder request</div><p className="mt-2 text-xs leading-6 text-[#b6acc6]">Finance reports the monthly revenue dashboard is 18% higher than the finance ledger. Investigate likely causes and propose a SQL validation plan before changing production logic.</p><div className="mt-4 rounded-xl border border-white/[.07] p-4"><div className="text-[11px] font-bold uppercase tracking-[.16em] text-[#857b98]">Definition of done</div><p className="mt-2 text-[11px] leading-5 text-[#b6acc6]">Provide reproducible checks, identify the correct aggregation grain and explain how Finance can validate the corrected result.</p></div></div>
     <div className="rounded-xl bg-white/[.025] p-4"><div className="text-[11px] font-bold uppercase tracking-[.16em] text-[#857b98]">Evidence provided</div><ul className="mt-3 space-y-2 text-[11px] leading-5 text-[#b6acc6]"><li>• Report aggregates order line amounts.</li><li>• Returned and cancelled orders may be included.</li><li>• One order can contain multiple line items.</li><li>• Finance ledger is grouped by invoice posting date.</li></ul><div className="mt-4 border-t border-white/[.07] pt-3 text-[11px] text-amber-100">Environment: retail_warehouse · Read-only investigation</div></div></div>
    <div className="border-t border-white/[.07] p-5"><div className="text-xs font-semibold">1. Acceptance criteria checklist</div><p className="mt-1 text-[11px] text-[#857b98]">Mark each validation you have addressed in your proposed solution.</p><div className="mt-3 grid gap-2 md:grid-cols-2">{["Check join cardinality and prevent order-level revenue duplication","Exclude returned and cancelled orders using agreed business rules","Reconcile invoice posting date with the finance reporting period","Reconcile the final aggregate to the finance ledger and document variance"].map((label,i)=><label key={i} className="flex items-start gap-3 rounded-xl border border-white/[.07] bg-white/[.02] p-3 text-[11px] leading-5 text-[#c8bdd8]"><input type="checkbox" checked={criteria[i]} onChange={e=>setCriteria(prev=>prev.map((v,j)=>j===i?e.target.checked:v))} className="mt-1 accent-violet-400"/>{label}</label>)}</div>
     <label className="mt-5 block text-xs font-semibold">2. SQL validation plan<textarea value={sqlPlan} onChange={e=>setSqlPlan(e.target.value)} rows={5} placeholder="Describe the SQL checks you would run. Include the table grain, join keys, status predicates, posting-date filter and reconciliation query..." className="mt-3 w-full rounded-xl border border-white/10 bg-black/20 p-4 text-xs leading-6 outline-none focus:border-amber-300/40"/></label>
     <div className="mt-6 rounded-xl border border-cyan-300/15 bg-cyan-500/[.035] p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><div className="text-xs font-semibold text-cyan-100">3. SQL incident workbench</div><p className="mt-1 text-[11px] text-[#8f9eaa]">Edit the query, then run deterministic static checks against the ticket requirements.</p></div><span className="rounded-full bg-cyan-300/10 px-2.5 py-1 text-[11px] text-cyan-100">Read-only · no live DB</span></div><textarea spellCheck={false} value={sqlQuery} onChange={e=>{setSqlQuery(e.target.value);setSqlReview(null);}} rows={10} className="mt-4 w-full rounded-xl border border-cyan-300/10 bg-[#090d14] p-4 font-mono text-[11px] leading-6 text-cyan-50 outline-none focus:border-cyan-300/40" /><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><span className="text-[11px] text-[#857b98]">5 required checks · query text is not executed</span><button onClick={reviewIncidentSql} className="rounded-lg bg-cyan-400/15 px-4 py-2.5 text-[11px] font-semibold text-cyan-100">Run static SQL review</button></div>{sqlReview&&<div className="mt-4 rounded-xl border border-white/[.07] bg-black/20 p-4"><div className="flex items-center justify-between"><span className="text-xs font-semibold">Code review result</span><span className={sqlReview.passed===sqlReview.total?"text-[11px] text-emerald-200":"text-[11px] text-amber-200"}>{sqlReview.passed}/{sqlReview.total} checks passed</span></div><div className="mt-3 space-y-3">{sqlReview.checks.map((item,i)=><div key={i} className="flex items-start gap-2 text-[11px]"><span className={item.ok?"text-emerald-300":"text-amber-300"}>{item.ok?"✓":"!"}</span><div><div className="font-semibold text-[#d8d0e2]">{item.name}</div><p className="mt-1 leading-5 text-[#857b98]">{item.detail}</p></div></div>)}</div><p className="mt-3 border-t border-white/[.07] pt-3 text-[11px] leading-5 text-[#857b98]">This checks required SQL patterns, not syntax validity, query plans, data correctness or runtime performance. A human reviewer still evaluates the complete submission.</p></div>}</div>
     <label className="mt-5 block text-xs font-semibold">4. Investigation notes and proposed fix<textarea value={ticket} onChange={e=>setTicket(e.target.value)} rows={5} placeholder="Explain your suspected root cause, how you would isolate the 18% variance, the fix you recommend and any production safeguards..." className="mt-3 w-full rounded-xl border border-white/10 bg-black/20 p-4 text-xs leading-6 outline-none focus:border-amber-300/40"/></label>
     <label className="mt-5 block text-xs font-semibold">5. Stakeholder update<select value={stakeholderUpdate} onChange={e=>setStakeholderUpdate(e.target.value)} className="mt-2 block w-full rounded-lg border border-white/10 bg-[#211832] px-3 py-3 text-[11px]"><option value="confirm_dates">Ask Finance to confirm invoice posting-date rules</option><option value="confirm_status">Ask Finance to confirm excluded order statuses</option><option value="share_variance">Share quantified variance and request ledger sample</option><option value="ready_for_review">Send validation evidence for Finance review</option></select></label>
     <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-4"><span className="text-[11px] text-[#857b98]">{criteria.filter(Boolean).length}/4 criteria · {sqlReview?sqlReview.passed+"/5 SQL checks":"SQL review pending"} · {ticket.trim().length} diagnosis characters</span><button onClick={submitTicket} disabled={saving||ticket.trim().length<30||sqlPlan.trim().length<20||!sqlReview||sqlReview.passed!==sqlReview.total||criteria.some(v=>!v)} className="inline-flex items-center gap-2 rounded-xl bg-amber-500/15 px-4 py-3 text-xs font-semibold text-amber-100 disabled:opacity-40">{saving?"Submitting handoff…":"Submit engineering handoff"} <Send size={13}/></button></div>
    </div></div></div>}
  {notice&&<div role="status" className="mt-5 rounded-xl border border-violet-300/15 bg-violet-500/[.07] p-3 text-[11px] leading-5 text-violet-100">{notice}</div>}
  </section>
  <aside className="space-y-4"><div className="glass rounded-2xl p-5"><div className="flex items-center gap-2 text-xs font-semibold"><Workflow size={15} className="text-violet-300"/> Connected learning journey</div><div className="mt-4 space-y-3">{worlds.map((w,i)=>{const Icon=w.icon;return <button key={w.code} onClick={()=>setWorld(w.code)} className="flex w-full items-center gap-3 text-left"><span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-500/10 text-violet-200"><Icon size={15}/></span><span className="min-w-0 flex-1"><span className="block text-[11px] font-semibold">{w.name}</span><span className="block text-[11px] text-[#857b98]">{w.verb}</span></span>{world===w.code?<Check size={14} className="text-emerald-300"/>:<ChevronRight size={13}/>}</button>})}</div></div>
   <div className="glass rounded-2xl p-5"><div className="flex items-center gap-2 text-xs font-semibold"><ShieldCheck size={15} className="text-emerald-300"/> Assessment integrity</div><p className="mt-3 text-[11px] leading-5 text-[#948aa5]">Assessment mode disables hints. Submitted work is stored as evidence; official mastery is awarded only after trusted evaluation.</p><div className="mt-4 flex items-center gap-2 text-[11px] text-emerald-200"><LockKeyhole size={12}/> No answer keys exposed in learner UI</div></div>
   <div className="glass rounded-2xl p-5"><div className="flex items-center gap-2 text-xs font-semibold"><Award size={15} className="text-violet-300"/> Evidence submitted</div><div className="mt-3 text-2xl font-semibold">{recentAttempts.length}</div><p className="mt-1 text-[11px] text-[#857b98]">Latest saved attempts</p><div className="mt-3 space-y-2">{recentAttempts.slice(0,4).map(item=><div key={item.id} className="flex items-center justify-between gap-2 border-t border-white/[.07] pt-2"><div className="min-w-0"><div className="truncate text-[11px] font-semibold">{item.activity_code}</div><div className="text-[11px] text-[#857b98]">{new Date(item.submitted_at).toLocaleDateString("en-IN",{day:"2-digit",month:"short"})}</div></div><span className={"shrink-0 rounded-full px-2 py-1 text-[11px] "+(item.status==="graded"?"bg-emerald-500/10 text-emerald-700":"bg-amber-500/10 text-amber-700")}>{item.status==="graded"?(item.score??0)+"/"+(item.max_score??100):"Review pending"}</span></div>)}</div></div>
   <button onClick={()=>{setAnswer("");setSubmitted(false);setChallengeFeedback(null);setHint(false);setChallengeId("relationship");setTicket("");setSqlPlan("");setSqlQuery("SELECT o.order_id, SUM(oi.line_total) AS revenue\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.status NOT IN ('cancelled', 'returned')\n  AND o.invoice_posting_date >= DATE '2026-01-01'\n  AND o.invoice_posting_date < DATE '2026-02-01'\nGROUP BY o.order_id;");setSqlReview(null);setStakeholderUpdate("confirm_dates");setCriteria([false,false,false,false]);setTwinSql("SELECT o.order_id, c.customer_name AS customer, c.city, o.status, o.amount\\nFROM orders o\\nJOIN customers c ON c.id = o.customer_id\\nWHERE o.status = 'Shipped' AND o.amount >= 10000\\nORDER BY o.amount DESC\\nLIMIT 10;");setRan(false);setFilter("All");setCityFilter("All");setAmountFloor("0");setTwinResult(null);setNotice("");}} className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/[.08] px-4 py-3 text-[11px] text-[#a99fbb] hover:bg-white/[.04]"><RefreshCw size={13}/> Reset this session</button>
  </aside></div>
  <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-5 text-[11px] text-[#756b85]"><span>RecruitUSS Adaptive Learning Universe · SQL Engineer pathway</span><span>Learn deeply · Build intelligently · Engineer the future</span></div>
 </div></main>;
}
