// Supabase Edge Function: starts and cancels Razorpay subscriptions for logged-in people.
// Razorpay has no reusable subscription link, so each buyer needs a subscription created on the server.
//
//   GET                      -> { open }                      is checkout open to everyone?
//   POST { plan: 'monthly' } -> { key_id, subscription_id }   what Razorpay Checkout needs to open
//   POST { action: 'cancel' }-> { ends_at }                   stops renewals, Pro stays until ends_at
//
// Secrets: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_PLAN_MONTHLY, RAZORPAY_PLAN_YEARLY
// With test keys (rzp_test_...) only people in public.admins can check out, so nobody gets Pro with a test card.
// Pro itself is switched on by the payments-webhook function.

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
// Billing cycles before the subscription completes by itself: 10 years of either plan
const CYCLES = { monthly: 120, yearly: 10 };

function serviceKey(env) {
  try { const k = JSON.parse(env.SUPABASE_SECRET_KEYS).default; if (k) return k; } catch { /* older project: use the legacy key */ }
  return env.SUPABASE_SERVICE_ROLE_KEY;
}

export async function handle(req, env, fetchFn = fetch) {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const plans = { monthly: env.RAZORPAY_PLAN_MONTHLY, yearly: env.RAZORPAY_PLAN_YEARLY };
  const ready = !!(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET && plans.monthly && plans.yearly);
  const live = ready && env.RAZORPAY_KEY_ID.startsWith('rzp_live_');
  if (req.method === 'GET') return json({ open: live });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  if (!ready) return json({ error: 'not_open' }, 503);

  const key = serviceKey(env);
  const db = (path, init = {}) => fetchFn(`${env.SUPABASE_URL}/rest/v1/${path}`, { ...init, headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...init.headers } });
  const rows = async path => { const r = await db(path); if (!r.ok) throw new Error('Database error: ' + await r.text()); return r.json(); };
  const razorpay = async (path, body) => {
    const r = await fetchFn('https://api.razorpay.com/v1/' + path, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: 'Basic ' + btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`), 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`Razorpay ${path} ${r.status}: ${data?.error?.description || 'no details'}`);
    return data;
  };

  try {
    // The email comes from the login, never from the request, so nobody can act on another account
    const token = (req.headers.get('authorization') || '').replace(/^Bearer /i, '');
    const u = token ? await fetchFn(`${env.SUPABASE_URL}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${token}` } }) : null;
    const user = u?.ok ? await u.json() : null;
    if (!user?.id || !user.email) return json({ error: 'login' }, 401);
    const email = user.email.toLowerCase(), mine = `email=eq.${encodeURIComponent(email)}`;

    const body = await req.json().catch(() => ({}));
    const [row] = await rows(`entitlements?${mine}&select=pro,source,expires_at,order_ref`);
    const subId = /^rzp:(sub_\w+)$/.exec(row?.order_ref || '')?.[1];

    if (body.action === 'cancel') {
      if (!subId) return json({ error: 'no_subscription' }, 404);
      let sub = await razorpay('subscriptions/' + subId);
      // Stop it now rather than at the end of the cycle: no further charges, and Pro stays on until the paid period ends
      if (!['cancelled', 'completed', 'expired'].includes(sub.status)) sub = await razorpay(`subscriptions/${subId}/cancel`, { cancel_at_cycle_end: false });
      const end = new Date(sub.current_end ? sub.current_end * 1000 : Date.now()).toISOString();
      const ref = `order_ref=eq.${encodeURIComponent(row.order_ref)}`;
      const patch = async (filter, data) => { const r = await db(`entitlements?${mine}&${ref}${filter}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(data) }); if (!r.ok) throw new Error('Database error: ' + await r.text()); };
      await patch('', { note: 'Razorpay subscription (cancelled)', updated_at: new Date().toISOString() });
      await patch(`&or=(expires_at.is.null,expires_at.gt.${end})`, { expires_at: end });   // only ever shortens access
      const [now] = await rows(`entitlements?${mine}&select=expires_at`);
      return json({ ends_at: now?.expires_at || end });
    }

    const plan = body.plan;
    if (!Object.hasOwn(CYCLES, plan)) return json({ error: 'plan' }, 400);
    if (!live && !(await rows(`admins?${mine}&select=email`)).length) return json({ error: 'not_open' }, 503);
    // One subscription per person, so nobody is charged twice
    if (row?.pro && row.source === 'purchase' && (!row.expires_at || new Date(row.expires_at) > new Date())) return json({ error: 'already_pro' }, 409);
    const sub = await razorpay('subscriptions', { plan_id: plans[plan], total_count: CYCLES[plan], customer_notify: true, notes: { email, user_id: user.id, plan } });
    return json({ key_id: env.RAZORPAY_KEY_ID, subscription_id: sub.id });
  } catch (e) {
    console.error(e);   // details stay in the function logs
    return json({ error: 'failed' }, 502);
  }
}

// @ts-ignore: Deno global exists when deployed
if (typeof Deno !== 'undefined') Deno.serve(req => handle(req, Deno.env.toObject()));
