import React, { useEffect, useMemo, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
import { downloadCsv } from "./utils/exportCsv";

const SLOTS = ["09:00", "10:00", "11:00", "14:00", "15:00"];
const FACULTY = ["Prof. Rao", "Prof. Iyer", "Prof. Das", "Prof. Sen"];
const SEED = [{ id: 1, team: "Team Alpha", slot: "09:00", guide: "Prof. Rao", examiner: "Prof. Iyer" }];
export default function App() {
  const [rows, setRows] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || SEED; } catch { return SEED; } });
  const [team, setTeam] = useState(""); const [slot, setSlot] = useState("10:00"); const [guide, setGuide] = useState("Prof. Rao"); const [examiner, setExaminer] = useState("Prof. Das"); const [msg, setMsg] = useState("");
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(rows)); } catch {} }, [rows]);
  const book = (e) => {
    e.preventDefault(); if (!team.trim()) return;
    if (guide === examiner) { setMsg("Conflict: Guide and Examiner cannot be the same."); return; }
    if (rows.some((r) => r.slot === slot && (r.guide === guide || r.examiner === examiner || r.guide === examiner || r.examiner === guide))) {
      setMsg("Clash at " + slot + ": faculty already assigned in this slot."); return;
    }
    setRows([...rows, { id: Date.now(), team: team.trim(), slot, guide, examiner }]); setTeam(""); setMsg("Viva scheduled.");
  };
  const shiftSlot = (id, dir) => {
    setRows(rows.map((r) => {
      if (r.id !== id) return r;
      const idx = SLOTS.indexOf(r.slot);
      const next = SLOTS[(idx + dir + SLOTS.length) % SLOTS.length];
      return { ...r, slot: next };
    }));
  };
  const remove = (id) => setRows(rows.filter((r) => r.id !== id));
  return (<div className="wrap">
    <header className="header"><div className="brand"><div className="logo">VG</div><div><h1>VivaGrid</h1><div className="muted">Clash-Free Viva Grid with Reschedule &amp; Delete</div></div></div>
      <div className="row"><button className="btn" onClick={()=>downloadCsv("vivagrid.csv", rows)}>Export CSV</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ↗</a></div></header>
    <form className="card" onSubmit={book}><h3>Assign Viva Slot</h3><div className="grid">
      <input className="input" placeholder="Team name" value={team} onChange={(e)=>setTeam(e.target.value)} />
      <select className="input" value={slot} onChange={(e)=>setSlot(e.target.value)}>{SLOTS.map((s)=><option key={s}>{s}</option>)}</select>
      <select className="input" value={guide} onChange={(e)=>setGuide(e.target.value)}>{FACULTY.map((f)=><option key={f}>{f}</option>)}</select>
      <select className="input" value={examiner} onChange={(e)=>setExaminer(e.target.value)}>{FACULTY.map((f)=><option key={f}>{f}</option>)}</select>
      <button className="btn primary" type="submit">Schedule</button>
    </div>{msg && <div className="muted" style={{marginTop:8}}>{msg}</div>}</form>
    <div className="card"><h3>Schedule</h3>{rows.map((r)=><div key={r.id} className="item between"><div><span className="pill">{r.slot}</span> <strong>{r.team}</strong> · Guide: {r.guide} · Examiner: {r.examiner}</div>
      <div className="row"><button className="btn" onClick={()=>shiftSlot(r.id,-1)}>← Slot</button><button className="btn" onClick={()=>shiftSlot(r.id,1)}>Slot →</button><button className="btn danger" onClick={()=>remove(r.id)}>Delete</button></div></div>)}</div>
    <footer className="footer"><span>VivaGrid · SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}
