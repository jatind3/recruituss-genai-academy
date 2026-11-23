"use client";
import { motion } from "framer-motion";
import { ArrowDownRight, Sparkles } from "lucide-react";
type Props={eyebrow:string;title:string;description:string;moduleCode:string;tag:string;stats?:string[];variant?:"studio"|"worlds"|"projects"|"labs"|"passport"};
export default function WorkspaceHero({eyebrow,title,description,moduleCode,tag,stats=[]}:Props){
return <motion.section initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.55,ease:[.22,1,.36,1]}} className="workspace-hero relative mb-9 overflow-hidden p-5 md:p-8">
<div className="relative grid min-h-[260px] items-center gap-8 lg:grid-cols-[1.2fr_.8fr]">
<div className="max-w-3xl"><div className="workspace-hero-eyebrow inline-flex items-center gap-2"><Sparkles size={13}/>{eyebrow}</div>
<h1 className="mt-5 text-3xl font-bold leading-[1.02] md:text-5xl">{title}</h1><p className="mt-4 max-w-2xl text-sm leading-7">{description}</p>
<div className="mt-6 flex flex-wrap gap-2">{stats.map(x=><span key={x} className="workspace-hero-stat">{x}</span>)}</div>
<div className="mt-6 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em]">{tag}<ArrowDownRight size={15}/></div></div>
<div className="workspace-hero-visual relative flex min-h-[190px] items-center justify-center overflow-hidden"><div className="workspace-hero-index absolute left-5 top-5">RECRUITUSS / {moduleCode}</div>
<motion.div className="relative z-10 text-center" animate={{rotate:[-3,3,-3],y:[0,-6,0]}} transition={{duration:8,repeat:Infinity,ease:"easeInOut"}}><div className="workspace-hero-monogram">R<span>.</span></div><div className="mt-4 text-[10px] font-bold uppercase tracking-[.22em]">Learn / Build / Prove</div></motion.div>
<div className="workspace-hero-ring ring-a absolute h-44 w-44"/><div className="workspace-hero-ring ring-b absolute h-64 w-64"/></div></div></motion.section>;
}