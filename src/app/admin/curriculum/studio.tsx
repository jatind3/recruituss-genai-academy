"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { BookOpen, Layers3, Plus, Save, Send, ShieldCheck, Sparkles } from "lucide-react";

type ModuleRow={id:string;module_code:string;title:string;level_name:string|null;position:number};
type LessonRow={id:string;module_id:string;lesson_number:number;title:string;summary:string};
type UnitRow={id:string;unit_code:string;module_id:string;title:string;objective:string|null;expected_capability:string|null;position:number;content_status:string};
type Topic={id:string;subtopic_code:string;module_lesson_id:string;unit_id:string|null;title:string;learning_objective:string|null;coverage:string|null;expected_outcome:string|null;content_status:string;lesson_content:string|null;video_url:string|null;estimated_minutes:number;position:number;prerequisites:string[]};
type Resource={id:string;resource_type:string;title:string;provider:string|null;url:string;description:string|null;status:string;position:number};

export default function CurriculumStudio({initialModuleCode="M01"}:{initialModuleCode?:string}){
  const supabase=createClient();
  const [modules,setModules]=useState<ModuleRow[]>([]);
  const [moduleId,setModuleId]=useState("");
  const [lessons,setLessons]=useState<LessonRow[]>([]);
  const [units,setUnits]=useState<UnitRow[]>([]);
  const [unitId,setUnitId]=useState("");
  const [topics,setTopics]=useState<Topic[]>([]);
  const [selected,setSelected]=useState<Topic|null>(null);
  const [resources,setResources]=useState<Resource[]>([]);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [notice,setNotice]=useState("");
  const [reviewComments,setReviewComments]=useState("");
  const [newUnitTitle,setNewUnitTitle]=useState("");
  const [newUnitObjective,setNewUnitObjective]=useState("");
  const [newTopicTitle,setNewTopicTitle]=useState("");
  const [newTopicObjective,setNewTopicObjective]=useState("");
  const [newTopicLessonId,setNewTopicLessonId]=useState("");
  const [resourceTitle,setResourceTitle]=useState("");
  const [resourceUrl,setResourceUrl]=useState("");
  const [resourceType,setResourceType]=useState("documentation");
  const [resourceProvider,setResourceProvider]=useState("");
  const [resourceDescription,setResourceDescription]=useState("");

  const selectedModule=modules.find(m=>m.id===moduleId);
  const selectedUnit=units.find(u=>u.id===unitId);
  const visibleTopics=useMemo(()=>topics.filter(t=>t.unit_id===unitId),[topics,unitId]);

  async function loadModules(){
    setLoading(true);
    const {data,error}=await supabase.from("modules").select("id,module_code,title,level_name,position").order("position");
    if(error){setNotice(error.message);setLoading(false);return;}
    const rows=(data||[]) as ModuleRow[];
    setModules(rows);
    if(rows.length&&!moduleId)setModuleId(rows.find(row=>row.module_code===initialModuleCode)?.id||rows[0].id);
    setLoading(false);
  }

  async function loadModule(id:string){
    setNotice("");
    const [{data:lessonData,error:lessonError},{data:unitData,error:unitError}]=await Promise.all([
      supabase.from("module_lessons").select("id,module_id,lesson_number,title,summary").eq("module_id",id).order("lesson_number"),
      supabase.from("curriculum_units").select("id,unit_code,module_id,title,objective,expected_capability,position,content_status").eq("module_id",id).order("position")
    ]);
    if(lessonError||unitError){setNotice(lessonError?.message||unitError?.message||"Unable to load module.");return;}
    const lessonRows=(lessonData||[]) as LessonRow[];
    const unitRows=(unitData||[]) as UnitRow[];
    setLessons(lessonRows);setUnits(unitRows);
    setNewTopicLessonId(lessonRows[0]?.id||"");
    const lessonIds=lessonRows.map(x=>x.id);
    if(!lessonIds.length){setTopics([]);setSelected(null);setUnitId("");return;}
    const {data:topicData,error:topicError}=await supabase.from("curriculum_subtopics").select("id,subtopic_code,module_lesson_id,unit_id,title,learning_objective,coverage,expected_outcome,content_status,lesson_content,video_url,estimated_minutes,position,prerequisites").in("module_lesson_id",lessonIds).order("position");
    if(topicError){setNotice(topicError.message);return;}
    const topicRows=(topicData||[]) as Topic[];
    setTopics(topicRows);
    const nextUnit=unitRows.find(u=>u.id===unitId)||unitRows[0];
    setUnitId(nextUnit?.id||"");
    const nextTopic=topicRows.find(t=>t.id===selected?.id)||topicRows.find(t=>t.unit_id===nextUnit?.id)||null;
    setSelected(nextTopic);
  }

  useEffect(()=>{void loadModules();},[]);
  useEffect(()=>{if(moduleId)void loadModule(moduleId);},[moduleId]);

  async function loadResources(id:string){
    const {data,error}=await supabase.from("learning_resources").select("id,resource_type,title,provider,url,description,status,position").eq("subtopic_id",id).order("position");
    if(error)setNotice(error.message);
    setResources((data||[]) as Resource[]);
  }
  useEffect(()=>{if(selected?.id)void loadResources(selected.id);else setResources([]);},[selected?.id]);

  async function createUnit(){
    if(!selectedModule||!newUnitTitle.trim())return;
    setSaving(true);setNotice("");
    const unitNo=units.length+1;
    const code=selectedModule.module_code+"-U"+String(unitNo).padStart(2,"0");
    const {data,error}=await supabase.from("curriculum_units").insert({unit_code:code,module_id:moduleId,title:newUnitTitle.trim(),objective:newUnitObjective.trim()||null,position:unitNo,content_status:"draft"}).select("id,unit_code,module_id,title,objective,expected_capability,position,content_status").single();
    setSaving(false);
    if(error){setNotice(error.message);return;}
    setUnits(current=>[...current,data as UnitRow]);setUnitId(data.id);setNewUnitTitle("");setNewUnitObjective("");setNotice("Unit created as draft.");
  }

  async function createTopic(){
    if(!selectedUnit||!newTopicTitle.trim()||!newTopicLessonId)return;
    setSaving(true);setNotice("");
    const nextNo=visibleTopics.length+1;
    const code=selectedUnit.unit_code+"-S"+String(nextNo).padStart(2,"0");
    const {data,error}=await supabase.from("curriculum_subtopics").insert({subtopic_code:code,module_lesson_id:newTopicLessonId,unit_id:unitId,title:newTopicTitle.trim(),learning_objective:newTopicObjective.trim()||null,position:nextNo,content_status:"draft"}).select("id,subtopic_code,module_lesson_id,unit_id,title,learning_objective,coverage,expected_outcome,content_status,lesson_content,video_url,estimated_minutes,position,prerequisites").single();
    setSaving(false);
    if(error){setNotice(error.message);return;}
    const row=data as Topic;setTopics(current=>[...current,row]);setSelected(row);setNewTopicTitle("");setNewTopicObjective("");setNotice("Subtopic created as draft.");
  }

  async function save(status:"draft"|"in_review"|"published"){
    if(!selected)return;
    if(status!=="draft"&&!selected.lesson_content?.trim()){setNotice("Add lesson content before submitting for review.");return;}
    if(status==="published"&&selected.content_status!=="approved"){setNotice("Approve this lesson before publishing.");return;}
    setSaving(true);setNotice("");
    const patch={title:selected.title,learning_objective:selected.learning_objective,coverage:selected.coverage,expected_outcome:selected.expected_outcome,lesson_content:selected.lesson_content,video_url:selected.video_url,estimated_minutes:selected.estimated_minutes,prerequisites:selected.prerequisites,content_status:status};
    const {error}=await supabase.from("curriculum_subtopics").update(patch).eq("id",selected.id);
    if(!error&&status==="published"){
      const {error:moduleError}=await supabase.from("modules").update({published:true}).eq("id",moduleId);
      if(moduleError)setNotice("Lesson published, but module visibility update failed: "+moduleError.message);
    }
    setSaving(false);
    if(error){setNotice(error.message);return;}
    setSelected({...selected,...patch});setTopics(current=>current.map(t=>t.id===selected.id?{...t,...patch}:t));
    setNotice(status==="published"?"Published. The lesson is now learner-accessible.":status==="in_review"?"Submitted for review.":"Draft saved.");
  }

  async function review(decision:"approved"|"changes_requested"|"rejected"){
    if(!selected||selected.content_status!=="in_review")return;
    setSaving(true);setNotice("");
    const {error}=await supabase.rpc("review_curriculum_subtopic",{p_subtopic_id:selected.id,p_decision:decision,p_comments:reviewComments});
    setSaving(false);
    if(error){setNotice(error.message);return;}
    const nextStatus=decision==="approved"?"approved":decision==="changes_requested"?"draft":"archived";
    setSelected({...selected,content_status:nextStatus});
    setTopics(current=>current.map(t=>t.id===selected.id?{...t,content_status:nextStatus}:t));
    setReviewComments("");
    setNotice(decision==="approved"?"Review recorded: approved.":decision==="changes_requested"?"Review recorded: changes requested.":"Review recorded: rejected and archived.");
  }

  async function addResource(){
    if(!selected||!resourceTitle.trim()||!resourceUrl.trim())return;
    let parsed:URL;try{parsed=new URL(resourceUrl.trim());if(!["https:","http:"].includes(parsed.protocol))throw new Error();}catch{setNotice("Enter a valid http or https URL.");return;}
    const {error}=await supabase.from("learning_resources").insert({subtopic_id:selected.id,resource_type:resourceType,title:resourceTitle.trim(),url:parsed.toString(),provider:resourceProvider.trim()||null,description:resourceDescription.trim()||null,status:"draft",position:resources.length});
    if(error)setNotice(error.message);
    else{setResourceTitle("");setResourceUrl("");setResourceProvider("");setResourceDescription("");setNotice("Resource saved as draft.");await loadResources(selected.id);}
  }
  async function toggleResource(r:Resource){
    const next=r.status==="published"?"draft":"published";
    const {error}=await supabase.from("learning_resources").update({status:next}).eq("id",r.id);
    if(error)setNotice(error.message);else if(selected)await loadResources(selected.id);
  }
  async function removeResource(r:Resource){
    if(!window.confirm("Delete this resource?"))return;
    const {error}=await supabase.from("learning_resources").delete().eq("id",r.id);
    if(error)setNotice(error.message);else if(selected)await loadResources(selected.id);
  }
  function update<K extends keyof Topic>(key:K,value:Topic[K]){if(selected)setSelected({...selected,[key]:value});}

  return <div className="space-y-5">
    <section className="glass rounded-2xl p-4 md:p-5">
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold"><Layers3 size={17} className="text-violet-300"/> Curriculum structure</div>
      <div className="grid gap-3 md:grid-cols-3">
        <div><label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-[#a99fbb]">Module</label><select value={moduleId} onChange={e=>{setModuleId(e.target.value);setUnitId("");setSelected(null);}} className="w-full rounded-xl border border-white/[.1] bg-[#100d19] px-3 py-3 text-xs text-white">{modules.map(m=><option key={m.id} value={m.id}>{m.module_code} · {m.title}</option>)}</select></div>
        <div><label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-[#a99fbb]">Unit</label><select value={unitId} onChange={e=>{const next=units.find(u=>u.id===e.target.value);setUnitId(e.target.value);setSelected(topics.find(t=>t.unit_id===e.target.value)||null);if(next){const linkedLesson=lessons.find(l=>l.lesson_number===next.position);if(linkedLesson)setNewTopicLessonId(linkedLesson.id);}}} className="w-full rounded-xl border border-white/[.1] bg-[#100d19] px-3 py-3 text-xs text-white"><option value="">Select unit</option>{units.map(u=><option key={u.id} value={u.id}>{u.unit_code} · {u.title}</option>)}</select></div>
        <div><label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-[#a99fbb]">Lesson record</label><select value={newTopicLessonId} onChange={e=>setNewTopicLessonId(e.target.value)} className="w-full rounded-xl border border-white/[.1] bg-[#100d19] px-3 py-3 text-xs text-white"><option value="">Select lesson</option>{lessons.map(l=><option key={l.id} value={l.id}>Lesson {l.lesson_number} · {l.title}</option>)}</select></div>
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <div className="rounded-xl border border-white/[.08] bg-white/[.02] p-3"><div className="mb-2 text-xs font-semibold">Create a unit</div><input value={newUnitTitle} onChange={e=>setNewUnitTitle(e.target.value)} placeholder="Unit title" className="w-full rounded-lg border border-white/[.1] bg-black/20 px-3 py-2.5 text-xs"/><input value={newUnitObjective} onChange={e=>setNewUnitObjective(e.target.value)} placeholder="Unit objective (optional)" className="mt-2 w-full rounded-lg border border-white/[.1] bg-black/20 px-3 py-2.5 text-xs"/><button disabled={saving||!newUnitTitle.trim()} onClick={()=>void createUnit()} className="mt-2 inline-flex items-center gap-2 rounded-lg border border-violet-300/20 bg-violet-500/10 px-3 py-2 text-[10px] font-semibold text-violet-200 disabled:opacity-40"><Plus size={13}/> Add unit</button></div>
        <div className="rounded-xl border border-white/[.08] bg-white/[.02] p-3"><div className="mb-2 text-xs font-semibold">Create a subtopic</div><input value={newTopicTitle} onChange={e=>setNewTopicTitle(e.target.value)} placeholder="Subtopic title" className="w-full rounded-lg border border-white/[.1] bg-black/20 px-3 py-2.5 text-xs"/><input value={newTopicObjective} onChange={e=>setNewTopicObjective(e.target.value)} placeholder="Observable learning objective" className="mt-2 w-full rounded-lg border border-white/[.1] bg-black/20 px-3 py-2.5 text-xs"/><button disabled={saving||!unitId||!newTopicLessonId||!newTopicTitle.trim()} onClick={()=>void createTopic()} className="mt-2 inline-flex items-center gap-2 rounded-lg border border-violet-300/20 bg-violet-500/10 px-3 py-2 text-[10px] font-semibold text-violet-200 disabled:opacity-40"><Plus size={13}/> Add subtopic</button></div>
      </div>
    </section>

    <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
      <aside className="glass rounded-2xl p-4">
        <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-semibold">Subtopics</h2><span className="text-[10px] text-[#9b90ad]">{visibleTopics.length} topics</span></div>
        {loading?<p className="text-xs text-[#a99fbb]">Loading curriculum…</p>:!unitId?<p className="text-xs leading-5 text-[#a99fbb]">Select or create a unit to author its subtopics.</p>:visibleTopics.map(t=><button key={t.id} onClick={()=>setSelected(t)} className={`mb-2 w-full rounded-xl border p-3 text-left ${selected?.id===t.id?"border-violet-400/40 bg-violet-500/10":"border-white/[.07] hover:bg-white/[.03]"}`}><div className="text-[9px] font-bold text-violet-300">{t.subtopic_code}</div><div className="mt-1 text-xs font-medium">{t.title}</div><div className="mt-2 text-[9px] uppercase tracking-wider text-[#958aa7]">{t.content_status.replace("_"," ")}</div></button>)}
        <p className="mt-4 text-[10px] leading-5 text-[#827891]">Create units and subtopics for any of the 14 modules. Content remains in draft until reviewed and published.</p>
      </aside>

      <section className="glass min-w-0 rounded-2xl p-5 md:p-7">
        {!selected?<div className="py-8 text-center"><BookOpen size={25} className="mx-auto text-violet-300"/><p className="mt-3 text-sm text-[#a99fbb]">Select a subtopic to author its lesson, or create a new one.</p></div>:<>
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><div className="text-[10px] font-bold uppercase tracking-[.18em] text-violet-300">{selected.subtopic_code}</div><h2 className="mt-2 text-xl font-semibold">{selected.title}</h2><p className="mt-2 text-xs text-[#9d92b0]">{selected.learning_objective}</p></div><span className={`rounded-full px-3 py-1 text-[10px] ${selected.content_status==="published"?"bg-emerald-500/10 text-emerald-300":selected.content_status==="approved"?"bg-sky-500/10 text-sky-200":"bg-amber-500/10 text-amber-200"}`}>{selected.content_status.replace("_"," ")}</span></div>
          <label className="mb-2 block text-xs font-semibold">Lesson content (Markdown supported)</label>
          <textarea value={selected.lesson_content||""} onChange={e=>update("lesson_content",e.target.value)} rows={18} placeholder={"# Lesson title\n\nLearning objective and explanation…\n\n## Worked example\n\n## Common mistakes\n\n## Practical application\n\n## Summary"} className="w-full rounded-xl border border-white/[.1] bg-[#0d0a16] p-4 text-xs leading-6 text-white outline-none focus:border-violet-400/50"/>
          <div className="mt-4 grid gap-3 md:grid-cols-2"><div><label className="mb-2 block text-xs font-semibold">Video lesson URL</label><input value={selected.video_url||""} onChange={e=>update("video_url",e.target.value)} placeholder="https://…" className="w-full rounded-xl border border-white/[.1] bg-white/[.03] px-3 py-3 text-xs outline-none focus:border-violet-400/50"/></div><div><label className="mb-2 block text-xs font-semibold">Estimated minutes</label><input type="number" min="1" value={selected.estimated_minutes} onChange={e=>update("estimated_minutes",Number(e.target.value))} className="w-full rounded-xl border border-white/[.1] bg-white/[.03] px-3 py-3 text-xs outline-none focus:border-violet-400/50"/></div></div>
          <div className="mt-4 grid gap-3 md:grid-cols-2"><div><label className="mb-2 block text-xs font-semibold">Worked-example / coverage notes</label><textarea rows={3} value={selected.coverage||""} onChange={e=>update("coverage",e.target.value)} className="w-full rounded-xl border border-white/[.1] bg-white/[.03] p-3 text-xs outline-none"/></div><div><label className="mb-2 block text-xs font-semibold">Expected capability / mastery outcome</label><textarea rows={3} value={selected.expected_outcome||""} onChange={e=>update("expected_outcome",e.target.value)} className="w-full rounded-xl border border-white/[.1] bg-white/[.03] p-3 text-xs outline-none"/></div></div>

          <div className="mt-6 border-t border-white/[.08] pt-5"><h3 className="text-sm font-semibold">Learning resources</h3><p className="mt-1 text-[10px] text-[#958aa7]">Add curated courses, videos, documentation, notebooks, datasets or repositories. New resources start as drafts.</p>
            <div className="mt-4 grid gap-3 md:grid-cols-2"><input value={resourceTitle} onChange={e=>setResourceTitle(e.target.value)} placeholder="Resource title" className="rounded-xl border border-white/[.1] bg-white/[.03] px-3 py-3 text-xs outline-none"/><input value={resourceUrl} onChange={e=>setResourceUrl(e.target.value)} placeholder="https://resource-url" className="rounded-xl border border-white/[.1] bg-white/[.03] px-3 py-3 text-xs outline-none"/><select value={resourceType} onChange={e=>setResourceType(e.target.value)} className="rounded-xl border border-white/[.1] bg-[#171222] px-3 py-3 text-xs"><option value="course">External course</option><option value="video">Video</option><option value="article">Article</option><option value="documentation">Documentation</option><option value="notebook">Notebook / lab</option><option value="dataset">Dataset</option><option value="repository">Code repository</option><option value="download">Download</option></select><input value={resourceProvider} onChange={e=>setResourceProvider(e.target.value)} placeholder="Provider (e.g. Microsoft Learn)" className="rounded-xl border border-white/[.1] bg-white/[.03] px-3 py-3 text-xs outline-none"/><input value={resourceDescription} onChange={e=>setResourceDescription(e.target.value)} placeholder="Why this resource is useful" className="rounded-xl border border-white/[.1] bg-white/[.03] px-3 py-3 text-xs outline-none md:col-span-2"/></div>
            <button onClick={()=>void addResource()} className="mt-3 rounded-lg border border-violet-300/20 bg-violet-500/10 px-4 py-2.5 text-xs font-semibold text-violet-200">Add resource as draft</button>
            <div className="mt-4 space-y-2">{resources.map(r=><div key={r.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-white/[.07] p-3"><div className="min-w-0 flex-1"><div className="text-xs font-medium">{r.title}</div><div className="mt-1 truncate text-[10px] text-[#958aa7]">{r.provider||r.resource_type} · {r.url}</div></div><span className="text-[9px] uppercase text-[#958aa7]">{r.status}</span><button onClick={()=>void toggleResource(r)} className="text-[10px] text-violet-200">{r.status==="published"?"Unpublish":"Publish"}</button><button onClick={()=>void removeResource(r)} className="text-[10px] text-rose-300">Delete</button></div>)}</div>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/[.08] pt-5">
            <button disabled={saving} onClick={()=>void save("draft")} className="inline-flex items-center gap-2 rounded-xl border border-white/[.12] px-4 py-3 text-xs font-semibold"><Save size={14}/> Save draft</button>
            <button disabled={saving||!selected.lesson_content?.trim()} onClick={()=>void save("in_review")} className="inline-flex items-center gap-2 rounded-xl border border-amber-300/20 bg-amber-500/10 px-4 py-3 text-xs font-semibold text-amber-100 disabled:opacity-40"><Send size={14}/> Submit for review</button>
            {selected.content_status==="in_review"&&<div className="w-full rounded-xl border border-white/[.08] bg-white/[.02] p-3"><label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-[#a99fbb]">Reviewer comments</label><textarea value={reviewComments} onChange={e=>setReviewComments(e.target.value)} rows={2} placeholder="Evidence, corrections or review notes" className="w-full rounded-lg border border-white/[.1] bg-black/20 p-3 text-xs outline-none"/><div className="mt-3 flex flex-wrap gap-2"><button disabled={saving} onClick={()=>void review("approved")} className="inline-flex items-center gap-2 rounded-xl border border-sky-300/20 bg-sky-500/10 px-4 py-3 text-xs font-semibold text-sky-100"><ShieldCheck size={14}/> Approve</button><button disabled={saving} onClick={()=>void review("changes_requested")} className="rounded-xl border border-amber-300/20 bg-amber-500/10 px-4 py-3 text-xs font-semibold text-amber-100">Request changes</button><button disabled={saving} onClick={()=>void review("rejected")} className="rounded-xl border border-rose-300/20 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-100">Reject</button></div></div>}
            {selected.content_status==="approved"&&<button disabled={saving} onClick={()=>void save("published")} className="inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-3 text-xs font-semibold text-white disabled:opacity-40"><Sparkles size={14}/> Publish lesson</button>}
            {notice&&<span className="text-xs text-[#b7adc7]">{notice}</span>}
          </div>
        </>}
      </section>
    </div>
  </div>;
}
