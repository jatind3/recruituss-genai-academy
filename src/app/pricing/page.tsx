"use client";

import Link from "next/link";
import { ArrowRight, BrainCircuit, Building2, Check, GraduationCap, Users, Zap } from "lucide-react";

const plans = [
  { name: "Free", audience: "Explore RecruitUSS", price: "₹0", cadence: "forever", description: "Build a learning habit and experience the platform.", features: ["Sample learning modules", "5 practice labs per month", "One starter project", "Basic Skill Passport"], cta: "Start free", featured: false },
  { name: "Individual Pro", audience: "For consistent learners", price: "₹599", cadence: "/ month · proposed", description: "Structured learning and hands-on practice across the academy.", features: ["All published learning paths", "Up to 100 labs per month", "All published projects", "AI learning support", "Progress and Skill Passport"], cta: "Choose Pro", featured: true },
  { name: "Individual Career", audience: "For job-ready preparation", price: "₹1,199", cadence: "/ month · proposed", description: "Deeper practice, assessment and interview preparation.", features: ["Everything in Pro", "Unlimited lab attempts subject to fair-use limits", "Mock interview practice", "Advanced assessments", "Portfolio evidence"], cta: "Choose Career", featured: false },
];

const businessPlans = [
  { title: "Campus", icon: GraduationCap, description: "For colleges, bootcamps and training academies.", items: ["Dedicated organization workspace", "Batch, cohort and instructor management", "Assignments and assessments", "Learner progress and skill-gap reports", "Bulk learner licensing"] },
  { title: "Enterprise", icon: Building2, description: "For corporate learning, talent development and technical hiring.", items: ["Private organization workspace", "Role-based skill assessments", "Employee learning paths", "Candidate assessment workflows", "Advanced reporting and integrations"] },
];

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-[#07152e] text-white">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6 md:px-8">
        <Link href="/" className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400"><BrainCircuit size={22}/></span><span><strong className="block text-sm">RecruitUSS</strong><span className="text-[10px] uppercase tracking-[.2em] text-cyan-200">GenAI Engineering Readiness</span></span></Link>
        <nav className="flex items-center gap-3 text-sm"><Link href="/login" className="rounded-lg px-4 py-2 text-slate-300 hover:text-white">Sign in</Link><Link href="/login?mode=signup" className="rounded-lg bg-cyan-300 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-200">Create account</Link></nav>
      </header>
      <section className="mx-auto max-w-5xl px-5 pb-16 pt-12 text-center md:pt-20">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-xs font-semibold text-cyan-200"><Zap size={14}/> Learn · Build · Practise · Prove</div>
        <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-bold tracking-tight md:text-6xl">Build skills that can be <span className="text-cyan-300">demonstrated.</span></h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-300">A practical GenAI engineering platform for individual learners, training institutions and enterprise teams. Learn deeply, practise against real challenges and build evidence of what you can do.</p>
      </section>
      <section className="mx-auto max-w-7xl px-5 pb-20 md:px-8">
        <div className="mb-8 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-300">Individual plans</p><h2 className="mt-2 text-2xl font-semibold md:text-3xl">Start learning at your pace</h2></div><p className="hidden max-w-sm text-right text-xs leading-5 text-slate-400 md:block">Prices shown are proposed launch pricing and are not yet connected to checkout.</p></div>
        <div className="grid gap-5 md:grid-cols-3">
          {plans.map(plan => <article key={plan.name} className={`relative flex flex-col rounded-2xl border p-6 ${plan.featured ? "border-cyan-300/60 bg-cyan-300/[.08] shadow-[0_0_45px_rgba(34,211,238,.1)]" : "border-white/10 bg-white/[.04]"}`}>
            {plan.featured && <span className="absolute -top-3 left-6 rounded-full bg-cyan-300 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-950">Recommended</span>}
            <p className="text-xs font-semibold text-cyan-200">{plan.audience}</p><h3 className="mt-3 text-xl font-semibold">{plan.name}</h3><p className="mt-2 min-h-10 text-xs leading-5 text-slate-400">{plan.description}</p>
            <div className="mt-6 flex items-baseline gap-2"><span className="text-4xl font-bold">{plan.price}</span><span className="text-xs text-slate-400">{plan.cadence}</span></div>
            <ul className="mt-7 flex-1 space-y-3">{plan.features.map(item => <li key={item} className="flex gap-2 text-sm text-slate-200"><Check size={16} className="mt-0.5 shrink-0 text-cyan-300"/>{item}</li>)}</ul>
            <Link href="/login?mode=signup" className={`mt-8 flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${plan.featured ? "bg-cyan-300 text-slate-950 hover:bg-cyan-200" : "border border-white/15 bg-white/[.06] hover:bg-white/10"}`}>{plan.cta}<ArrowRight size={16}/></Link>
          </article>)}
        </div>
        <p className="mt-4 text-center text-[11px] text-slate-500 md:hidden">Prices shown are proposed launch pricing; checkout is not yet enabled.</p>
      </section>
      <section className="border-y border-white/10 bg-[#0b1d3a]">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-300">For organizations</p><h2 className="mt-2 text-2xl font-semibold md:text-3xl">One platform. Your own workspace.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">Give your learners and teams a structured environment with organization-level administration, assignments, assessments and measurable skill development.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {businessPlans.map(plan => { const Icon = plan.icon; return <article key={plan.title} className="rounded-2xl border border-white/10 bg-white/[.04] p-6"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-violet-400/15 text-violet-200"><Icon size={22}/></span><h3 className="text-xl font-semibold">{plan.title}</h3></div><p className="mt-4 text-sm text-slate-300">{plan.description}</p><ul className="mt-5 grid gap-3 sm:grid-cols-2">{plan.items.map(item => <li key={item} className="flex gap-2 text-xs leading-5 text-slate-400"><Check size={14} className="mt-0.5 shrink-0 text-cyan-300"/>{item}</li>)}</ul><Link href="/login?mode=signup" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-cyan-200 hover:text-cyan-100">Create an account <ArrowRight size={15}/></Link></article>; })}
          </div>
          <div className="mt-6 rounded-2xl border border-dashed border-white/15 p-5 text-sm text-slate-400"><Users size={18} className="mb-2 text-cyan-300"/> Campus and Enterprise pricing is quotation-based. Contact, contract, seat provisioning and organization onboarding workflows are part of the SaaS rollout and are not yet enabled.</div>
        </div>
      </section>
      <footer className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-xs text-slate-500 md:flex-row md:items-center md:justify-between md:px-8"><span>© {new Date().getFullYear()} RecruitUSS. Learn · Build · Prove.</span><div className="flex gap-5"><Link href="/login" className="hover:text-white">Sign in</Link><Link href="/login?mode=signup" className="hover:text-white">Create account</Link></div></footer>
    </main>
  );
}
