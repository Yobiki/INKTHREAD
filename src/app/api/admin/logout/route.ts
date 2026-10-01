import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME } from '../../../../lib/auth/admin';

function createLogoutResponse(req: NextRequest) {
  // Determine if this is an API / AJAX call expecting JSON
  const acceptHeader = req.headers.get('accept') || '';
  const isJsonRequest =
    acceptHeader.includes('application/json') ||
    req.headers.get('content-type')?.includes('application/json');

  let response: NextResponse;

  if (isJsonRequest) {
    response = NextResponse.json({ success: true, redirect: '/' });
  } else {
    // Resolve absolute URL respecting reverse proxies (Render, Vercel, Docker)
    const host =
      req.headers.get('x-forwarded-host') ||
      req.headers.get('host') ||
      req.nextUrl.host;
    const proto =
      req.headers.get('x-forwarded-proto') ||
      (req.nextUrl.protocol ? req.nextUrl.protocol.replace(':', '') : 'https');

    const homeUrl = new URL('/', `${proto}://${host}`);
    response = NextResponse.redirect(homeUrl, { status: 303 });
  }

  // Clear cookie completely on root path
  response.cookies.set(ADMIN_COOKIE_NAME, '', {
    path: '/',
    maxAge: 0,
    expires: new Date(0),
    httpOnly: true,
    sameSite: 'lax',
  });
  response.cookies.delete(ADMIN_COOKIE_NAME);

  return response;
}

export async function POST(req: NextRequest) {
  return createLogoutResponse(req);
}

export async function GET(req: NextRequest) {
  return createLogoutResponse(req);
}
