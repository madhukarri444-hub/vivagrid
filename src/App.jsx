import React, { useEffect, useMemo, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
import { downloadCsv } from "./utils/exportCsv";

const SLOTS = ["09:00", "10:30", "13:30", "15:00"];
const ROOMS = ["Room A", "Room B"];
const EXAMINERS = ["Prof. Rao", "Prof. Iyer", "Prof. Das", "Prof. Sen"];
const SEED_STUDENTS = [
  { id: 1, name: "Team Orion", guide: "Prof. Rao", slots: ["09:00", "10:30"], cancelled: false },
  { id: 2, name: "Team Vega", guide: "Prof. Iyer", slots: ["09:00", "13:30"], cancelled: false },
  { id: 3, name: "Team Lyra", guide: "Prof. Rao", slots: ["09:00"], cancelled: false },
];
export default function App() {
  const [state, setState] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { students: SEED_STUDENTS, dailyCap: 2 }; } catch { return { students: SEED_STUDENTS, dailyCap: 2 }; } });
  const [name, setName] = useState(""); const [guide, setGuide] = useState("Prof. Rao");
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {} }, [state]);
  const addStudent = (e) => { e.preventDefault(); if (!name.trim()) return; setState((s)=>({...s,students:[...s.students,{id:Date.now(),name:name.trim(),guide,slots:SLOTS,cancelled:false}]})); setName(""); };
  const toggleCancel = (id) => setState((s)=>({...s,students:s.students.map((st)=>st.id===id?{...st,cancelled:!st.cancelled}:st)}));
  const scheduleResult = useMemo(() => {
    const usedSlotRoom = new Set(); const loadCount = Object.fromEntries(EXAMINERS.map((e)=>[e,0]));
    const booked = []; const unscheduled = [];
    for (const st of state.students) {
      if (st.cancelled) { unscheduled.push({ name: st.name, reason: "Cancelled by student/panel" }); continue; }
      const eligible = EXAMINERS.filter((e)=>e!==st.guide && loadCount[e] < state.dailyCap);
      let placed = null;
      for (const sl of st.slots) {
        for (const rm of ROOMS) {
          const key = sl + "|" + rm;
          if (usedSlotRoom.has(key)) continue;
          const pair = eligible.filter((e)=>!booked.some((b)=>b.slot===sl && (b.ex1===e || b.ex2===e)));
          if (pair.length >= 2) {
            usedSlotRoom.add(key); loadCount[pair[0]]++; loadCount[pair[1]]++;
            placed = { id: st.id, student: st.name, guide: st.guide, slot: sl, room: rm, ex1: pair[0], ex2: pair[1] };
            booked.push(placed); break;
          }
        }
        if (placed) break;
      }
      if (!placed) unscheduled.push({ name: st.name, reason: "No room/slot with 2 non-guide examiners under daily cap" });
    }
    return { booked, unscheduled, loadCount };
  }, [state]);
  return (<div className="wrap">
    <header className="header"><div className="brand"><div className="logo">VG</div><div><h1>VivaGrid</h1><div className="muted">Clash-Free Viva Scheduling · 2 Examiners &amp; Minimal Repair</div></div></div>
      <div className="row"><button className="btn" onClick={()=>downloadCsv("vivagrid.csv", scheduleResult.booked)}>Export CSV</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ↗</a></div></header>
    <form className="card" onSubmit={addStudent}><h3>Add Student / Team &amp; Examiner Cap</h3><div className="grid">
      <input className="input" placeholder="Student / team" value={name} onChange={(e)=>setName(e.target.value)} />
      <select className="input" value={guide} onChange={(e)=>setGuide(e.target.value)}>{EXAMINERS.map((e)=><option key={e}>{e}</option>)}</select>
      <select className="input" value={state.dailyCap} onChange={(e)=>setState({...state,dailyCap:Number(e.target.value)})}><option value={1}>Cap: 1/day</option><option value={2}>Cap: 2/day</option><option value={3}>Cap: 3/day</option></select>
      <button className="btn primary" type="submit">+ Add &amp; Auto-Schedule</button>
    </div></form>
    <div className="card"><h3>Scheduled Vivas (2 Examiners, No Guide Clash)</h3>
      {scheduleResult.booked.map((b)=><div key={b.id} className="item between"><div><span className="pill">{b.slot}</span> <span className="pill">{b.room}</span> <strong>{b.student}</strong> · Guide: {b.guide} · Examiners: <strong>{b.ex1}</strong> &amp; <strong>{b.ex2}</strong></div>
        <button className="btn danger" onClick={()=>toggleCancel(b.id)}>Cancel &amp; Repair</button></div>)}</div>
    <div className="card"><h3>Unscheduled / Cancelled Reasons</h3>
      {scheduleResult.unscheduled.length===0 ? <div className="muted">All active students scheduled.</div> : scheduleResult.unscheduled.map((u,i)=><div key={i} className="item between"><div><strong>{u.name}</strong> · <span className="pill bad">{u.reason}</span></div>
        {state.students.some((s)=>s.name===u.name && s.cancelled) && <button className="btn" onClick={()=>toggleCancel(state.students.find((s)=>s.name===u.name).id)}>Restore</button>}</div>)}</div>
    <footer className="footer"><span>VivaGrid · SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}