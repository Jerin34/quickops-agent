import { NextRequest, NextResponse } from 'next/server';
import { createRequest, getRequests } from '@/lib/db';
import { createRequestSchema } from '@/lib/validation';
export const runtime = 'nodejs';
export async function GET() { return NextResponse.json({ requests:getRequests() }); }
export async function POST(req: NextRequest) {
 try {
  const body = await req.json();
  const parsed = createRequestSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error:'Validation failed', details:parsed.error.flatten().fieldErrors },{status:400});
  return NextResponse.json({ request:createRequest(parsed.data) },{status:201});
 } catch { return NextResponse.json({error:'Request body must be valid JSON'},{status:400}); }
}
