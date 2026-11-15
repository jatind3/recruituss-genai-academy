"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Topic = { id:string; subtopic_code:string; title:string; learning_objective:string|null; coverage:string|null; content_status:string; lesson_content:string|null; video_url:string|null; estimated_minutes:number };
type Resource = { id:string; resource_type:string; title:string; provider:string|null; url:string; description:string|null; status:string; position:number };

export default function CurriculumStudio() {
  const supabase=createClient();
  const [topics,setTopics]=useState<Topic[]>([]);
  const [selected,setSelected]=useState<Topic|null>(null);
  const [resources,setResources]=useState<Resource[]>([]);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [notice,setNotice]=useState("");
  const [resourceTitle,setResourceTitle]=useState("");
  const [resourceUrl,setResourceUrl]=useState("");
  const [resourceType,setResourceType]=useState("course");
  const [resourceProvider,setResourceProvider]=useState("");
  const [resourceDescription,setResourceDescription]=useState("");

  async function load() {
    setLoading(true);
    const {data,error}=await supabase.from("curriculum_subtopics").select("id,subtopic_code,title,learning_objective,coverage,content_status,lesson_content,video_url,estimated_minutes").order("position");
    if(error) setNotice(error.message);
    const rows=(data||[]) as Topic[];
    setTopics(rows);
    if(selected) setSelected(rows.find(x=>x.id===selected.id)||null);
    else if(rows[0]) setSelected(rows[0]);
    setLoading(false);
  }
  async function loadResources(id:string) {
    const {data,error}=await supabase.from("learning_resources").select("id,resource_type,title,provider,url,description,status,position").eq("subtopic_id",id).order("position");
    if(error) setNotice(error.message);
    setResources((data||[]) as Resource[]);
  }
  useEffect(()=>{void load();},[]);
  useEffect(()=>{if(selected) void loadResources(selected.id);},[selected?.id]);

  async function save(publish:boolean) {
    if(!selected) return;
    setSaving(true);setNotice("");
    const patch={lesson_content:selected.lesson_content,video_url:selected.video_url,estimated_minutes:selected.estimated_minutes,content_status:publish?"published":"draft"};
    const {error}=await supabase.from("curriculum_subtopics").update(patch).eq("id",selected.id);
    if(!error && publish) {
      const {data:ml}=await supabase.from("module_lessons").select("module_id").eq("id", (await supabase.from("curriculum_subtopics").select("module_lesson_id").eq("id",selected.id).single()).data?.module_lesson_id).single();
      if(ml?.module_id) await supabase.from("modules").update({published:true}).eq("id",ml.module_id);
    }
    setSaving(false);
    if(error) setNotice(error.message);
    else {setNotice(publish?"Lesson published. Students can now access this content.":"Draft saved.");await load();}
  }
  async function addResource() {
    if(!selected||!resourceTitle.trim()||!resourceUrl.trim()) return;
    const {error}=await supabase.from("learning_resources").insert({subtopic_id:selected.id,resource_type:resourceType,title:resourceTitle.trim(),url:resourceUrl.trim(),provider:resourceProvider.trim()||null,description:resourceDescription.trim()||null,status:"published",position:resources.length});
    if(error) setNotice(error.message);
    else {setResourceTitle("");setResourceUrl("");setResourceProvider("");setResourceDescription("");setNotice("Learning resource added.");await loadResources(selected.id);}
  }
  async function toggleResource(r:Resource) {
    const {error}=await supabase.from("learning_resources").update({status:r.status==="published"?"draft":"published"}).eq("id",r.id);
    if(error) setNotice(error.message);else if(selected) await loadResources(selected.id);
  }
  async function removeResource(r:Resource) {
    if(!confirm("Delete this resource?")) return;
    const {error}=await supabase.from("learning_resources").delete().eq("id",r.id);
    if(error) setNotice(error.message);else if(selected) await loadResources(selected.id);
  }
  function update<K extends keyof Topic>(key:K,value:Topic[K]) { if(selected) setSelected({...selected,[key]:value}); }

  return <div className="grid gap-5 lg:grid-cols-[290px_minmax(0,1fr)]">
    <aside className="glass rounded-2xl p-4">
      <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-semibold">M01 · Unit 01 topics</h2><span className="text-[10px] text-[#9b90ad]">{topics.length} topics</span></div>
      {loading?<p className="text-xs text-[#a99fbb]">Loading curriculum…</p>:topics.map(t=><button key={t.id} onClick={()=>setSelected(t)} className={`mb-2 w-full rounded-xl border p-3 text-left ${selected?.id===t.id?"border-violet-400/40 bg-violet-500/10":"border-white/[.07] hover:bg-white/[.03]"}`}><div className="text-[9px] font-bold text-violet-300">{t.subtopic_code}</div><div className="mt-1 text-xs font-medium">{t.title}</div><div className="mt-2 text-[9px] uppercase tracking-wider text-[#958aa7]">{t.content_status}</div></button>)}
      <p className="mt-4 text-[10px] leading-5 text-[#827891]">This studio currently edits Unit 01. The remaining module authoring workflows can use the same structure.</p>
    </aside>
    <section className="glass min-w-0 rounded-2xl p-5 md:p-7">
      {!selected?<p className="text-sm text-[#a99fbb]">Select a topic to edit.</p>:<>
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><div className="text-[10px] font-bold uppercase tracking-[.18em] text-violet-300">{selected.subtopic_code}</div><h2 className="mt-2 text-xl font-semibold">{selected.title}</h2><p className="mt-2 text-xs text-[#9d92b0]">{selected.learning_objective}</p></div><span className={`rounded-full px-3 py-1 text-[10px] ${selected.content_status==="published"?"bg-emerald-500/10 text-emerald-300":"bg-amber-500/10 text-amber-200"}`}>{selected.content_status}</span></div>
        <label className="mb-2 block text-xs font-semibold">Lesson content (Markdown supported)</label>
        <textarea value={selected.lesson_content||""} onChange={e=>update("lesson_content",e.target.value)} rows={16} placeholder={"# Lesson title\n\nExplain the concept step by step…\n\n## Example\n\n## Common mistakes\n\n## Summary"} className="w-full rounded-xl border border-white/[.1] bg-[#0d0a16] p-4 text-xs leading-6 text-white outline-none focus:border-violet-400/50"/>
        <div className="mt-4 grid gap-3 md:grid-cols-2"><div><label className="mb-2 block text-xs font-semibold">Video lesson URL</label><input value={selected.video_url||""} onChange={e=>update("video_url",e.target.value)} placeholder="https://…" className="w-full rounded-xl border border-white/[.1] bg-white/[.03] px-3 py-3 text-xs outline-none focus:border-violet-400/50"/></div><div><label className="mb-2 block text-xs font-semibold">Estimated minutes</label><input type="number" min="1" value={selected.estimated_minutes} onChange={e=>update("estimated_minutes",Number(e.target.value))} className="w-full rounded-xl border border-white/[.1] bg-white/[.03] px-3 py-3 text-xs outline-none focus:border-violet-400/50"/></div></div>
        <div className="mt-6 border-t border-white/[.08] pt-5"><h3 className="text-sm font-semibold">Learning resources</h3><p className="mt-1 text-[10px] text-[#958aa7]">Add external courses, documentation, videos, notebooks, datasets or repositories.</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2"><input value={resourceTitle} onChange={e=>setResourceTitle(e.target.value)} placeholder="Resource title" className="rounded-xl border border-white/[.1] bg-white/[.03] px-3 py-3 text-xs outline-none"/><input value={resourceUrl} onChange={e=>setResourceUrl(e.target.value)} placeholder="Resource URL" className="rounded-xl border border-white/[.1] bg-white/[.03] px-3 py-3 text-xs outline-none"/><select value={resourceType} onChange={e=>setResourceType(e.target.value)} className="rounded-xl border border-white/[.1] bg-[#171222] px-3 py-3 text-xs"><option value="course">External course</option><option value="video">Video</option><option value="article">Article</option><option value="documentation">Documentation</option><option value="notebook">Notebook / lab</option><option value="dataset">Dataset</option><option value="repository">Code repository</option><option value="download">Download</option></select><input value={resourceProvider} onChange={e=>setResourceProvider(e.target.value)} placeholder="Provider (e.g. Microsoft Learn)" className="rounded-xl border border-white/[.1] bg-white/[.03] px-3 py-3 text-xs outline-none"/><input value={resourceDescription} onChange={e=>setResourceDescription(e.target.value)} placeholder="Why this resource is useful" className="rounded-xl border border-white/[.1] bg-white/[.03] px-3 py-3 text-xs outline-none md:col-span-2"/></div>
          <button onClick={()=>void addResource()} className="mt-3 rounded-lg border border-violet-300/20 bg-violet-500/10 px-4 py-2.5 text-xs font-semibold text-violet-200">Add resource</button>
          <div className="mt-4 space-y-2">{resources.map(r=><div key={r.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-white/[.07] p-3"><div className="min-w-0 flex-1"><div className="text-xs font-medium">{r.title}</div><div className="mt-1 truncate text-[10px] text-[#958aa7]">{r.provider||r.resource_type} · {r.url}</div></div><button onClick={()=>void toggleResource(r)} className="text-[10px] text-violet-200">{r.status==="published"?"Unpublish":"Publish"}</button><button onClick={()=>void removeResource(r)} className="text-[10px] text-rose-300">Delete</button></div>)}</div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/[.08] pt-5"><button disabled={saving} onClick={()=>void save(false)} className="rounded-xl border border-white/[.12] px-4 py-3 text-xs font-semibold">Save draft</button><button disabled={saving||!selected.lesson_content?.trim()} onClick={()=>void save(true)} className="rounded-xl bg-violet-500 px-4 py-3 text-xs font-semibold text-white disabled:opacity-40">{saving?"Saving…":"Publish lesson"}</button>{notice&&<span className="text-xs text-[#b7adc7]">{notice}</span>}</div>
      </>}
    </section>
  </div>;
}
