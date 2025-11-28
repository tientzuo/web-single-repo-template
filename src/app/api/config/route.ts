import { NextResponse } from 'next/server';

/**
 * GET /api/config
 * Returns public configuration values needed by the frontend
 */
export async function GET() {
  return NextResponse.json({
    googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || '',
  });
}

