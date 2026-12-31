export const maxDuration = 30;

export async function POST(request: Request) {
  const fail = (status: number) => Response.json({ ok: false }, { status });
  if (request.headers.get('origin') !== 'https://www.colorknitevents.com') return fail(403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return fail(415);
  if (Number(request.headers.get('content-length')) > 20000) return fail(413);
  const data = await request.json().catch(() => null);
  if (!data || data.website || typeof data.id !== 'string' || !/^[a-f0-9-]{36}$/i.test(data.id)) return fail(400);
  const limits = { name: 120, email: 254, phone: 30, city: 120, date: 10, message: 3000 };
  const lead: Record<string, string> = {};
  for (const [key, max] of Object.entries(limits)) {
    const value = data[key] ?? '';
    if (typeof value !== 'string' || value.length > max || (key !== 'message' && /[\r\n]/.test(value))) return fail(400);
    lead[key] = value.trim();
  }
  if (!lead.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email) ||
    !/^[+\d\s().-]+$/.test(lead.phone) || !/^\d{7,15}$/.test(lead.phone.replace(/\D/g, '')) ||
    (lead.date && !/^\d{4}-\d{2}-\d{2}$/.test(lead.date))) return fail(400);

  const url = process.env.LEADS_URL?.trim();
  const secret = process.env.LEADS_SECRET?.trim();
  if (!url || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url) || !secret) return fail(503);
  try {
    const r = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...lead, id: data.id, secret }),
      signal: AbortSignal.timeout(24000), cache: 'no-store',
    });
    if (!r.ok) return fail(502);
    const result = await r.json();
    if (result.ok !== true || result.id !== data.id) return fail(502);
    if (!result.notified) console.error('Lead stored, email alert pending');
    return Response.json({ ok: true });
  } catch {
    return fail(502);
  }
}
