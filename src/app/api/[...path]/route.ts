import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_URL =
  process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

const TOKEN_COOKIE = 'rentro_token';

async function proxyRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const joinedPath = path.join('/');

  // Handle logout locally by clearing the httpOnly cookie
  if (joinedPath === 'auth/logout' && req.method === 'POST') {
    const res = NextResponse.json({ success: true, message: 'Logged out successfully' });
    res.cookies.delete(TOKEN_COOKIE);
    return res;
  }

  const search = req.nextUrl.search || '';
  const targetUrl = `${BACKEND_API_URL.replace(/\/$/, '')}/${joinedPath}${search}`;

  const headers = new Headers();
  const contentType = req.headers.get('content-type');
  if (contentType) headers.set('content-type', contentType);

  const token = req.cookies.get(TOKEN_COOKIE)?.value;
  if (token) {
    headers.set('authorization', `Bearer ${token}`);
  }

  const hasBody = !['GET', 'HEAD'].includes(req.method);
  const body = hasBody ? await req.text() : undefined;

  const backendRes = await fetch(targetUrl, {
    method: req.method,
    headers,
    body,
    cache: 'no-store',
  });

  const data = await backendRes.text();
  const res = new NextResponse(data, {
    status: backendRes.status,
    headers: {
      'content-type': backendRes.headers.get('content-type') || 'application/json',
    },
  });

  // Set httpOnly cookie on successful owner or tenant login
  if (
    backendRes.ok &&
    (joinedPath === 'auth/owner/login' || joinedPath === 'auth/tenant/login')
  ) {
    try {
      const parsed = JSON.parse(data);
      const jwt = parsed?.data?.token;
      if (jwt) {
        res.cookies.set(TOKEN_COOKIE, jwt, {
          httpOnly: true,
          sameSite: 'lax',
          secure: process.env.NODE_ENV === 'production',
          path: '/',
          maxAge: 60 * 60 * 24 * 7, // 7 days
        });
      }
    } catch {
      // ignore non-JSON responses
    }
  }

  return res;
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
