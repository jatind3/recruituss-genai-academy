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
<div className="relative grid min-h-[260px] items-center gap-8 lg:grid-cols-[1.15fr_.85fr]">
<div className="max-w-3xl">
<div className="workspace-hero-eyebrow inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-[.24em]"><Sparkles size={12}/>{eyebrow}</div>
<h1 className="mt-5 text-3xl font-black leading-[1.02] tracking-[-.055em] md:text-5xl">{title}</h1>
<p className="mt-4 max-w-2xl text-xs leading-6 md:text-sm">{description}</p>
<div className="mt-6 flex flex-wrap gap-2">{stats.map((x,i)=><span key={x} className="workspace-hero-stat">{x}</span>)}</div>
<div className="mt-6 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[.2em]">{tag}<ArrowDownRight size={14}/></div>
</div>
<div className="workspace-hero-visual relative flex min-h-[190px] items-center justify-center overflow-hidden rounded-2xl">
<div className="workspace-hero-grid absolute inset-0"/>
<div className="workspace-hero-index absolute left-5 top-5 text-[9px] font-bold uppercase tracking-[.2em]">RECRUITUSS / {moduleCode}</div>
<motion.div className="relative z-10 text-center" animate={{y:[0,-7,0]}} transition={{duration:6,repeat:Infinity,ease:"easeInOut"}}>
<div className="workspace-hero-monogram">R<span>.</span></div>
<div className="mt-3 text-[9px] font-bold uppercase tracking-[.28em]">Learn · Build · Prove</div>
</motion.div>
<div className="workspace-hero-ring ring-a absolute"/>
<div className="workspace-hero-ring ring-b absolute"/>
</div>
</div>
</motion.section>;
}
