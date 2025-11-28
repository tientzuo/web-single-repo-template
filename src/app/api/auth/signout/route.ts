import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/auth/signout
 * Sign out the user (mainly for client-side cleanup)
 */
export async function POST(_request: NextRequest) {
  // Token is invalidated on the frontend by removing it from storage
  return NextResponse.json({ success: true });
}

