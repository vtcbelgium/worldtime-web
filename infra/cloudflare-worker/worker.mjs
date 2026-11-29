const SECURITY_HEADERS = [
  ['X-Content-Type-Options', 'nosniff'],
  ['Referrer-Policy', 'strict-origin-when-cross-origin'],
  ['Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)'],
  ['X-Frame-Options', 'DENY'],
  ['Content-Security-Policy', "frame-ancestors 'none'"],
];

const REDIRECT_PATHS = new Set([
  '/wintertijd',
  '/wintertijd/',
  '/zomertijd',
  '/zomertijd/',
  '/winter-time-belgium',
  '/winter-time-belgium/',
  '/summer-time-belgium',
  '/summer-time-belgium/',
]);

function withHeaders(response, extra = {}) {
  const headers = new Headers(response.headers);
  for (const [k, v] of SECURITY_HEADERS) headers.set(k, v);
  for (const [k, v] of Object.entries(extra)) headers.set(k, v);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/time') {
      const apiHeaders = {
        'Cache-Control': 'private, no-store, max-age=0, must-revalidate',
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
      };
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return withHeaders(
          new Response(JSON.stringify({ error: 'Method not allowed' }), {
            status: 405,
            headers: { ...apiHeaders, Allow: 'GET, HEAD' },
          }),
        );
      }
      if (request.method === 'HEAD') {
        return withHeaders(new Response(null, { status: 200, headers: apiHeaders }));
      }
      return withHeaders(
        new Response(JSON.stringify({ unixMs: Date.now(), source: 'server' }), {
          status: 200,
          headers: apiHeaders,
        }),
      );
    }

    if (REDIRECT_PATHS.has(url.pathname)) {
      return withHeaders(
        new Response(null, {
          status: 301,
          headers: { Location: new URL('/', url.origin).href },
        }),
      );
    }

    const assetResponse = await env.ASSETS.fetch(request);
    const extra = url.pathname.startsWith('/assets/')
      ? { 'Cache-Control': 'public, max-age=31536000, immutable' }
      : {};
    return withHeaders(assetResponse, extra);
  },
};
