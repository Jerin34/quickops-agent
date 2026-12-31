import { NextResponse } from 'next/server';
import { getAgents, getRequests, persistAssignments } from '@/lib/db';
import { runAssignment } from '@/lib/assignment';
export const runtime = 'nodejs';
export async function POST() {
 try {
  const result = runAssignment(getAgents(),getRequests());
  persistAssignments(result.requests);
  return NextResponse.json({ assignedCount:result.assignedCount, unassignedIds:result.unassignedIds, requests:result.requests });
 } catch { return NextResponse.json({error:'Assignment could not be completed'},{status:500}); }
}
