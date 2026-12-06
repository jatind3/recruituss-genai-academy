"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Loader2, RefreshCw, Shield, Users } from "lucide-react";
import { Button, EmptyState, PageHeader, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "@/components/ui";

type Member={id:string;user_id:string;role:string;status:string;joined_at:string|null};
type Subscription={id:string;status:string;current_period_start:string|null;current_period_end:string|null;plan:{name:string;code:string;audience:string;amount_minor:number;currency:string;seat_limit:number|null;entitlements:Record<string,unknown>}|null};

export default function OrganizationDetailPage(){
 const params=useParams<{id:string}>(); const id=params.id;
 const [members,setMembers]=useState<Member[]>([]); const [subscription,setSubscription]=useState<Subscription|null>(null);
 const [loading,setLoading]=useState(true); const [error,setError]=useState(""); const [busy,setBusy]=useState("");
 const load=useCallback(async()=>{
  setLoading(true);setError("");
  try{
   const [mr,sr]=await Promise.all([fetch(`/api/organizations/${id}/members`),fetch(`/api/organizations/${id}/subscription`)]);
   const [m,s]=await Promise.all([mr.json(),sr.json()]);
   if(!mr.ok)throw new Error(m.error||"Could not load member roster.");
   setMembers(m.members||[]);setSubscription(sr.ok?s.subscription:null);
  }catch(e){setError(e instanceof Error?e.message:"Could not load workspace.");}
  finally{setLoading(false);}
 },[id]);
 useEffect(()=>{void load()},[load]);
 async function updateMember(member:Member,patch:{role?:string;status?:string}){
  setBusy(member.id);setError("");
  try{const response=await fetch(`/api/organizations/${id}/members`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({membership_id:member.id,...patch})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Update failed.");setMembers(current=>current.map(m=>m.id===member.id?{...m,...data.member}:m));}
  catch(e){setError(e instanceof Error?e.message:"Update failed.");}
  finally{setBusy("")}
 }
 return <main className="zone-organizations min-h-screen bg-[#f4f7fc] text-[#102044]"><header className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5"><Link href="/organizations" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"><ArrowLeft size={16}/> Workspaces</Link><Link href="/" className="text-sm text-slate-500">Academy</Link></div></header>
 <div className="mx-auto max-w-6xl px-5 py-10"><PageHeader className="mb-8" eyebrow="Organization administration" title="Workspace members" description="Manage tenant-scoped roles and membership status." actions={<Button variant="secondary" onClick={()=>void load()} leadingIcon={<RefreshCw size={15}/>} disabled={loading}>Refresh</Button>}/>
 {error&&<p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
 <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_300px]"><section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-center gap-3"><Users className="text-blue-700"/><div><h2 className="font-semibold">Member directory</h2><p className="text-xs text-slate-500">{members.length} memberships visible to your role</p></div></div>
 {loading?<div className="flex items-center gap-2 py-12 text-sm text-slate-500"><Loader2 className="animate-spin" size={16}/> Loading…</div>:members.length===0?<EmptyState title="No members to show" description="No memberships are available to this workspace role yet." icon={<Users size={22}/>} />:<Table label="Workspace member directory"><TableHead><TableRow><TableHeaderCell>Member</TableHeaderCell><TableHeaderCell>Workspace role</TableHeaderCell><TableHeaderCell>Membership status</TableHeaderCell></TableRow></TableHead><TableBody>{members.map(m=><TableRow key={m.id}><TableCell><div className="font-semibold">{m.role==="owner"?"Workspace owner":"Member"}</div><div className="mt-1 break-all font-mono text-[11px] text-slate-500">{m.user_id}</div><div className="mt-1 text-xs text-slate-500">{m.joined_at?new Date(m.joined_at).toLocaleDateString():"Invitation pending"}</div></TableCell><TableCell><select aria-label={`Role for ${m.user_id}`} disabled={m.role==="owner"||busy===m.id} value={m.role} onChange={e=>void updateMember(m,{role:e.target.value})} className="min-h-11 max-w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs"><option value="owner">Owner</option><option value="org_admin">Organization admin</option><option value="instructor">Instructor</option><option value="evaluator">Evaluator</option><option value="learner">Learner</option><option value="billing_admin">Billing admin</option></select></TableCell><TableCell><select aria-label={`Status for ${m.user_id}`} disabled={m.role==="owner"||busy===m.id} value={m.status} onChange={e=>void updateMember(m,{status:e.target.value})} className="min-h-11 max-w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs"><option value="active">Active</option><option value="suspended">Suspended</option><option value="removed">Removed</option></select></TableCell></TableRow>)}</TableBody></Table>}
 </section><aside className="space-y-5"><section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><Shield className="text-violet-700" size={18}/><h2 className="font-semibold">Subscription</h2></div>{subscription?<><p className="mt-4 text-lg font-semibold">{subscription.plan?.name||"Plan"}</p><p className="mt-1 text-xs capitalize text-slate-500">Status: {subscription.status.replace("_"," ")}</p>{subscription.current_period_end&&<p className="mt-3 text-xs text-slate-500">Period ends {new Date(subscription.current_period_end).toLocaleDateString()}</p>}<p className="mt-3 text-[10px] leading-5 text-slate-400">Entitlements are informational until server-side enforcement is enabled.</p></>:<p className="mt-4 text-xs leading-5 text-slate-500">No active subscription is available. Subscription checkout and provisioning are not yet enabled.</p>}</section><section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="font-semibold">Invite members</h2><p className="mt-2 text-xs leading-5 text-slate-500">Create a role-scoped invite link from the workspace onboarding page.</p><Link href="/organizations" className="mt-4 inline-block text-xs font-semibold text-blue-700">Open invitations →</Link></section></aside></div>
 </div></main>;
}
