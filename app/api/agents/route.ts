import { NextResponse } from 'next/server';
import { getAgents } from '@/lib/db';
export const runtime = 'nodejs';
export async function GET() { return NextResponse.json({ agents:getAgents() }); }
