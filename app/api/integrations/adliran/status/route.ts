import { NextRequest, NextResponse } from 'next/server';
import { getAdliranStatus, isSameOriginRequest } from '@/src/lib/server/adliranStore';

export async function GET(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: 'درخواست غیرمجاز' }, { status: 403 });
  }
  return NextResponse.json(getAdliranStatus());
}
