// Deliberately tiny stateless Cloudflare Pages Function: no database, user tracking or third-party calls.
export function onRequest(context) {
  const method = context?.request?.method || 'GET';
  const headers = {
    'Cache-Control': 'private, no-store, max-age=0, must-revalidate',
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
  };

  if (method !== 'GET' && method !== 'HEAD') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...headers, Allow: 'GET, HEAD' },
    });
  }

  if (method === 'HEAD') {
    return new Response(null, { status: 200, headers });
  }

  return new Response(JSON.stringify({ unixMs: Date.now(), source: 'server' }), {
    status: 200,
    headers,
  });
}
