import { NextRequest, NextResponse } from 'next/server';
import {
  isSameOriginRequest,
  processAdliranImport,
  verifyBearerToken,
} from '@/src/lib/server/adliranStore';
import {
  AdliranImportContractPayload,
  AdliranSpeedMode,
  AdliranSyncSource,
} from '@/src/types/legal';

const ALLOWED_SPEEDS: AdliranSpeedMode[] = ['SLOW', 'NORMAL', 'FAST'];
const ALLOWED_SOURCES: AdliranSyncSource[] = ['EXTENSION', 'BOOKMARKLET', 'TEST_SIMULATION'];

export async function POST(req: NextRequest) {
  const isInternalTest =
    req.headers.get('x-internal-test') === '1' && isSameOriginRequest(req);

  const validToken = verifyBearerToken(req.headers.get('authorization'));

  if (!validToken && !isInternalTest) {
    return NextResponse.json(
      {
        error:
          'کلید همگام‌سازی معتبر نیست یا باطل شده است. لطفاً یک کلید تازه بسازید و دوباره تلاش کنید.',
      },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'ساختار داده ارسالی (JSON) نامعتبر است.' },
      { status: 400 }
    );
  }

  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'بدنه درخواست باید یک شیء معتبر باشد.' }, { status: 400 });
  }

  const record = body as Record<string, unknown>;
  const contractsRaw = record.contracts;
  if (!Array.isArray(contractsRaw) || contractsRaw.length === 0 || contractsRaw.length > 500) {
    return NextResponse.json(
      { error: 'فهرست قراردادها باید شامل ۱ تا ۵۰۰ رکورد باشد.' },
      { status: 400 }
    );
  }

  // Strictly disallow any password/OTP field from ever being accepted
  const forbiddenKeys = ['password', 'pass', 'otp', 'smsCode', 'sanaPassword'];
  const hasForbiddenKey = contractsRaw.some((item) => {
    if (!item || typeof item !== 'object') return false;
    return forbiddenKeys.some((k) => k in (item as Record<string, unknown>));
  });
  if (hasForbiddenKey) {
    return NextResponse.json(
      { error: 'مطابق سیاست صفر-رمز، ارسال رمز عبور یا کد پیامکی مجاز نیست.' },
      { status: 400 }
    );
  }

  const speedRaw = typeof record.speedMode === 'string' ? record.speedMode : 'NORMAL';
  const speedMode: AdliranSpeedMode = ALLOWED_SPEEDS.includes(speedRaw as AdliranSpeedMode)
    ? (speedRaw as AdliranSpeedMode)
    : 'NORMAL';

  const sourceRaw = typeof record.source === 'string' ? record.source : 'EXTENSION';
  const source: AdliranSyncSource = isInternalTest
    ? 'TEST_SIMULATION'
    : ALLOWED_SOURCES.includes(sourceRaw as AdliranSyncSource) && sourceRaw !== 'TEST_SIMULATION'
    ? (sourceRaw as AdliranSyncSource)
    : 'EXTENSION';

  const durationSec = typeof record.durationSec === 'number' ? record.durationSec : undefined;

  const result = processAdliranImport({
    contracts: contractsRaw as AdliranImportContractPayload[],
    source,
    speedMode,
    durationSec,
  });

  return NextResponse.json(result, { status: 200 });
}

export async function OPTIONS(req: NextRequest) {
  const origin = req.headers.get('origin');
  const allowedOrigin = origin === 'https://lawyer.adliran.ir' ? origin : '';
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
  if (allowedOrigin) {
    headers['Access-Control-Allow-Origin'] = allowedOrigin;
    headers['Vary'] = 'Origin';
  }
  return new NextResponse(null, { status: 204, headers });
}
