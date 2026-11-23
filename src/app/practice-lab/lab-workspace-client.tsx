"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { submitAcademyLab } from "./actions";

type Task = {
  id: string;
  title: string;
  prompt: string;
  task_type: string;
  options: any[];
  points: number;
  position: number;
  difficulty?: string;
  code_language?: string;
  function_signature?: string;
  constraints_text?: string;
  examples?: any[];
  test_cases?: any[];
  hints?: string[];
};

type RuntimeStatus = "idle" | "running" | "passed" | "error";

declare global {
  interface Window {
    loadPyodide?: (options?: Record<string, unknown>) => Promise<any>;
    initSqlJs?: (options?: Record<string, unknown>) => Promise<any>;
  }
}

async function loadRuntimeScript(src: string) {
  await new Promise<void>((resolve, reject) => {
    const existing = document.querySelector('script[data-runtime="' + src + '"]') as HTMLScriptElement | null;
    if (existing?.dataset.loaded === "true") return resolve();
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("The code runtime could not be loaded.")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.runtime = src;
    script.onload = () => { script.dataset.loaded = "true"; resolve(); };
    script.onerror = () => reject(new Error("Could not load the browser runtime. Check your network connection."));
    document.head.appendChild(script);
  });
}

const sqlSetup = `
CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, department TEXT, salary REAL);
INSERT INTO employees VALUES (1,'Asha','Data',90000),(2,'Ravi','AI',110000),(3,'Meera','Data',105000),(4,'Kabir','Platform',95000),(5,'Nina','AI',120000);
CREATE TABLE tickets (ticket_id TEXT, category TEXT, priority TEXT, confidence REAL, status TEXT);
INSERT INTO tickets VALUES ('T-1001','account_access','high',0.94,'open'),('T-1002','billing','medium',0.81,'closed'),('T-1003','rag_retrieval','high',0.91,'open');
CREATE TABLE rag_documents (doc_id INTEGER PRIMARY KEY, title TEXT, owner_team TEXT, access_level TEXT, version INTEGER, is_active INTEGER);
INSERT INTO rag_documents VALUES (1,'HR Leave Policy','HR','employee',3,1),(2,'Vector Search Runbook','Engineering','restricted',2,1),(3,'Customer Support Guide','Support','employee',5,1),(4,'Model Risk Standard','Risk','restricted',4,1);
CREATE TABLE document_chunks (chunk_id INTEGER PRIMARY KEY, doc_id INTEGER, chunk_index INTEGER, token_count INTEGER, embedding_model TEXT, updated_at TEXT);
INSERT INTO document_chunks VALUES (101,1,0,420,'text-embedding-3-small','2026-11-20'),(102,1,1,380,'text-embedding-3-small','2026-11-20'),(201,2,0,510,'text-embedding-3-large','2026-11-21'),(301,3,0,290,'text-embedding-3-small','2026-11-22'),(401,4,0,610,'text-embedding-3-large','2026-11-22');
CREATE TABLE retrieval_events (query_id TEXT, user_id TEXT, chunk_id INTEGER, rank_position INTEGER, similarity_score REAL, is_authorized INTEGER, created_at TEXT);
INSERT INTO retrieval_events VALUES ('Q-1','U-1',101,1,0.94,1,'2026-11-22 10:00'),('Q-1','U-1',201,2,0.91,0,'2026-11-22 10:00'),('Q-1','U-1',301,3,0.86,1,'2026-11-22 10:00'),('Q-2','U-2',201,1,0.96,1,'2026-11-22 10:05'),('Q-2','U-2',401,2,0.89,0,'2026-11-22 10:05');
CREATE TABLE llm_requests (request_id TEXT, model_name TEXT, prompt_tokens INTEGER, completion_tokens INTEGER, latency_ms INTEGER, status TEXT, created_at TEXT);
INSERT INTO llm_requests VALUES ('R-1','gpt-4.1-mini',1200,280,820,'success','2026-11-22 09:00'),('R-2','gpt-4.1-mini',1800,360,910,'success','2026-11-22 09:10'),('R-3','gpt-4.1',2400,520,1850,'success','2026-11-22 09:15'),('R-4','gpt-4.1',900,0,5000,'timeout','2026-11-22 09:20');
CREATE TABLE agent_tool_events (event_id INTEGER PRIMARY KEY, run_id TEXT, agent_name TEXT, tool_name TEXT, status TEXT, retry_count INTEGER, duration_ms INTEGER);
INSERT INTO agent_tool_events VALUES (1,'A-1','ticket_triage','search_kb','success',0,120),(2,'A-1','ticket_triage','get_ticket','success',0,85),(3,'A-2','refund_agent','update_order','timeout',2,3000),(4,'A-2','refund_agent','update_order','success',1,450);
CREATE TABLE pipeline_runs (run_id TEXT, pipeline_name TEXT, source_system TEXT, status TEXT, records_processed INTEGER, duration_ms INTEGER, started_at TEXT);
INSERT INTO pipeline_runs VALUES ('P-1','ingest_documents','SharePoint','success',1200,42000,'2026-11-22 08:00'),('P-2','embed_chunks','ADLS Gen2','success',9800,125000,'2026-11-22 08:10'),('P-3','silver_to_gold','Databricks','failed',0,180000,'2026-11-22 08:20'),('P-4','ingest_documents','SharePoint','success',1400,39000,'2026-11-22 09:00');
CREATE TABLE prompt_runs (run_id TEXT, prompt_version TEXT, model_name TEXT, passed INTEGER, latency_ms INTEGER, total_tokens INTEGER);
INSERT INTO prompt_runs VALUES ('PR-1','v1','gpt-4.1-mini',1,760,900),('PR-2','v1','gpt-4.1-mini',0,820,980),('PR-3','v2','gpt-4.1-mini',1,690,850),('PR-4','v2','gpt-4.1-mini',1,710,870);
CREATE TABLE fine_tuning_runs (run_id TEXT, base_model TEXT, adapter TEXT, eval_score REAL, train_tokens INTEGER, duration_minutes INTEGER, status TEXT);
INSERT INTO fine_tuning_runs VALUES ('FT-1','base-small','lora-r8',0.78,120000,34,'completed'),('FT-2','base-small','lora-r16',0.83,160000,48,'completed'),('FT-3','base-small','qlora-r8',0.81,90000,29,'completed');
CREATE TABLE multimodal_assets (asset_id TEXT, modality TEXT, status TEXT, pages INTEGER, duration_seconds REAL, extracted_tokens INTEGER);
INSERT INTO multimodal_assets VALUES ('AS-1','pdf','processed',12,0,4200),('AS-2','audio','processed',0,180,2300),('AS-3','image','failed',0,0,0),('AS-4','video','processed',0,300,5100);
CREATE TABLE agent_runs (run_id TEXT, supervisor TEXT, agent_count INTEGER, status TEXT, total_duration_ms INTEGER);
INSERT INTO agent_runs VALUES ('AG-1','support_supervisor',3,'completed',4200),('AG-2','research_supervisor',4,'failed',9800),('AG-3','support_supervisor',2,'completed',3100);
CREATE TABLE security_events (event_id INTEGER, user_id TEXT, event_type TEXT, resource_id TEXT, allowed INTEGER, created_at TEXT);
INSERT INTO security_events VALUES (1,'U-1','document_read','DOC-1',1,'2026-11-22 10:00'),(2,'U-1','document_read','DOC-2',0,'2026-11-22 10:01'),(3,'U-2','document_read','DOC-4',0,'2026-11-22 10:02');
`;

export default function LabWorkspaceClient({ lab, tasks, attempts, submitted }: {
  lab: any;
  tasks: Task[];
  attempts: any[];
  submitted: boolean;
}) {
  const [activeId, setActiveId] = useState(tasks[0]?.id || "");
  const [solutions, setSolutions] = useState<Record<string, string>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState("");
  const [showHints, setShowHints] = useState(false);
  const [consoleTab, setConsoleTab] = useState<"output" | "tests">("output");
  const [runStatus, setRunStatus] = useState<RuntimeStatus>("idle");
  const [runOutput, setRunOutput] = useState("Run your solution to see the output here.");
  const [runDuration, setRunDuration] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLPreElement>(null);
  const pyodideRef = useRef<any>(null);
  const sqlDbRef = useRef<any>(null);

  const active = tasks.find(t => t.id === activeId) || tasks[0];
  const codeTasks = useMemo(() => tasks.filter(t => t.task_type === "code"), [tasks]);
  const latest = attempts?.[0];
  const index = tasks.findIndex(t => t.id === active?.id);
  const examples = Array.isArray(active?.examples) ? active.examples : [];
  const tests = Array.isArray(active?.test_cases) ? active.test_cases : [];
  const hints = Array.isArray(active?.hints) ? active.hints : [];
  const options = Array.isArray(active?.options) ? active.options : [];
  const language = (active?.code_language || "python").toLowerCase().includes("sql") ? "sql" : "python";
  const code = active ? (solutions[active.id] ?? starterFor(active, lab)) : "";
  const lineCount = Math.max(1, code.split("\n").length);

  function starterFor(task: Task, currentLab: any) {
    if (currentLab?.starter_code && task.position === 1) return String(currentLab.starter_code);
    const signature = String(task.function_signature || "").trim();
    const match = signature.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*\((.*)\)$/);
    if (match && languageFor(task) === "python") {
      return "def " + match[1] + "(" + match[2] + "):\n    # TODO: implement the solution\n    pass\n\n";
    }
    return languageFor(task) === "sql"
      ? (task.function_signature || "-- Write your SQL solution below\nSELECT * FROM employees;\n")
      : "# Write your Python solution below\n";
  }

  function languageFor(task: Task) {
    return String(task.code_language || "python").toLowerCase().includes("sql") ? "sql" : "python";
  }

  function updateCode(value: string) {
    if (active) setSolutions(previous => ({ ...previous, [active.id]: value }));
  }

  function selectTask(taskId: string) {
    setActiveId(taskId);
    setShowHints(false);
    setConsoleTab("output");
    setRunStatus("idle");
    setRunOutput("Run your solution to see the output here.");
    setRunDuration(null);
  }

  function handleEditorKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Tab") {
      event.preventDefault();
      const target = event.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = code.slice(0, start) + "    " + code.slice(end);
      updateCode(next);
      requestAnimationFrame(() => { target.selectionStart = target.selectionEnd = start + 4; });
    }
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      void runCode();
    }
  }

  async function runCode() {
    if (!active || active.task_type !== "code" || busy) return;
    setBusy(true);
    setRunStatus("running");
    setConsoleTab("output");
    setRunOutput("Preparing isolated browser runtime…");
    const startedAt = performance.now();
    try {
      if (language === "python") {
        if (!pyodideRef.current) {
          if (!window.loadPyodide) await loadRuntimeScript("https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js");
          if (!window.loadPyodide) throw new Error("Python runtime did not initialize.");
          pyodideRef.current = await window.loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/" });
        }
        const py = pyodideRef.current;
        const packages: string[] = [];
        if (/^\s*(?:import|from)\s+numpy\b/m.test(code)) packages.push("numpy");
        if (/^\s*(?:import|from)\s+pandas\b/m.test(code)) packages.push("pandas");
        if (packages.length) await py.loadPackage(packages);
        await py.runPythonAsync("import sys\nfrom io import StringIO\n_output = StringIO()\n_old_stdout = sys.stdout\nsys.stdout = _output");
        let result = "";
        try {
          await py.runPythonAsync(code);
          result = await py.runPythonAsync("_output.getvalue()");
        } finally {
          await py.runPythonAsync("sys.stdout = _old_stdout");
        }
        setRunOutput(String(result || "Execution completed. No output was printed.\n\nNote: execution ran successfully; hidden evaluator tests are not connected to this browser runtime yet."));
      } else {
        if (!sqlDbRef.current) {
          if (!window.initSqlJs) await loadRuntimeScript("https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-wasm.js");
          if (!window.initSqlJs) throw new Error("SQLite runtime did not initialize.");
          const SQL = await window.initSqlJs({ locateFile: (file: string) => "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/" + file });
          sqlDbRef.current = new SQL.Database();
          sqlDbRef.current.exec(sqlSetup);
        }
        const results = sqlDbRef.current.exec(code);
        const formatted = results.length
          ? results.map((result: any) => [result.columns.join(" | "), ...result.values.map((row: unknown[]) => row.map(v => String(v ?? "NULL")).join(" | "))].join("\n")).join("\n\n")
          : "Statement executed successfully. No rows returned.";
        setRunOutput(formatted + "\n\nNote: SQL executes in a temporary browser SQLite session, not against production data.");
      }
      setRunStatus("passed");
      setRunDuration(Math.round(performance.now() - startedAt));
    } catch (error) {
      setRunStatus("error");
      setRunOutput(error instanceof Error ? error.message : "Execution failed.");
      setRunDuration(Math.round(performance.now() - startedAt));
    } finally {
      setBusy(false);
    }
  }

  return <main className="zone-labs min-h-screen bg-[#f4f7fc] px-3 py-5 md:px-6">
    <div className="mx-auto max-w-[1680px]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3"><Link href="/practice-lab" className="text-xs font-semibold text-blue-700">← All labs</Link><span className="text-xs text-slate-400">/</span><span className="text-xs font-semibold text-slate-700">{lab.title}</span></div>
        <Link href="/workbench" className="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-700">Open Universal Workbench ↗</Link>
      </div>

      <header className="mb-4 flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
        <div><div className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-700">{lab.category} · {lab.difficulty}</div><h1 className="mt-2 max-w-3xl text-2xl font-extrabold tracking-tight text-slate-950">{lab.title}</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{lab.summary}</p></div>
        <div className="flex flex-wrap gap-2 text-[10px]"><span className="rounded-lg bg-slate-100 px-3 py-2 text-slate-600">{tasks.length} problems</span><span className="rounded-lg bg-slate-100 px-3 py-2 text-slate-600">{codeTasks.length} coding</span><span className="rounded-lg bg-slate-100 px-3 py-2 text-slate-600">{lab.duration_minutes} min</span></div>
      </header>

      {submitted && <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">Submission saved. Your code and written responses are queued for instructor review.</div>}
      {latest && <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs text-blue-900"><span>Latest attempt · {latest.status} {latest.score !== null ? "· " + latest.score + " / " + latest.max_score : "· Awaiting review"}</span>{latest.feedback && <span>{latest.feedback}</span>}</div>}

      <form action={submitAcademyLab}>
        <input type="hidden" name="lab_id" value={lab.id}/><input type="hidden" name="slug" value={lab.slug}/>
        {tasks.map(t => <input key={t.id} type="hidden" name={"code_" + t.id} value={solutions[t.id] ?? (t.task_type === "code" ? starterFor(t, lab) : "")}/>)}
        {tasks.filter(t => t.task_type === "quiz").map(t => <input key={t.id} type="hidden" name={"answer_" + t.id} value={answers[t.id] || ""}/>)}
        <input type="hidden" name="code_submission" value={notes}/>

        <div className="grid items-start gap-4 xl:grid-cols-[250px_minmax(300px,.9fr)_minmax(430px,1.1fr)]">
          <aside className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm xl:sticky xl:top-4">
            <div className="border-b border-slate-200 px-4 py-3"><div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Problem set</div><div className="mt-1 text-sm font-bold text-slate-900">{tasks.length} challenges</div></div>
            <nav className="max-h-[68vh] overflow-y-auto p-2">{tasks.map((task, i) => {
              const completed = task.task_type === "quiz" ? Boolean(answers[task.id]) : Boolean(solutions[task.id]?.trim());
              return <button type="button" key={task.id} onClick={() => selectTask(task.id)} className={"mb-1 flex w-full items-start gap-3 rounded-lg px-3 py-3 text-left transition " + (active?.id === task.id ? "bg-blue-50 ring-1 ring-blue-200" : "hover:bg-slate-50")}>
                <span className={"mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md text-[10px] font-bold " + (completed ? "bg-emerald-100 text-emerald-700" : active?.id === task.id ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500")}>{completed ? "✓" : i + 1}</span>
                <span className="min-w-0"><span className="block text-xs font-semibold leading-5 text-slate-800">{task.title}</span><span className="mt-1 block text-[9px] uppercase tracking-wide text-slate-400">{task.task_type} · {task.points} pts</span></span>
              </button>;
            })}</nav>
            <div className="border-t border-slate-200 p-3"><div className="mb-2 flex justify-between text-[10px] text-slate-500"><span>Problem navigation</span><span>{index + 1}/{tasks.length}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{ width: tasks.length ? ((index + 1) / tasks.length * 100) + "%" : "0%" }}/></div></div>
          </aside>

          <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {active ? <>
              <div className="border-b border-slate-200 px-5 py-4"><div className="flex flex-wrap items-center gap-2"><span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">Problem {index + 1}</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] capitalize text-slate-600">{active.difficulty || lab.difficulty}</span><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] text-emerald-700">{active.points} points</span></div><h2 className="mt-2 text-xl font-extrabold text-slate-950">{active.title}</h2></div>
              <div className="max-h-[72vh] overflow-y-auto p-5">
                <div className="whitespace-pre-wrap text-sm leading-7 text-slate-700">{active.prompt}</div>
                {active.function_signature && <div className="mt-5"><h3 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">{languageFor(active) === "sql" ? "SQL starter dataset · complete the query" : "Function signature"}</h3><pre className="overflow-x-auto rounded-lg bg-[#111b2d] p-3 font-mono text-xs text-emerald-300">{active.function_signature}</pre></div>}
                {active.constraints_text && <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4"><h3 className="text-[10px] font-bold uppercase tracking-wider text-amber-900">Constraints</h3><p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-amber-900">{active.constraints_text}</p></div>}
                {examples.length > 0 && <div className="mt-5"><h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Examples</h3><div className="mt-2 space-y-2">{examples.map((ex: any, i: number) => <div key={i} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs"><div className="font-semibold text-slate-700">Example {i + 1}</div><p className="mt-2 text-slate-600">Input: {ex.input}</p><p className="mt-1 text-slate-600">Output: {ex.output}</p>{ex.explanation && <p className="mt-1 text-slate-500">{ex.explanation}</p>}</div>)}</div></div>}
                {tests.length > 0 && <div className="mt-5"><details className="rounded-lg border border-slate-200 p-3"><summary className="cursor-pointer text-xs font-semibold text-slate-700">Evaluation scenarios ({tests.length})</summary><div className="mt-3 space-y-2">{tests.map((test: any, i: number) => <div key={i} className="rounded-md bg-slate-50 p-3 text-xs"><b>{test.name || "Scenario " + (i + 1)}</b><p className="mt-1 text-slate-600">Input: {test.input}</p><p className="mt-1 text-slate-600">Expected: {test.expected}</p></div>)}</div><p className="mt-3 text-[10px] leading-5 text-amber-700">These are author-provided evaluation scenarios. Automated hidden-test grading is not connected yet.</p></details></div>}
                {hints.length > 0 && <div className="mt-5"><button type="button" onClick={() => setShowHints(v => !v)} className="text-xs font-semibold text-blue-700">{showHints ? "Hide hints" : "Show hints"} ({hints.length})</button>{showHints && <ol className="mt-3 list-decimal space-y-2 pl-5 text-xs leading-6 text-slate-600">{hints.map((hint: string, i: number) => <li key={i}>{hint}</li>)}</ol>}</div>}
                {active.task_type === "quiz" && <div className="mt-6 space-y-2"><div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Choose one answer</div>{options.map((option: any) => <label key={option.id} className={"flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-xs " + (answers[active.id] === option.id ? "border-blue-400 bg-blue-50" : "border-slate-200 hover:bg-slate-50")}><input type="radio" checked={answers[active.id] === option.id} onChange={() => setAnswers(previous => ({ ...previous, [active.id]: option.id }))}/><span className="text-slate-700">{option.label}</span></label>)}</div>}
              </div>
              <div className="flex justify-between border-t border-slate-200 p-3"><button type="button" disabled={index <= 0} onClick={() => selectTask(tasks[index - 1]?.id)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 disabled:opacity-30">← Previous</button><button type="button" disabled={index >= tasks.length - 1} onClick={() => selectTask(tasks[index + 1]?.id)} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white disabled:opacity-30">Next problem →</button></div>
            </> : <div className="p-8 text-sm text-slate-500">No problems configured.</div>}
          </section>

          <aside className="min-w-0 overflow-hidden rounded-xl border border-slate-800 bg-[#0b1220] shadow-lg xl:sticky xl:top-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 bg-[#111b2d] px-4 py-3"><div><div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Code workspace</div><div className="mt-1 text-xs font-semibold text-white">{language === "sql" ? "SQL · SQLite" : "Python 3 · Pyodide"}</div></div><Link href="/workbench" className="rounded-md border border-slate-600 px-3 py-2 text-[10px] font-semibold text-slate-200 hover:bg-slate-700">Universal editor ↗</Link></div>
            {active?.task_type === "code" ? <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 px-4 py-2"><span className="text-[10px] text-slate-400">solution.{language === "sql" ? "sql" : "py"}</span><div className="flex items-center gap-3"><span className={"text-[10px] " + (runStatus === "error" ? "text-rose-300" : runStatus === "passed" ? "text-emerald-300" : "text-slate-500")}>{runStatus === "passed" ? "EXECUTED" : runStatus.toUpperCase()}</span><button type="button" onClick={() => updateCode(starterFor(active, lab))} className="text-[10px] text-slate-400 hover:text-white">Reset code</button></div></div>
              <div className="flex min-h-[410px] bg-[#0b1220]">
                <pre ref={gutterRef} aria-hidden="true" className="select-none overflow-hidden border-r border-slate-800 px-3 pt-4 text-right font-mono text-[12px] leading-6 text-slate-600">{Array.from({ length: lineCount }, (_, i) => i + 1).join("\n")}</pre>
                <textarea ref={editorRef} aria-label={"Code editor for " + active.title} spellCheck={false} autoCapitalize="off" autoCorrect="off" wrap="off" value={code} onChange={e => updateCode(e.target.value)} onKeyDown={handleEditorKeyDown} onScroll={e => { if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop; }} className="min-h-[410px] min-w-0 flex-1 resize-y border-0 bg-transparent p-4 font-mono text-[12px] leading-6 text-slate-100 outline-none focus:ring-0 placeholder:text-slate-600"/>
              </div>
              <div className="flex items-center justify-between border-t border-slate-700 bg-[#111b2d] px-4 py-3"><span className="text-[10px] text-slate-500">Tab indent · Ctrl+Enter to run</span><button type="button" onClick={() => void runCode()} disabled={busy} className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 disabled:opacity-50">{busy ? "Running…" : "▶ Run code"}</button></div>
            </> : <div className="p-5 text-xs leading-6 text-slate-400">{active?.task_type === "quiz" ? "Select your answer in the problem statement. Your choice is retained as you navigate." : "Write your response in Engineering notes below. It will be included with your submission."}</div>}
            <div className="border-t border-slate-700">
              <div className="flex border-b border-slate-700"><button type="button" onClick={() => setConsoleTab("output")} className={"px-4 py-3 text-[10px] " + (consoleTab === "output" ? "border-b-2 border-emerald-400 text-white" : "text-slate-400")}>Console</button><button type="button" onClick={() => setConsoleTab("tests")} className={"px-4 py-3 text-[10px] " + (consoleTab === "tests" ? "border-b-2 border-emerald-400 text-white" : "text-slate-400")}>Test cases ({tests.length})</button></div>
              {consoleTab === "output" ? <div className="min-h-[150px] p-4"><div className="mb-2 flex items-center justify-between"><span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Execution output</span>{runDuration !== null && <span className="text-[9px] text-slate-500">{runDuration} ms</span>}</div><pre className="whitespace-pre-wrap break-words font-mono text-[11px] leading-5 text-slate-200">{runOutput}</pre></div> : <div className="min-h-[150px] p-4"><p className="text-[10px] leading-5 text-slate-400">{tests.length ? "The evaluation scenarios are provided in the problem statement. Hidden-test execution will be enabled when the server-side judge is connected." : "No evaluation scenarios have been authored for this task yet."}</p></div>}
            </div>
            <div className="border-t border-slate-700 p-4"><label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Engineering notes</label><textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} placeholder="Approach, correctness, time complexity, space complexity…" className="mt-2 w-full rounded-lg border border-slate-700 bg-[#111b2d] p-3 text-xs leading-5 text-slate-100 placeholder:text-slate-500"/></div>
          </aside>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"><div><div className="text-sm font-bold text-slate-900">Ready to submit?</div><p className="mt-1 text-xs text-slate-500">Your selected answers, code solutions and engineering notes will be saved as a versioned attempt.</p></div><button type="submit" disabled={!tasks.length} className="rounded-lg bg-blue-600 px-6 py-3 text-xs font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-40">Submit all solutions →</button></div>
      </form>

      <section className="mt-5 rounded-xl border border-slate-200 bg-white p-4"><div className="text-xs font-bold text-slate-800">Attempt history</div><div className="mt-3 space-y-2">{attempts.map(a => <div key={a.id} className="flex flex-wrap justify-between gap-2 border-b border-slate-100 py-2 text-xs text-slate-500"><span>{new Date(a.submitted_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span><span className="font-semibold text-slate-700">{a.score !== null ? a.score + "/" + a.max_score : a.status}</span></div>)}</div></section>
      <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[10px] leading-5 text-amber-900"><strong>Runtime boundary:</strong> Python and SQLite execute in your browser using WebAssembly. This is a learning runtime, not an isolated production sandbox. Do not enter credentials, private documents or production data.</div>
    </div>
  </main>;
}
