"use client";

export default function StatsBar({ tasks }) {
  const total   = tasks.length;
  const done    = tasks.filter(t => t.status === "done").length;
  const active  = tasks.filter(t => t.status === "in_progress").length;
  const crit    = tasks.filter(t => t.priority === "critical" && t.status !== "done").length;
  const overdue = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "done").length;
  const pct     = total > 0 ? Math.round((done / total) * 100) : 0;

  const stats = [
    { label:"Total",       value: total,  icon:"◈", color:"var(--text-2)",  bg:"var(--bg-3)" },
    { label:"Completed",   value: done,   icon:"✓", color:"var(--emerald)", bg:"rgba(16,185,129,.1)" },
    { label:"In Progress", value: active, icon:"◌", color:"var(--sky)",     bg:"rgba(56,189,248,.1)" },
    { label:"Critical",    value: crit,   icon:"!", color:"var(--rose)",    bg:"rgba(244,63,94,.1)" },
    { label:"Overdue",     value: overdue,icon:"⚠", color:"var(--orange)",  bg:"rgba(249,115,22,.1)" },
  ];

  return (
    <div style={{ background:"var(--bg-2)", borderBottom:"1px solid var(--border)", padding:"0.65rem 1.5rem", display:"flex", alignItems:"center", gap:"1.25rem", overflowX:"auto", flexShrink:0 }}>
      {stats.map(s => (
        <div key={s.label} style={{ display:"flex", alignItems:"center", gap:"8px", flexShrink:0 }}>
          <div style={{ width:"30px", height:"30px", borderRadius:"7px", background:s.bg, display:"flex", alignItems:"center", justifyContent:"center", color:s.color, fontSize:"13px", fontWeight:700 }}>{s.value}</div>
          <span style={{ fontSize:"12px", color:"var(--text-3)", whiteSpace:"nowrap" }}>{s.label}</span>
        </div>
      ))}
      {total > 0 && (
        <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:"10px", flexShrink:0 }}>
          <span style={{ fontSize:"12px", color:"var(--text-3)" }}>{pct}%</span>
          <div style={{ width:"100px", height:"3px", background:"var(--bg-3)", borderRadius:"2px" }}>
            <div style={{ width:`${pct}%`, height:"100%", background: pct===100 ? "var(--emerald)" : "var(--indigo)", borderRadius:"2px", transition:"width .5s ease" }} />
          </div>
          <span style={{ fontSize:"12px", color:"var(--text-3)" }}>complete</span>
        </div>
      )}
    </div>
  );
}
