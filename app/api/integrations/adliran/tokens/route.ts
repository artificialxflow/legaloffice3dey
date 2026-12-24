import { NextRequest, NextResponse } from 'next/server';
import {
  createSyncToken,
  isSameOriginRequest,
  listSyncTokens,
  revokeSyncToken,
} from '@/src/lib/server/adliranStore';

export async function GET(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: 'درخواست غیرمجاز' }, { status: 403 });
  }
  return NextResponse.json({ tokens: listSyncTokens() });
}

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: 'درخواست غیرمجاز' }, { status: 403 });
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }

  const label = typeof body.label === 'string' ? body.label : 'کلید همگام‌سازی مرورگر وکیل';
  const revokeExisting = body.revokeExisting === true;

  const created = createSyncToken(label, revokeExisting);
  return NextResponse.json(
    {
      token: created.token,
      summary: created.summary,
      tokens: listSyncTokens(),
    },
    { status: 201 }
  );
}

export async function DELETE(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: 'درخواست غیرمجاز' }, { status: 403 });
  }

  const tokenId = req.nextUrl.searchParams.get('id');
  if (!tokenId) {
    return NextResponse.json({ error: 'شناسه کلید مشخص نشده است.' }, { status: 400 });
  }

  const revoked = revokeSyncToken(tokenId);
  if (!revoked) {
    return NextResponse.json({ error: 'کلید فعال یافت نشد.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, tokens: listSyncTokens() });
}
