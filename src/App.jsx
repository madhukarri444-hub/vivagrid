import React, { useEffect, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
import { downloadCsv } from "./utils/exportCsv";
const EXAMS = ["Dr. Rao", "Dr. Nair", "Dr. Mehta", "Dr. Kiran"];
const SLOTS = ["09:30", "10:30", "11:30", "14:00", "15:00"];
export default function App() {
  const [list, setList] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [{ id: 1, team: "Team Kavach", guide: "Dr. Rao", examiner: "Dr. Nair", slot: "09:30" }]; } catch { return []; } });
  const [team, setTeam] = useState("");
  const [guide, setGuide] = useState("Dr. Rao");
  const [examiner, setExaminer] = useState("Dr. Mehta");
  const [slot, setSlot] = useState("10:30");
  const [err, setErr] = useState("");
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch {} }, [list]);
  const add = (e) => {
    e.preventDefault(); if (!team.trim()) return setErr("Enter a team name.");
    if (guide === examiner) return setErr("Blocked: project guide cannot be the external examiner.");
    if (list.some((x) => x.slot === slot && (x.examiner === examiner || x.guide === guide))) return setErr("Clash detected: examiner or guide is already booked in this slot.");
    setList([...list, { id: Date.now(), team: team.trim(), guide, examiner, slot }]); setTeam(""); setErr("");
  };
  return (<div className="wrap">
    <header className="header"><div className="brand"><div className="logo">VG</div><div><h1>VivaGrid</h1><div className="muted">Clash-Free 2-Examiner Viva Scheduler</div></div></div>
      <div className="row"><button className="btn" onClick={()=>downloadCsv("vivagrid.csv", list)}>Export CSV</button><button className="btn" onClick={()=>setList([])}>Clear</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ?</a></div></header>
    {err && <div className="toast"><strong>{err}</strong><button className="btn" onClick={()=>setErr("")}>?</button></div>}
    <form className="card" onSubmit={add}><h3>Schedule Team Viva</h3><div className="grid">
      <input className="input" placeholder="Team name" value={team} onChange={(e)=>setTeam(e.target.value)} />
      <select className="input" value={guide} onChange={(e)=>setGuide(e.target.value)}>{EXAMS.map((x)=><option key={x}>{x}</option>)}</select>
      <select className="input" value={examiner} onChange={(e)=>setExaminer(e.target.value)}>{EXAMS.map((x)=><option key={x}>{x}</option>)}</select>
      <select className="input" value={slot} onChange={(e)=>setSlot(e.target.value)}>{SLOTS.map((x)=><option key={x}>{x}</option>)}</select>
    </div><button className="btn primary" style={{marginTop:12}} type="submit">+ Assign Viva Slot</button></form>
    <div className="card"><h3>Scheduled Viva Grid</h3><table className="table"><thead><tr><th>Slot</th><th>Team</th><th>Guide</th><th>Examiner</th></tr></thead><tbody>{list.map((v)=><tr key={v.id}><td><strong>{v.slot}</strong></td><td>{v.team}</td><td>{v.guide}</td><td>{v.examiner}</td></tr>)}</tbody></table></div>
    <footer className="footer"><span>VivaGrid ? SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}