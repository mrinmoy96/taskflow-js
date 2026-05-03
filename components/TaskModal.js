"use client";

import { useState, useEffect } from "react";

const PRIORITIES = ["low","medium","high","critical"];
const STATUSES   = ["todo","in_progress","review","done"];
const CATEGORIES = ["work","personal","health","learning","other"];
const STATUS_LBL = { todo:"To Do", in_progress:"In Progress", review:"In Review", done:"Done" };
const PRI_COLOR  = { low:"#10b981", medium:"#f59e0b", high:"#f97316", critical:"#f43f5e" };
const PRI_BG     = { low:"rgba(16,185,129,.15)", medium:"rgba(245,158,11,.15)", high:"rgba(249,115,22,.15)", critical:"rgba(244,63,94,.15)" };

const inputStyle = (focused) => ({
  background:"var(--bg-3)", border:`1px solid ${focused ? "var(--indigo)" : "var(--border)"}`,
  color:"var(--text)", padding:"0.62rem 0.875rem", borderRadius:"9px",
  fontFamily:"Instrument Sans, sans-serif", fontSize:"14px", outline:"none", width:"100%", transition:"border-color .2s"
});
const labelStyle = { display:"block", fontSize:"11px", fontWeight:600, color:"var(--text-3)", textTransform:"uppercase", letterSpacing:".06em", marginBottom:"5px" };

export default function TaskModal({ task, onClose, onSave }) {
  const isEdit = !!task;
  const [form, setForm] = useState({
    title:       task?.title || "",
    description: task?.description || "",
    priority:    task?.priority || "medium",
    status:      task?.status || "todo",
    category:    task?.category || "work",
    dueDate:     task?.dueDate ? task.dueDate.split("T")[0] : "",
    tags:        task?.tags?.join(", ") || "",
  });
  const [focus, setFocus]       = useState(null);
  const [error, setError]       = useState("");
  const [saving, setSaving]     = useState(false);
  const [aiTip, setAiTip]       = useState(task?.aiSuggestion || "");
  const [loadingAI, setLoadingAI] = useState(false);

  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    const handler = e => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  async function getAITip() {
    if (!form.title.trim()) return;
    setLoadingAI(true); setAiTip("");
    try {
      const res = await fetch("/api/ai", {
        method:"POST", headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ title:form.title, description:form.description, category:form.category }),
      });
      const data = await res.json();
      if (data.success) setAiTip(data.data.suggestion);
    } catch { setAiTip("Break this into smaller steps and set a timer for focused work."); }
    finally { setLoadingAI(false); }
  }

  async function submit() {
    if (!form.title.trim()) { setError("Title is required"); return; }
    setError(""); setSaving(true);
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      status: form.status,
      category: form.category,
      dueDate: form.dueDate || null,
      tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
      ...(aiTip ? { aiSuggestion: aiTip } : {}),
    };
    try {
      const res = await fetch(isEdit ? `/api/tasks/${task.id}` : "/api/tasks", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type":"application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.success) { setError(data.error || "Failed to save"); return; }
      onSave();
    } catch { setError("Network error"); }
    finally { setSaving(false); }
  }

  return (
    <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.75)", backdropFilter:"blur(6px)", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center", padding:"1rem" }}>
      <div className="scale-in" onClick={e => e.stopPropagation()}
        style={{ background:"var(--card)", border:"1px solid var(--border)", borderRadius:"18px", width:"100%", maxWidth:"580px", maxHeight:"92vh", overflow:"hidden", display:"flex", flexDirection:"column", boxShadow:"0 32px 100px rgba(0,0,0,.7)" }}>

        {/* Header */}
        <div style={{ padding:"1.25rem 1.5rem", borderBottom:"1px solid var(--border)", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div>
            <h3 style={{ margin:0, fontFamily:"Syne, sans-serif", fontSize:"1.2rem", fontWeight:700 }}>{isEdit ? "Edit Task" : "New Task"}</h3>
            <p style={{ margin:0, fontSize:"12px", color:"var(--text-3)" }}>{isEdit ? "Update task details" : "Fill in the details below"}</p>
          </div>
          <button onClick={onClose} style={{ width:"30px", height:"30px", borderRadius:"8px", border:"1px solid var(--border)", background:"transparent", color:"var(--text-3)", cursor:"pointer", fontSize:"18px", display:"flex", alignItems:"center", justifyContent:"center", transition:"all .2s" }}
            onMouseEnter={e => { e.currentTarget.style.background="var(--bg-3)"; e.currentTarget.style.color="var(--text)"; }}
            onMouseLeave={e => { e.currentTarget.style.background="transparent"; e.currentTarget.style.color="var(--text-3)"; }}>×</button>
        </div>

        {/* Body */}
        <div style={{ flex:1, overflow:"auto", padding:"1.5rem", display:"flex", flexDirection:"column", gap:"1.1rem" }}>

          {/* Title */}
          <div>
            <label style={labelStyle}>Title *</label>
            <input style={inputStyle(focus==="title")} placeholder="What needs to be done?" value={form.title}
              onChange={e => upd("title", e.target.value)} autoFocus
              onFocus={() => setFocus("title")} onBlur={() => setFocus(null)} />
          </div>

          {/* Description */}
          <div>
            <label style={labelStyle}>Description</label>
            <textarea style={{ ...inputStyle(focus==="desc"), resize:"vertical", minHeight:"75px", lineHeight:1.5 }} rows={3}
              placeholder="Add more context..." value={form.description}
              onChange={e => upd("description", e.target.value)}
              onFocus={() => setFocus("desc")} onBlur={() => setFocus(null)} />
          </div>

          {/* Priority + Status */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1rem" }}>
            <div>
              <label style={labelStyle}>Priority</label>
              <div style={{ display:"flex", gap:"5px" }}>
                {PRIORITIES.map(p => (
                  <button key={p} onClick={() => upd("priority", p)}
                    style={{ flex:1, padding:"0.38rem 0", borderRadius:"7px", border:`1px solid ${form.priority===p ? PRI_COLOR[p] : "var(--border)"}`,
                      background: form.priority===p ? PRI_BG[p] : "var(--bg-3)", color: form.priority===p ? PRI_COLOR[p] : "var(--text-3)",
                      cursor:"pointer", fontFamily:"Instrument Sans, sans-serif", fontSize:"11px", fontWeight:600, transition:"all .15s" }}>
                    {p[0].toUpperCase()}
                  </button>
                ))}
              </div>
              <div style={{ fontSize:"11px", color:PRI_COLOR[form.priority], marginTop:"4px", textTransform:"capitalize", fontWeight:600 }}>{form.priority}</div>
            </div>
            <div>
              <label style={labelStyle}>Status</label>
              <select style={{ ...inputStyle(false), cursor:"pointer" }} value={form.status} onChange={e => upd("status", e.target.value)}>
                {STATUSES.map(s => <option key={s} value={s}>{STATUS_LBL[s]}</option>)}
              </select>
            </div>
          </div>

          {/* Category + Due Date */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1rem" }}>
            <div>
              <label style={labelStyle}>Category</label>
              <select style={{ ...inputStyle(false), cursor:"pointer" }} value={form.category} onChange={e => upd("category", e.target.value)}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c[0].toUpperCase()+c.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Due Date</label>
              <input type="date" style={{ ...inputStyle(focus==="due"), colorScheme:"dark" }} value={form.dueDate}
                onChange={e => upd("dueDate", e.target.value)}
                onFocus={() => setFocus("due")} onBlur={() => setFocus(null)} />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label style={labelStyle}>Tags <span style={{ textTransform:"none", fontWeight:400 }}>(comma separated)</span></label>
            <input style={inputStyle(focus==="tags")} placeholder="react, frontend, urgent" value={form.tags}
              onChange={e => upd("tags", e.target.value)}
              onFocus={() => setFocus("tags")} onBlur={() => setFocus(null)} />
          </div>

          {/* AI Tip */}
          <div style={{ background:"var(--bg-3)", borderRadius:"12px", padding:"1rem 1.1rem", border:"1px solid var(--border)" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"0.5rem" }}>
              <span style={{ fontSize:"12px", fontWeight:600, color:"var(--indigo-l)", display:"flex", alignItems:"center", gap:"6px" }}>
                ✨ AI Productivity Tip
              </span>
              <button onClick={getAITip} disabled={!form.title.trim() || loadingAI}
                style={{ padding:"3px 12px", borderRadius:"6px", border:"1px solid var(--indigo)", background:"transparent", color:"var(--indigo-l)", cursor:"pointer", fontFamily:"Instrument Sans, sans-serif", fontSize:"11px", fontWeight:600, transition:"all .2s", opacity: !form.title.trim() ? .4 : 1 }}
                onMouseEnter={e => { if(form.title.trim()) { e.currentTarget.style.background="rgba(99,102,241,.15)"; }}}
                onMouseLeave={e => e.currentTarget.style.background="transparent"}>
                {loadingAI ? "Thinking..." : "Get Tip"}
              </button>
            </div>
            {aiTip
              ? <p style={{ margin:0, fontSize:"13px", color:"var(--text-2)", lineHeight:1.6 }}>{aiTip}</p>
              : <p style={{ margin:0, fontSize:"12px", color:"var(--text-3)" }}>Enter a title then click "Get Tip" for an AI-powered productivity suggestion.</p>}
          </div>

          {error && <div style={{ padding:"0.7rem 0.9rem", background:"rgba(244,63,94,.1)", border:"1px solid rgba(244,63,94,.25)", borderRadius:"9px", color:"var(--rose)", fontSize:"13px" }}>⚠ {error}</div>}
        </div>

        {/* Footer */}
        <div style={{ padding:"1rem 1.5rem", borderTop:"1px solid var(--border)", display:"flex", gap:"0.75rem", justifyContent:"flex-end" }}>
          <button onClick={onClose} style={{ padding:"0.55rem 1.1rem", borderRadius:"9px", border:"1px solid var(--border)", background:"transparent", color:"var(--text-2)", cursor:"pointer", fontFamily:"Instrument Sans, sans-serif", fontSize:"14px", transition:"all .2s" }}
            onMouseEnter={e => { e.currentTarget.style.background="var(--bg-3)"; e.currentTarget.style.color="var(--text)"; }}
            onMouseLeave={e => { e.currentTarget.style.background="transparent"; e.currentTarget.style.color="var(--text-2)"; }}>
            Cancel
          </button>
          <button onClick={submit} disabled={saving}
            style={{ padding:"0.55rem 1.5rem", borderRadius:"9px", background:"var(--indigo)", color:"white", border:"none", cursor:"pointer", fontFamily:"Syne, sans-serif", fontSize:"14px", fontWeight:600, transition:"all .2s", display:"flex", alignItems:"center", gap:"7px", opacity: saving ? .75 : 1, minWidth:"130px", justifyContent:"center" }}>
            {saving && <span className="spinner" style={{ width:"12px", height:"12px", border:"2px solid rgba(255,255,255,.3)", borderTopColor:"white", borderRadius:"50%", display:"inline-block" }} />}
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Task"}
          </button>
        </div>
      </div>
    </div>
  );
}
