import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { deleteCurrentSession, SESSION_COOKIE } from '../../../..//lib/auth';

export async function POST() {
  await deleteCurrentSession();
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, '', { httpOnly: true, expires: new Date(0), path: '/' });
  return NextResponse.json({ success: true });
}
