import { NextResponse } from 'next/server';
import { parseBmadInstallation } from '@/lib/parser';
import type { BmadData } from '@/types/bmad';

let cachedData: BmadData | undefined;

export async function GET() {
  if (!cachedData) {
    cachedData = parseBmadInstallation(process.env.BMAD_CWD || process.cwd());
  }

  if (!cachedData.installationFound) {
    return NextResponse.json({ data: null, errors: [] });
  }

  return NextResponse.json({
    data: cachedData,
    errors: cachedData.errors,
  });
}
