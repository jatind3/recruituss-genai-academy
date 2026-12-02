"use client";

import { useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

type Runtime = "idle" | "loading" | "success" | "error";
type Language = "python" | "sql" | "pyspark" | "kql" | "json" | "yaml";

const starters: Record<Language, string> = {
  python: `# Python practice — variables persist between runs
def solve(nums):
    # Write your solution here
    return nums

print(solve([1, 2, 3]))
`,
  sql: `-- SalesDB practice — revenue by product category
SELECT
    p.Category,
    COUNT(o.OrderID) AS OrderCount,
    SUM(o.Sales) AS TotalSales
FROM Orders o
JOIN Products p ON p.ProductID = o.ProductID
GROUP BY p.Category
ORDER BY TotalSales DESC;
`,
  pyspark: `# PySpark practice (authoring mode)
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

const sampleSetup = `
CREATE TABLE employees (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  salary REAL NOT NULL,
  joining_date TEXT
);
INSERT INTO employees (id,name,department,salary,joining_date) VALUES
  (1,'Asha','Data',90000,'2023-01-12'),
  (2,'Ravi','AI',110000,'2022-08-03'),
  (3,'Meera','Data',105000,'2021-11-19'),
  (4,'Kabir','Platform',95000,'2024-02-15'),
  (5,'Nina','AI',120000,'2020-06-21'),
  (6,'Arjun','Platform',98000,'2023-09-10');

CREATE TABLE tickets (
  ticket_id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  priority TEXT NOT NULL,
  confidence REAL,
  status TEXT
);
INSERT INTO tickets VALUES
  ('T-1001','account_access','high',0.94,'open'),
  ('T-1002','billing','medium',0.81,'closed'),
  ('T-1003','product_feedback','low',0.76,'open'),
  ('T-1004','rag_retrieval','high',0.91,'open');

CREATE TABLE rag_documents (
  doc_id INTEGER PRIMARY KEY, title TEXT, owner_team TEXT, access_level TEXT, version INTEGER, is_active INTEGER
);
INSERT INTO rag_documents VALUES
  (1,'HR Leave Policy','HR','employee',3,1),(2,'Vector Search Runbook','Engineering','restricted',2,1),
  (3,'Customer Support Guide','Support','employee',5,1),(4,'Model Risk Standard','Risk','restricted',4,1);

CREATE TABLE document_chunks (
  chunk_id INTEGER PRIMARY KEY, doc_id INTEGER, chunk_index INTEGER, token_count INTEGER, embedding_model TEXT, updated_at TEXT
);
INSERT INTO document_chunks VALUES
  (101,1,0,420,'text-embedding-3-small','2026-11-20'),
  (102,1,1,380,'text-embedding-3-small','2026-11-20'),
  (201,2,0,510,'text-embedding-3-large','2026-11-21'),
  (301,3,0,290,'text-embedding-3-small','2026-11-22'),
  (401,4,0,610,'text-embedding-3-large','2026-11-22');

CREATE TABLE retrieval_events (
  query_id TEXT, user_id TEXT, chunk_id INTEGER, rank_position INTEGER, similarity_score REAL, is_authorized INTEGER, created_at TEXT
);
INSERT INTO retrieval_events VALUES
  ('Q-1','U-1',101,1,0.94,1,'2026-11-22 10:00'),
  ('Q-1','U-1',201,2,0.91,0,'2026-11-22 10:00'),
  ('Q-1','U-1',301,3,0.86,1,'2026-11-22 10:00'),
  ('Q-2','U-2',201,1,0.96,1,'2026-11-22 10:05'),
  ('Q-2','U-2',401,2,0.89,0,'2026-11-22 10:05');

CREATE TABLE llm_requests (
  request_id TEXT, model_name TEXT, prompt_tokens INTEGER, completion_tokens INTEGER, latency_ms INTEGER, status TEXT, created_at TEXT
);
INSERT INTO llm_requests VALUES
  ('R-1','gpt-4.1-mini',1200,280,820,'success','2026-11-22 09:00'),
  ('R-2','gpt-4.1-mini',1800,360,910,'success','2026-11-22 09:10'),
  ('R-3','gpt-4.1',2400,520,1850,'success','2026-11-22 09:15'),
  ('R-4','gpt-4.1',900,0,5000,'timeout','2026-11-22 09:20');

CREATE TABLE agent_tool_events (
  event_id INTEGER PRIMARY KEY, run_id TEXT, agent_name TEXT, tool_name TEXT, status TEXT, retry_count INTEGER, duration_ms INTEGER
);
INSERT INTO agent_tool_events VALUES
  (1,'A-1','ticket_triage','search_kb','success',0,120),
  (2,'A-1','ticket_triage','get_ticket','success',0,85),
  (3,'A-2','refund_agent','update_order','timeout',2,3000),
  (4,'A-2','refund_agent','update_order','success',1,450);

CREATE TABLE pipeline_runs (
  run_id TEXT, pipeline_name TEXT, source_system TEXT, status TEXT, records_processed INTEGER, duration_ms INTEGER, started_at TEXT
);
INSERT INTO pipeline_runs VALUES
  ('P-1','ingest_documents','SharePoint','success',1200,42000,'2026-11-22 08:00'),
  ('P-2','embed_chunks','ADLS Gen2','success',9800,125000,'2026-11-22 08:10'),
  ('P-3','silver_to_gold','Databricks','failed',0,180000,'2026-11-22 08:20'),
  ('P-4','ingest_documents','SharePoint','success',1400,39000,'2026-11-22 09:00');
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
 
-- SalesDB practice schema based on the supplied ER diagram
CREATE TABLE Products (
  ProductID INTEGER PRIMARY KEY,
  Product TEXT NOT NULL,
  Category TEXT NOT NULL,
  Price REAL NOT NULL
);
INSERT INTO Products VALUES
 (1,'Laptop','Electronics',1200),(2,'Phone','Electronics',800),(3,'Desk','Furniture',350),
 (4,'Chair','Furniture',180),(5,'Headphones','Accessories',120),(6,'Monitor','Electronics',420),
 (7,'Keyboard','Accessories',75),(8,'Bookshelf','Furniture',260);

CREATE TABLE Customers (
  CustomerID INTEGER PRIMARY KEY,
  FirstName TEXT NOT NULL,
  LastName TEXT NOT NULL,
  Country TEXT,
  Score INTEGER
);
INSERT INTO Customers VALUES
 (1,'Ava','Sharma','India',92),(2,'Noah','Patel','India',78),(3,'Mia','Rossi','Italy',88),
 (4,'Liam','Smith','USA',65),(5,'Zoe','Chen','Singapore',95),(6,'Ethan','Brown','USA',72),
 (7,'Isha','Khan','India',NULL),(8,'Leo','Martin','France',84);

CREATE TABLE Employees (
  EmployeeID INTEGER PRIMARY KEY,
  FirstName TEXT NOT NULL,
  LastName TEXT NOT NULL,
  Department TEXT NOT NULL,
  BirthDate TEXT,
  Gender TEXT,
  Salary REAL,
  ManagerID INTEGER,
  FOREIGN KEY (ManagerID) REFERENCES Employees(EmployeeID)
);
INSERT INTO Employees VALUES
 (1,'Olivia','Reed','Sales','1984-04-12','F',125000,NULL),
 (2,'James','Wilson','Sales','1990-07-22','M',82000,1),
 (3,'Sophia','Garcia','Sales','1993-02-08','F',79000,1),
 (4,'Benjamin','Lee','Operations','1987-11-03','M',94000,NULL),
 (5,'Amelia','Davis','Operations','1994-06-19','F',72000,4),
 (6,'Lucas','Miller','Technology','1988-09-14','M',118000,NULL),
 (7,'Isabella','Taylor','Technology','1992-12-01','F',99000,6);

CREATE TABLE Orders (
  OrderID INTEGER PRIMARY KEY,
  ProductID INTEGER NOT NULL,
  CustomerID INTEGER NOT NULL,
  SalesPersonID INTEGER NOT NULL,
  OrderDate TEXT NOT NULL,
  ShipDate TEXT,
  OrderStatus TEXT NOT NULL,
  ShipAddress TEXT,
  BillAddress TEXT,
  Quantity INTEGER NOT NULL,
  Sales REAL NOT NULL,
  CreationTime TEXT,
  FOREIGN KEY (ProductID) REFERENCES Products(ProductID),
  FOREIGN KEY (CustomerID) REFERENCES Customers(CustomerID),
  FOREIGN KEY (SalesPersonID) REFERENCES Employees(EmployeeID)
);
INSERT INTO Orders VALUES
 (1001,1,1,2,'2026-01-05','2026-01-08','Shipped','Bengaluru','Bengaluru',1,1200,'2026-01-05 09:00'),
 (1002,2,2,3,'2026-01-12','2026-01-14','Shipped','Mumbai','Mumbai',2,1600,'2026-01-12 10:30'),
 (1003,3,3,2,'2026-02-02','2026-02-07','Shipped','Milan','Milan',1,350,'2026-02-02 11:10'),
 (1004,4,4,3,'2026-02-16',NULL,'Processing','New York','New York',3,540,'2026-02-16 14:00'),
 (1005,5,5,2,'2026-03-03','2026-03-04','Shipped','Singapore','Singapore',2,240,'2026-03-03 08:45'),
 (1006,6,6,3,'2026-03-21','2026-03-24','Shipped','Chicago','Chicago',2,840,'2026-03-21 13:20'),
 (1007,7,1,2,'2026-04-02',NULL,'Processing','Bengaluru','Bengaluru',4,300,'2026-04-02 16:40'),
 (1008,8,7,3,'2026-04-18','2026-04-22','Shipped','Delhi','Delhi',1,260,'2026-04-18 09:15'),
 (1009,1,8,2,'2026-05-09','2026-05-12','Shipped','Paris','Paris',1,1200,'2026-05-09 12:05'),
 (1010,2,5,3,'2026-05-25',NULL,'Cancelled','Singapore','Singapore',1,800,'2026-05-25 15:00'),
 (1011,3,2,2,'2026-06-04','2026-06-09','Shipped','Pune','Pune',2,700,'2026-06-04 10:00'),
 (1012,6,3,3,'2026-06-19','2026-06-21','Shipped','Rome','Rome',1,420,'2026-06-19 17:30');

-- Staging and historized dimension tables for data-engineering exercises
CREATE TABLE StageOrders (
  StageRowID INTEGER PRIMARY KEY,
  OrderID INTEGER NOT NULL,
  ProductID INTEGER,
  CustomerID INTEGER,
  Sales REAL,
  ModifiedAt TEXT
);
INSERT INTO StageOrders VALUES
 (1,2001,1,1,1200,'2026-06-01 09:00'),
 (2,2001,1,1,1200,'2026-06-01 09:05'),
 (3,2002,2,2,1600,'2026-06-01 10:00'),
 (4,2003,3,3,350,'2026-06-02 08:30');

CREATE TABLE DimCustomer (
  CustomerSK INTEGER PRIMARY KEY,
  CustomerID INTEGER NOT NULL,
  FirstName TEXT NOT NULL,
  Country TEXT,
  ValidFrom TEXT NOT NULL,
  ValidTo TEXT,
  IsCurrent INTEGER NOT NULL
);
INSERT INTO DimCustomer VALUES
 (101,1,'Ava','India','2024-01-01','2025-08-31',0),
 (102,1,'Ava','Singapore','2025-09-01',NULL,1),
 (103,2,'Noah','India','2024-01-01',NULL,1),
 (104,3,'Mia','Italy','2024-01-01',NULL,1);

`;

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

function formatSqlResults(results: any[]) {
  if (!results?.length) return "Statement executed successfully. No rows returned.";
  return results.map((result: any) => {
    const header = result.columns.join(" | ");
    const rows = result.values.map((row: unknown[]) => row.map(value => String(value ?? "NULL")).join(" | "));
    return [header, ...rows].join("\n");
  }).join("\n\n");
}

export default function UniversalWorkbench() {
  const [language, setLanguage] = useState<Language>("python");
  const [code, setCode] = useState(starters.python);
  const [runtime, setRuntime] = useState<Runtime>("idle");
  const [output, setOutput] = useState("Run your code to see output here.");
  const [activeTab, setActiveTab] = useState<"output" | "guide">("output");
  const [runtimeLabel, setRuntimeLabel] = useState("Browser runtime");
  const [busy, setBusy] = useState(false);
  const [showSchema, setShowSchema] = useState(false);
  const pyodideRef = useRef<any>(null);
  const sqlDbRef = useRef<any>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLPreElement>(null);

  const descriptions = useMemo(() => ({
    python: "Execute Python in a WebAssembly runtime. Variables persist between runs in this browser session. No server-side code execution.",
    sql: "Execute SQL against a persistent in-browser SQLite database. Create tables, insert records, then query them across runs.",
    pyspark: "PySpark notebook authoring. This browser build has no Spark cluster, so distributed Spark jobs must run in Databricks.",
    kql: "Write Azure Data Explorer and Log Analytics KQL. Execution requires an Azure-connected Kusto cluster.",
    json: "Parse and pretty-print JSON locally.",
    yaml: "YAML authoring workspace. YAML parsing is not configured in this browser build."
  } as Record<Language, string>), []);

  function changeLanguage(next: Language) {
    setLanguage(next);
    setCode(starters[next]);
    setRuntime("idle");
    setOutput("Ready. Run your code to see output here.");
    setRuntimeLabel(next === "python" ? "Pyodide · WebAssembly" : next === "sql" ? "SQLite · WebAssembly" : "Local authoring");
  }

  function resetEditor() {
    setCode(starters[language]);
    setRuntime("idle");
    setOutput("Editor reset. Your runtime session was preserved.");
  }

  function resetSqlSession() {
    if (sqlDbRef.current) {
      sqlDbRef.current.close();
      sqlDbRef.current = null;
    }
    setRuntime("idle");
    setOutput("SQLite database reset. The GenAI practice tables and SalesDB tables will be recreated on the next run.");
  }

  function handleEditorKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Tab") {
      event.preventDefault();
      const target = event.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = code.slice(0, start) + "    " + code.slice(end);
      setCode(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      void runCode();
    }
  }

  async function runCode() {
    if (busy) return;
    setBusy(true);
    setRuntime("loading");
    setActiveTab("output");
    setOutput("Preparing runtime…");
    const startedAt = performance.now();
    try {
      if (language === "python") {
        if (!pyodideRef.current) {
          if (!window.loadPyodide) {
            await loadScript("https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js");
          }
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
        setOutput(String(result || "Execution completed. No output was printed."));
        setRuntime("success");
        setRuntimeLabel("Pyodide · WebAssembly");
      } else if (language === "sql") {
        if (!sqlDbRef.current) {
          if (!window.initSqlJs) {
            await loadScript("https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-wasm.js");
          }
          if (!window.initSqlJs) throw new Error("SQLite runtime did not initialize.");
          const SQL = await window.initSqlJs({ locateFile: (file: string) => "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/" + file });
          const db = new SQL.Database();
          db.exec(sampleSetup);
          sqlDbRef.current = db;
        }
        const results = sqlDbRef.current.exec(code);
        setOutput(formatSqlResults(results));
        setRuntime("success");
        setRuntimeLabel("SQLite · persistent browser session");
      } else if (language === "json") {
        const parsed = JSON.parse(code);
        setOutput("Valid JSON\n\n" + JSON.stringify(parsed, null, 2));
        setRuntime("success");
        setRuntimeLabel("JSON parser");
      } else if (language === "pyspark") {
        if (!code.trim()) throw new Error("Enter a PySpark example first.");
        setOutput("PySpark authoring mode only. No Spark runtime or cluster is attached. Copy this notebook code into Databricks to execute it.");
        setRuntime("success");
        setRuntimeLabel("PySpark · authoring only");
      } else if (language === "kql") {
        if (!code.trim()) throw new Error("Enter a KQL query first.");
        setOutput("KQL authoring mode only. No Azure Data Explorer or Log Analytics query was sent. Connect an authorized Kusto workspace to execute this query.");
        setRuntime("success");
        setRuntimeLabel("KQL · authoring only");
      } else {
        if (!code.trim()) throw new Error("Enter YAML content first.");
        setOutput("YAML editor is ready. YAML parsing is not configured, so this content has not been syntax-validated.");
        setRuntime("success");
        setRuntimeLabel("YAML · authoring only");
      }
      const elapsed = Math.round(performance.now() - startedAt);
      setOutput(previous => previous + "\n\n⏱ " + elapsed + " ms");
    } catch (error) {
      setRuntime("error");
      setOutput(error instanceof Error ? error.message : "Execution failed.");
    } finally {
      setBusy(false);
    }
  }

  const lineCount = Math.max(1, code.split("\n").length);

  return (
    <main className="zone-workbench min-h-screen px-4 py-6 md:px-7">
      <div className="mx-auto max-w-[1600px]">
        <a href="/practice-lab" className="text-xs font-semibold text-blue-700">← Practical labs</a>
        <header className="mb-6 mt-4 flex flex-wrap items-end justify-between gap-4">
          <div><div className="text-[10px] font-bold uppercase tracking-[.22em] text-teal-700">RECRUITUSS · ENGINEERING WORKSPACE</div><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">Universal Code Workbench</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">One workspace for Python, SQL, GenAI engineering and Azure data-platform practice.</p></div>
          <div className="flex flex-wrap gap-2 text-[11px]"><span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-600">Python · executable</span><span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-600">SQL · executable</span><span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-600">Azure · authoring</span></div>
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
            <div className="flex items-center gap-3"><div className="flex gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-rose-400"/><i className="h-2.5 w-2.5 rounded-full bg-amber-300"/><i className="h-2.5 w-2.5 rounded-full bg-emerald-400"/></div><span className="text-xs font-semibold text-slate-200">recruituss / universal-workbench</span></div>
            <div className="flex flex-wrap items-center gap-2"><label htmlFor="language" className="text-[10px] text-slate-400">LANGUAGE</label><select id="language" value={language} onChange={(e) => changeLanguage(e.target.value as Language)} className="rounded-lg border border-slate-600 bg-[#1a2940] px-3 py-2 text-xs text-slate-100"><option value="python">Python 3</option><option value="sql">SQL · SQLite</option><option value="pyspark">PySpark · Databricks</option><option value="kql">Azure KQL</option><option value="json">JSON</option><option value="yaml">YAML / Pipelines</option></select><button onClick={resetEditor} className="rounded-lg border border-slate-600 px-3 py-2 text-xs text-slate-300 hover:bg-slate-700">Reset code</button>{language === "sql" && <button onClick={resetSqlSession} className="rounded-lg border border-rose-400/30 px-3 py-2 text-xs text-rose-200 hover:bg-rose-400/10">Reset database</button>}<button onClick={() => void runCode()} disabled={busy} className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 disabled:opacity-50">{busy ? "Running…" : "▶ Run · Ctrl+Enter"}</button></div>
          </div>
          <div className="grid min-h-[650px] lg:grid-cols-[minmax(0,1fr)_390px]">
            <div className="min-w-0 border-b border-slate-700 lg:border-b-0 lg:border-r">
              <div className="flex items-center justify-between border-b border-slate-700 px-4 py-2"><span className="text-[11px] text-slate-300">main.{language === "python" || language === "pyspark" ? "py" : language === "sql" ? "sql" : language}</span><span className="text-[10px] text-slate-500">UTF-8 · {lineCount} lines · Tab indentation</span></div>
              <div className="flex min-h-[590px] bg-[#0b1220]">
                <pre ref={gutterRef} aria-hidden="true" className="select-none overflow-hidden border-r border-slate-800 px-3 pt-5 text-right font-mono text-[13px] leading-7 text-slate-600">{Array.from({length:lineCount},(_,i)=>i+1).join("\n")}</pre>
                <textarea ref={editorRef} aria-label="Universal code editor" spellCheck={false} autoCapitalize="off" autoCorrect="off" wrap="off" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={handleEditorKeyDown} onScroll={e=>{if(gutterRef.current)gutterRef.current.scrollTop=e.currentTarget.scrollTop;}} className="min-h-[590px] min-w-0 flex-1 resize-y border-0 bg-transparent p-5 font-mono text-[13px] leading-7 text-[#d6e5fa] outline-none focus:ring-0" />
              </div>
            </div>
            <aside className="flex min-h-[300px] flex-col bg-[#0e1727]">
              <div className="flex border-b border-slate-700"><button onClick={() => setActiveTab("output")} className={"px-4 py-3 text-xs " + (activeTab === "output" ? "border-b-2 border-emerald-400 text-white" : "text-slate-400")}>Console</button><button onClick={() => setActiveTab("guide")} className={"px-4 py-3 text-xs " + (activeTab === "guide" ? "border-b-2 border-emerald-400 text-white" : "text-slate-400")}>Runtime guide</button></div>
              {activeTab === "output" ? <div className="flex-1 p-4"><div className="mb-3 flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Output</span><span className={"text-[10px] " + (runtime === "error" ? "text-rose-300" : runtime === "success" ? "text-emerald-300" : "text-slate-500")}>{runtime.toUpperCase()}</span></div><pre className="whitespace-pre-wrap break-words font-mono text-xs leading-6 text-slate-200">{output}</pre></div> : <div className="p-4"><div className="text-xs font-semibold text-slate-200">{runtimeLabel}</div><p className="mt-2 text-xs leading-6 text-slate-400">{descriptions[language]}</p>{language === "sql" && <><button onClick={()=>setShowSchema(v=>!v)} className="mt-4 text-[11px] font-semibold text-emerald-300">{showSchema?"Hide":"Show"} sample schema</button>{showSchema&&<pre className="mt-2 overflow-x-auto rounded-lg bg-slate-800 p-3 text-[10px] leading-5 text-slate-300">SalesDB.Products(ProductID,Product,Category,Price)\nSalesDB.Customers(CustomerID,FirstName,LastName,Country,Score)\nSalesDB.Employees(EmployeeID,FirstName,LastName,Department,BirthDate,Gender,Salary,ManagerID)\nSalesDB.Orders(OrderID,ProductID,CustomerID,SalesPersonID,OrderDate,ShipDate,OrderStatus,ShipAddress,BillAddress,Quantity,Sales,CreationTime)\nSalesDB.StageOrders(StageRowID,OrderID,ProductID,CustomerID,Sales,ModifiedAt)\nSalesDB.DimCustomer(CustomerSK,CustomerID,FirstName,Country,ValidFrom,ValidTo,IsCurrent)\n\nemployees(id,name,department,salary,joining_date)\ntickets(ticket_id,category,priority,confidence,status)\nrag_documents(doc_id,title,owner_team,access_level,version,is_active)\ndocument_chunks(chunk_id,doc_id,chunk_index,token_count,embedding_model,updated_at)\nretrieval_events(query_id,user_id,chunk_id,rank_position,similarity_score,is_authorized,created_at)\nllm_requests(request_id,model_name,prompt_tokens,completion_tokens,latency_ms,status,created_at)\nagent_tool_events(event_id,run_id,agent_name,tool_name,status,retry_count,duration_ms)\npipeline_runs(run_id,pipeline_name,source_system,status,records_processed,duration_ms,started_at)\\nprompt_runs(run_id,prompt_version,model_name,passed,latency_ms,total_tokens)\\nfine_tuning_runs(run_id,base_model,adapter,eval_score,train_tokens,duration_minutes,status)\\nmultimodal_assets(asset_id,modality,status,pages,duration_seconds,extracted_tokens)\\nagent_runs(run_id,supervisor,agent_count,status,total_duration_ms)\\nsecurity_events(event_id,user_id,event_type,resource_id,allowed,created_at)</pre>}</>}{language === "python" && <div className="mt-4 rounded-lg bg-slate-800 p-3 text-[11px] leading-5 text-slate-300">Standard Python runs in WebAssembly. Internet access and arbitrary local file access are not provided.</div>}{language === "pyspark" && <div className="mt-4 rounded-lg bg-slate-800 p-3 text-[11px] leading-5 text-slate-300">Author in this editor, then run in your Databricks workspace with a configured cluster.</div>}</div>}
              <div className="border-t border-slate-700 p-4 text-[10px] leading-5 text-slate-500">Python and SQLite execute locally in WebAssembly. PySpark, KQL and YAML are authoring modes until connected to their real cloud runtimes. No code is sent to a RecruitUSS server.</div>
            </aside>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-700 bg-[#111b2d] px-4 py-2 text-[10px] text-slate-500"><span>{runtimeLabel}</span><span>RecruitUSS Learning Environment</span></div>
        </section>
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900"><strong>Execution boundaries:</strong> Python and SQLite run locally in the browser. PySpark, KQL, Azure Data Factory and Synapse examples are authoring modes until connected to real cloud runtimes. Never paste production credentials or secrets into this practice editor.</div>
      </div>
    </main>
  );
}
