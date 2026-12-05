"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrainCircuit, Loader2, LockKeyhole, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [callbackError, setCallbackError] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setCallbackError(params.get("error") === "auth_callback");
    if (params.get("mode") === "signup") setMode("signup");
  }, []);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");

    try {
      const supabase = createClient();
      if (mode === "login") {
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", authData.user.id)
          .maybeSingle();
        const requestedNext = new URLSearchParams(window.location.search).get("next");
        const safeNext = requestedNext?.startsWith("/") && !requestedNext.startsWith("//")
          ? requestedNext
          : profile?.role === "admin" ? "/admin" : "/";
        router.replace(safeNext);
        router.refresh();
      } else {
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (authError) throw authError;
        if (data.session) {
          router.replace("/");
          router.refresh();
        } else {
          setMessage("Check your email to confirm your account. Your learner profile will be created automatically after registration.");
        }
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Authentication failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="zone-login ambient flex min-h-screen items-center justify-center px-5 py-10">
      <div className="grid-glow pointer-events-none fixed inset-0 opacity-70" />
      <section className="glass relative w-full max-w-md rounded-3xl border border-violet-300/15 p-7 shadow-glow md:p-9">
        <Link href="/" className="mb-8 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500"><BrainCircuit size={23}/></span>
          <span><span className="block text-base font-bold">RecruitUSS</span><span className="block text-[10px] font-semibold uppercase tracking-[.2em] text-violet-300">GenAI Academy</span></span>
        </Link>
        <div className="text-[10px] font-bold uppercase tracking-[.2em] text-violet-300">Your learning journey starts here</div>
        <h1 className="mt-2 text-2xl font-semibold">{mode === "login" ? "Welcome back" : "Create your learner account"}</h1>
        <p className="mt-2 text-sm text-[#a99fbb]">{mode === "login" ? "Sign in to continue your academy journey." : "Register to access the RecruitUSS GenAI Academy."}</p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          {mode === "signup" && <label className="block text-xs text-[#b7adc7]">Full name<input required value={fullName} onChange={e=>setFullName(e.target.value)} autoComplete="name" className="mt-2 w-full rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 text-sm outline-none focus:border-violet-400/50"/></label>}
          <label className="block text-xs text-[#b7adc7]"><Mail size={13} className="mr-1 inline"/> Email address<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" className="mt-2 w-full rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 text-sm outline-none focus:border-violet-400/50"/></label>
          <label className="block text-xs text-[#b7adc7]"><LockKeyhole size={13} className="mr-1 inline"/> Password<input required minLength={8} type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete={mode==="login"?"current-password":"new-password"} className="mt-2 w-full rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 text-sm outline-none focus:border-violet-400/50"/></label>
          {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-xs text-red-200">{error}</p>}
          {message && <p role="status" className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-xs text-emerald-200">{message}</p>}
          {callbackError && <p role="alert" className="text-xs text-red-200">Email confirmation failed. Please try signing in again.</p>}
          <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:opacity-60">
            {busy && <Loader2 size={16} className="animate-spin"/>}{mode==="login"?"Sign in":"Create account"}
          </button>
        </form>
        <p className="mt-6 text-center text-xs text-[#948aa5]">{mode==="login"?"New to the academy?":"Already registered?"} <button type="button" onClick={()=>{setMode(mode==="login"?"signup":"login");setError("");setMessage("");}} className="font-semibold text-violet-300 hover:text-violet-200">{mode==="login"?"Create an account":"Sign in"}</button></p>
        <p className="mt-5 text-center text-[10px] leading-5 text-[#716780]">New registrations receive learner access by default. Administrator privileges are assigned separately and cannot be selected during sign-up.</p>
      </section>
    </main>
  );
}
