import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';
import { seedAgents, seedRequests } from '@/data/seed';
import type { Agent, RequestItem, Skill } from '@/types';

const dir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
const db = new Database(path.join(dir, 'quickops.db'));
db.pragma('journal_mode = WAL');
db.exec(`
 CREATE TABLE IF NOT EXISTS agents (id TEXT PRIMARY KEY, name TEXT NOT NULL, skills TEXT NOT NULL, capacity INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS requests (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, priority INTEGER NOT NULL, skill TEXT NOT NULL,
  effort_points INTEGER NOT NULL, created_at TEXT NOT NULL, assigned_agent_id TEXT,
  unassigned_reason TEXT, FOREIGN KEY(assigned_agent_id) REFERENCES agents(id)
 );
`);
const count = (db.prepare('SELECT COUNT(*) AS count FROM agents').get() as {count:number}).count;
if (count === 0) {
 const addAgent = db.prepare('INSERT INTO agents (id,name,skills,capacity) VALUES (?,?,?,?)');
 const addRequest = db.prepare(`INSERT INTO requests (id,title,priority,skill,effort_points,created_at,assigned_agent_id,unassigned_reason) VALUES (?,?,?,?,?,?,?,?)`);
 const seed = db.transaction(() => {
  for (const a of seedAgents) addAgent.run(a.id,a.name,JSON.stringify(a.skills),a.capacity);
  for (const r of seedRequests) addRequest.run(r.id,r.title,r.priority,r.skill,r.effortPoints,r.createdAt,null,null);
 });
 seed();
}
export function getAgents(): Agent[] {
 return (db.prepare('SELECT * FROM agents ORDER BY id').all() as any[]).map(a => ({...a, skills:JSON.parse(a.skills) as Skill[]}));
}
export function getRequests(): RequestItem[] {
 return (db.prepare('SELECT * FROM requests ORDER BY priority, created_at, id').all() as any[]).map(r => ({
  id:r.id,title:r.title,priority:r.priority,skill:r.skill,effortPoints:r.effort_points,createdAt:r.created_at,
  assignedAgentId:r.assigned_agent_id,unassignedReason:r.unassigned_reason
 }));
}
export function createRequest(input: {title:string;priority:1|2|3;skill:Skill;effortPoints:number}) {
 const id = `R-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,7).toUpperCase()}`;
 const createdAt = new Date().toISOString();
 db.prepare(`INSERT INTO requests (id,title,priority,skill,effort_points,created_at,assigned_agent_id,unassigned_reason) VALUES (?,?,?,?,?,?,NULL,NULL)`)
  .run(id,input.title,input.priority,input.skill,input.effortPoints,createdAt);
 return {id,...input,createdAt,assignedAgentId:null,unassignedReason:null} satisfies RequestItem;
}
export function persistAssignments(requests: RequestItem[]) {
 const update = db.prepare('UPDATE requests SET assigned_agent_id=?, unassigned_reason=? WHERE id=? AND assigned_agent_id IS NULL');
 const tx = db.transaction(() => { for (const r of requests) update.run(r.assignedAgentId,r.unassignedReason,r.id); });
 tx();
}
