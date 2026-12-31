import type { Agent, RequestItem } from '@/types';

/** Assigns only unassigned requests. Mutates no input objects and is safe to rerun. */
export function runAssignment(agents: Agent[], requests: RequestItem[]) {
  const remaining = new Map(agents.map(a => [a.id, a.capacity - requests
    .filter(r => r.assignedAgentId === a.id).reduce((sum, r) => sum + r.effortPoints, 0)]));
  const updated = requests.map(r => ({ ...r }));
  const pending = updated.filter(r => !r.assignedAgentId).sort((a,b) =>
    a.priority-b.priority || Date.parse(a.createdAt)-Date.parse(b.createdAt) || a.id.localeCompare(b.id));
  let assignedCount = 0;
  for (const request of pending) {
    const matching = agents.filter(a => a.skills.includes(request.skill));
    if (matching.length === 0) { request.unassignedReason = 'no_matching_skill'; continue; }
    const eligible = matching.filter(a => (remaining.get(a.id) ?? 0) >= request.effortPoints)
      .sort((a,b) => (remaining.get(b.id)! - remaining.get(a.id)!) || a.id.localeCompare(b.id));
    if (!eligible.length) { request.unassignedReason = 'no_capacity'; continue; }
    const chosen = eligible[0];
    request.assignedAgentId = chosen.id;
    request.unassignedReason = null;
    remaining.set(chosen.id, remaining.get(chosen.id)! - request.effortPoints);
    assignedCount++;
  }
  return { requests: updated, assignedCount, unassignedIds: updated.filter(r => !r.assignedAgentId).map(r => r.id) };
}
