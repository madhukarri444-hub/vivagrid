import React, { useEffect, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
const EXAMS = ["Dr. Rao", "Dr. Nair", "Dr. Mehta", "Dr. Kiran"];
const SLOTS = ["09:30", "10:30", "11:30", "14:00", "15:00"];
export default function App() {
  const [list, setList] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; } });
  const [team, setTeam] = useState("Team Alpha");
  const [guide, setGuide] = useState("Dr. Rao");
  const [examiner, setExaminer] = useState("Dr. Nair");
  const [slot, setSlot] = useState("09:30");
  const [err, setErr] = useState("");
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch {} }, [list]);
  const add = (e) => {
    e.preventDefault();
    if (guide === examiner) return setErr("Rule violation: guide cannot be the external examiner.");
    if (list.some((x) => x.slot === slot && x.examiner === examiner)) return setErr("Clash: examiner already booked in this slot.");
    setList([...list, { id: Date.now(), team, guide, examiner, slot }]); setErr("");
  };
  return (<div className="wrap">
    <header className="between"><div className="row"><div className="logo">VG</div><div><h1 style={{margin:0}}>VivaGrid</h1><div className="muted">Clash-Free Viva Scheduling</div></div></div>
      <div className="row"><button className="btn" onClick={()=>setList([])}>Clear</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ?</a></div></header>
    {err && <div className="card"><strong>{err}</strong></div>}
    <form className="card row" onSubmit={add}>
      <input className="input" placeholder="Team" value={team} onChange={(e)=>setTeam(e.target.value)} />
      <select className="input" value={guide} onChange={(e)=>setGuide(e.target.value)}>{EXAMS.map((x)=><option key={x}>{x}</option>)}</select>
      <select className="input" value={examiner} onChange={(e)=>setExaminer(e.target.value)}>{EXAMS.map((x)=><option key={x}>{x}</option>)}</select>
      <select className="input" value={slot} onChange={(e)=>setSlot(e.target.value)}>{SLOTS.map((x)=><option key={x}>{x}</option>)}</select>
      <button className="btn primary" type="submit">Assign Viva</button>
    </form>
    <section>{list.map((v)=>(<div key={v.id} className="card between"><div><strong>{v.slot}</strong> ? {v.team}</div><div className="muted">Guide: {v.guide} ? Examiner: {v.examiner}</div></div>))}</section>
    <footer className="footer between"><span>VivaGrid ? SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}