"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const S = {
  page: { minHeight:"100vh", background:"var(--bg)", display:"flex", alignItems:"center", justifyContent:"center", padding:"1rem", position:"relative", overflow:"hidden" },
  blob1: { position:"fixed", top:"-15%", right:"-10%", width:"500px", height:"500px", borderRadius:"50%", background:"radial-gradient(circle, rgba(99,102,241,.1) 0%, transparent 65%)", pointerEvents:"none" },
  blob2: { position:"fixed", bottom:"-15%", left:"-10%", width:"400px", height:"400px", borderRadius:"50%", background:"radial-gradient(circle, rgba(16,185,129,.06) 0%, transparent 65%)", pointerEvents:"none" },
  wrap: { width:"100%", maxWidth:"420px" },
  logoRow: { display:"flex", alignItems:"center", gap:"12px", justifyContent:"center", marginBottom:"0.5rem" },
  logoBox: { width:"44px", height:"44px", borderRadius:"12px", background:"var(--indigo)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"22px", boxShadow:"0 0 30px rgba(99,102,241,.4)" },
  logoText: { fontFamily:"Syne, sans-serif", fontSize:"2rem", fontWeight:700, margin:0, letterSpacing:"-0.03em" },
  sub: { textAlign:"center", color:"var(--text-3)", fontSize:"13px", marginBottom:"2rem" },
  card: { background:"var(--card)", border:"1px solid var(--border)", borderRadius:"18px", padding:"2rem", boxShadow:"0 24px 80px rgba(0,0,0,.5)" },
  tabs: { display:"flex", gap:"4px", background:"var(--bg-3)", borderRadius:"10px", padding:"4px", marginBottom:"1.75rem" },
  tab: (active) => ({ flex:1, padding:"0.45rem", borderRadius:"7px", border:"none", cursor:"pointer", fontFamily:"Instrument Sans, sans-serif", fontSize:"13px", fontWeight:600, transition:"all .2s", background: active ? "var(--indigo)" : "transparent", color: active ? "white" : "var(--text-3)" }),
  fields: { display:"flex", flexDirection:"column", gap:"1rem" },
  fieldWrap: {},
  label: { display:"block", fontSize:"11px", fontWeight:600, color:"var(--text-3)", textTransform:"uppercase", letterSpacing:".06em", marginBottom:"5px" },
  input: { background:"var(--bg-3)", border:"1px solid var(--border)", color:"var(--text)", padding:"0.65rem 0.9rem", borderRadius:"9px", fontFamily:"Instrument Sans, sans-serif", fontSize:"14px", outline:"none", width:"100%", transition:"border-color .2s" },
  errBox: { marginTop:"1rem", padding:"0.75rem 1rem", background:"rgba(244,63,94,.1)", border:"1px solid rgba(244,63,94,.25)", borderRadius:"9px", color:"var(--rose)", fontSize:"13px" },
  btn: { width:"100%", marginTop:"1.5rem", padding:"0.8rem", background:"var(--indigo)", color:"white", border:"none", borderRadius:"10px", fontFamily:"Syne, sans-serif", fontSize:"15px", fontWeight:600, cursor:"pointer", transition:"all .2s", display:"flex", alignItems:"center", justifyContent:"center", gap:"8px" },
  demo: { marginTop:"1rem", padding:"0.75rem", background:"var(--bg-3)", borderRadius:"9px", fontSize:"12px", color:"var(--text-3)", textAlign:"center", border:"1px solid var(--border)" },
};

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name:"", email:"demo@taskflow.dev", password:"demo1234" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [focusField, setFocusField] = useState(null);

  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function submit() {
    setError(""); setLoading(true);
    try {
      const body = mode === "login" ? { email: form.email, password: form.password } : form;
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!data.success) { setError(data.error || "Something went wrong"); return; }
      router.refresh();
    } catch { setError("Network error. Please try again."); }
    finally { setLoading(false); }
  }

  const inputStyle = (field) => ({
    ...S.input, borderColor: focusField === field ? "var(--indigo)" : "var(--border)"
  });

  return (
    <div style={S.page}>
      <div style={S.blob1} /><div style={S.blob2} />
      <div className="fade-up" style={S.wrap}>
        <div style={{ textAlign:"center", marginBottom:"1.75rem" }}>
          <div style={S.logoRow}>
            <div style={S.logoBox}>⚡</div>
            <h1 style={S.logoText}>TaskFlow</h1>
          </div>
          <p style={S.sub}>Smart task management with AI assistance</p>
        </div>

        <div style={S.card}>
          <div style={S.tabs}>
            {["login","register"].map(m => (
              <button key={m} style={S.tab(mode===m)} onClick={() => { setMode(m); setError(""); }}>
                {m === "login" ? "Sign In" : "Create Account"}
              </button>
            ))}
          </div>

          <div style={S.fields}>
            {mode === "register" && (
              <div>
                <label style={S.label}>Full Name</label>
                <input style={inputStyle("name")} placeholder="John Doe" value={form.name}
                  onChange={e => upd("name", e.target.value)}
                  onFocus={() => setFocusField("name")} onBlur={() => setFocusField(null)} />
              </div>
            )}
            <div>
              <label style={S.label}>Email</label>
              <input style={inputStyle("email")} type="email" placeholder="you@example.com" value={form.email}
                onChange={e => upd("email", e.target.value)}
                onFocus={() => setFocusField("email")} onBlur={() => setFocusField(null)} />
            </div>
            <div>
              <label style={S.label}>Password</label>
              <input style={inputStyle("pass")} type="password" placeholder="••••••••" value={form.password}
                onChange={e => upd("password", e.target.value)}
                onFocus={() => setFocusField("pass")} onBlur={() => setFocusField(null)}
                onKeyDown={e => e.key === "Enter" && submit()} />
            </div>
          </div>

          {error && <div style={S.errBox}>⚠ {error}</div>}

          <button style={{ ...S.btn, opacity: loading ? .75 : 1 }} onClick={submit} disabled={loading}>
            {loading && <span className="spinner" style={{ width:"14px", height:"14px", border:"2px solid rgba(255,255,255,.3)", borderTopColor:"white", borderRadius:"50%", display:"inline-block", flexShrink:0 }} />}
            {loading ? "Please wait..." : mode === "login" ? "Sign In →" : "Create Account →"}
          </button>

          {mode === "login" && (
            <div style={S.demo}>
              Demo: <strong style={{ color:"var(--text-2)" }}>demo@taskflow.dev</strong> / <strong style={{ color:"var(--text-2)" }}>demo1234</strong>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
