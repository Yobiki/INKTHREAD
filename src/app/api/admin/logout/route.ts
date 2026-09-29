import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME } from '../../../../lib/auth/admin';

export async function POST(req: NextRequest) {
  const loginUrl = new URL('/admin/login', req.url);
  const response = NextResponse.redirect(loginUrl, { status: 303 });
  response.cookies.delete(ADMIN_COOKIE_NAME);
  return response;
}

export async function GET(req: NextRequest) {
  const loginUrl = new URL('/admin/login', req.url);
  const response = NextResponse.redirect(loginUrl, { status: 303 });
  response.cookies.delete(ADMIN_COOKIE_NAME);
  return response;
}
