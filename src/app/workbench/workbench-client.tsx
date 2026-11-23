"use client";

import { useMemo, useState } from "react";

type Runtime = "idle" | "loading" | "success" | "error";
type Language = "python" | "sql" | "pyspark" | "kql" | "json" | "yaml";

const starters: Record<Language, string> = {
  python: `# Python practice
def solve(nums):
    # Write your solution here
    return nums

print(solve([1, 2, 3]))
`,
  sql: `-- SQL practice
SELECT
    department,
    COUNT(*) AS employee_count,
    AVG(salary) AS average_salary
FROM employees
GROUP BY department
ORDER BY average_salary DESC;
`,
  pyspark: `# PySpark practice (syntax workspace)
from pyspark.sql import functions as F

result = (
    df.groupBy("department")
      .agg(F.count("*").alias("employee_count"))
)
result.show()
`,
  kql: `// Azure Data Explorer / Log Analytics KQL
Requests
| where TimeGenerated >= ago(24h)
| summarize RequestCount = count() by bin(TimeGenerated, 1h)
| order by TimeGenerated desc
`,
  json: `{
  "ticket_id": "T-1001",
  "category": "account_access",
  "confidence": 0.94
}`,
  yaml: `name: genai-data-pipeline
trigger:
  - main
pool:
  vmImage: ubuntu-latest
steps:
  - script: python --version
    displayName: Check Python
`
};

const samples = [
  { name: "employees", sql: "CREATE TABLE employees (id INTEGER, name TEXT, department TEXT, salary REAL); INSERT INTO employees VALUES (1,'Asha','Data',90000),(2,'Ravi','AI',110000),(3,'Meera','Data',105000),(4,'Kabir','Platform',95000),(5,'Nina','AI',120000);" },
  { name: "tickets", sql: "CREATE TABLE tickets (ticket_id TEXT, category TEXT, priority TEXT, confidence REAL); INSERT INTO tickets VALUES ('T-1001','account_access','high',0.94),('T-1002','billing','medium',0.81),('T-1003','product_feedback','low',0.76);" }
];

declare global {
  interface Window {
    loadPyodide?: (options?: Record<string, unknown>) => Promise<any>;
    initSqlJs?: (options?: Record<string, unknown>) => Promise<any>;
  }
}

async function loadScript(src: string) {
  await new Promise<void>((resolve, reject) => {
    const existing = document.querySelector('script[data-runtime="' + src + '"]') as HTMLScriptElement | null;
    if (existing?.dataset.loaded === "true") return resolve();
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Runtime could not be loaded")), { once: true });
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

export default function UniversalWorkbench() {
  const [language, setLanguage] = useState<Language>("python");
  const [code, setCode] = useState(starters.python);
  const [runtime, setRuntime] = useState<Runtime>("idle");
  const [output, setOutput] = useState("Run your code to see output here.");
  const [activeTab, setActiveTab] = useState<"output" | "guide">("output");
  const [runtimeLabel, setRuntimeLabel] = useState("Browser runtime");
  const [busy, setBusy] = useState(false);

  const descriptions = useMemo(() => ({
    python: "Execute Python in an isolated WebAssembly runtime. No server-side code execution.",
    sql: "Run SQL against a temporary in-browser SQLite database with sample employees and tickets tables.",
    pyspark: "PySpark syntax and notebook practice. A Spark cluster is not attached, so distributed Spark jobs do not execute here.",
    kql: "Write Azure Data Explorer and Log Analytics queries. Query execution requires an Azure-connected Kusto cluster.",
    json: "Validate JSON syntax locally.",
    yaml: "YAML authoring workspace. Validation is not enabled in this browser build."
  } as Record<Language, string>), []);

  function changeLanguage(next: Language) {
    setLanguage(next);
    setCode(starters[next]);
    setRuntime("idle");
    setOutput("Ready. Run your code to see output here.");
    setRuntimeLabel(next === "python" ? "Pyodide · WebAssembly" : next === "sql" ? "SQLite · WebAssembly" : "Local editor");
  }

  async function runCode() {
    setBusy(true);
    setRuntime("loading");
    setActiveTab("output");
    setOutput("Preparing runtime…");
    try {
      if (language === "python" || language === "pyspark") {
        if (language === "pyspark" && /from pyspark|SparkSession|\.show\(/.test(code)) {
          throw new Error("This workspace does not include a Spark cluster or PySpark package. Use the PySpark editor for authoring; run Spark jobs in your Databricks workspace.");
        }
        if (!window.loadPyodide) {
          await loadScript("https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js");
        }
        if (!window.loadPyodide) throw new Error("Python runtime did not initialize.");
        const py = await window.loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/" });
        await py.runPythonAsync("import sys\nfrom io import StringIO\n_output = StringIO()\n_old_stdout = sys.stdout\nsys.stdout = _output");
        await py.runPythonAsync(code);
        const result = await py.runPythonAsync("sys.stdout = _old_stdout\n_output.getvalue()");
        setOutput(String(result || "Execution completed. No output was printed."));
        setRuntime("success");
        setRuntimeLabel("Pyodide · WebAssembly");
      } else if (language === "sql") {
        if (!window.initSqlJs) {
          await loadScript("https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-wasm.js");
        }
        if (!window.initSqlJs) throw new Error("SQLite runtime did not initialize.");
        const SQL = await window.initSqlJs({ locateFile: (file: string) => "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/" + file });
        const db = new SQL.Database();
        samples.forEach((sample) => db.run(sample.sql));
        const statements = code.split(";").map((s) => s.trim()).filter(Boolean);
        const results: string[] = [];
        for (const statement of statements) {
          const rows = db.exec(statement);
          if (rows.length) {
            const table = [rows[0].columns.join(" | "), ...rows[0].values.map((row: unknown[]) => row.map((v) => String(v ?? "NULL")).join(" | "))];
            results.push(table.join("\n"));
          } else {
            results.push("Statement executed successfully.");
          }
        }
        db.close();
        setOutput(results.join("\n\n") || "Query completed. No rows returned.");
        setRuntime("success");
        setRuntimeLabel("SQLite · WebAssembly");
      } else if (language === "json") {
        const parsed = JSON.parse(code);
        setOutput("Valid JSON\n\n" + JSON.stringify(parsed, null, 2));
        setRuntime("success");
        setRuntimeLabel("JSON parser");
      } else if (language === "kql") {
        if (!code.trim()) throw new Error("Enter a KQL query first.");
        setOutput("KQL syntax workspace only. To execute this query, connect it to an Azure Data Explorer or Log Analytics workspace. No Azure query was sent.");
        setRuntime("success");
        setRuntimeLabel("KQL · editor validation only");
      } else {
        setOutput("YAML editor is ready. YAML parsing is not configured in this browser build, so this content has not been validated.");
        setRuntime("success");
        setRuntimeLabel("YAML · editor only");
      }
    } catch (error) {
      setRuntime("error");
      setOutput(error instanceof Error ? error.message : "Execution failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="zone-workbench min-h-screen px-4 py-6 md:px-7">
      <div className="mx-auto max-w-[1600px]">
        <a href="/practice-lab" className="text-xs font-semibold text-blue-700">← Practical labs</a>
        <header className="mb-6 mt-4 flex flex-wrap items-end justify-between gap-4">
          <div><div className="text-[10px] font-bold uppercase tracking-[.22em] text-teal-700">RECRUITUSS · ENGINEERING WORKSPACE</div><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">Universal Code Workbench</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">One workspace for Python, SQL, GenAI engineering and Azure data-platform practice.</p></div>
          <div className="flex flex-wrap gap-2 text-[11px]"><span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-600">Python runtime</span><span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-600">SQL runtime</span><span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-600">Azure authoring</span></div>
        </header>

        <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["PYTHON & GENAI","Functions · APIs · JSON · RAG"],
            ["SQL & DATABASES","Joins · CTEs · Windows · Modeling"],
            ["AZURE DATA","ADF · Synapse · ADLS · Databricks"],
            ["SPARK & KQL","PySpark · Delta · Auto Loader · Kusto"]
          ].map(([title, desc]) => <div key={title} className="rounded-xl border border-slate-200 bg-white p-4"><div className="text-[10px] font-bold tracking-wider text-blue-700">{title}</div><p className="mt-2 text-xs text-slate-600">{desc}</p></div>)}
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1220] shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 bg-[#111b2d] px-4 py-3">
            <div className="flex items-center gap-3"><div className="flex gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-rose-400"/><i className="h-2.5 w-2.5 rounded-full bg-amber-300"/><i className="h-2.5 w-2.5 rounded-full bg-emerald-400"/></div><span className="text-xs font-semibold text-slate-200">practice / main</span></div>
            <div className="flex flex-wrap items-center gap-2"><label htmlFor="language" className="text-[10px] text-slate-400">LANGUAGE</label><select id="language" value={language} onChange={(e) => changeLanguage(e.target.value as Language)} className="rounded-lg border border-slate-600 bg-[#1a2940] px-3 py-2 text-xs text-slate-100"><option value="python">Python 3</option><option value="sql">SQL · SQLite</option><option value="pyspark">PySpark</option><option value="kql">Azure KQL</option><option value="json">JSON</option><option value="yaml">YAML / Pipelines</option></select><button onClick={() => setCode(starters[language])} className="rounded-lg border border-slate-600 px-3 py-2 text-xs text-slate-300 hover:bg-slate-700">Reset</button><button onClick={runCode} disabled={busy} className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 disabled:opacity-50">{busy ? "Running…" : "▶ Run"}</button></div>
          </div>
          <div className="grid min-h-[590px] lg:grid-cols-[minmax(0,1fr)_390px]">
            <div className="min-w-0 border-b border-slate-700 lg:border-b-0 lg:border-r">
              <div className="flex items-center justify-between border-b border-slate-700 px-4 py-2"><span className="text-[11px] text-slate-300">main.{language === "python" ? "py" : language === "sql" ? "sql" : language === "pyspark" ? "py" : language === "kql" ? "kql" : language}</span><span className="text-[10px] text-slate-500">UTF-8 · editable</span></div>
              <textarea aria-label="Universal code editor" spellCheck={false} autoCapitalize="off" autoCorrect="off" value={code} onChange={(e) => setCode(e.target.value)} className="min-h-[520px] w-full resize-y border-0 bg-[#0b1220] p-5 font-mono text-[13px] leading-7 text-[#d6e5fa] outline-none focus:ring-0" />
            </div>
            <aside className="flex min-h-[300px] flex-col bg-[#0e1727]">
              <div className="flex border-b border-slate-700"><button onClick={() => setActiveTab("output")} className={"px-4 py-3 text-xs " + (activeTab === "output" ? "border-b-2 border-emerald-400 text-white" : "text-slate-400")}>Console</button><button onClick={() => setActiveTab("guide")} className={"px-4 py-3 text-xs " + (activeTab === "guide" ? "border-b-2 border-emerald-400 text-white" : "text-slate-400")}>Runtime guide</button></div>
              {activeTab === "output" ? <div className="flex-1 p-4"><div className="mb-3 flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Output</span><span className={"text-[10px] " + (runtime === "error" ? "text-rose-300" : runtime === "success" ? "text-emerald-300" : "text-slate-500")}>{runtime.toUpperCase()}</span></div><pre className="whitespace-pre-wrap break-words font-mono text-xs leading-6 text-slate-200">{output}</pre></div> : <div className="p-4"><div className="text-xs font-semibold text-slate-200">{runtimeLabel}</div><p className="mt-2 text-xs leading-6 text-slate-400">{descriptions[language]}</p>{language === "sql" && <div className="mt-4 rounded-lg bg-slate-800 p-3 text-[11px] leading-5 text-slate-300">Available tables: <code>employees</code>, <code>tickets</code>. The database resets on each run.</div>}{language === "python" && <div className="mt-4 rounded-lg bg-slate-800 p-3 text-[11px] leading-5 text-slate-300">Standard Python runs in WebAssembly. Internet access and arbitrary local file access are not provided.</div>}</div>}
              <div className="border-t border-slate-700 p-4 text-[10px] leading-5 text-slate-500">Execution happens in your browser for Python and SQLite. This does not connect to production Azure, Databricks, Supabase or external GenAI APIs.</div>
            </aside>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-700 bg-[#111b2d] px-4 py-2 text-[10px] text-slate-500"><span>{runtimeLabel}</span><span>RecruitUSS Learning Environment</span></div>
        </section>
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900"><strong>Execution boundaries:</strong> Python and SQLite are executable locally. PySpark, KQL and Azure pipeline files are authoring modes until connected to their real cloud runtimes. Never paste production credentials or secrets into this practice editor.</div>
      </div>
    </main>
  );
}
