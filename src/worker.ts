import { DurableObject } from 'cloudflare:workers';

const COOKIE_NAME = '__Host-dashboard_device';
const LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  DASHBOARD_AUTH: {
    idFromName(name: string): unknown;
    get(id: unknown): DashboardAuth;
  };
  DASHBOARD_PIN?: string;
}

interface DeviceSession {
  tokenHash: string;
}

type LoginResult = { status: 'ok' } | { status: 'invalid' } | { status: 'locked'; retryAfter: number };

const isValidPin = (pin: string | undefined): pin is string => /^\d{6}$/.test(pin ?? '');

const digest = async (value: string) => {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
};

const safeEqual = (left: string, right: string) => {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
};

const deviceCookie = (request: Request) =>
  request.headers
    .get('Cookie')
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`))
    ?.slice(COOKIE_NAME.length + 1) ?? null;

const newDeviceToken = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
};

const responseHeaders = {
  'Cache-Control': 'private, no-store',
  'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow',
};

const page = (message = '') =>
  new Response(
    `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>Masuk dashboard</title>
    <style>
      body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f7f4ec;color:#263b30;font:16px system-ui,sans-serif}
      main{width:min(22rem,calc(100% - 2rem));padding:2rem;border:1px solid #ded9ce;border-radius:1rem;background:#fff}
      h1{margin-top:0;font:500 2rem Georgia,serif}
      p{color:#625e54}
      label{display:block;margin:1.25rem 0 .4rem;font-weight:650}
      input,button{box-sizing:border-box;width:100%;padding:.8rem;border:1px solid #c9c4b8;border-radius:.45rem;font:inherit}
      input{text-align:center;letter-spacing:.35em}
      button{margin-top:1rem;border:0;background:#315b43;color:white;font-weight:700;cursor:pointer}
      .message{color:#963d27}
    </style>
  </head>
  <body>
    <main>
      <h1>Masuk dashboard</h1>
      <p>Masukkan PIN 6 digit untuk membuka dashboard. Perangkat ini akan menjadi satu-satunya perangkat aktif.</p>
      ${message ? `<p class="message" role="alert">${message}</p>` : ''}
      <form method="post" action="/dashboard/">
        <label for="pin">PIN</label>
        <input id="pin" name="pin" type="password" inputmode="numeric" pattern="[0-9]{6}" minlength="6" maxlength="6" autocomplete="one-time-code" required autofocus>
        <button type="submit">Masuk</button>
      </form>
    </main>
  </body>
</html>`,
    { status: message ? 401 : 200, headers: { ...responseHeaders, 'Content-Type': 'text/html; charset=utf-8' } },
  );

const lockedPage = (retryAfter: number) => {
  const minutes = Math.max(1, Math.ceil(retryAfter / 60));
  return new Response(
    page(`Terlalu banyak percobaan. Coba lagi dalam sekitar ${minutes} menit.`).body,
    {
      status: 429,
      headers: { ...responseHeaders, 'Content-Type': 'text/html; charset=utf-8', 'Retry-After': String(retryAfter) },
    },
  );
};

const withProtectedHeaders = (response: Response) => {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(responseHeaders)) headers.set(name, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
};

export class DashboardAuth extends DurableObject<Env> {
  async isAuthorized(token: string | null) {
    if (!token) return false;
    const session = await this.ctx.storage.get<DeviceSession>('device');
    return session ? safeEqual(session.tokenHash, await digest(token)) : false;
  }

  async login(pin: string, token: string): Promise<LoginResult> {
    return this.ctx.blockConcurrencyWhile(async () => {
      const now = Date.now();
      const lockedUntil = (await this.ctx.storage.get<number>('lockedUntil')) ?? 0;
      if (lockedUntil > now) return { status: 'locked', retryAfter: Math.ceil((lockedUntil - now) / 1000) };

      const storedAttempts = (await this.ctx.storage.get<{ count: number; since: number }>('attempts')) ?? {
        count: 0,
        since: now,
      };
      const attempts =
        now - storedAttempts.since >= LOCKOUT_MS ? { count: 0, since: now } : storedAttempts;

      if (safeEqual(await digest(pin), await digest(this.env.DASHBOARD_PIN!))) {
        await this.ctx.storage.put<DeviceSession>('device', { tokenHash: await digest(token) });
        await this.ctx.storage.delete(['attempts', 'lockedUntil']);
        return { status: 'ok' };
      }

      const count = attempts.count + 1;
      if (count >= LOGIN_ATTEMPTS) {
        await this.ctx.storage.put('lockedUntil', now + LOCKOUT_MS);
        await this.ctx.storage.delete('attempts');
        return { status: 'locked', retryAfter: LOCKOUT_MS / 1000 };
      }
      await this.ctx.storage.put('attempts', { count, since: attempts.since });
      return { status: 'invalid' };
    });
  }
}

const authStub = (env: Env) => env.DASHBOARD_AUTH.get(env.DASHBOARD_AUTH.idFromName('dashboard'));

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const isDashboard = url.pathname === '/dashboard' || url.pathname.startsWith('/dashboard/');
    if (!isDashboard) return env.ASSETS.fetch(request);

    if (url.pathname === '/dashboard' && request.method === 'GET') {
      return new Response(null, { status: 308, headers: { Location: '/dashboard/', ...responseHeaders } });
    }

    if (!isValidPin(env.DASHBOARD_PIN)) {
      return new Response('Dashboard PIN belum dikonfigurasi.', {
        status: 503,
        headers: { ...responseHeaders, 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    const auth = authStub(env);
    if (url.pathname === '/dashboard/' && request.method === 'POST') {
      if (request.headers.get('Origin') !== url.origin) {
        return new Response('Permintaan tidak valid.', {
          status: 403,
          headers: { ...responseHeaders, 'Content-Type': 'text/plain; charset=utf-8' },
        });
      }
      if (Number(request.headers.get('Content-Length') ?? 0) > 1024) {
        return new Response('Permintaan terlalu besar.', { status: 413, headers: responseHeaders });
      }
      if (request.headers.get('Content-Type')?.split(';', 1)[0].trim() !== 'application/x-www-form-urlencoded') {
        return new Response('Jenis permintaan tidak didukung.', { status: 415, headers: responseHeaders });
      }

      const body = await request.text();
      if (body.length > 1024) return new Response('Permintaan terlalu besar.', { status: 413, headers: responseHeaders });
      const pin = new URLSearchParams(body).get('pin') ?? '';
      const token = newDeviceToken();
      const result = await auth.login(pin, token);
      if (result.status === 'locked') return lockedPage(result.retryAfter);
      if (result.status === 'invalid') return page('PIN salah. Periksa PIN dan coba lagi.');

      return new Response(null, {
        status: 303,
        headers: {
          ...responseHeaders,
          Location: '/dashboard/',
          'Set-Cookie': `${COOKIE_NAME}=${token}; Path=/; Max-Age=31536000; Secure; HttpOnly; SameSite=Strict`,
        },
      });
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Metode tidak didukung.', { status: 405, headers: { ...responseHeaders, Allow: 'GET, HEAD' } });
    }

    if (!(await auth.isAuthorized(deviceCookie(request)))) return page();
    return withProtectedHeaders(await env.ASSETS.fetch(request));
  },
};
