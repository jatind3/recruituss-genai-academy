"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, LockKeyhole } from "lucide-react";

function AcceptInvitationContent() {
  const params=useSearchParams();
  const router=useRouter();
  const [status,setStatus]=useState<"checking"|"ready"|"busy"|"success"|"error">("checking");
  const [message,setMessage]=useState("Checking your invitation…");
  const token=params.get("token")||"";

  useEffect(()=>{setStatus(token.length>=32?"ready":"error");if(token.length<32)setMessage("The invitation link is missing or invalid.");},[token]);

  async function accept() {
    setStatus("busy");setMessage("Accepting invitation…");
    try {
      const response=await fetch("/api/organizations/accept-invite",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token})});
      const payload=await response.json();
      if(!response.ok) throw new Error(payload.error||"Could not accept this invitation.");
      setStatus("success");setMessage("You have joined the organization workspace.");
      setTimeout(()=>router.replace("/organizations"),1200);
    } catch(e) {setStatus("error");setMessage(e instanceof Error?e.message:"Could not accept invitation.");}
  }

  return <main className="grid min-h-screen place-items-center bg-[#f4f7fc] px-5 text-[#102044]"><section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
    <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-700">{status==="success"?<CheckCircle2 size={26}/>:status==="busy"||status==="checking"?<Loader2 className="animate-spin" size={25}/>:<LockKeyhole size={25}/>}</span>
    <h1 className="mt-5 text-2xl font-bold">Organization invitation</h1>
    <p className="mt-3 text-sm leading-6 text-slate-600">{message}</p>
    {status==="ready"&&<button onClick={()=>void accept()} className="mt-6 w-full rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white">Accept invitation</button>}
    {status==="error"&&<Link href="/login" className="mt-6 inline-block rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white">Sign in</Link>}
    {status==="success"&&<Link href="/organizations" className="mt-6 inline-block text-sm font-semibold text-blue-700">Open workspaces</Link>}
    <p className="mt-6 text-[11px] leading-5 text-slate-400">You must be signed in using the email address the invitation was sent to. Invitation links are single-use and expire after seven days.</p>
  </section></main>;
}


export default function AcceptInvitationPage() {
  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center bg-[#f4f7fc] px-5 text-[#102044]"><p className="text-sm text-slate-600">Loading invitation…</p></main>}>
      <AcceptInvitationContent />
    </Suspense>
  );
}
