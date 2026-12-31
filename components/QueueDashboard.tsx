'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Agent, RequestItem, Skill } from '@/types';

export default function QueueDashboard(){
 const [agents,setAgents]=useState<Agent[]>([]); const [requests,setRequests]=useState<RequestItem[]>([]);
 const [priority,setPriority]=useState('all'); const [assignment,setAssignment]=useState('all');
 const [title,setTitle]=useState(''); const [newPriority,setNewPriority]=useState('2'); const [skill,setSkill]=useState<Skill>('api'); const [effort,setEffort]=useState('2');
 const [loading,setLoading]=useState(true); const [busy,setBusy]=useState(false); const [message,setMessage]=useState(''); const [error,setError]=useState(false);
 const load=useCallback(async()=>{setLoading(true);try{const [a,r]=await Promise.all([fetch('/api/agents'),fetch('/api/requests')]);if(!a.ok||!r.ok)throw new Error('Could not load queue');const ad=await a.json(),rd=await r.json();setAgents(ad.agents);setRequests(rd.requests);}catch(e){setMessage((e as Error).message);setError(true);}finally{setLoading(false);}},[]);
 useEffect(()=>{void load();},[load]);
 const agentName=(id:string|null)=>id?agents.find(a=>a.id===id)?.name??id:null;
 const filtered=useMemo(()=>requests.filter(r=>(priority==='all'||String(r.priority)===priority)&&(assignment==='all'||(assignment==='assigned'?!!r.assignedAgentId:!r.assignedAgentId))),[requests,priority,assignment]);
 const assigned=requests.filter(r=>r.assignedAgentId).length;
 async function addRequest(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage('');setError(false);try{const res=await fetch('/api/requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title,priority:Number(newPriority),skill,effortPoints:Number(effort)})});const data=await res.json();if(!res.ok)throw new Error(data.details?Object.values(data.details).flat().join(', '):data.error);setTitle('');setMessage(`Request ${data.request.id} created successfully.`);await load();}catch(e){setMessage((e as Error).message);setError(true);}finally{setBusy(false);}}
 async function run(){setBusy(true);setMessage('');setError(false);try{const res=await fetch('/api/assign',{method:'POST'});const data=await res.json();if(!res.ok)throw new Error(data.error);setRequests(data.requests);setMessage(`Assignment complete: ${data.assignedCount} request(s) assigned; ${data.unassignedIds.length} remain unassigned (${data.unassignedIds.join(', ')||'none'}).`);}catch(e){setMessage((e as Error).message);setError(true);}finally{setBusy(false);}}
 return <main className="shell">
  <header className="topbar"><div className="brand">QUICK<span>OPS</span></div><div className="eyebrow">TECH. SPEED. EXCELLENCE.</div></header>
  <div><div className="eyebrow">OPERATIONS / REQUEST TRIAGE</div><h1 className="heading">Queue overview</h1><p className="sub">Triage incoming work and distribute it across your operations team.</p></div>
  <section className="stats"><div className="stat"><small>Total requests</small><strong>{requests.length}</strong></div><div className="stat"><small>Assigned</small><strong>{assigned}</strong></div><div className="stat"><small>Needs attention</small><strong>{requests.length-assigned}</strong></div></section>
  <section className="panel"><h2 className="sectiontitle">Create a request</h2><form className="formgrid" onSubmit={addRequest}>
   <label>Request title<input className="field" value={title} onChange={e=>setTitle(e.target.value)} minLength={3} maxLength={120} placeholder="e.g. Fix payment API timeout" required/></label>
   <label>Priority<select className="field" value={newPriority} onChange={e=>setNewPriority(e.target.value)}><option value="1">P1 · High</option><option value="2">P2 · Medium</option><option value="3">P3 · Low</option></select></label>
   <label>Required skill<select className="field" value={skill} onChange={e=>setSkill(e.target.value as Skill)}><option value="api">API</option><option value="ui">UI</option><option value="data">Data</option><option value="security">Security</option></select></label>
   <label>Effort points<select className="field" value={effort} onChange={e=>setEffort(e.target.value)}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n}</option>)}</select></label>
   <button className="primary" disabled={busy}>Add request</button>
  </form></section>
  {message&&<div className={`feedback ${error?'error':'success'}`} role="status">{message}</div>}
  <div className="toolbar"><div style={{flex:1}}><h2 className="sectiontitle" style={{margin:0}}>Request queue</h2><span className="muted" style={{fontSize:12}}>{filtered.length} requests displayed</span></div>
   <select aria-label="Filter by priority" className="field" value={priority} onChange={e=>setPriority(e.target.value)}><option value="all">All priorities</option><option value="1">Priority 1</option><option value="2">Priority 2</option><option value="3">Priority 3</option></select>
   <select aria-label="Filter by assignment" className="field" value={assignment} onChange={e=>setAssignment(e.target.value)}><option value="all">All assignments</option><option value="assigned">Assigned</option><option value="unassigned">Unassigned</option></select>
   <button className="primary" onClick={run} disabled={busy||loading}>{busy?'Working…':'Run assignment'}</button>
  </div>
  <section className="panel tablewrap">{loading?<p className="muted">Loading queue…</p>:<table className="queue"><thead><tr><th>Request</th><th>Priority</th><th>Skill</th><th>Effort</th><th>Assignment</th></tr></thead><tbody>{filtered.map(r=><tr key={r.id}><td><strong>{r.title}</strong><div className="muted" style={{fontSize:11,marginTop:5}}>{r.id} · {new Date(r.createdAt).toLocaleString()}</div></td><td><span className={`pill p${r.priority}`}>P{r.priority}</span></td><td>{r.skill.toUpperCase()}</td><td>{r.effortPoints} pts</td><td>{r.assignedAgentId?<><span className="pill assigned">Assigned</span><div style={{marginTop:5}}>{agentName(r.assignedAgentId)}</div></>:<><span className="pill unassigned">Unassigned</span><div className="reason" style={{marginTop:5}}>{r.unassignedReason==='no_matching_skill'?'No agent has this skill':r.unassignedReason==='no_capacity'?'Insufficient remaining capacity':'Awaiting assignment'}</div></>}</td></tr>)}</tbody></table>}{!loading&&filtered.length===0&&<p className="muted">No requests match these filters.</p>}</section>
  <section className="panel" style={{marginTop:16}}><h2 className="sectiontitle">Available agents</h2><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:12}}>{agents.map(a=>{const used=requests.filter(r=>r.assignedAgentId===a.id).reduce((s,r)=>s+r.effortPoints,0);return <div key={a.id} style={{background:'#f7f8fc',borderRadius:10,padding:13}}><strong>{a.name}</strong><span className="muted" style={{fontSize:11}}> · {a.id}</span><p className="muted" style={{fontSize:12,margin:'7px 0'}}>Skills: {a.skills.join(', ')}</p><strong style={{fontSize:13}}>{a.capacity-used} / {a.capacity} pts remaining</strong></div>})}</div></section>
  <p className="footer">QUICKOPS · Deterministic assignment engine</p>
 </main>;
}
