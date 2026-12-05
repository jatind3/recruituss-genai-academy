"use client";

import { useEffect, useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import {
  Activity, ArrowLeft, ArrowRight, ArrowUpRight, Award, BookOpen, BrainCircuit, Building2,
  Check, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Code2, Compass,
  Cpu, Database, Cloud, Flame, GraduationCap, LayoutDashboard, LockKeyhole, Menu, PanelLeftClose,
  PanelLeftOpen, Play, Search, Settings2, Sparkles, Target, Trophy, Users, Zap,
  X, BookMarked, Clock3, ListChecks, Lightbulb, ShieldCheck, BarChart3, LogOut, Globe2, BadgeCheck, FolderKanban, Sun, Moon
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import LearningOrb from "./learn/learning-orb";
import WorkspaceHero from "./workspace-hero";

type Module = { id: string; title: string; description: string; units: number; level: string; available: boolean };
type NavItem = { label: string; Icon: LucideIcon };
type Unit = { id:string; code:string; title:string; objective:string; coverage:string; status:string; };

const moduleSeed: Module[] = [
  {id:"M01",title:"AI, Machine Learning and Deep Learning Foundations",description:"Build a clear foundation in AI and implement your first ML workflows.",units:3,level:"Foundations",available:false},
  {id:"M02",title:"LLMs and Prompt Engineering",description:"Understand language models and design reliable prompts.",units:0,level:"Foundations",available:false},
  {id:"M03",title:"Python, APIs and LLM Integration",description:"Connect applications to models using Python and APIs.",units:0,level:"Foundations",available:false},
  {id:"M04",title:"Embeddings, Vector Databases and Search",description:"Turn information into searchable semantic representations.",units:0,level:"Application Engineering",available:false},
  {id:"M05",title:"Retrieval-Augmented Generation (RAG)",description:"Build grounded generation systems over trusted knowledge.",units:0,level:"Application",available:false},
  {id:"M06",title:"Agents and Workflow Orchestration",description:"Coordinate tools, state and multi-step AI workflows.",units:0,level:"Application",available:false},
  {id:"M07",title:"Evaluation, RAGAS and Observability",description:"Measure quality, trace behavior and improve reliability.",units:0,level:"Application",available:false},
  {id:"M08",title:"Advanced RAG and Knowledge Systems",description:"Design advanced retrieval and knowledge architectures.",units:0,level:"Advanced Systems",available:false},
  {id:"M09",title:"Fine-Tuning and Model Adaptation",description:"Adapt foundation models to domain-specific needs.",units:0,level:"Advanced",available:false},
  {id:"M10",title:"Multimodal GenAI",description:"Work with models that understand and generate across modalities.",units:0,level:"Advanced",available:false},
  {id:"M11",title:"Advanced Agent Systems",description:"Engineer robust agentic systems and collaborative workflows.",units:0,level:"Advanced",available:false},
  {id:"M12",title:"Production GenAI Architecture",description:"Design scalable, secure production GenAI platforms.",units:0,level:"Production Engineering",available:false},
  {id:"M13",title:"AI Security, Governance and Responsible AI",description:"Manage risk, privacy, safety and responsible deployment.",units:0,level:"Production",available:false},
  {id:"M14",title:"GenAI Operations and Cost Optimization",description:"Monitor, optimize and operate GenAI systems efficiently.",units:0,level:"Production",available:false}
];

const levels = [
  {name:"Level 1 · Foundations",desc:"Start with the essential building blocks",range:"M01 – M03",key:"Foundations"},
  {name:"Level 2 · Application Engineering",desc:"Build practical AI applications",range:"M04 – M07",key:"Application Engineering"},
  {name:"Level 3 · Advanced Systems",desc:"Engineer complex GenAI systems",range:"M08 – M11",key:"Advanced Systems"},
  {name:"Level 4 · Production & Expert Practice",desc:"Ship, govern and optimize at scale",range:"M12 – M14",key:"Production Engineering"}
];

const unitSeed = [
  "What is Artificial Intelligence?",
  "History and evolution of AI",
  "Rule-based systems and symbolic AI",
  "Intelligent agents and environments",
  "Types and capabilities of AI",
  "Narrow AI, AGI and superintelligence",
  "AI applications across industries",
  "How AI systems make decisions",
  "Limitations, risks and challenges of AI",
  "AI in the modern Generative AI era"
];
const unitObjectives = [
  "Define AI; distinguish intelligence, automation and AI; identify system components, capabilities and limitations.",
  "Explain major phases in AI development and the shift from symbolic approaches to learning-based systems and modern foundation models.",
  "Explain how rule-based and symbolic systems represent knowledge and make decisions.",
  "Explain agents, environments, sensors, actuators, goals and rational action.",
  "Compare AI capability categories and task-oriented AI areas without conflating them.",
  "Explain the distinctions and current status of narrow AI, AGI and hypothetical superintelligence.",
  "Identify business problems where AI can provide value and assess suitability.",
  "Explain the high-level lifecycle from inputs and representation to processing, outputs and evaluation.",
  "Recognize technical, operational, ethical and societal limitations of AI systems.",
  "Position GenAI and LLMs within AI and explain their high-level capabilities and limitations."
];
const unitConcepts = [
  "Definition; AI as a field; automation vs AI; input-processing-output; AI system components; examples; when AI is unnecessary.",
  "Early AI; symbolic AI; expert systems; AI winters; statistical ML; deep learning; transformers; foundation models; GenAI era.",
  "Rules; facts; knowledge bases; inference engines; decision trees vs hand-coded rules; expert systems; strengths and limitations.",
  "Agent definition; percepts/actions; environment properties; rationality; simple reflex, model-based, goal-based and utility-based agents.",
  "Narrow AI; general AI as a research concept; reactive/limited-memory concepts; NLP; computer vision; speech; planning; robotics.",
  "Definitions; capability scope; generalization; autonomy; AGI debate; measurement challenges; superintelligence as a hypothetical concept.",
  "Healthcare; finance; retail; logistics; manufacturing; education; customer service; public sector; risk and value assessment.",
  "Inputs; features/representations; rules or model; inference; output; confidence/uncertainty; feedback; monitoring; human oversight.",
  "Bias; data quality; explainability; robustness; privacy; security; hallucinations; drift; reliability; cost; accountability; human oversight.",
  "Generative vs discriminative systems; foundation models; LLM overview; text/image/audio generation; prompts; tokenization concept; hallucination; verification; responsible use."
];

const navGroups: {label:string;items:NavItem[]}[] = [
  {label:"LEARN",items:[{label:"Overview",Icon:LayoutDashboard},{label:"Learning paths",Icon:Compass},{label:"Learning Worlds",Icon:Globe2},{label:"Nexora Workspace",Icon:FolderKanban},{label:"Skill Passport",Icon:BadgeCheck},{label:"My learning",Icon:BookOpen},{label:"Practice lab",Icon:Code2},{label:"Industry projects",Icon:FolderKanban},{label:"Learning Studio",Icon:BookMarked},{label:"SQL Academy",Icon:Database},{label:"Organizations",Icon:Building2}]},
  {label:"PROGRESS",items:[{label:"Achievements",Icon:Trophy},{label:"Skill progress",Icon:Activity},{label:"Leaderboard",Icon:Users}]}
];

function SectionTitle({eyebrow,title,description}:{eyebrow:string;title:string;description:string}) {
  return <div className="mb-7"><div className="text-[11px] font-bold uppercase tracking-[.2em] text-violet-300">{eyebrow}</div><h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1><p className="mt-2 text-sm text-[#948aa5]">{description}</p></div>;
}

function EmptyState({icon:Icon,title,description}:{icon:LucideIcon;title:string;description:string}) {
  return <div className="glass rounded-2xl px-6 py-14 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-violet-500/15 text-violet-200"><Icon size={25}/></div><h3 className="mt-4 text-base font-semibold">{title}</h3><p className="mx-auto mt-2 max-w-md text-xs leading-5 text-[#948aa5]">{description}</p></div>;
}

const heroScenes = [
  { eyebrow:"AI FOUNDATIONS", title:"Understand the foundations", subtitle:"Start with clear thinking.", detail:"Explore how intelligent systems sense, reason, learn and make decisions.", tag:"Explore the concepts", icon:"brain" },
  { eyebrow:"BUILD REAL SYSTEMS", title:"Build real AI systems", subtitle:"From prototype to production.", detail:"Connect models, data and tools through practical engineering missions.", tag:"Enter the build lab", icon:"code" },
  { eyebrow:"PROVE YOUR SKILLS", title:"Prove your engineering skills", subtitle:"Make your work visible.", detail:"Turn what you know into reviewed projects and evidence of capability.", tag:"Show your evidence", icon:"spark" }
];

export default function Home() {
  const [collapsed,setCollapsed] = useState(false);
  const [mobileNav,setMobileNav] = useState(false);
  const [active,setActive] = useState("Overview");
  const [mobileSearchOpen,setMobileSearchOpen] = useState(false);
  const [query,setQuery] = useState("");
  const [modules,setModules] = useState<Module[]>(moduleSeed);
  const [units,setUnits] = useState<Unit[]>(unitSeed.map((title,i)=>({id:"",code:`M01-U01-S${String(i+1).padStart(2,"0")}`,title,objective:unitObjectives[i],coverage:unitConcepts[i],status:"draft"})));
  const [completed,setCompleted] = useState<string[]>([]);
  const [skillMastery,setSkillMastery] = useState<{skill_code:string;skill_name:string;mastery_score:number;mastery_level:string;evidence_count:number;next_recommendation:string|null}[]>([]);
  const [engagement,setEngagement] = useState({xp:0,streak:0,activeDays:0,labs:0,projects:0,assessments:0});
  const [selectedUnit,setSelectedUnit] = useState<number|null>(null);
  const [showAnswer,setShowAnswer] = useState(false);
  const [practiceAnswer,setPracticeAnswer] = useState<number|null>(null);
  const [displayName,setDisplayName] = useState("Jatin Dixit");
  const [email,setEmail] = useState("");
  const [savedSettings,setSavedSettings] = useState(false);
  const [settingsError,setSettingsError] = useState("");
  const [leaderboardOptIn,setLeaderboardOptIn] = useState(false);
  const [leaderboardAlias,setLeaderboardAlias] = useState("");
  const [leaderboardRows,setLeaderboardRows] = useState<{rank_position:number;display_name:string;xp_total:number;active_days:number}[]>([]);
  const [role,setRole] = useState<"admin"|"learner">("learner");
  const [authReady,setAuthReady] = useState(false);
  const [theme,setTheme] = useState<"light"|"dark">("light");
  const heroScene = 0;

  useEffect(()=>{
    const syncSection = () => {
      const requested = new URLSearchParams(window.location.search).get("section");
      const valid = ["Overview","Learning paths","Achievements","Skill progress","Leaderboard","Settings","M01"];
      setActive(requested && valid.includes(requested) ? requested : "Overview");
    };
    syncSection();
    window.addEventListener("popstate", syncSection);
    return () => window.removeEventListener("popstate", syncSection);
  }, []);

  useEffect(()=>{
    const savedTheme=window.localStorage.getItem("recruituss-theme");
    if(savedTheme==="light"||savedTheme==="dark") { setTheme(savedTheme); document.documentElement.dataset.theme=savedTheme; }
  },[]);

  useEffect(()=>{
    const sidebar=document.querySelector(".academy-sidebar");
    if(!sidebar) return;
    const move=(rawEvent:Event)=>{
      const event=rawEvent as PointerEvent;
      const target=(event.target as HTMLElement).closest<HTMLElement>("[data-parallax-nav]");
      if(!target) return;
      const rect=target.getBoundingClientRect();
      const x=(event.clientX-rect.left)/Math.max(rect.width,1)-.5;
      const y=(event.clientY-rect.top)/Math.max(rect.height,1)-.5;
      target.animate(
        [{transform:"translate3d(0,0,0)"},{transform:`translate3d(${x*7}px,${y*5}px,0)`}],
        {duration:220,easing:"cubic-bezier(.2,.8,.2,1)",fill:"forwards"}
      );
    };
    const leave=(rawEvent:Event)=>{
      const event=rawEvent as PointerEvent;
      const target=(event.target as HTMLElement).closest<HTMLElement>("[data-parallax-nav]");
      target?.animate([{transform:"translate3d(0,0,0)"}],{duration:260,easing:"cubic-bezier(.2,.8,.2,1)",fill:"forwards"});
    };
    sidebar.addEventListener("pointermove",move);
    sidebar.addEventListener("pointerout",leave);
    return ()=>{sidebar.removeEventListener("pointermove",move);sidebar.removeEventListener("pointerout",leave);};
  },[]);

  useEffect(()=>{
    let active = true;
    const supabase = createClient();
    async function loadAccount() {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (!active) return;
      if (authError || !user) {
        window.location.assign("/login");
        return;
      }
      setEmail(user.email || "");
      const { data: profile } = await supabase.from("profiles").select("full_name, role, leaderboard_opt_in, leaderboard_alias").eq("id", user.id).single();
      if (!active) return;
      if (profile?.full_name) setDisplayName(profile.full_name);
      if (profile?.role === "admin") setRole("admin");
      setLeaderboardOptIn(Boolean(profile?.leaderboard_opt_in));
      setLeaderboardAlias(profile?.leaderboard_alias || profile?.full_name || "");
      const {data:boardRows}=await supabase.rpc("get_academy_leaderboard",{p_limit:20});
      if(active) setLeaderboardRows((boardRows||[]) as any[]);

      const [{data:moduleRows},{data:lessonRows},{data:topicRows},{data:masteryRows},{data:xpRows},{data:activityRows}] = await Promise.all([
        supabase.from("modules").select("id,module_code,title,description,level_name,published,position").order("position"),
        supabase.from("module_lessons").select("id,module_id"),
        supabase.from("curriculum_subtopics").select("id,subtopic_code,title,learning_objective,coverage,content_status,module_lesson_id").order("position"),
        supabase.from("learner_skill_mastery").select("skill_code,skill_name,mastery_score,mastery_level,evidence_count,next_recommendation").eq("user_id",user.id),
        supabase.from("learner_xp_events").select("xp,source_type").eq("user_id",user.id),
        supabase.from("learner_activity_days").select("activity_date").eq("user_id",user.id).order("activity_date",{ascending:false}).limit(90)
      ]);
      if (!active) return;
      setSkillMastery((masteryRows||[]) as any[]);
      const xpEvents=xpRows||[];
      const dates=[...new Set((activityRows||[]).map((x:any)=>String(x.activity_date)))].sort().reverse();
      const todayKey=new Date().toISOString().slice(0,10);
      const yesterdayKey=new Date(Date.now()-86400000).toISOString().slice(0,10);
      let streak=0;
      let cursor=dates.includes(todayKey)?todayKey:yesterdayKey;
      while(dates.includes(cursor)){streak++;cursor=new Date(Date.parse(cursor+"T00:00:00Z")-86400000).toISOString().slice(0,10);}
      setEngagement({
        xp:xpEvents.reduce((sum:number,x:any)=>sum+Number(x.xp||0),0),
        streak,activeDays:dates.length,
        labs:xpEvents.filter((x:any)=>x.source_type==="lab_attempt").length,
        projects:xpEvents.filter((x:any)=>x.source_type==="project_review").length,
        assessments:xpEvents.filter((x:any)=>x.source_type==="assessment_grade"||x.source_type==="world_grade").length
      });
      const lessons=lessonRows||[];
      const topics=topicRows||[];
      const topicByLesson=new Map<string,typeof topics>();
      for(const topic of topics){const current=topicByLesson.get(topic.module_lesson_id)||[];current.push(topic);topicByLesson.set(topic.module_lesson_id,current);}
      const lessonsByModule=new Map<string,typeof lessons>();
      for(const lesson of lessons){const current=lessonsByModule.get(lesson.module_id)||[];current.push(lesson);lessonsByModule.set(lesson.module_id,current);}
      const mapped=(moduleRows||[]).map((m:any)=>{
        const moduleLessons=lessonsByModule.get(m.id)||[];
        const moduleTopics=moduleLessons.flatMap((lesson:any)=>topicByLesson.get(lesson.id)||[]);
        const level=m.level_name==="Application Engineering"?"Application Engineering":m.level_name==="Advanced Systems"?"Advanced Systems":m.level_name==="Production Engineering"?"Production Engineering":"Foundations";
        return {id:m.module_code,title:m.title,description:m.description||"Explore the engineering concepts, practical work and assessments in this module.",units:moduleLessons.length,level,available:Boolean(m.published&&moduleTopics.some((topic:any)=>topic.content_status==="published"))};
      });
      setModules(mapped);
      const m01=(moduleRows||[]).find((m:any)=>m.module_code==="M01");
      if(m01){
        const m01Lessons=lessonsByModule.get(m01.id)||[];
        const m01Topics=m01Lessons.flatMap((lesson:any)=>topicByLesson.get(lesson.id)||[]);
        if(m01Topics.length) setUnits(m01Topics.map((t:any)=>({id:t.id,code:t.subtopic_code,title:t.title,objective:t.learning_objective||"",coverage:t.coverage||"",status:t.content_status})));
        const {data:progressRows}=await supabase.from("curriculum_progress").select("subtopic_id,status").eq("user_id",user.id).eq("status","completed");
        if(!active) return;
        const completedIds=new Set((progressRows||[]).map((p:any)=>p.subtopic_id));
        setCompleted(m01Topics.filter((t:any)=>completedIds.has(t.id)).map((t:any)=>t.subtopic_code));
      }
      setAuthReady(true);
    }
    void loadAccount();
    return () => { active = false; };
  },[]);

  const filtered = useMemo(()=>modules.filter(m=>(m.id+" "+m.title+" "+m.description).toLowerCase().includes(query.toLowerCase())),[query]);
  const completedCount=completed.length;
  const progress=Math.round((completedCount/units.length)*100);
  const sectionRoutes:Record<string,string>={"Overview":"/","Learning paths":"/?section=Learning%20paths","My learning":"/learn","Achievements":"/?section=Achievements","Skill progress":"/?section=Skill%20progress","Leaderboard":"/?section=Leaderboard","Settings":"/?section=Settings","M01":"/?section=M01"};
  const setPage=(label:string)=>{const routes:Record<string,string>={"Nexora Workspace":"/worlds/workspace","Industry projects":"/projects","Practice lab":"/practice-lab","Skill Passport":"/passport","Learning Worlds":"/worlds","Learning Studio":"/learn","SQL Academy":"/sql","Organizations":"/organizations"};const destination=routes[label]||sectionRoutes[label];if(destination){window.location.assign(destination);return;}setActive(label);setSelectedUnit(null);setMobileNav(false);window.scrollTo({top:0,behavior:"smooth"});};
  const openModule=(moduleCode="M01")=>{if(moduleCode==="M01"){setPage("M01");return;}window.location.assign("/learn");};
  const renderModuleCards=(list:Module[])=>(
    <div className="grid gap-3 lg:grid-cols-2 2xl:grid-cols-3">
      {list.map((m,i)=>{const adminCanOpen=role==="admin";const canOpen=adminCanOpen||m.available;return <motion.article key={m.id} initial={false} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*.035}} className={`motion-card group rounded-2xl border p-5 transition duration-300 ${canOpen?"border-violet-400/25 bg-gradient-to-br from-[#211832] to-[#151120] shadow-[0_8px_35px_rgba(91,33,182,.09)] hover:-translate-y-1 hover:border-violet-300/50":"border-white/[.07] bg-[#151120]/75"}`}>
        <div className="flex items-start justify-between"><div className={`grid h-10 w-10 place-items-center rounded-xl ${canOpen?"bg-violet-500/20 text-violet-200":"bg-white/[.05] text-[#8f83a5]"}`}>{canOpen?<BrainCircuit size={20}/>:<Cpu size={19}/>}</div>{adminCanOpen?<span className="rounded-full border border-sky-300/20 bg-sky-300/[.08] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-sky-200">Admin preview</span>:m.available?<span className="rounded-full border border-emerald-300/15 bg-emerald-300/[.07] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-200">Available now</span>:<span className="flex items-center gap-1 rounded-full bg-white/[.04] px-2.5 py-1 text-[11px] text-[#827891]"><LockKeyhole size={10}/> Coming soon</span>}</div>
        <div className="mt-4 text-[11px] font-bold tracking-[.16em] text-violet-300">{m.id}</div><h3 className="mt-1 min-h-[42px] text-sm font-semibold leading-5">{m.title}</h3><p className="mt-2 min-h-[36px] text-[11px] leading-5 text-[#9389a4]">{m.description}</p>
        <div className="mt-4 flex items-center justify-between border-t border-white/[.07] pt-4"><span className="text-[11px] text-[#80768f]">{adminCanOpen?`${m.units} lessons · drafts included`:m.available?`${m.units} lessons`:"In development"}</span><button disabled={!canOpen} onClick={()=>adminCanOpen?window.location.assign(`/admin/curriculum?module=${encodeURIComponent(m.id)}`):openModule(m.id)} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-bold transition ${canOpen?"bg-violet-500/20 text-violet-200 hover:bg-violet-500/30":"cursor-not-allowed bg-white/[.04] text-[#716780]"}`}>{adminCanOpen?"Open in Studio":m.available?"Open module":"Not yet available"} {canOpen&&<ArrowUpRight size={13}/>}</button></div>
      </motion.article>})}
    </div>
  );

  const scene=heroScenes[heroScene];
  const renderOverview=()=> <div className="overview-redesign space-y-10">
    <section id="overview" aria-labelledby="dashboard-heading" className="overview-hero relative isolate overflow-hidden rounded-[32px] border border-violet-300/15">
      <div className="overview-hero-bg absolute inset-0 -z-10"/>
      <div className="overview-noise absolute inset-0 -z-10"/>
      <div className="grid min-h-[560px] lg:grid-cols-[1.05fr_.95fr]">
        <div className="relative z-10 flex flex-col justify-center px-7 py-12 md:px-12 lg:py-16 xl:px-16">
          <div className="mb-8 flex w-fit items-center gap-2 border-b border-violet-300/30 pb-3 text-[11px] font-bold uppercase tracking-[.26em] text-violet-200"><span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_16px_rgba(103,232,249,.9)]"/>{scene.eyebrow} <span className="text-violet-400/70">/</span> RECRUITUSS ACADEMY</div>
          <div className="overview-hero-copy">
            <h1 id="dashboard-heading" className="max-w-3xl text-[clamp(3.2rem,6vw,5.9rem)] font-black leading-[.94] tracking-[-.065em] text-[#f7f4ff]">{scene.title}<span className="overview-title-accent mt-2 block">{scene.subtitle}</span></h1>
            <p className="mt-7 max-w-lg text-sm leading-7 text-[#bdb5d2] md:text-base">{scene.detail} Explore the academy, learn by doing and prove what you can do.</p>
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button onClick={()=>setPage("Learning paths")} className="overview-primary group inline-flex items-center gap-3 rounded-xl px-6 py-4 text-xs font-bold text-white transition duration-300 hover:-translate-y-1">Explore learning paths <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"/></button>
            <button onClick={()=>setPage("My learning")} className="overview-secondary inline-flex items-center gap-2 rounded-xl px-5 py-4 text-xs font-semibold text-[#e8e1f7] transition duration-300 hover:-translate-y-1"><Play size={14}/> Continue learning</button>
          </div>
          <div className="mt-12 grid max-w-lg grid-cols-3 gap-5 border-t border-white/10 pt-6">
            {[["14","Modules"],["4","Learning levels"],["5","Portfolio projects"]].map(([v,l])=><div key={l}><div className="text-3xl font-black tracking-tight text-white md:text-4xl">{v}</div><div className="mt-1 text-[11px] font-semibold uppercase tracking-[.16em] text-[#9185b0]">{l}</div></div>)}
          </div>
        </div>
        <div className="overview-visual ai-architecture relative flex min-h-0 flex-col items-center justify-center gap-5 overflow-hidden px-6 py-10 lg:py-12">
          <div className="ai-grid absolute inset-0"/>
          <div className="ai-orbit orbit-one absolute"/>
          <div className="ai-orbit orbit-two absolute"/>
          <div className="ai-chip-scene relative z-10 shrink-0">
            <div className="ai-chip-shadow"/>
            <div className="ai-chip-layer layer-three"><span>NEURAL LAYER</span></div>
            <div className="ai-chip-layer layer-two"><span>MODEL CORE</span></div>
            <div className="ai-chip-layer layer-one"><strong>AI</strong><small>GENERATION ENGINE</small></div>
          </div>
          <div className="ai-callout-grid relative z-10 grid w-full max-w-[430px] grid-cols-2 gap-3">
            <div className="ai-callout"><span className="ai-callout-icon"><Code2 size={17}/></span><span><b>Build applications</b><small>LLMs · APIs · RAG</small></span></div>
            <div className="ai-callout"><span className="ai-callout-icon"><Sparkles size={17}/></span><span><b>Design AI agents</b><small>Tools · Orchestration</small></span></div>
            <div className="ai-callout"><span className="ai-callout-icon"><Database size={17}/></span><span><b>Work with real data</b><small>Search · Knowledge</small></span></div>
            <div className="ai-callout"><span className="ai-callout-icon"><Cloud size={17}/></span><span><b>Deploy at scale</b><small>Evaluation · MLOps</small></span></div>
          </div>
        </div>
      </div>
    </section>

    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[{label:"Your progress",value:progress+"%",sub:completedCount+" of "+units.length+" M01 topics completed",Icon:Target},{label:"Published modules",value:modules.filter(m=>m.available).length+" / 14",sub:"Content released to learners",Icon:BookOpen},{label:"Skills roadmap",value:"14 domains",sub:"From AI basics to production",Icon:Zap},{label:"Achievements",value:(completedCount>0?1:0)+" earned",sub:"Milestones from your work",Icon:Award}].map((s,i)=><motion.div key={s.label} initial={false} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*.08}} className="overview-metric group relative overflow-hidden rounded-2xl border p-5 transition duration-300 hover:-translate-y-1"><div className="flex items-center justify-between"><span className="text-xs font-medium text-[#aaa1c0]">{s.label}</span><span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-400/10 text-violet-200"><s.Icon size={17}/></span></div><div className="mt-5 text-3xl font-black tracking-tight text-white">{s.value}</div><div className="mt-1 text-[11px] text-[#8f86a6]">{s.sub}</div></motion.div>)}
    </section>

    <section className="nexora-dashboard-entry relative overflow-hidden rounded-2xl border p-6 md:p-7">
      <div className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-cyan-300/10 blur-3xl"/>
      <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.2em] text-cyan-700"><FolderKanban size={14}/> Enterprise work simulation</div>
          <h2 className="mt-2 text-2xl font-bold">Nexora Company Workspace</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">Step beyond lessons. Take an engineering role, own delivery tickets, investigate incidents and demonstrate how you work in a simulated enterprise team.</p>
          <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold text-slate-600"><span className="rounded-full bg-white/80 px-3 py-1.5">Junior Data Engineer</span><span className="rounded-full bg-white/80 px-3 py-1.5">Data & AI</span><span className="rounded-full bg-white/80 px-3 py-1.5">Nexora Logistics Technologies</span></div>
        </div>
        <button onClick={()=>window.location.assign("/worlds/workspace")} className="relative inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#123c72] px-5 py-3.5 text-xs font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#0b5686]">Enter Nexora Workspace <ArrowUpRight size={15}/></button>
      </div>
    </section>

    <section className="grid gap-5 xl:grid-cols-[1.2fr_.8fr]">
      <div className="overview-panel rounded-2xl border p-6 md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="text-[11px] font-bold uppercase tracking-[.2em] text-violet-300">Pick up where you left off</div><h3 className="mt-2 text-xl font-bold text-white">AI Foundations <span className="text-sm font-medium text-[#9289a9]">· M01</span></h3><p className="mt-1 text-xs text-[#a99fbb]">Build a strong mental model before moving into production GenAI engineering.</p></div><span className="rounded-full border border-violet-300/20 bg-violet-400/10 px-3 py-1.5 text-[11px] font-bold text-violet-100">{progress}% COMPLETE</span></div>
        <div className="mt-6 h-2 overflow-hidden rounded-full bg-white/10"><motion.div initial={{width:0}} animate={{width:progress+"%"}} transition={{duration:1.2,delay:.3,ease:"easeOut"}} className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-cyan-300 shadow-[0_0_18px_rgba(167,139,250,.45)]"/></div>
        <div className="mt-3 flex items-center justify-between text-[11px] text-[#9287a3]"><span>{completedCount} topics completed</span><span>{units.length-completedCount} topics remaining</span></div>
        <button onClick={()=>setPage("M01")} className="overview-secondary mt-6 inline-flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-bold text-violet-100 transition hover:-translate-y-0.5">Open your module <ArrowRight size={14}/></button>
      </div>
      <div className="continue-learning-panel relative overflow-hidden rounded-2xl p-6">
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div>
            <div className="text-lg font-bold">Continue learning</div>
            <p className="mt-1 text-xs text-blue-100/75">Your next step, based on recorded activity.</p>
          </div>
          <button onClick={()=>setPage("My learning")} className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold">Open learning <ArrowUpRight size={14}/></button>
        </div>
        {completedCount > 0 && units.length > 0 ? (
          <div className="relative z-10 mt-5 flex flex-wrap items-center gap-4">
            <div className="course-art" aria-hidden="true"><div className="course-art-cube"/><div className="course-art-cube second"/></div>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold tracking-[.12em] text-teal-200">MODULE 01 · FOUNDATIONS</div>
              <h3 className="mt-2 text-lg font-bold leading-tight">Artificial Intelligence Foundations</h3>
              <p className="mt-2 text-sm text-blue-100/80">{completedCount} of {units.length} topics completed · {progress}% complete</p>
            </div>
            <button aria-label="Resume learning paths" onClick={()=>setPage("Learning paths")} className="resume-play"><Play size={17} fill="currentColor"/></button>
          </div>
        ) : (
          <div className="relative z-10 mt-5 rounded-xl border border-white/15 bg-white/[.06] p-5">
            <div className="text-sm font-semibold">Your learning journey starts here</div>
            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100/80">No completed topics are recorded yet. Explore the published learning paths to choose your first lesson. Your progress will appear here after it is saved.</p>
            <button onClick={()=>setPage("Learning paths")} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-teal-300 px-4 py-2.5 text-sm font-bold text-slate-950">Explore learning paths <ArrowRight size={15}/></button>
          </div>
        )}
      </div>
    </section>

    <section id="learning-paths" aria-labelledby="learning-paths-heading">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4"><div><div className="text-[11px] font-bold uppercase tracking-[.2em] text-violet-300">The roadmap</div><h2 id="learning-paths-heading" className="mt-2 text-2xl font-black tracking-tight text-white">Explore your learning journey</h2><p className="mt-1 text-xs text-[#948aa5]">Four levels. Fourteen modules. One path to production-ready skills.</p></div><button onClick={()=>setPage("Learning paths")} className="overview-secondary inline-flex items-center gap-2 rounded-lg px-3 py-2 text-[11px] font-bold text-violet-200 transition hover:-translate-y-0.5">View full roadmap <ArrowUpRight size={13}/></button></div>
      <div className="grid gap-4 xl:grid-cols-2">{levels.map((level,i)=>{const group=modules.filter(m=>m.level===level.key);return <motion.div key={level.key} initial={false} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*.1}} className="overview-panel rounded-2xl border p-5 transition hover:-translate-y-0.5"><div className="flex items-start justify-between gap-3"><div><div className="text-[11px] font-bold uppercase tracking-[.2em] text-violet-300">LEVEL 0{i+1}</div><h3 className="mt-2 text-base font-bold text-white">{level.name}</h3><p className="mt-1 text-[11px] text-[#8f849f]">{level.desc}</p></div><span className="rounded-lg bg-violet-500/10 px-2.5 py-1.5 text-[11px] font-bold text-violet-200">{level.range}</span></div><div className="mt-4 flex items-center justify-between border-t border-white/[.07] pt-3 text-[11px] text-[#8f849f]"><span>{group.length} modules in this level</span><span>{group.filter(m=>m.available).length} published</span></div><div className="mt-4 flex flex-wrap gap-2">{group.map(m=><button key={m.id} onClick={()=>role==="admin"?window.location.assign(`/admin/curriculum?module=${encodeURIComponent(m.id)}`):m.available?openModule(m.id):setPage("Learning paths")} className={`rounded-lg border px-3 py-2 text-[11px] font-semibold transition hover:-translate-y-0.5 ${m.available?"border-violet-300/25 bg-violet-500/15 text-violet-100":"border-white/[.07] bg-white/[.025] text-[#9388a4]"}`}>{m.id} · {m.title.split(" ").slice(0,3).join(" ")}</button>)}</div></motion.div>})}</div>
    </section>
  </div>;

  const renderLearningPaths=()=> <><WorkspaceHero variant="studio" moduleCode="M01" eyebrow="LEARNING PATHS · CURRICULUM MAP" title="Choose your route into AI engineering." description="Explore fourteen modules across four progressive levels, from core foundations to production engineering." tag="Follow the roadmap, one capability at a time" stats={[modules.length+" modules",levels.length+" learning levels",modules.filter(m=>m.available).length+" published"]}/><section className="mb-6 overflow-hidden rounded-2xl border border-cyan-300/20 bg-gradient-to-r from-[#10283a] via-[#171c37] to-[#25163c] p-5 md:p-6"><div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"><div className="max-w-2xl"><div className="text-[11px] font-bold uppercase tracking-[.2em] text-cyan-200">Dedicated technical pathway</div><h2 className="mt-2 text-xl font-bold text-white">SQL Academy</h2><p className="mt-2 text-xs leading-6 text-[#b7c3d5]">A complete SQL learning track with guided lessons, beginner-to-advanced challenges, data-engineering workflows, performance guidance and a link to the universal SQL workbench.</p><div className="mt-3 flex flex-wrap gap-2 text-[11px] text-cyan-100"><span className="rounded-full border border-cyan-200/20 bg-cyan-200/10 px-3 py-1.5">8 modules</span><span className="rounded-full border border-cyan-200/20 bg-cyan-200/10 px-3 py-1.5">36 lessons</span><span className="rounded-full border border-cyan-200/20 bg-cyan-200/10 px-3 py-1.5">12 guided challenges</span></div></div><button onClick={()=>window.location.assign("/sql")} className="shrink-0 rounded-xl bg-cyan-300 px-5 py-3 text-xs font-bold text-[#07121e] transition hover:-translate-y-0.5 hover:bg-cyan-200">Open SQL Academy <ArrowUpRight size={14} className="ml-2 inline"/></button></div></section><div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">{levels.map((l,i)=><div key={l.key} className="glass rounded-xl p-4"><div className="text-[11px] text-violet-300">LEVEL 0{i+1}</div><div className="mt-2 text-sm font-semibold">{l.key}</div><div className="mt-1 text-[11px] text-[#8e849f]">{modules.filter(m=>m.level===l.key).length} modules</div></div>)}</div>{levels.map(l=><section key={l.key} className="mb-8"><div className="mb-3 flex items-center justify-between"><div><h2 className="text-base font-semibold">{l.name}</h2><p className="mt-1 text-xs text-[#857b98]">{l.desc}</p></div><span className="text-[11px] text-[#786d8e]">{l.range}</span></div>{renderModuleCards(filtered.filter(m=>m.level===l.key))}</section>)}</>;

  const renderMyLearning=()=> <><WorkspaceHero variant="studio" moduleCode="M01" eyebrow="MY LEARNING · PERSONAL JOURNEY" title="Your progress, your next milestone." description="Resume learning, revisit completed concepts and keep a clear view of the work still ahead." tag="Continue your learning journey" stats={[completedCount+" completed",units.length-completedCount+" remaining",progress+"% progress"]}/><div className="glass mb-5 rounded-2xl p-5"><div className="flex items-center justify-between"><div><div className="text-xs text-[#a99fbb]">M01 · AI foundations</div><div className="mt-2 text-lg font-semibold">{completedCount} / {units.length} subtopics completed</div></div><div className="text-2xl font-semibold text-violet-300">{progress}%</div></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-white/[.06]"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400 transition-all" style={{width:`${progress}%`}}/></div><button onClick={()=>window.location.assign("/learn")} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-violet-500/20 px-4 py-2.5 text-xs font-semibold text-violet-200 hover:bg-violet-500/30">Open Learning Studio <ArrowRight size={14}/></button></div><div className="glass rounded-2xl p-5"><h2 className="mb-3 text-sm font-semibold">Unit checklist</h2><div className="space-y-2">{units.map((u,i)=><button key={u.code} onClick={()=>{setPage("M01");setSelectedUnit(i);}} className="flex w-full items-center gap-3 rounded-xl border border-white/[.06] px-4 py-3 text-left hover:bg-white/[.03]"><span className={`grid h-7 w-7 place-items-center rounded-lg text-[11px] font-bold ${completed.includes(u.code)?"bg-emerald-500/15 text-emerald-300":"bg-white/[.05] text-violet-300"}`}>{completed.includes(u.code)?<Check size={14}/>:String(i+1).padStart(2,"0")}</span><span className="flex-1 text-xs">{u.title}</span><span className="text-[11px] uppercase text-[#857b98]">{u.status}</span><ChevronRight size={14} className="text-[#786d8e]"/></button>)}</div></div></>;

  const renderModule=()=> <><button onClick={()=>setPage("Learning paths")} className="mb-5 inline-flex items-center gap-2 text-xs text-violet-300 hover:text-violet-200"><ArrowLeft size={14}/> Back to learning paths</button>{selectedUnit===null?<><SectionTitle eyebrow="M01 · Level 1 · Foundations" title={modules.find(m=>m.id==="M01")?.title||"AI foundations"} description="Explore the Unit 01 subtopics. Only reviewed and published lessons are available to learners."/><div className="glass mb-6 rounded-2xl p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><div className="text-sm font-semibold">Your module progress</div><div className="mt-1 text-xs text-[#8e849f]">{completedCount} of {units.length} subtopics completed</div></div><div className="text-xl font-semibold text-violet-300">{progress}%</div></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-white/[.06]"><div className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-400" style={{width:`${progress}%`}}/></div></div><div className="space-y-3">{units.map((u,i)=>{const done=completed.includes(u.code);return <button key={u.code} onClick={()=>setSelectedUnit(i)} className="glass flex w-full items-center gap-4 rounded-2xl p-4 text-left transition hover:border-violet-300/25 hover:bg-white/[.025]"><div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${done?"bg-emerald-500/15 text-emerald-300":"bg-violet-500/15 text-violet-200"}`}>{done?<Check size={18}/>:<BookOpen size={18}/>}</div><div className="min-w-0 flex-1"><div className="text-[11px] font-bold tracking-wider text-violet-300">{u.code}</div><div className="mt-1 text-sm font-semibold">{u.title}</div><div className="mt-1 text-[11px] text-[#857b98]">{done?"Completed":u.status==="published"?"Ready to learn":"Draft · not available to learners"}</div></div><ChevronRight size={17} className="text-[#786d8e]"/></button>})}</div></>:<><SectionTitle eyebrow={units[selectedUnit].code} title={units[selectedUnit].title} description="Review the learning objective, coverage and publication status."/><div className="glass rounded-2xl p-6"><div className="flex items-center gap-2 text-sm font-semibold"><Lightbulb size={18} className="text-violet-300"/> Learning objectives</div><p className="mt-3 text-sm leading-6 text-[#a99fbb]">{units[selectedUnit].objective}</p><div className="mt-5 rounded-xl border border-white/[.07] bg-white/[.02] p-4"><div className="text-xs font-semibold text-violet-200">Coverage</div><p className="mt-2 text-xs leading-5 text-[#a99fbb]">{units[selectedUnit].coverage}</p></div><div className="mt-5 rounded-xl border border-violet-300/10 bg-violet-500/[.06] p-4"><div className="text-xs font-semibold text-violet-200">Content status</div><p className="mt-2 text-xs leading-5 text-[#a99fbb]">{units[selectedUnit].status==="published"?"This lesson is published and available in Learning Studio.":"This lesson is still in draft/review. It is not available to learners yet."}</p></div><div className="mt-6 flex flex-wrap gap-3">{units[selectedUnit].status==="published"&&<button onClick={()=>window.location.assign("/learn/"+units[selectedUnit].code)} className="inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-3 text-xs font-semibold text-white hover:bg-violet-400">Open lesson <ArrowRight size={15}/></button>}<button onClick={()=>setSelectedUnit(null)} className="rounded-xl border border-white/[.1] px-4 py-3 text-xs text-[#b7adc7] hover:bg-white/[.04]">Back to units</button></div></div></>}</>;
  
  const renderPractice=()=> <><WorkspaceHero variant="labs" moduleCode="M03" eyebrow="PRACTICE · ENGINEERING WORKBENCH" title="Turn concepts into working solutions." description="Practice Python, SQL and GenAI engineering with module-aligned challenges, browser execution and saved submissions." tag="Build, run, debug and improve" stats={["14 module collections","Python and SQL","Universal workbench"]}/><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"><div className="glass rounded-2xl p-5"><div className="flex items-center gap-2 text-sm font-semibold"><Code2 size={18} className="text-violet-300"/> LeetCode-style challenges</div><p className="mt-2 text-xs leading-5 text-[#948aa5]">Open module-based problems with statements, constraints, examples, hints, a line-numbered editor, execution console and saved attempts.</p><button onClick={()=>window.location.assign("/practice-lab")} className="mt-5 rounded-xl bg-violet-600 px-4 py-3 text-xs font-semibold text-white hover:bg-violet-500">Open practice labs →</button></div><div className="glass rounded-2xl p-5"><div className="flex items-center gap-2 text-sm font-semibold"><Database size={18} className="text-violet-300"/> Universal code workbench</div><p className="mt-2 text-xs leading-5 text-[#948aa5]">Practice Python, SQL, PySpark, Azure KQL, JSON and YAML. SQL includes synthetic RAG, LLMOps, agent, security and Azure pipeline datasets.</p><button onClick={()=>window.location.assign("/workbench")} className="mt-5 rounded-xl border border-violet-300/30 px-4 py-3 text-xs font-semibold text-violet-200 hover:bg-violet-500/10">Open universal workbench ↗</button></div><div className="glass rounded-2xl p-5"><div className="flex items-center gap-2 text-sm font-semibold"><CircleHelp size={18} className="text-violet-300"/> Knowledge check preview</div><p className="mt-3 text-sm leading-6">Which statement best describes the relationship between machine learning and artificial intelligence?</p><div className="mt-3 space-y-2">{["Machine learning is a subset of AI.","AI is a subset of machine learning.","They are unrelated fields."].map((a,i)=><button key={a} onClick={()=>{setPracticeAnswer(i);setShowAnswer(true);}} aria-pressed={practiceAnswer===i} className={`w-full rounded-xl border px-3 py-3 text-left text-xs transition ${practiceAnswer===i?"border-violet-400 bg-violet-500/10":"border-white/[.08] hover:border-violet-300/30 hover:bg-violet-500/[.06]"}`}>{a}</button>)}</div>{showAnswer&&<div role="status" className={`mt-3 rounded-xl p-3 text-xs ${practiceAnswer===0?"bg-emerald-500/10 text-emerald-700":"bg-amber-500/10 text-amber-800"}`}>{practiceAnswer===0?"Correct. Machine learning is one approach within the broader field of AI.":"Not quite. Machine learning is a subset of AI. Try again."}{practiceAnswer!==0&&<button onClick={()=>{setPracticeAnswer(null);setShowAnswer(false);}} className="ml-2 font-semibold underline">Retry</button>}<span className="ml-1 text-[11px] opacity-75">Preview only — not a scored assessment.</span></div>}</div></div></>;

  const renderAchievements=()=> <><WorkspaceHero variant="passport" moduleCode="M14" eyebrow="ACHIEVEMENTS · VERIFIED MILESTONES" title="Make every achievement meaningful." description="Recognition comes from verified learning, graded labs and reviewed project evidence—not clicks or attendance." tag="Earn recognition through real work" stats={[engagement.xp+" XP",engagement.activeDays+" active days",engagement.streak+" day streak"]}/><div className="mb-5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 p-5 text-white"><div className="text-xs font-semibold text-white/80">Your verified experience</div><div className="mt-1 text-3xl font-bold">{engagement.xp} XP</div><div className="mt-1 text-xs text-white/80">{engagement.activeDays} active learning days · {engagement.streak} day current streak</div></div><div className="grid gap-4 md:grid-cols-2">
      {[{name:"First steps",description:"Complete your first learning unit.",earned:completedCount>0,icon:GraduationCap,detail:completedCount>0?"Earned":"Complete a lesson checkpoint."},
        {name:"Practical builder",description:"Earn a verified practical lab score.",earned:engagement.labs>0,icon:Code2,detail:engagement.labs>0?engagement.labs+" assessed labs":"Complete and pass a practical lab."},
        {name:"Project contributor",description:"Receive a review on a project milestone.",earned:engagement.projects>0,icon:FolderKanban,detail:engagement.projects>0?engagement.projects+" reviewed milestones":"Submit project evidence for review."},
        {name:"Consistent learner",description:"Build a three-day learning streak.",earned:engagement.streak>=3,icon:Flame,detail:engagement.streak>=3?"Earned":"Keep a learning streak for three days."}
      ].map(item=><div key={item.name} className="glass rounded-2xl p-5"><div className="flex items-center justify-between"><div className="grid h-12 w-12 place-items-center rounded-xl bg-violet-100 text-violet-700"><item.icon size={23}/></div><span className={item.earned?"rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-semibold text-emerald-700":"rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-500"}>{item.earned?"Earned":"In progress"}</span></div><h3 className="mt-4 text-sm font-semibold">{item.name}</h3><p className="mt-2 text-xs text-slate-500">{item.description}</p><div className="mt-4 text-[11px] font-semibold text-violet-700">{item.detail}</div></div>)}</div></>;

  const renderSkills=()=> <><WorkspaceHero variant="passport" moduleCode="M13" eyebrow="SKILL PROGRESS · CAPABILITY MAP" title="See the skills you have demonstrated." description="Mastery is calculated from reviewed challenge and job-simulation evidence, not page visits." tag="Track evidence-backed capability" stats={[skillMastery.length+" skill domains",skillMastery.filter(x=>x.mastery_score>=80).length+" proficient or above"]}/><div className="glass rounded-2xl p-5"><div className="mb-4 text-sm font-semibold">Verified capability domains</div>{[{code:"sql_foundations",name:"SQL Foundations"},{code:"sql_relationships",name:"SQL Relationships"},{code:"sql_data_analysis",name:"SQL Data Analysis"},{code:"sql_reconciliation",name:"SQL Reconciliation & Debugging"}].map((domain,i)=>{const item=skillMastery.find(x=>x.skill_code===domain.code);const score=Number(item?.mastery_score||0);return <div key={domain.code} className="border-t border-white/[.06] py-4"><div className="flex items-center gap-3"><span className="w-8 text-[11px] text-violet-300">0{i+1}</span><span className="flex-1 text-xs font-medium">{domain.name}</span><span className="rounded-full bg-white/[.04] px-2.5 py-1 text-[11px] text-[#a99fbb]">{item?item.mastery_level.replace("_"," "):"Not assessed"}</span><span className="w-12 text-right text-[11px] tabular-nums text-violet-200">{item?score+"%":"—"}</span></div><div className="ml-11 mt-2 h-1.5 overflow-hidden rounded-full bg-white/[.06]"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400" style={{width:score+"%"}}/></div>{item?.next_recommendation&&<p className="ml-11 mt-2 text-[11px] leading-5 text-[#857b98]">Next: {item.next_recommendation}</p>}{item&&<p className="ml-11 mt-1 text-[11px] text-[#6f657f]">{item.evidence_count} graded evidence item(s)</p>}</div>})}</div><p className="mt-3 text-[11px] text-[#857b98]">Scores appear after an administrator reviews and grades a submitted learning-world attempt.</p></>;

  const renderLeaderboard=()=> <><WorkspaceHero variant="worlds" moduleCode="M11" eyebrow="COMMUNITY · LEARNER LEADERBOARD" title="Progress together. Earn trust through evidence." description="A privacy-first ranking based only on verified assessments, practical labs and instructor-reviewed project work." tag="Compare verified learning progress" stats={[leaderboardRows.length+" opted-in learners",engagement.xp+" of your XP"]}/><div className="mb-5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 p-5 text-white"><div className="text-xs font-semibold text-white/80">Your participation</div><div className="mt-1 text-xl font-bold">{leaderboardOptIn?"You're on the leaderboard":"You're not listed yet"}</div><p className="mt-1 text-xs text-white/80">{leaderboardOptIn?"Your chosen display alias is shared with other opted-in learners.":"Turn on leaderboard participation in Settings. Your email and account details are never displayed."}</p><button onClick={()=>setPage("Settings")} className="mt-4 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-violet-700">Leaderboard settings</button></div>{leaderboardRows.length?<div className="glass overflow-hidden rounded-2xl"><div className="grid grid-cols-[64px_1fr_90px_90px] gap-3 border-b border-slate-200 px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500"><span>Rank</span><span>Learner</span><span className="text-right">XP</span><span className="text-right">Active days</span></div>{leaderboardRows.map(row=><div key={row.rank_position} className="grid grid-cols-[64px_1fr_90px_90px] items-center gap-3 border-b border-slate-100 px-5 py-4 text-sm last:border-0"><span className="font-bold text-violet-700">#{row.rank_position}</span><span className="font-semibold text-slate-800">{row.display_name}</span><span className="text-right font-semibold tabular-nums text-violet-700">{row.xp_total}</span><span className="text-right text-slate-500">{row.active_days}</span></div>)}</div>:<EmptyState icon={Users} title="No learners have opted in yet" description="Invite your cohort to enable leaderboard participation. Only aliases and verified XP totals are displayed."/>}</>;

  const renderSettings=()=> <><SectionTitle eyebrow="Preferences" title="Settings" description="Manage your account profile and optional public leaderboard participation."/><div className="glass max-w-2xl rounded-2xl p-6"><label className="block text-xs font-medium text-[#b7adc7]">Display name</label><input value={displayName} onChange={e=>{setDisplayName(e.target.value);setSavedSettings(false);}} className="mt-2 w-full rounded-xl border border-white/[.1] bg-white/[.04] px-4 py-3 text-sm outline-none focus:border-violet-400/50"/><label className="mt-5 block text-xs font-medium text-slate-600">Email address (display only)</label><input value={email} readOnly className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"/><div className="mt-6 rounded-xl border border-violet-100 bg-violet-50 p-4"><label className="flex items-start gap-3 text-sm font-semibold text-slate-800"><input type="checkbox" checked={leaderboardOptIn} onChange={e=>{setLeaderboardOptIn(e.target.checked);setSavedSettings(false);}} className="mt-0.5 accent-violet-600"/>Join the RecruitUSS learner leaderboard</label><p className="ml-6 mt-1 text-xs leading-5 text-slate-500">Optional. Only your chosen alias, verified XP and active-day count are visible. Email and account details stay private.</p>{leaderboardOptIn&&<label className="ml-6 mt-3 block text-xs font-medium text-slate-700">Public leaderboard alias<input value={leaderboardAlias} onChange={e=>{setLeaderboardAlias(e.target.value);setSavedSettings(false);}} maxLength={24} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" placeholder="Choose a public alias"/></label>}</div><button onClick={async()=>{setSettingsError("");const name=displayName.trim();const alias=leaderboardAlias.trim();if(!name||name.length>80){setSettingsError("Enter a display name of 1–80 characters.");return;}if(leaderboardOptIn&&(alias.length<2||alias.length>24)){setSettingsError("Your public alias must be 2–24 characters.");return;}const supabase=createClient();const {data:{user}}=await supabase.auth.getUser();if(!user){window.location.assign("/login");return;}const {error}=await supabase.from("profiles").update({full_name:name,leaderboard_opt_in:leaderboardOptIn,leaderboard_alias:leaderboardOptIn?alias:null}).eq("id",user.id);if(error){setSettingsError(error.message);setSavedSettings(false);}else{setDisplayName(name);setLeaderboardAlias(alias);setSavedSettings(true);const {data:rows}=await supabase.rpc("get_academy_leaderboard",{p_limit:20});setLeaderboardRows((rows||[]) as any[]);}}} className="mt-5 rounded-xl bg-violet-600 px-4 py-3 text-xs font-semibold text-white hover:bg-violet-500">Save profile and privacy settings</button>{savedSettings&&<span className="ml-3 text-xs text-emerald-700">Profile saved to your account.</span>}{settingsError&&<p className="mt-3 text-xs text-rose-600">{settingsError}</p>}<p className="mt-4 text-[11px] leading-5 text-slate-500">Your display name and privacy choices are saved to your RecruitUSS profile across devices.</p></div></>;

  const view=active==="Overview"?renderOverview():active==="Learning paths"?renderLearningPaths():active==="My learning"?renderMyLearning():active==="Practice lab"?renderPractice():active==="Achievements"?renderAchievements():active==="Skill progress"?renderSkills():active==="Leaderboard"?renderLeaderboard():active==="Settings"?renderSettings():active==="M01"?renderModule():<EmptyState icon={BookOpen} title={active} description="This section is being prepared."/>;
  const title=active==="Overview"?"Your learning command center":active==="M01"?"Module workspace":active;

  return <main className={`academy-app ambient theme-${theme} min-h-screen overflow-hidden`}><div className="pointer-events-none fixed inset-0 animated-grid opacity-70"/>
    {mobileNav&&<button aria-label="Close navigation overlay" onClick={()=>setMobileNav(false)} className="fixed inset-0 z-40 bg-black/60 lg:hidden"/>}
    <div className="relative flex min-h-screen">
      <aside className={`academy-sidebar glass fixed inset-y-0 left-0 z-50 flex flex-col border-y-0 border-l-0 transition-all duration-300 ${mobileNav?"translate-x-0":"-translate-x-full"} lg:translate-x-0 ${collapsed?"lg:w-[82px]":"lg:w-[255px]"} w-[255px]`}>
        <div className="flex h-[82px] items-center gap-3 border-b border-white/[.07] px-5"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-glow"><BrainCircuit size={22}/></div>{!collapsed&&<div className="min-w-0"><div className="text-sm font-bold tracking-wide">RecruitUSS</div><div className="text-[11px] font-semibold uppercase tracking-[.2em] text-violet-300">GenAI Academy</div></div>}<button onClick={()=>setMobileNav(false)} className="ml-auto lg:hidden"><X size={18}/></button></div>
        <div className="flex-1 overflow-y-auto px-3 py-6">{navGroups.map((group,groupIndex)=><div key={group.label} className="mb-7"><div className="mb-3 px-3 text-[11px] font-bold tracking-[.2em] text-[#a9c1e4]">{group.label}</div>{group.items.map(({label,Icon},itemIndex)=>{const href=label==="Organizations"?"/organizations":sectionRoutes[label]||({"Nexora Workspace":"/worlds/workspace","Industry projects":"/projects","Practice lab":"/practice-lab","Skill Passport":"/passport","Learning Worlds":"/worlds","Learning Studio":"/learn","SQL Academy":"/sql"} as Record<string,string>)[label]||"#";const selected=active===label;return <a key={label} href={href} aria-current={selected?"page":undefined} onClick={event=>{if(href==="#"){event.preventDefault();setPage(label);}setMobileNav(false);}} title={collapsed?label:undefined} data-parallax-nav="true" data-nav-index={groupIndex*100+itemIndex} className={`academy-parallax-link mb-1 flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${selected?"is-active":" "}`}><span className="academy-nav-index">{String(navGroups.slice(0,groupIndex).reduce((total,current)=>total+current.items.length,0)+itemIndex+1).padStart(2,"0")}</span><Icon size={18}/>{!collapsed&&<span>{label}</span>}<ArrowUpRight className="academy-nav-arrow ml-auto" size={15}/></a>;})}</div>)}
          <div className="mb-3 flex items-center justify-between px-3">{!collapsed&&<div className="text-[11px] font-bold tracking-[.2em] text-[#786d8e]">YOUR ACADEMY</div>}{!collapsed&&<span className="rounded-md bg-violet-500/15 px-2 py-0.5 text-[11px] text-violet-300">14</span>}</div>
          {modules.map(m=><button key={m.id} title={collapsed?m.title:undefined} onClick={()=>role==="admin"?window.location.assign(`/admin/curriculum?module=${encodeURIComponent(m.id)}`):m.available?setPage("M01"):setPage("Learning paths")} className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs transition ${active===m.id?"bg-violet-500/15 text-violet-200":"text-[#9288a5] hover:bg-white/[.04] hover:text-white"}`}><span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/[.045] text-[11px] font-bold text-violet-300">{m.id}</span>{!collapsed&&<><span className="min-w-0 flex-1 truncate">{m.title}</span>{!m.available&&role!=="admin"&&<LockKeyhole size={11} className="text-[#665c78]"/>}</>}</button>)}
        </div>
        <div className="border-t border-white/[.07] p-3">{role==="admin"&&<button onClick={()=>window.location.assign("/admin")} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-violet-200 hover:bg-violet-500/10"><ShieldCheck size={18}/>{!collapsed&&"Admin console"}</button>}<button onClick={()=>setPage("Settings")} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#a99fbb] hover:bg-white/[.04]"><Settings2 size={18}/>{!collapsed&&"Settings"}</button><button onClick={()=>setCollapsed(!collapsed)} className="mt-1 hidden w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#a99fbb] hover:bg-white/[.04] lg:flex">{collapsed?<PanelLeftOpen size={18}/>:<><PanelLeftClose size={18}/>Collapse sidebar</>}</button></div>
      </aside>
      <section className={`min-w-0 flex-1 transition-all duration-300 ${collapsed?"lg:ml-[82px]":"lg:ml-[255px]"}`}>
        <header className="academy-topbar glass sticky top-0 z-20 flex h-[82px] items-center justify-between border-x-0 border-t-0 px-4 md:px-8"><div className="flex min-w-0 items-center gap-3"><button onClick={()=>setMobileNav(true)} className="lg:hidden"><Menu size={20}/></button><div className="min-w-0"><div className="truncate text-xs text-[#8e849f]">RecruitUSS GenAI Academy <span className="px-1 text-violet-400">/</span> {active}</div><div className="mt-1 truncate text-sm font-semibold">{title}</div></div></div><div className="flex items-center gap-2 md:gap-3"><button type="button" aria-label="Open academy search" onClick={()=>setMobileSearchOpen(value=>!value)} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-600 md:hidden"><Search size={18}/></button><div className={`items-center gap-2 rounded-xl border border-white/[.08] bg-white/[.025] px-3 py-2 ${mobileSearchOpen?"flex absolute left-3 right-3 top-[72px] z-30 shadow-lg md:hidden":"hidden md:flex"}`}><Search size={15} className="text-[#6b7b96]"/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&query.trim())setPage("Learning paths");}} aria-label="Search academy modules; press Enter to view results" placeholder="Search modules" className="min-w-0 w-full md:w-40 bg-transparent text-xs outline-none placeholder:text-[#8b9ab1]"/></div><div className="hidden items-center gap-2 rounded-xl border border-orange-400/15 bg-orange-400/[.07] px-3 py-2 text-xs text-orange-200 sm:flex"><Flame size={15}/> {engagement.streak} day streak</div><div className="hidden items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-xs text-violet-700 sm:flex"><Sparkles size={14}/> {engagement.xp} XP</div>{role==="admin"&&<button onClick={()=>window.location.assign("/admin")} className="hidden items-center gap-1.5 rounded-lg border border-violet-300/20 bg-violet-500/10 px-3 py-2 text-[11px] font-semibold text-violet-200 sm:inline-flex"><ShieldCheck size={13}/> Admin</button>}<div title={displayName} className="grid h-9 w-9 place-items-center rounded-full border border-violet-300/30 bg-violet-500/20 text-xs font-bold text-violet-100">{displayName.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase()}</div><button title="Sign out" aria-label="Sign out" onClick={async()=>{const supabase=createClient();await supabase.auth.signOut();window.location.assign("/login");}} className="rounded-lg border border-white/[.08] p-2 text-[#a99fbb] hover:bg-white/[.05]"><LogOut size={15}/></button></div></header>
        <div className={`academy-page-content mx-auto max-w-[1500px] px-5 py-8 md:px-9 ${active==="Learning paths"?"zone-paths":active==="My learning"?"zone-progress":active==="Practice lab"?"zone-practice":active==="Achievements"?"zone-achievements":active==="Skill progress"?"zone-skills":active==="Leaderboard"?"zone-community":""}`}>{view}<footer className="mt-10 flex flex-col justify-between gap-2 border-t border-white/[.07] py-6 text-[11px] text-[#6f657f] sm:flex-row"><span>© 2026 RecruitUSS GenAI Academy</span><span>Learn deeply · Build intelligently · Engineer the future</span></footer></div>
      </section>
    </div>
  </main>;
}
