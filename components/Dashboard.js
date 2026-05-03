"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import TaskModal from "./TaskModal";
import TaskCard from "./TaskCard";
import StatsBar from "./StatsBar";

const STATUSES   = ["todo","in_progress","review","done"];
const PRIORITIES = ["low","medium","high","critical"];
const CATEGORIES = ["work","personal","health","learning","other"];
const STATUS_LBL = { todo:"To Do", in_progress:"In Progress", review:"In Review", done:"Done" };
const STATUS_COLOR = { todo:"var(--text-3)", in_progress:"var(--sky)", review:"var(--amber)", done:"var(--emerald)" };
const CAT_ICON   = { all:"◈", work:"💼", personal:"🏠", health:"💪", learning:"📚", other:"✨" };

export default function Dashboard({ user }) {
  const router = useRouter();
  const [tasks, setTasks]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask]   = useState(null);
  const [search, setSearch]       = useState("");
  const [filterStatus, setFilterStatus]     = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [filterCat, setFilterCat]           = useState("all");
  const [view, setView]   = useState("board");

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    const p = new URLSearchParams();
    if (filterStatus !== "all")   p.set("status",   filterStatus);
    if (filterPriority !== "all") p.set("priority", filterPriority);
    if (filterCat !== "all")      p.set("category", filterCat);
    if (search)                   p.set("search",   search);
    const res  = await fetch(`/api/tasks?${p}`);
    const data = await res.json();
    if (data.success) setTasks(data.data);
    setLoading(false);
  }, [filterStatus, filterPriority, filterCat, search]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  async function logout() {
    await fetch("/api/auth/logout", { method:"POST" });
    router.refresh();
  }

  async function deleteTask(id) {
    if (!confirm("Delete this task?")) return;
    await fetch(`/api/tasks/${id}`, { method:"DELETE" });
    fetchTasks();
  }

  async function quickStatus(id, status) {
    await fetch(`/api/tasks/${id}`, { method:"PATCH", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ status }) });
    fetchTasks();
  }

  const byStatus = STATUSES.reduce((acc, s) => ({ ...acc, [s]: tasks.filter(t => t.status === s) }), {});

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:"var(--bg)" }}>

      {/* ── Sidebar ── */}
      <aside style={{ width:"215px", minHeight:"100vh", background:"var(--bg-2)", borderRight:"1px solid var(--border)", display:"flex", flexDirection:"column", padding:"1.25rem 1rem", flexShrink:0 }}>
        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"2rem", paddingLeft:"4px" }}>
          <div style={{ width:"32px", height:"32px", borderRadius:"9px", background:"var(--indigo)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"16px", boxShadow:"0 0 20px rgba(99,102,241,.35)" }}>⚡</div>
          <span style={{ fontFamily:"Syne, sans-serif", fontSize:"1.15rem", fontWeight:700 }}>TaskFlow</span>
        </div>

        {/* User card */}
        <div style={{ padding:"0.75rem 0.875rem", background:"var(--bg-3)", borderRadius:"11px", marginBottom:"1.75rem", border:"1px solid var(--border)" }}>
          <div style={{ width:"34px", height:"34px", borderRadius:"50%", background:"linear-gradient(135deg, var(--indigo), #8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"14px", fontWeight:700, marginBottom:"0.5rem" }}>
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div style={{ fontSize:"13px", fontWeight:600, color:"var(--text)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user.name}</div>
          <div style={{ fontSize:"11px", color:"var(--text-3)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user.email}</div>
        </div>

        {/* Nav label */}
        <div style={{ fontSize:"10px", fontWeight:700, color:"var(--text-3)", textTransform:"uppercase", letterSpacing:".08em", marginBottom:"0.5rem", paddingLeft:"4px" }}>Categories</div>

        {/* Category nav */}
        {["all", ...CATEGORIES].map(c => {
          const count = c === "all" ? tasks.length : tasks.filter(t => t.category === c).length;
          const active = filterCat === c;
          return (
            <button key={c} onClick={() => setFilterCat(c)}
              style={{ display:"flex", alignItems:"center", gap:"9px", width:"100%", padding:"0.42rem 0.6rem", borderRadius:"8px", border:"none",
                background: active ? "rgba(99,102,241,.15)" : "transparent", color: active ? "var(--indigo-l)" : "var(--text-2)",
                cursor:"pointer", fontFamily:"Instrument Sans, sans-serif", fontSize:"13px", fontWeight: active ? 600 : 400, transition:"all .15s", marginBottom:"2px" }}>
              <span style={{ fontSize:"14px" }}>{CAT_ICON[c]}</span>
              <span style={{ textTransform:"capitalize" }}>{c === "all" ? "All Tasks" : c}</span>
              {<span style={{ marginLeft:"auto", fontSize:"11px", color:"var(--text-3)" }}>{count}</span>}
            </button>
          );
        })}

        <div style={{ flex:1 }} />

        {/* Logout */}
        <button onClick={logout}
          style={{ display:"flex", alignItems:"center", gap:"8px", padding:"0.5rem 0.7rem", borderRadius:"9px", border:"1px solid var(--border)", background:"transparent", color:"var(--text-3)", cursor:"pointer", fontFamily:"Instrument Sans, sans-serif", fontSize:"13px", transition:"all .2s", width:"100%" }}
          onMouseEnter={e => { e.currentTarget.style.background="var(--bg-3)"; e.currentTarget.style.color="var(--text-2)"; }}
          onMouseLeave={e => { e.currentTarget.style.background="transparent"; e.currentTarget.style.color="var(--text-3)"; }}>
          ↪ Sign Out
        </button>
      </aside>

      {/* ── Main ── */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", minWidth:0 }}>

        {/* Top bar */}
        <header style={{ background:"var(--bg-2)", borderBottom:"1px solid var(--border)", padding:"0.875rem 1.5rem", display:"flex", alignItems:"center", gap:"0.875rem", flexShrink:0, flexWrap:"wrap" }}>
          <div style={{ flex:"0 0 auto", minWidth:0 }}>
            <h2 style={{ margin:0, fontFamily:"Syne, sans-serif", fontSize:"1.2rem", fontWeight:700 }}>
              {filterCat === "all" ? "All Tasks" : filterCat.charAt(0).toUpperCase() + filterCat.slice(1)}
            </h2>
            <p style={{ margin:0, fontSize:"11px", color:"var(--text-3)" }}>{tasks.length} task{tasks.length !== 1 ? "s" : ""}</p>
          </div>

          {/* Search */}
          <div style={{ position:"relative", flex:"1 1 180px", maxWidth:"260px" }}>
            <span style={{ position:"absolute", left:"10px", top:"50%", transform:"translateY(-50%)", color:"var(--text-3)", pointerEvents:"none", fontSize:"13px" }}>🔍</span>
            <input style={{ background:"var(--bg-3)", border:"1px solid var(--border)", color:"var(--text)", padding:"0.5rem 0.75rem 0.5rem 2rem", borderRadius:"9px", fontFamily:"Instrument Sans, sans-serif", fontSize:"13px", outline:"none", width:"100%", transition:"border-color .2s" }}
              placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)}
              onFocus={e => e.target.style.borderColor="var(--indigo)"} onBlur={e => e.target.style.borderColor="var(--border)"} />
          </div>

          {/* Filters */}
          {[
            { val:filterStatus,   set:setFilterStatus,   opts:["all",...STATUSES],   label:s => s==="all" ? "All Status" : STATUS_LBL[s] || s },
            { val:filterPriority, set:setFilterPriority, opts:["all",...PRIORITIES], label:p => p==="all" ? "All Priority" : p.charAt(0).toUpperCase()+p.slice(1) },
          ].map(({ val, set, opts, label }, i) => (
            <select key={i} value={val} onChange={e => set(e.target.value)}
              style={{ background:"var(--bg-3)", border:"1px solid var(--border)", color:"var(--text-2)", padding:"0.5rem 0.7rem", borderRadius:"9px", fontFamily:"Instrument Sans, sans-serif", fontSize:"13px", outline:"none", cursor:"pointer", flexShrink:0 }}>
              {opts.map(o => <option key={o} value={o}>{label(o)}</option>)}
            </select>
          ))}

          {/* View toggle */}
          <div style={{ display:"flex", gap:"3px", background:"var(--bg-3)", borderRadius:"9px", padding:"3px", flexShrink:0 }}>
            {["board","list"].map(v => (
              <button key={v} onClick={() => setView(v)}
                style={{ padding:"0.3rem 0.7rem", borderRadius:"6px", border:"none", cursor:"pointer", background: view===v ? "var(--indigo)" : "transparent", color: view===v ? "white" : "var(--text-3)", fontFamily:"Instrument Sans, sans-serif", fontSize:"12px", fontWeight:600, transition:"all .2s" }}>
                {v === "board" ? "⊞" : "☰"}
              </button>
            ))}
          </div>

          <button onClick={() => { setEditTask(null); setModalOpen(true); }}
            style={{ padding:"0.5rem 1.1rem", background:"var(--indigo)", color:"white", border:"none", borderRadius:"9px", fontFamily:"Syne, sans-serif", fontSize:"13px", fontWeight:700, cursor:"pointer", transition:"all .2s", flexShrink:0, boxShadow:"0 0 20px rgba(99,102,241,.3)" }}
            onMouseEnter={e => { e.currentTarget.style.background="var(--indigo-l)"; e.currentTarget.style.transform="translateY(-1px)"; }}
            onMouseLeave={e => { e.currentTarget.style.background="var(--indigo)"; e.currentTarget.style.transform="translateY(0)"; }}>
            + New Task
          </button>
        </header>

        <StatsBar tasks={tasks} />

        {/* Content */}
        <main style={{ flex:1, overflow:"auto", padding:"1.5rem" }}>
          {loading ? (
            <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"200px", color:"var(--text-3)", gap:"12px" }}>
              <div className="spinner" style={{ width:"22px", height:"22px", border:"2px solid var(--border)", borderTopColor:"var(--indigo)", borderRadius:"50%" }} />
              Loading tasks...
            </div>
          ) : tasks.length === 0 ? (
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"280px", color:"var(--text-3)" }}>
              <div style={{ fontSize:"44px", marginBottom:"1rem" }}>📭</div>
              <p style={{ margin:0, fontSize:"16px", fontFamily:"Syne, sans-serif", fontWeight:600, color:"var(--text-2)" }}>No tasks found</p>
              <p style={{ margin:"0.4rem 0 1.5rem", fontSize:"13px" }}>
                {search || filterStatus!=="all" || filterPriority!=="all" ? "Try different filters" : "Create your first task to get started"}
              </p>
              {!search && filterStatus==="all" && filterPriority==="all" && (
                <button onClick={() => { setEditTask(null); setModalOpen(true); }}
                  style={{ padding:"0.6rem 1.4rem", background:"var(--indigo)", color:"white", border:"none", borderRadius:"9px", fontFamily:"Syne, sans-serif", fontSize:"14px", fontWeight:700, cursor:"pointer" }}>
                  + Create Task
                </button>
              )}
            </div>
          ) : view === "board" ? (
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4, minmax(220px, 1fr))", gap:"1.25rem" }}>
              {STATUSES.map(status => (
                <div key={status}>
                  <div style={{ display:"flex", alignItems:"center", gap:"8px", marginBottom:"0.875rem" }}>
                    <div style={{ width:"7px", height:"7px", borderRadius:"50%", background:STATUS_COLOR[status], boxShadow:`0 0 8px ${STATUS_COLOR[status]}` }} />
                    <span style={{ fontSize:"12px", fontWeight:700, color:"var(--text-2)", fontFamily:"Syne, sans-serif" }}>{STATUS_LBL[status]}</span>
                    <span style={{ marginLeft:"auto", background:"var(--bg-3)", color:"var(--text-3)", fontSize:"11px", padding:"1px 8px", borderRadius:"10px", border:"1px solid var(--border)" }}>
                      {byStatus[status]?.length || 0}
                    </span>
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:"0.75rem" }}>
                    {byStatus[status]?.map((task, i) => (
                      <TaskCard key={task.id} task={task} onEdit={t => { setEditTask(t); setModalOpen(true); }} onDelete={deleteTask} onStatusChange={quickStatus} index={i} />
                    ))}
                    {(!byStatus[status] || byStatus[status].length === 0) && (
                      <div style={{ border:"1px dashed var(--border)", borderRadius:"11px", padding:"1.75rem", textAlign:"center", color:"var(--text-3)", fontSize:"12px" }}>
                        No tasks
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", gap:"0.5rem", maxWidth:"900px", margin:"0 auto" }}>
              {tasks.map((task, i) => (
                <TaskCard key={task.id} task={task} onEdit={t => { setEditTask(t); setModalOpen(true); }} onDelete={deleteTask} onStatusChange={quickStatus} index={i} listView />
              ))}
            </div>
          )}
        </main>

        {/* Footer */}
        <footer style={{ background:"var(--bg-2)", borderTop:"1px solid var(--border)", padding:"0.7rem 1.5rem", display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0, flexWrap:"wrap", gap:"0.5rem" }}>
          <div style={{ fontSize:"11px", color:"var(--text-3)" }}>
            Built with ⚡ <strong style={{ color:"var(--text-2)" }}>Next.js 16</strong> · JavaScript · JWT Auth · AI-Powered
          </div>
          <div style={{ display:"flex", gap:"1.25rem", alignItems:"center" }}>
            <span style={{ fontSize:"12px", fontWeight:600, color:"var(--text-2)", fontFamily:"Syne, sans-serif" }}>Mrinmoy</span>
            {[["GitHub","https://github.com/mrinmoy"],["LinkedIn","https://linkedin.com/in/mrinmoy"]].map(([label, href]) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                style={{ fontSize:"12px", color:"var(--text-3)", textDecoration:"none", transition:"color .2s" }}
                onMouseEnter={e => e.currentTarget.style.color="var(--indigo-l)"}
                onMouseLeave={e => e.currentTarget.style.color="var(--text-3)"}>
                {label}
              </a>
            ))}
          </div>
        </footer>
      </div>

      {modalOpen && (
        <TaskModal task={editTask} onClose={() => setModalOpen(false)} onSave={() => { setModalOpen(false); fetchTasks(); }} />
      )}
    </div>
  );
}
