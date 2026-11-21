"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, Sparkles } from "lucide-react";
import LearningOrb from "./learn/learning-orb";

type Props={eyebrow:string;title:string;description:string;moduleCode:string;tag:string;stats?:string[];variant?:"studio"|"worlds"|"projects"|"labs"|"passport"};
const skins={
studio:"from-[#f3edff] via-white to-[#fceeff]",
worlds:"from-[#e7fbff] via-white to-[#f1edff]",
projects:"from-[#fff0e4] via-white to-[#f4efff]",
labs:"from-[#eaf5ff] via-white to-[#f1edff]",
passport:"from-[#e6fbf4] via-white to-[#f2efff]"
};
export default function WorkspaceHero({eyebrow,title,description,moduleCode,tag,stats=[],variant="studio"}:Props){
return <motion.section initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:.7,ease:[.22,1,.36,1]}} className={`workspace-hero zone-${variant} relative mb-8 overflow-hidden rounded-[30px] border border-violet-200/70 bg-gradient-to-br ${skins[variant]} p-5 shadow-[0_25px_85px_rgba(72,52,150,.10)] md:p-8`}>
<div className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full bg-violet-300/30 blur-3xl"/>
<div className="relative grid items-center gap-4 lg:grid-cols-[1fr_auto]">
<div className="max-w-3xl"><div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-[9px] font-black uppercase tracking-[.2em] text-violet-700"><Sparkles size={12}/>{eyebrow}</div><h1 className="mt-4 text-3xl font-black tracking-tight text-slate-950 md:text-5xl">{title}</h1><p className="mt-3 max-w-2xl text-xs leading-6 text-slate-600 md:text-sm">{description}</p><div className="mt-5 flex flex-wrap gap-2">{stats.map((x,i)=><span key={x} className="rounded-xl border border-white/80 bg-white/75 px-3 py-2 text-[10px] font-semibold text-slate-700 shadow-sm">{x}</span>)}</div><div className="mt-5 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-violet-700">{tag}<ArrowDownRight size={14}/></div></div>
<div className="flex items-center justify-center"><LearningOrb moduleCode={moduleCode} className="h-44 w-44 sm:h-56 sm:w-56"/></div>
</div>
</motion.section>;
}
