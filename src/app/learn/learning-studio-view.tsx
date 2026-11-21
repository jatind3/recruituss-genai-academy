"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, BookOpen, Clock3, Search, Sparkles, Layers3, PlayCircle, CheckCircle2 } from "lucide-react";

type Topic = {
  id: string;
  subtopic_code: string;
  title: string;
  learning_objective: string | null;
  estimated_minutes: number | null;
  module_lessons: { title: string; modules: { module_code: string; title: string } } | null;
};

export default function LearningStudioView({ topics, completedIds }: { topics: Topic[]; completedIds: string[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const filtered = useMemo(() => {
    return topics.filter((topic) => {
      const searchable = [
        topic.title,
        topic.subtopic_code,
        topic.learning_objective || "",
        topic.module_lessons?.modules?.title || "",
      ].join(" ").toLowerCase();
      const matchesQuery = searchable.includes(query.toLowerCase());
      const matchesModule = filter === "All" || topic.subtopic_code.startsWith(filter);
      return matchesQuery && matchesModule;
    });
  }, [topics, query, filter]);

  const modules = Array.from(new Set(topics.map((topic) => topic.subtopic_code.split("-")[0])));
  const completed = new Set(completedIds);
  const completionCount = topics.filter((topic) => completed.has(topic.id)).length;

  return (
    <main className="ambient zone-studio relative min-h-screen overflow-hidden px-5 py-8 md:px-10">
      <div className="animated-grid pointer-events-none fixed inset-0 opacity-60" />
      <div className="pointer-events-none fixed right-[8%] top-24 h-64 w-64 rounded-full bg-violet-500/10 blur-[100px]" />
      <div className="relative mx-auto max-w-6xl">
        <Link href="/" className="text-xs text-violet-300 hover:text-violet-100">← Academy dashboard</Link>
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .65, ease: [.22, 1, .36, 1] }} className="relative mb-8 mt-7 overflow-hidden rounded-3xl border border-violet-300/15 bg-gradient-to-br from-[#211832]/90 via-[#171225]/90 to-[#100d19]/95 p-6 shadow-[0_25px_90px_rgba(76,29,149,.16)] md:p-9">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-violet-200/10" />
          <div className="pointer-events-none absolute -right-5 -top-12 h-52 w-52 rounded-full border border-violet-200/10" />
          <div className="relative max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-400/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.2em] text-violet-200"><Sparkles size={12} /> Student workspace · Learning Studio</div>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight md:text-5xl"><span className="gradient-text">Learn by building.</span><br />Grow into an AI engineer.</h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#b7acc8]">Explore reviewed lessons, work through practical challenges and build evidence of your engineering skills—one concept at a time.</p>
            <div className="mt-6 flex flex-wrap gap-3 text-[11px] text-[#c8bdd8]">
              <span className="rounded-xl border border-white/10 bg-white/[.04] px-3 py-2">{topics.length} published lessons</span>
              <span className="rounded-xl border border-white/10 bg-white/[.04] px-3 py-2">{modules.length} active module{modules.length === 1 ? "" : "s"}</span>
              <span className="rounded-xl border border-emerald-300/15 bg-emerald-300/[.06] px-3 py-2 text-emerald-100">{completionCount}/{topics.length} lessons completed</span>
              <span className="rounded-xl border border-white/10 bg-white/[.04] px-3 py-2">Learn · Practise · Prove</span>
            </div>
          </div>
        </motion.div>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div><div className="text-[10px] font-bold uppercase tracking-[.2em] text-violet-300">Your curriculum</div><h2 className="mt-1 text-xl font-semibold">Choose your next lesson</h2></div>
          <div className="relative w-full sm:max-w-xs"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#857a98]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search lessons or topics..." className="w-full rounded-xl border border-white/10 bg-white/[.035] py-3 pl-9 pr-3 text-xs outline-none placeholder:text-[#796f8b] focus:border-violet-300/40" /></div>
        </div>
        <div className="mb-5 flex flex-wrap gap-2">
          <button onClick={() => setFilter("All")} className={filter === "All" ? "rounded-full border border-violet-300/40 bg-violet-500/20 px-4 py-2 text-[10px] text-violet-100" : "rounded-full border border-white/10 bg-white/[.025] px-4 py-2 text-[10px] text-[#a99fbb]"}>All lessons</button>
          {modules.map((module) => <button key={module} onClick={() => setFilter(module)} className={filter === module ? "rounded-full border border-violet-300/40 bg-violet-500/20 px-4 py-2 text-[10px] text-violet-100" : "rounded-full border border-white/10 bg-white/[.025] px-4 py-2 text-[10px] text-[#a99fbb]"}>{module}</button>)}
        </div>

        {filtered.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-2xl p-8 text-center">
            <BookOpen size={26} className="mx-auto text-violet-300" />
            <h3 className="mt-3 text-base font-semibold">{topics.length ? "No matching lessons" : "Your courses are being prepared"}</h3>
            <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-[#a99fbb]">{topics.length ? "Try a different search term or module filter." : "Lessons will appear here after an academy administrator reviews and publishes them. Check back soon."}</p>
            {query && <button onClick={() => { setQuery(""); setFilter("All"); }} className="mt-4 rounded-lg bg-violet-500/15 px-4 py-2 text-xs text-violet-200">Clear filters</button>}
          </motion.div>
        ) : (
          <motion.div layout className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((topic, index) => (
                <motion.div layout key={topic.id} initial={{ opacity: 0, y: 18, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: .98 }} transition={{ duration: .38, delay: Math.min(index * .045, .25), ease: [.22, 1, .36, 1] }}>
                  <Link href={"/learn/" + topic.subtopic_code} className="motion-card group relative flex h-full min-h-[230px] flex-col overflow-hidden rounded-2xl border border-white/[.08] bg-[#171225]/85 p-5">
                    <div className="absolute -right-10 -top-12 h-32 w-32 rounded-full bg-violet-500/[.07] blur-2xl transition group-hover:bg-violet-500/20" />
                    <div className="relative flex items-center justify-between">
                      <span className="text-[10px] font-bold tracking-[.14em] text-violet-300">{topic.subtopic_code}</span>
                      <span className={completed.has(topic.id) ? "grid h-9 w-9 place-items-center rounded-xl border border-emerald-300/20 bg-emerald-400/10 text-emerald-200" : "grid h-9 w-9 place-items-center rounded-xl border border-violet-300/15 bg-violet-500/10 text-violet-200"}>{completed.has(topic.id) ? <CheckCircle2 size={17} /> : <PlayCircle size={17} />}</span>
                    </div>
                    <h3 className="relative mt-5 text-base font-semibold leading-6 text-white">{topic.title}</h3>
                    <p className="relative mt-2 line-clamp-3 flex-1 text-xs leading-6 text-[#a99fbb]">{topic.learning_objective || "Explore the key concepts and practical applications in this lesson."}</p>
                    <div className="relative mt-5 flex items-center justify-between border-t border-white/[.07] pt-4 text-[10px] text-[#8f849f]">
                      <span className="inline-flex items-center gap-1.5"><Clock3 size={12} />{topic.estimated_minutes || 30} min</span>
                      <span className={completed.has(topic.id) ? "inline-flex items-center gap-1.5 text-emerald-200" : "inline-flex items-center gap-1.5 text-violet-200 transition group-hover:gap-2.5"}>{completed.has(topic.id) ? "Review lesson" : "Start lesson"} <ArrowUpRight size={13} /></span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
        <div className="mt-10 flex items-center justify-center gap-2 text-[10px] text-[#716780]"><Layers3 size={13} /> RecruitUSS GenAI Academy · Learn deeply. Build intelligently.</div>
      </div>
    </main>
  );
}
