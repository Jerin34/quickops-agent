import { describe,it,expect } from 'vitest';
import { runAssignment } from '@/lib/assignment';
import type { Agent, RequestItem } from '@/types';
const agents:Agent[]=[
 {id:'A1',name:'Anika',skills:['api','ui'],capacity:4},
 {id:'A2',name:'Dev',skills:['api','data'],capacity:5},
 {id:'A3',name:'Mira',skills:['ui','data'],capacity:3}
];
function request(id:string,skill:RequestItem['skill'],effortPoints:number,priority:1|2|3=1):RequestItem{return {id,title:id,priority,skill,effortPoints,createdAt:'2026-11-10T09:00:00.000Z',assignedAgentId:null,unassignedReason:null};}
describe('assignment engine',()=>{
 it('records no_matching_skill when no agent has the skill',()=>{const result=runAssignment(agents,[request('R1','security',1)]);expect(result.requests[0].unassignedReason).toBe('no_matching_skill');expect(result.assignedCount).toBe(0);});
 it('records no_capacity when matching agents lack sufficient capacity',()=>{const result=runAssignment(agents,[request('R1','ui',5)]);expect(result.requests[0].unassignedReason).toBe('no_capacity');});
 it('chooses the agent with the most remaining capacity after assignment',()=>{const result=runAssignment(agents,[request('R1','api',2)]);expect(result.requests[0].assignedAgentId).toBe('A2');});
 it('breaks equal remaining-capacity ties by lowest agent ID',()=>{const tied:Agent[]=[{id:'A2',name:'Second',skills:['api'],capacity:4},{id:'A1',name:'First',skills:['api'],capacity:4}];const result=runAssignment(tied,[request('R1','api',2)]);expect(result.requests[0].assignedAgentId).toBe('A1');});
 it('processes priority, createdAt, then request ID order',()=>{const rs=[request('R9','api',1,2),request('R2','api',1,1),request('R1','api',1,1)];rs[0].createdAt='2026-11-10T08:00:00Z';rs[1].createdAt='2026-11-10T09:00:00Z';rs[2].createdAt='2026-11-10T09:00:00Z';const result=runAssignment(agents,rs);expect(result.requests.find(r=>r.id==='R1')?.assignedAgentId).toBe('A2');expect(result.requests.find(r=>r.id==='R2')?.assignedAgentId).toBe('A1');});
 it('does not change existing assignments and is idempotent on rerun',()=>{const first=runAssignment(agents,[request('R1','api',3)]);const second=runAssignment(agents,first.requests);expect(second.assignedCount).toBe(0);expect(second.requests).toEqual(first.requests);});
 it('accounts for capacity already consumed by existing assignments',()=>{const existing={...request('R0','api',4),assignedAgentId:'A1'};const result=runAssignment(agents,[existing,request('R1','api',2)]);expect(result.requests.find(r=>r.id==='R1')?.assignedAgentId).toBe('A2');});
});
