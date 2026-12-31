export type Skill = 'api' | 'ui' | 'data' | 'security';
export type UnassignedReason = 'no_matching_skill' | 'no_capacity' | null;
export interface Agent { id: string; name: string; skills: Skill[]; capacity: number }
export interface RequestItem {
  id: string; title: string; priority: 1 | 2 | 3; skill: Skill; effortPoints: number;
  createdAt: string; assignedAgentId: string | null; unassignedReason: UnassignedReason;
}
export interface QueueData { agents: Agent[]; requests: RequestItem[] }
