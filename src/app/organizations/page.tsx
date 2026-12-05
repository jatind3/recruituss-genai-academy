"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, Check, Copy, GraduationCap, Loader2, Plus, RefreshCw, Users } from "lucide-react";

type Workspace = { id:string; name:string; slug:string; organization_type:string; status:string; created_at:string };
type Membership = { id:string; role:string; status:string; organization:Workspace | null };

export default function OrganizationsPage() {
  const router = useRouter();
  const [memberships,setMemberships] = useState<Membership[]>([]);
  const [name,setName] = useState("");
  const [kind,setKind] = useState("team");
  const [email,setEmail] = useState("");
  const [role,setRole] = useState("learner");
  const [inviteWorkspace,setInviteWorkspace] = useState("");
  const [inviteUrl,setInviteUrl] = useState("");
  const [busy,setBusy] = useState(false);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/organizations");
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Could not load workspaces.");
      setMemberships(payload.workspaces || []);
      if (!inviteWorkspace && payload.workspaces?.[0]?.organization?.id) setInviteWorkspace(payload.workspaces[0].organization.id);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load workspaces."); }
    finally { setLoading(false); }
  }, [inviteWorkspace]);

  useEffect(() => { void load(); }, [load]);

  async function createWorkspace(event:FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      const response=await fetch("/api/organizations",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,organization_type:kind})});
      const payload=await response.json();
      if(!response.ok) throw new Error(payload.error||"Workspace creation failed.");
      setName(""); setNotice("Workspace created. You are its owner."); await load();
      setInviteWorkspace(payload.workspace.id);
    } catch(e) { setError(e instanceof Error?e.message:"Workspace creation failed."); }
    finally { setBusy(false); }
  }

  async function createInvite(event:FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setNotice(""); setInviteUrl("");
    try {
      const response=await fetch("/api/organizations",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({organization_id:inviteWorkspace,email,role})});
      const payload=await response.json();
      if(!response.ok) throw new Error(payload.error||"Invitation failed.");
      setInviteUrl(payload.invite_url); setNotice(payload.notice); setEmail("");
    } catch(e) { setError(e instanceof Error?e.message:"Invitation failed."); }
    finally { setBusy(false); }
  }

  const owned=memberships.filter(m=>m.organization);
  return <main className="zone-organizations min-h-screen bg-[#f4f7fc] text-[#102044]">
    <header className="border-b border-[#dce5f1] bg-white"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5"><Link href="/" className="font-bold">RecruitUSS <span className="font-normal text-slate-500">/ Workspaces</span></Link><Link href="/" className="text-sm text-blue-700 hover:underline">Back to academy</Link></div></header>
    <div className="mx-auto max-w-6xl px-5 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-blue-700">Multi-tenant workspace</p><h1 className="mt-2 text-3xl font-bold">Your organizations</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Create a private space for your campus, training cohort or enterprise team. Invite members with workspace-scoped roles.</p></div><button onClick={()=>void load()} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold"><RefreshCw size={15}/> Refresh</button></div>
      {error&&<p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice&&<p role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700"><Building2 size={20}/></span><div><h2 className="font-semibold">Workspace memberships</h2><p className="text-xs text-slate-500">Only organizations you belong to are shown.</p></div></div>
          {loading?<div className="flex items-center gap-2 py-12 text-sm text-slate-500"><Loader2 className="animate-spin" size={16}/> Loading workspaces…</div>:owned.length===0?<div className="py-12 text-center"><Users className="mx-auto text-slate-300" size={30}/><p className="mt-3 font-semibold">No organization workspaces yet</p><p className="mt-1 text-xs text-slate-500">Create one to get started, or accept an invitation.</p></div>:<div className="mt-5 space-y-3">{owned.map(m=>m.organization&&<article key={m.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"><Link href={`/organizations/${m.organization.id}`} className="min-w-0 flex-1"><div className="font-semibold">{m.organization.name}</div><div className="mt-1 text-xs text-slate-500">{m.organization.organization_type} · {m.role.replace("_"," ")} · {m.organization.status}</div><div className="mt-2 text-[10px] font-semibold text-blue-700">Manage workspace →</div></Link><span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-semibold text-emerald-700">{m.status}</span></article>)}</div>}
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 text-violet-700"><Plus size={20}/></span><div><h2 className="font-semibold">Create a workspace</h2><p className="text-xs text-slate-500">You will become the workspace owner.</p></div></div>
          <form onSubmit={createWorkspace} className="mt-5 space-y-4"><label className="block text-xs font-medium text-slate-600">Workspace name<input required minLength={2} maxLength={120} value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Acme AI Academy" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"/></label><label className="block text-xs font-medium text-slate-600">Workspace type<select value={kind} onChange={e=>setKind(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"><option value="team">Team</option><option value="academy">Academy</option><option value="college">College / Campus</option><option value="bootcamp">Bootcamp</option><option value="enterprise">Enterprise</option></select></label><button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{busy?<Loader2 size={16} className="animate-spin"/>:<Plus size={16}/>} Create workspace</button></form>
        </section>
      </div>
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-50 text-cyan-700"><GraduationCap size={20}/></span><div><h2 className="font-semibold">Invite a member</h2><p className="text-xs text-slate-500">Invitation links expire after seven days and can be used once.</p></div></div>
        <form onSubmit={createInvite} className="mt-5 grid gap-4 md:grid-cols-[1.2fr_1.2fr_.8fr_auto] md:items-end">
          <label className="block text-xs font-medium text-slate-600">Workspace<select required value={inviteWorkspace} onChange={e=>setInviteWorkspace(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"><option value="">Select workspace</option>{owned.map(m=>m.organization&&<option key={m.organization.id} value={m.organization.id}>{m.organization.name}</option>)}</select></label>
          <label className="block text-xs font-medium text-slate-600">Member email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="person@company.com" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"/></label>
          <label className="block text-xs font-medium text-slate-600">Role<select value={role} onChange={e=>setRole(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"><option value="learner">Learner</option><option value="instructor">Instructor</option><option value="evaluator">Evaluator</option><option value="org_admin">Organization admin</option><option value="billing_admin">Billing admin</option></select></label>
          <button disabled={busy||!inviteWorkspace} className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">Create invite <ArrowRight size={15}/></button>
        </form>
        {inviteUrl&&<div className="mt-5 rounded-xl border border-cyan-200 bg-cyan-50 p-4"><p className="text-xs font-semibold text-cyan-900">One-time invitation link</p><div className="mt-2 flex flex-wrap gap-2"><input readOnly value={inviteUrl} className="min-w-0 flex-1 rounded-lg border border-cyan-200 bg-white px-3 py-2 text-xs text-slate-700"/><button onClick={()=>void navigator.clipboard.writeText(inviteUrl)} className="inline-flex items-center gap-2 rounded-lg bg-cyan-800 px-3 py-2 text-xs font-semibold text-white"><Copy size={13}/> Copy link</button></div><p className="mt-2 text-[11px] text-cyan-900">Email delivery is not configured. Send this link securely to the invited person. Treat it as a password.</p></div>}
      </section>
      <p className="mt-6 text-xs leading-5 text-slate-500">Workspace pages are an initial onboarding slice. Cohort management, subscription entitlements and analytics are separate release gates and are not implied by workspace creation.</p>
    </div>
  </main>;
}
