"use client";

const PRIORITY_COLOR = { low:"#10b981", medium:"#f59e0b", high:"#f97316", critical:"#f43f5e" };
const PRIORITY_BG    = { low:"rgba(16,185,129,.12)", medium:"rgba(245,158,11,.12)", high:"rgba(249,115,22,.12)", critical:"rgba(244,63,94,.12)" };
const STATUS_LABEL   = { todo:"To Do", in_progress:"In Progress", review:"Review", done:"Done" };
const STATUS_OPTS    = ["todo","in_progress","review","done"];
const CAT_ICON       = { work:"💼", personal:"🏠", health:"💪", learning:"📚", other:"✨" };

export default function TaskCard({ task, onEdit, onDelete, onStatusChange, index, listView }) {
  const overdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "done";
  const dueFmt  = task.dueDate ? new Date(task.dueDate).toLocaleDateString("en-US",{ month:"short", day:"numeric" }) : null;

  if (listView) {
    return (
      <div className="fade-up"
        style={{ animationDelay:`${index*25}ms`, background:"var(--card)", border:"1px solid var(--border)", borderRadius:"11px", padding:".8rem 1.1rem", display:"flex", alignItems:"center", gap:"1rem", transition:"border-color .2s, transform .15s", cursor:"default" }}
        onMouseEnter={e => { e.currentTarget.style.borderColor="var(--border-2)"; e.currentTarget.style.transform="translateY(-1px)"; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor="var(--border)"; e.currentTarget.style.transform="translateY(0)"; }}>
        <div style={{ width:"3px", height:"36px", borderRadius:"2px", background:PRIORITY_COLOR[task.priority], flexShrink:0 }} />
        <div onClick={() => onStatusChange(task.id, task.status==="done" ? "todo" : "done")}
          style={{ width:"18px", height:"18px", borderRadius:"50%", border:`2px solid ${task.status==="done" ? "var(--emerald)" : "var(--border-2)"}`, background: task.status==="done" ? "rgba(16,185,129,.2)" : "transparent", cursor:"pointer", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", transition:"all .2s" }}>
          {task.status==="done" && <span style={{ color:"var(--emerald)", fontSize:"10px", lineHeight:1 }}>✓</span>}
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontWeight:500, color: task.status==="done" ? "var(--text-3)" : "var(--text)", textDecoration: task.status==="done" ? "line-through" : "none", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{task.title}</div>
          {task.description && <div style={{ fontSize:"12px", color:"var(--text-3)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{task.description}</div>}
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:"8px", flexShrink:0 }}>
          <span style={{ fontSize:"13px" }}>{CAT_ICON[task.category]}</span>
          {dueFmt && <span style={{ fontSize:"11px", color: overdue ? "var(--rose)" : "var(--text-3)", background: overdue ? "rgba(244,63,94,.1)" : "var(--bg-3)", padding:"2px 8px", borderRadius:"5px", border:`1px solid ${overdue ? "rgba(244,63,94,.2)" : "var(--border)"}` }}>{overdue ? "⚠ " : ""}{dueFmt}</span>}
          <span style={{ fontSize:"11px", padding:"2px 8px", borderRadius:"5px", background:PRIORITY_BG[task.priority], color:PRIORITY_COLOR[task.priority], fontWeight:600, textTransform:"capitalize" }}>{task.priority}</span>
          <select value={task.status} onChange={e => onStatusChange(task.id, e.target.value)}
            style={{ background:"var(--bg-3)", border:"1px solid var(--border)", color:"var(--text-2)", padding:"3px 6px", borderRadius:"7px", fontSize:"12px", fontFamily:"Instrument Sans, sans-serif", cursor:"pointer", outline:"none" }}>
            {STATUS_OPTS.map(s => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
          <button onClick={() => onEdit(task)} style={{ padding:"4px 10px", borderRadius:"7px", border:"1px solid var(--border)", background:"transparent", color:"var(--text-3)", cursor:"pointer", fontSize:"12px", fontFamily:"Instrument Sans, sans-serif", transition:"all .15s" }}
            onMouseEnter={e => { e.currentTarget.style.background="var(--bg-3)"; e.currentTarget.style.color="var(--text)"; }}
            onMouseLeave={e => { e.currentTarget.style.background="transparent"; e.currentTarget.style.color="var(--text-3)"; }}>Edit</button>
          <button onClick={() => onDelete(task.id)} style={{ padding:"4px 8px", borderRadius:"7px", border:"none", background:"transparent", color:"var(--text-3)", cursor:"pointer", fontSize:"14px", transition:"color .15s" }}
            onMouseEnter={e => e.currentTarget.style.color="var(--rose)"}
            onMouseLeave={e => e.currentTarget.style.color="var(--text-3)"}>🗑</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-up"
      style={{ animationDelay:`${index*35}ms`, background:"var(--card)", border:"1px solid var(--border)", borderRadius:"13px", padding:"1rem", cursor:"pointer", transition:"all .2s", position:"relative", overflow:"hidden" }}
      onMouseEnter={e => { e.currentTarget.style.borderColor="var(--border-2)"; e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow="0 8px 30px rgba(0,0,0,.3)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor="var(--border)"; e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow="none"; }}
      onClick={() => onEdit(task)}>
      <div style={{ position:"absolute", top:0, left:0, right:0, height:"2px", background:PRIORITY_COLOR[task.priority] }} />
      <div style={{ display:"flex", alignItems:"flex-start", gap:"8px", marginBottom:"0.4rem" }}>
        <div style={{ flex:1, fontWeight:500, fontSize:"13px", color: task.status==="done" ? "var(--text-3)" : "var(--text)", textDecoration: task.status==="done" ? "line-through" : "none", lineHeight:1.4 }}>{task.title}</div>
        <span style={{ fontSize:"13px", flexShrink:0 }}>{CAT_ICON[task.category]}</span>
      </div>
      {task.description && (
        <p style={{ margin:"0 0 .625rem", fontSize:"12px", color:"var(--text-3)", overflow:"hidden", display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical" }}>{task.description}</p>
      )}
      {task.tags?.length > 0 && (
        <div style={{ display:"flex", flexWrap:"wrap", gap:"3px", marginBottom:".625rem" }}>
          {task.tags.slice(0,3).map(tag => (
            <span key={tag} style={{ fontSize:"10px", padding:"1px 6px", borderRadius:"4px", background:"var(--bg-3)", color:"var(--text-3)", border:"1px solid var(--border)" }}>#{tag}</span>
          ))}
        </div>
      )}
      {task.aiSuggestion && (
        <div style={{ fontSize:"11px", color:"var(--indigo-l)", background:"rgba(99,102,241,.08)", padding:"5px 8px", borderRadius:"6px", marginBottom:".5rem", border:"1px solid rgba(99,102,241,.15)" }}>
          ✨ {task.aiSuggestion.slice(0,80)}{task.aiSuggestion.length > 80 ? "..." : ""}
        </div>
      )}
      <div style={{ display:"flex", alignItems:"center", gap:"5px" }}>
        <span style={{ fontSize:"10px", padding:"2px 6px", borderRadius:"4px", background:PRIORITY_BG[task.priority], color:PRIORITY_COLOR[task.priority], fontWeight:600, textTransform:"capitalize" }}>{task.priority}</span>
        {dueFmt && <span style={{ fontSize:"10px", color: overdue ? "var(--rose)" : "var(--text-3)", marginLeft:"auto" }}>{overdue ? "⚠ " : ""}{dueFmt}</span>}
        <div style={{ marginLeft:"auto", display:"flex", gap:"3px" }} onClick={e => e.stopPropagation()}>
          <button onClick={() => onDelete(task.id)} style={{ padding:"3px", border:"none", background:"transparent", color:"var(--text-3)", cursor:"pointer", borderRadius:"5px", fontSize:"12px", transition:"color .15s" }}
            onMouseEnter={e => e.currentTarget.style.color="var(--rose)"}
            onMouseLeave={e => e.currentTarget.style.color="var(--text-3)"}>🗑</button>
        </div>
      </div>
    </div>
  );
}
