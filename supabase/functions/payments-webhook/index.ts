// Supabase Edge Function: turns successful payments into Pro access.
// Lemon Squeezy and Razorpay call this URL after a purchase, renewal, cancellation or refund.
// It checks the signature, then writes the buyer's row in public.entitlements.
//
// Deploy:  supabase functions deploy payments-webhook --no-verify-jwt
// Secrets: supabase secrets set LEMONSQUEEZY_SIGNING_SECRET=... RAZORPAY_WEBHOOK_SECRET=...
// Refunds also need RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET (shared with the razorpay-checkout function).
// (SUPABASE_URL and the service key are provided to every function automatically.)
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

// What a Razorpay subscription event means for access. Returns null for events we ignore.
// Payments outside a subscription are ignored too: subscription charges also send payment.captured,
// and treating that as a purchase would give monthly buyers a full year.
const GRACE_DAYS = 4;   // Razorpay retries a failed renewal for a few days before it halts the subscription
export function fromRazorpay(p) {
  const ev = p?.event, sub = p?.payload?.subscription?.entity, pay = p?.payload?.payment?.entity;
  const email = cleanEmail(sub?.notes?.email) || cleanEmail(pay?.email);
  if (!sub?.id || !email) return null;
  const paidUntil = sub.current_end ? sub.current_end * 1000 : null;
  const ref = 'rzp:' + sub.id, iso = ms => new Date(ms).toISOString();
  if (['subscription.activated', 'subscription.charged', 'subscription.resumed'].includes(ev) && paidUntil)
    return { email, pro: true, expires_at: iso(paidUntil + GRACE_DAYS * 864e5), order_ref: ref, note: 'Razorpay subscription' };
  // Cancelled or finished: Pro stays on until the paid period ends.
  if (['subscription.cancelled', 'subscription.completed'].includes(ev)) return { end: true, email, expires_at: iso(paidUntil || Date.now()), order_ref: ref, note: `Razorpay subscription (${ev.split('.')[1]})` };
  if (['subscription.halted', 'subscription.paused'].includes(ev)) return { end: true, email, expires_at: iso(Date.now()), order_ref: ref, note: `Razorpay subscription (${ev.split('.')[1]})` };
  return null;
}
// A full refund ends Pro. The refund event names only the payment, so look up which subscription it paid for.
async function fromRazorpayRefund(p, env, fetchFn) {
  const pay = p?.payload?.payment?.entity;
  if (p?.event !== 'refund.processed' || pay?.refund_status !== 'full' || !pay.invoice_id) return null;
  const get = async path => {
    const r = await fetchFn('https://api.razorpay.com/v1/' + path, { headers: { Authorization: 'Basic ' + btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`) } });
    if (!r.ok) throw new Error(`Razorpay ${path}: ${r.status}`);
    return r.json();
  };
  const invoice = await get('invoices/' + pay.invoice_id);
  if (!invoice.subscription_id) return null;
  const sub = await get('subscriptions/' + invoice.subscription_id);
  const email = cleanEmail(sub.notes?.email) || cleanEmail(pay.email);
  return email && { end: true, email, expires_at: new Date().toISOString(), order_ref: 'rzp:' + sub.id, note: 'Refunded' };
}

function serviceKey(env) {
  try { const k = JSON.parse(env.SUPABASE_SECRET_KEYS).default; if (k) return k; } catch { /* older project: use the legacy key */ }
  return env.SUPABASE_SERVICE_ROLE_KEY;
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
    const p = JSON.parse(body);
    try { change = fromRazorpay(p) || await fromRazorpayRefund(p, env, fetchFn); }
    catch (e) { console.error(e); return new Response('Lookup failed', { status: 500 }); }   // Razorpay sends it again
  } else return new Response('Unknown sender', { status: 401 });
  if (!change) return new Response('Ignored', { status: 200 });
  const key = serviceKey(env), updated_at = new Date().toISOString();
  const write = (path, method, prefer, data) => fetchFn(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    method, headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: prefer + 'return=minimal' }, body: JSON.stringify(data)
  });
  const { end, ...fields } = change;
  let r;
  if (end) {
    // Touch the row only if it still belongs to this subscription, and only ever shorten access
    const mine = `entitlements?email=eq.${encodeURIComponent(fields.email)}&order_ref=eq.${encodeURIComponent(fields.order_ref)}`;
    r = await write(mine, 'PATCH', '', { note: fields.note, updated_at });
    if (r.ok) r = await write(`${mine}&or=(expires_at.is.null,expires_at.gt.${fields.expires_at})`, 'PATCH', '', { expires_at: fields.expires_at });
  } else r = await write('entitlements?on_conflict=email', 'POST', 'resolution=merge-duplicates,', { ...fields, source: 'purchase', updated_at });
  if (!r.ok) return new Response('Database error: ' + await r.text(), { status: 500 });   // non-2xx makes the provider retry
  return new Response('OK', { status: 200 });
}

// @ts-ignore: Deno global exists when deployed
if (typeof Deno !== 'undefined') Deno.serve(req => handle(req, Deno.env.toObject()));
