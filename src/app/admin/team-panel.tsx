"use client";

import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, Loader2, Mail, RefreshCw, Shield, UserRound, UserX } from "lucide-react";
import Link from "next/link";

type Member = { id: string; email: string | null; full_name: string | null; role: string; created_at: string; banned_until: string | null };

export default function AdminTeamPanel() {
  const [members, setMembers] = useState<Member[]>([]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadMembers() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/members", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Unable to load team members.");
      setMembers(payload.members || []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load team members.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadMembers(); }, []);

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/admin/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Invitation could not be sent.");
      setMessage(`Invitation sent to ${email}. They will receive learner access by default.`);
      setEmail("");
      await loadMembers();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Invitation could not be sent.");
    } finally {
      setBusy(false);
    }
  }

  async function suspend(member: Member) {
    if (!window.confirm(`Suspend access for ${member.email || "this member"}? Their academy data will be retained.`)) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/admin/members", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: member.id, action: member.banned_until ? "restore" : "suspend" }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Member access could not be updated.");
      setMessage(payload.message || "Member access updated.");
      await loadMembers();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Member access could not be updated.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <Link href="/" className="inline-flex items-center gap-2 text-xs text-violet-300 hover:text-violet-200"><ArrowLeft size={14}/> Back to academy</Link>
      <section className="glass rounded-2xl p-6">
        <div className="flex items-center gap-2 text-sm font-semibold"><Mail size={17} className="text-violet-300"/> Invite a team member</div>
        <p className="mt-2 text-xs leading-5 text-[#948aa5]">Invited users join as learners. Admin privileges must be assigned separately by an existing administrator.</p>
        <form onSubmit={invite} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="student@example.com" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 text-sm outline-none focus:border-violet-400/50"/>
          <button disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 py-3 text-xs font-semibold text-white hover:bg-violet-400 disabled:opacity-60">{busy?<Loader2 size={15} className="animate-spin"/>:<Mail size={15}/>} Send invitation</button>
        </form>
      </section>
      <section className="glass rounded-2xl p-6">
        <div className="mb-5 flex items-center justify-between"><div><div className="text-sm font-semibold">Academy members</div><div className="mt-1 text-xs text-[#948aa5]">Member access can be suspended without deleting their learning records.</div></div><button onClick={()=>void loadMembers()} aria-label="Refresh members" className="rounded-lg border border-white/10 p-2 text-[#b7adc7] hover:bg-white/[.05]"><RefreshCw size={15}/></button></div>
        {error&&<p role="alert" className="mb-4 rounded-xl bg-red-400/10 p-3 text-xs text-red-200">{error}</p>}
        {message&&<p role="status" className="mb-4 rounded-xl bg-emerald-400/10 p-3 text-xs text-emerald-200">{message}</p>}
        {loading?<div className="py-8 text-center text-xs text-[#948aa5]">Loading members…</div>:members.length===0?<div className="py-8 text-center text-xs text-[#948aa5]">No members found.</div>:<div className="divide-y divide-white/[.07]">{members.map(member=><div key={member.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-violet-500/15 text-violet-200"><UserRound size={16}/></div><div className="min-w-0 flex-1"><div className="truncate text-xs font-semibold">{member.full_name || member.email || member.id}</div><div className="mt-1 truncate text-[10px] text-[#8e849f]">{member.email}</div></div><div className="flex items-center gap-2"><span className="inline-flex items-center gap-1 rounded-full bg-white/[.05] px-2.5 py-1 text-[10px] text-[#b7adc7]"><Shield size={11}/>{member.role}</span>{member.role!=="admin"&&<button disabled={busy} onClick={()=>void suspend(member)} className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-[10px] text-[#b7adc7] hover:border-red-300/30 hover:text-red-200 disabled:opacity-50"><UserX size={12}/>{member.banned_until?"Restore access":"Suspend"}</button>}</div></div>)}</div>}
      </section>
      <p className="text-[10px] leading-5 text-[#716780]">Suspension blocks sign-in while retaining learner records. Admin accounts are protected from suspension in this console. Team administration requires the server-only SUPABASE_SECRET_KEY environment variable.</p>
    </div>
  );
}
