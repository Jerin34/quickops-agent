import type { Agent, RequestItem } from '@/types';
export const seedAgents: Agent[] = [
 { id:'A1', name:'Anika', skills:['api','ui'], capacity:4 },
 { id:'A2', name:'Dev', skills:['api','data'], capacity:5 },
 { id:'A3', name:'Mira', skills:['ui','data'], capacity:3 }
];
export const seedRequests: RequestItem[] = [
 ['R101','Production API timeout',1,'api',3,'2026-11-10T09:00:00.000Z'],
 ['R102','Dashboard layout broken',2,'ui',2,'2026-11-10T09:10:00.000Z'],
 ['R103','Daily export failing',1,'data',2,'2026-11-10T09:20:00.000Z'],
 ['R104','Add API filter',3,'api',1,'2026-11-10T09:30:00.000Z'],
 ['R105','Security review request',1,'security',1,'2026-11-10T09:40:00.000Z'],
 ['R106','API retry handling',2,'api',3,'2026-11-10T09:50:00.000Z'],
 ['R107','Mobile navigation issue',2,'ui',2,'2026-11-10T10:00:00.000Z'],
 ['R108','Data cleanup',2,'data',3,'2026-11-10T10:10:00.000Z'],
 ['R109','Export field mapping',3,'data',1,'2026-11-10T10:20:00.000Z']
].map(([id,title,priority,skill,effortPoints,createdAt]) => ({
 id:String(id), title:String(title), priority:Number(priority) as 1|2|3, skill:skill as RequestItem['skill'],
 effortPoints:Number(effortPoints), createdAt:String(createdAt), assignedAgentId:null, unassignedReason:null
}));
