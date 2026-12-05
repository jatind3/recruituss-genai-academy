"use client";

import { useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

type Runtime = "idle" | "loading" | "success" | "authoring" | "error";
type Language = "python" | "sql" | "pyspark" | "kql" | "json" | "yaml";

const starters: Record<Language, string> = {
  python: `# Python practice — variables persist between runs
def solve(nums):
    # Write your solution here
    return nums

print(solve([1, 2, 3]))
`,
  sql: `-- Learner CSV dataset — revenue by product category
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
-- RecruitUSS SQL practice dataset: imported from the five learner-provided CSV files.
-- Original column names and NULL values are preserved.

CREATE TABLE Customers (
  CustomerID INTEGER PRIMARY KEY,
  FirstName TEXT,
  LastName TEXT,
  Country TEXT,
  Score REAL
);
INSERT INTO Customers VALUES
 (1,'Jossef','Goldberg','Germany',350),
 (2,'Kevin','Brown','USA',900),
 (3,'Mary',NULL,'USA',750),
 (4,'Mark','Schwarz','Germany',500),
 (5,'Anna','Adams','USA',NULL);

CREATE TABLE Employees (
  EmployeeID INTEGER PRIMARY KEY,
  FirstName TEXT,
  LastName TEXT,
  Department TEXT,
  BirthDate TEXT,
  Gender TEXT,
  Salary INTEGER,
  ManagerID INTEGER
);
INSERT INTO Employees VALUES
 (1,'Frank','Lee','Marketing','1988-12-05','M',55000,NULL),
 (2,'Kevin','Brown','Marketing','1972-11-25','M',65000,1),
 (3,'Mary',NULL,'Sales','1986-01-05','F',75000,1),
 (4,'Michael','Ray','Sales','1977-02-10','M',90000,2),
 (5,'Carol','Baker','Sales','1982-02-11','F',55000,3);

CREATE TABLE Products (
  ProductID INTEGER PRIMARY KEY,
  Product TEXT,
  Category TEXT,
  Price REAL
);
INSERT INTO Products VALUES
 (101,'Bottle','Accessories',10),
 (102,'Tire','Accessories',15),
 (103,'Socks','Clothing',20),
 (104,'Caps','Clothing',25),
 (105,'Gloves','Clothing',30);

CREATE TABLE Orders (
  OrderID INTEGER PRIMARY KEY,
  ProductID INTEGER,
  CustomerID INTEGER,
  SalesPersonID INTEGER,
  OrderDate TEXT,
  ShipDate TEXT,
  OrderStatus TEXT,
  ShipAddress TEXT,
  BillAddress TEXT,
  Quantity INTEGER,
  Sales REAL,
  CreationTime TEXT
);
INSERT INTO Orders VALUES
 (1,101,2,3,'2025-01-01','2025-01-05','Delivered','9833 Mt. Dias Blv.','1226 Shoe St.',1,10,'2025-01-01 12:34:56'),
 (2,102,3,3,'2025-01-05','2025-01-10','Shipped','250 Race Court',NULL,1,15,'2025-01-05 23:22:04'),
 (3,101,1,5,'2025-01-10','2025-01-25','Delivered','8157 W. Book','8157 W. Book',2,20,'2025-01-10 18:24:08'),
 (4,105,1,3,'2025-01-20','2025-01-25','Shipped','5724 Victory Lane',NULL,2,60,'2025-01-20 05:50:33'),
 (5,104,2,5,'2025-02-01','2025-02-05','Delivered',NULL,NULL,1,25,'2025-02-01 14:02:41'),
 (6,104,3,5,'2025-02-05','2025-02-10','Delivered','1792 Belmont Rd.',NULL,2,50,'2025-02-06 15:34:57'),
 (7,102,1,1,'2025-02-15','2025-02-27','Delivered','136 Balboa Court',NULL,2,30,'2025-02-16 06:22:01'),
 (8,101,4,3,'2025-02-18','2025-02-27','Shipped','2947 Vine Lane','4311 Clay Rd',3,90,'2025-02-18 10:45:22'),
 (9,101,2,3,'2025-03-10','2025-03-15','Shipped','3768 Door Way',NULL,2,20,'2025-03-10 12:59:04'),
 (10,102,3,5,'2025-03-15','2025-03-20','Shipped',NULL,NULL,0,60,'2025-03-16 23:25:15');

CREATE TABLE OrdersArchive (
  OrderID INTEGER,
  ProductID INTEGER,
  CustomerID INTEGER,
  SalesPersonID INTEGER,
  OrderDate TEXT,
  ShipDate TEXT,
  OrderStatus TEXT,
  ShipAddress TEXT,
  BillAddress TEXT,
  Quantity INTEGER,
  Sales REAL,
  CreationTime TEXT
);
INSERT INTO OrdersArchive VALUES
 (1,101,2,3,'2024-04-01','2024-04-05','Shipped','123 Main St','456 Billing St',1,10,'2024-04-01 12:34:56'),
 (2,102,3,3,'2024-04-05','2024-04-10','Shipped','456 Elm St','789 Billing St',1,15,'2024-04-05 23:22:04'),
 (3,101,1,4,'2024-04-10','2024-04-25','Shipped','789 Maple St','789 Maple St',2,20,'2024-04-10 18:24:08'),
 (4,105,1,3,'2024-04-20','2024-04-25','Shipped','987 Victory Lane',NULL,2,60,'2024-04-20 05:50:33'),
 (4,105,1,3,'2024-04-20','2024-04-25','Delivered','987 Victory Lane',NULL,2,60,'2024-04-20 14:50:33'),
 (5,104,2,5,'2024-05-01','2024-05-05','Shipped','345 Oak St','678 Pine St',1,25,'2024-05-01 14:02:41'),
 (6,104,3,5,'2024-05-05','2024-05-10','Delivered','543 Belmont Rd.',NULL,2,50,'2024-05-06 15:34:57'),
 (6,104,3,5,'2024-05-05','2024-05-10','Delivered','543 Belmont Rd.','3768 Door Way',2,50,'2024-05-07 13:22:05'),
 (6,101,3,5,'2024-05-05','2024-05-10','Delivered','543 Belmont Rd.','3768 Door Way',2,50,'2024-05-12 20:36:55'),
 (7,102,3,5,'2024-06-15','2024-06-20','Shipped','111 Main St','222 Billing St',0,60,'2024-06-16 23:25:15');

-- Convenience staging table for duplicate-key and deduplication exercises.
CREATE TABLE StageOrders AS SELECT * FROM OrdersArchive;

-- Small illustrative SCD Type 2 dimension for historization practice.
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
 (101,1,'Jossef','Germany','2024-01-01','2025-08-31',0),
 (102,1,'Jossef','USA','2025-09-01',NULL,1),
 (103,2,'Kevin','USA','2024-01-01',NULL,1);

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
        setRuntime("authoring");
        setRuntimeLabel("PySpark · authoring only");
      } else if (language === "kql") {
        if (!code.trim()) throw new Error("Enter a KQL query first.");
        setOutput("KQL authoring mode only. No Azure Data Explorer or Log Analytics query was sent. Connect an authorized Kusto workspace to execute this query.");
        setRuntime("authoring");
        setRuntimeLabel("KQL · authoring only");
      } else {
        if (!code.trim()) throw new Error("Enter YAML content first.");
        setOutput("YAML editor is ready. YAML parsing is not configured, so this content has not been syntax-validated.");
        setRuntime("authoring");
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
              {activeTab === "output" ? <div className="flex-1 p-4"><div className="mb-3 flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Output</span><span className={"text-[10px] " + (runtime === "error" ? "text-rose-300" : runtime === "success" ? "text-emerald-300" : runtime === "authoring" ? "text-amber-300" : "text-slate-500")}>{runtime.toUpperCase()}</span></div><pre className="whitespace-pre-wrap break-words font-mono text-xs leading-6 text-slate-200">{output}</pre></div> : <div className="p-4"><div className="text-xs font-semibold text-slate-200">{runtimeLabel}</div><p className="mt-2 text-xs leading-6 text-slate-400">{descriptions[language]}</p>{language === "sql" && <><button onClick={()=>setShowSchema(v=>!v)} className="mt-4 text-[11px] font-semibold text-emerald-300">{showSchema?"Hide":"Show"} sample schema</button>{showSchema&&<pre className="mt-2 overflow-x-auto rounded-lg bg-slate-800 p-3 text-[10px] leading-5 text-slate-300">Customers(CustomerID,FirstName,LastName,Country,Score)\nEmployees(EmployeeID,FirstName,LastName,Department,BirthDate,Gender,Salary,ManagerID)\nProducts(ProductID,Product,Category,Price)\nOrders(OrderID,ProductID,CustomerID,SalesPersonID,OrderDate,ShipDate,OrderStatus,ShipAddress,BillAddress,Quantity,Sales,CreationTime)\nOrdersArchive(same columns as Orders; includes repeated OrderID values)\nStageOrders(copy of OrdersArchive for duplicate-key exercises)\nDimCustomer(illustrative SCD2 practice table)\n\nCSV rows loaded: Customers 5 · Employees 5 · Products 5 · Orders 10 · OrdersArchive 10\n\nemployees(id,name,department,salary,joining_date)\ntickets(ticket_id,category,priority,confidence,status)\nrag_documents(doc_id,title,owner_team,access_level,version,is_active)\ndocument_chunks(chunk_id,doc_id,chunk_index,token_count,embedding_model,updated_at)\nretrieval_events(query_id,user_id,chunk_id,rank_position,similarity_score,is_authorized,created_at)\nllm_requests(request_id,model_name,prompt_tokens,completion_tokens,latency_ms,status,created_at)\nagent_tool_events(event_id,run_id,agent_name,tool_name,status,retry_count,duration_ms)\npipeline_runs(run_id,pipeline_name,source_system,status,records_processed,duration_ms,started_at)\\nprompt_runs(run_id,prompt_version,model_name,passed,latency_ms,total_tokens)\\nfine_tuning_runs(run_id,base_model,adapter,eval_score,train_tokens,duration_minutes,status)\\nmultimodal_assets(asset_id,modality,status,pages,duration_seconds,extracted_tokens)\\nagent_runs(run_id,supervisor,agent_count,status,total_duration_ms)\\nsecurity_events(event_id,user_id,event_type,resource_id,allowed,created_at)</pre>}</>}{language === "python" && <div className="mt-4 rounded-lg bg-slate-800 p-3 text-[11px] leading-5 text-slate-300">Standard Python runs in WebAssembly. Internet access and arbitrary local file access are not provided.</div>}{language === "pyspark" && <div className="mt-4 rounded-lg bg-slate-800 p-3 text-[11px] leading-5 text-slate-300">Author in this editor, then run in your Databricks workspace with a configured cluster.</div>}</div>}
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
