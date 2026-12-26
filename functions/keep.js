/* A visitor's own stamps, handed back to the same browser as a cookie that lasts 400 days (see stamps.js).
   Nothing is stored on this side, and nothing is written down about anybody: the line only says which games are stamped, and the day. */
const LINE = /^[a-z0-9-]{1,16}\.\d{1,6}(?:_[a-z0-9-]{1,16}\.\d{1,6}){0,59}$/;
export async function onRequestPost({ request }) {
  const line = (await request.text()).slice(0, 1500);
  if (!LINE.test(line)) return new Response(null, { status: 400, headers: { "Cache-Control": "no-store" } });
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store", "Set-Cookie": `adStamps=${line}; Path=/; Max-Age=34560000; SameSite=Lax; Secure` } });
}
