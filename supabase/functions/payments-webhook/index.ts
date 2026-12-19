// Supabase Edge Function: turns successful payments into Pro access.
// Lemon Squeezy and Razorpay call this URL after a purchase, renewal, cancellation or refund.
// It checks the signature, then writes the buyer's row in public.entitlements.
//
// Deploy:  supabase functions deploy payments-webhook --no-verify-jwt
// Secrets: supabase secrets set LEMONSQUEEZY_SIGNING_SECRET=... RAZORPAY_WEBHOOK_SECRET=...
// (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided to every function automatically.)
// Webhook URL: https://<project>.supabase.co/functions/v1/payments-webhook

const enc = new TextEncoder();
async function hmacHex(secret, body) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(body));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function safeEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const cleanEmail = e => (typeof e === 'string' && e.includes('@')) ? e.trim().toLowerCase() : null;

// What a Lemon Squeezy event means for access. Returns null for events we ignore.
export function fromLemonSqueezy(p) {
  const ev = p?.meta?.event_name, a = p?.data?.attributes || {};
  const email = cleanEmail(p?.meta?.custom_data?.email) || cleanEmail(a.user_email);
  if (!email) return null;
  const ref = 'ls:' + (p?.data?.type === 'subscriptions' ? 'sub_' : 'order_') + p?.data?.id;
  if (ev?.startsWith('subscription_') && ev !== 'subscription_payment_failed') {
    const live = ['active', 'on_trial', 'past_due', 'cancelled'].includes(a.status);
    // Cancelled subscriptions stay Pro until the paid period ends.
    const expires = a.status === 'cancelled' ? a.ends_at : live ? null : (a.ends_at || new Date().toISOString());
    return { email, pro: live, expires_at: expires, order_ref: ref, note: `Lemon Squeezy ${a.variant_name || ''} (${a.status})`.trim() };
  }
  if (ev === 'order_refunded') return { email, pro: false, expires_at: new Date().toISOString(), order_ref: ref, note: 'Refunded' };
  return null;
}

// What a Razorpay event means for access (subscriptions, or one-off payments via payment links).
export function fromRazorpay(p) {
  const ev = p?.event, sub = p?.payload?.subscription?.entity, pay = p?.payload?.payment?.entity;
  const email = cleanEmail(sub?.notes?.email) || cleanEmail(pay?.notes?.email) || cleanEmail(pay?.email);
  if (!email) return null;
  if (sub && ev?.startsWith('subscription.')) {
    const live = ['subscription.activated', 'subscription.charged', 'subscription.resumed', 'subscription.authenticated'].includes(ev);
    const end = sub.current_end ? new Date(sub.current_end * 1000).toISOString() : new Date().toISOString();
    if (live) return { email, pro: true, expires_at: null, order_ref: 'rzp:' + sub.id, note: 'Razorpay subscription' };
    if (ev === 'subscription.cancelled') return { email, pro: true, expires_at: end, order_ref: 'rzp:' + sub.id, note: 'Razorpay subscription (cancelled)' };
    if (['subscription.halted', 'subscription.completed', 'subscription.paused'].includes(ev)) return { email, pro: false, expires_at: new Date().toISOString(), order_ref: 'rzp:' + sub.id, note: 'Razorpay ' + ev.split('.')[1] };
    return null;
  }
  if (ev === 'payment.captured' && pay) {
    // A one-off payment (e.g. a yearly plan sold through a payment link) gives a year of Pro.
    const plan = String(pay.notes?.plan || '').toLowerCase();
    const days = plan === 'monthly' ? 31 : 366;
    return { email, pro: true, expires_at: new Date(Date.now() + days * 864e5).toISOString(), order_ref: 'rzp:' + pay.id, note: `Razorpay payment (${plan || 'yearly'})` };
  }
  if (ev === 'refund.processed' || ev === 'payment.refunded') return { email, pro: false, expires_at: new Date().toISOString(), order_ref: 'rzp:' + (pay?.id || ''), note: 'Refunded' };
  return null;
}

export async function handle(req, env, fetchFn = fetch) {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const body = await req.text();
  let change = null;
  const ls = req.headers.get('x-signature'), rz = req.headers.get('x-razorpay-signature');
  if (ls && env.LEMONSQUEEZY_SIGNING_SECRET) {
    if (!safeEqual(ls, await hmacHex(env.LEMONSQUEEZY_SIGNING_SECRET, body))) return new Response('Bad signature', { status: 401 });
    change = fromLemonSqueezy(JSON.parse(body));
  } else if (rz && env.RAZORPAY_WEBHOOK_SECRET) {
    if (!safeEqual(rz, await hmacHex(env.RAZORPAY_WEBHOOK_SECRET, body))) return new Response('Bad signature', { status: 401 });
    change = fromRazorpay(JSON.parse(body));
  } else return new Response('Unknown sender', { status: 401 });
  if (!change) return new Response('Ignored', { status: 200 });
  const row = { ...change, source: 'purchase', updated_at: new Date().toISOString() };
  const r = await fetchFn(`${env.SUPABASE_URL}/rest/v1/entitlements?on_conflict=email`, {
    method: 'POST',
    headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify(row)
  });
  if (!r.ok) return new Response('Database error: ' + await r.text(), { status: 500 });   // non-2xx makes the provider retry
  return new Response('OK', { status: 200 });
}

// @ts-ignore: Deno global exists when deployed
if (typeof Deno !== 'undefined') Deno.serve(req => handle(req, Deno.env.toObject()));
