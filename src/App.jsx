import React, { useEffect, useMemo, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
import { downloadCsv } from "./utils/exportCsv";

const SLOTS = ["09:00", "10:30", "13:30", "15:00"];
const ROOMS = ["Room A", "Room B"];
const EXAMINERS = ["Prof. Rao", "Prof. Iyer", "Prof. Das", "Prof. Sen"];
const SEED = {
  dailyCap: 2,
  students: [
    { id: 1, name: "Team Orion", guide: "Prof. Rao", availSlots: ["09:00", "10:30"], cancelled: false },
    { id: 2, name: "Team Vega", guide: "Prof. Iyer", availSlots: ["09:00", "13:30"], cancelled: false },
    { id: 3, name: "Team Lyra", guide: "Prof. Rao", availSlots: ["09:00", "15:00"], cancelled: false },
  ],
  locked: {},
};
export default function App() {
  const [state, setState] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || SEED; } catch { return SEED; } });
  const [name, setName] = useState(""); const [guide, setGuide] = useState("Prof. Rao"); const [avail, setAvail] = useState(["09:00", "10:30"]);
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {} }, [state]);
  const toggleAvail = (sl) => setAvail((a)=>a.includes(sl)?a.filter((x)=>x!==sl):[...a,sl]);
  const addStudent = (e) => { e.preventDefault(); if (!name.trim()) return;
    setState((s)=>({...s,students:[...s.students,{id:Date.now(),name:name.trim(),guide,availSlots:avail.length?avail:SLOTS,cancelled:false}]})); setName("");
  };
  const cancelAndRepair = (id) => setState((s)=>{
    const nextLocked = { ...s.locked }; delete nextLocked[id];
    return { ...s, students: s.students.map((st)=>st.id===id?{...st,cancelled:!st.cancelled}:st), locked: nextLocked };
  });
  const result = useMemo(() => {
    const usedSlotRoom = new Set(); const load = Object.fromEntries(EXAMINERS.map((e)=>[e,0]));
    const booked = []; const unscheduled = [];
    const active = state.students.filter((st)=>!st.cancelled);
    for (const st of active) {
      const fix = state.locked[st.id];
      if (fix && st.availSlots.includes(fix.slot)) {
        const key = fix.slot + "|" + fix.room;
        if (!usedSlotRoom.has(key) && load[fix.ex1]<state.dailyCap && load[fix.ex2]<state.dailyCap) {
          usedSlotRoom.add(key); load[fix.ex1]++; load[fix.ex2]++;
          booked.push({ id: st.id, student: st.name, guide: st.guide, ...fix, locked: true });
          continue;
        }
      }
      const eligible = EXAMINERS.filter((e)=>e!==st.guide && load[e]<state.dailyCap);
      let placed = null;
      for (const sl of st.availSlots) for (const rm of ROOMS) {
        const key = sl + "|" + rm; if (usedSlotRoom.has(key)) continue;
        const pair = eligible.filter((e)=>!booked.some((b)=>b.slot===sl && (b.ex1===e || b.ex2===e)));
        if (pair.length>=2) {
          usedSlotRoom.add(key); load[pair[0]]++; load[pair[1]]++;
          placed = { id: st.id, student: st.name, guide: st.guide, slot: sl, room: rm, ex1: pair[0], ex2: pair[1], locked: false };
          booked.push(placed); break;
        }
      }
      if (!placed) unscheduled.push({ name: st.name, reason: "No room/slot with 2 non-guide examiners under daily cap" });
    }
    for (const st of state.students.filter((x)=>x.cancelled)) unscheduled.push({ name: st.name, reason: "Cancelled" });
    return { booked, unscheduled };
  }, [state]);
  const lockAll = () => setState((s)=>({...s,locked:Object.fromEntries(result.booked.map((b)=>[b.id,{slot:b.slot,room:b.room,ex1:b.ex1,ex2:b.ex2}]))}));
  return (<div className="wrap">
    <header className="header"><div className="brand"><div className="logo">VG</div><div><h1>VivaGrid</h1><div className="muted">Availability Input, 2 Examiners &amp; Locked Minimal-Diff Repair</div></div></div>
      <div className="row"><button className="btn" onClick={lockAll}>Lock Current Grid</button><button className="btn" onClick={()=>downloadCsv("vivagrid.csv", result.booked)}>Export CSV</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ↗</a></div></header>
    <form className="card" onSubmit={addStudent}><h3>Add Student &amp; Slot Availability</h3><div className="grid">
      <input className="input" placeholder="Student / team" value={name} onChange={(e)=>setName(e.target.value)} />
      <select className="input" value={guide} onChange={(e)=>setGuide(e.target.value)}>{EXAMINERS.map((e)=><option key={e}>{e}</option>)}</select>
      <div className="row">{SLOTS.map((sl)=><button type="button" key={sl} className={"btn " + (avail.includes(sl)?"primary":"")} onClick={()=>toggleAvail(sl)}>{sl}</button>)}</div>
      <button className="btn primary" type="submit">+ Schedule</button>
    </div></form>
    <div className="card"><h3>Scheduled Vivas</h3>{result.booked.map((b)=><div key={b.id} className="item between"><div><span className="pill">{b.slot}</span> <span className="pill">{b.room}</span> <strong>{b.student}</strong> · Guide: {b.guide} · {b.ex1} &amp; {b.ex2} {b.locked && <span className="pill ok">LOCKED</span>}</div>
      <button className="btn danger" onClick={()=>cancelAndRepair(b.id)}>Cancel &amp; Repair</button></div>)}</div>
    <div className="card"><h3>Unscheduled / Reasons</h3>{result.unscheduled.map((u,i)=><div key={i} className="item between"><div><strong>{u.name}</strong> · <span className="pill bad">{u.reason}</span></div>
      {state.students.some((s)=>s.name===u.name && s.cancelled) && <button className="btn" onClick={()=>cancelAndRepair(state.students.find((s)=>s.name===u.name).id)}>Restore</button>}</div>)}</div>
    <footer className="footer"><span>VivaGrid · SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}