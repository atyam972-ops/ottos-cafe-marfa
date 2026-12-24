// Otto's cafe — Cloudflare Worker: static site + booking API on D1.
// Same API as server.py:
//   GET  /api/health
//   GET  /api/availability?day=YYYY-MM-DD
//   POST /api/bookings
//   GET  /api/bookings?day=YYYY-MM-DD   (needs ADMIN_KEY secret)
//   GET  /api/reviews                  (latest guest reviews)
//   POST /api/reviews                  (add a guest review)
//   POST /api/inquiries                (catering / event inquiry)

const CAPACITY = 24;          // seats per 30-minute slot
const MAX_PARTY = 8;
const DAYS_BACK = 1;          // tolerate timezone differences near midnight
const DAYS_AHEAD = 40;
const RATE_LIMIT = 10;        // booking attempts per IP ...
const RATE_WINDOW = 600;      // ... per 10 minutes
const MAX_BODY = 8 * 1024;
const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const NAME_RE = /^[^\W\d_][\w .,'-]*$/u;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

const SLOTS = [];
for (let m = 6 * 60; m <= 14 * 60; m += 30) {
  SLOTS.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
}
const SLOT_SET = new Set(SLOTS);

// ---------- helpers ----------
function json(status, data) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
function fail(status, code, message, field = null) {
  return json(status, { error: code, message, field });
}
function timeLabel(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'pm' : 'am';
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}${m ? ':' + String(m).padStart(2, '0') : ''} ${suffix}`;
}
function isoDay(d) {
  return d.toISOString().slice(0, 10);
}
function validDays() {
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const out = new Set();
  for (let i = -DAYS_BACK; i < DAYS_AHEAD; i++) out.add(isoDay(new Date(today + i * 86400000)));
  return out;
}
function cleanName(raw) {
  const name = String(raw ?? '').replace(/\s+/g, ' ').trim();
  if (name.length < 2 || name.length > 60) {
    throw { status: 400, code: 'invalid_name', message: 'Please tell us your name (2 to 60 letters).', field: 'name' };
  }
  if (!NAME_RE.test(name)) {
    throw { status: 400, code: 'invalid_name', message: 'Please use letters only in your name.', field: 'name' };
  }
  return name;
}
function cleanPhone(raw) {
  const phone = String(raw ?? '').trim();
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) {
    throw { status: 400, code: 'invalid_phone', message: 'Please add a phone number we can text (7 to 15 digits).', field: 'phone' };
  }
  return { phone, norm: digits };
}
function cleanDay(raw) {
  const day = String(raw ?? '').trim();
  let ok = DAY_RE.test(day);
  if (ok) {
    const d = new Date(day + 'T00:00:00Z');
    ok = !isNaN(d.getTime()) && isoDay(d) === day;
  }
  if (!ok || !validDays().has(day)) {
    throw { status: 400, code: 'invalid_day', message: 'We take tables from today up to 40 days ahead.', field: 'day' };
  }
  return day;
}
function cleanTime(raw) {
  const t = String(raw ?? '').trim();
  if (!SLOT_SET.has(t)) {
    throw { status: 400, code: 'invalid_time', message: 'Please pick a time between 6 am and 2 pm.', field: 'time' };
  }
  return t;
}
function cleanParty(raw) {
  const party = Number(raw);
  if (!Number.isInteger(party) || party < 1 || party > MAX_PARTY) {
    throw { status: 400, code: 'invalid_party', message: `We take tables of 1 to ${MAX_PARTY} online.`, field: 'party' };
  }
  return party;
}
function cleanLongText(raw, min, max, message, field) {
  const s = String(raw ?? '').replace(/\r\n/g, '\n').trim();
  if (s.length < min || s.length > max) {
    throw { status: 400, code: 'invalid_text', message, field };
  }
  return s;
}
function cleanEmail(raw) {
  const email = String(raw ?? '').trim();
  if (!email) return '';
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw { status: 400, code: 'invalid_email', message: 'Please check the email address.', field: 'email' };
  }
  return email;
}

// ---------- timestamps for the per-isolate rate limit ----------
const hits = new Map();
function rateLimited(ip) {
  const now = Math.floor(Date.now() / 1000);
  const list = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW);
  if (list.length >= RATE_LIMIT) {
    hits.set(ip, list);
    return true;
  }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) {
    let n = 0;
    for (const k of hits.keys()) { hits.delete(k); if (++n > 1000) break; }
  }
  return false;
}

// ---------- schema (created once per isolate) ----------
let schemaReady = null;
function ensureSchema(env) {
  if (!schemaReady) {
    schemaReady = env.DB.batch([
      env.DB.prepare(
        `CREATE TABLE IF NOT EXISTS bookings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          ref TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL,
          phone TEXT NOT NULL,
          phone_norm TEXT NOT NULL,
          day TEXT NOT NULL,
          time TEXT NOT NULL,
          party INTEGER NOT NULL,
          status TEXT NOT NULL DEFAULT 'confirmed',
          created_at TEXT NOT NULL
        )`
      ),
      env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_bookings_day_time ON bookings(day, time, status)'),
      env.DB.prepare(
        "CREATE UNIQUE INDEX IF NOT EXISTS uniq_active_booking ON bookings(phone_norm, day, time) WHERE status = 'confirmed'"
      ),
      env.DB.prepare(
        `CREATE TABLE IF NOT EXISTS reviews (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          rating INTEGER NOT NULL,
          dish TEXT NOT NULL DEFAULT '',
          body TEXT NOT NULL,
          created_at TEXT NOT NULL
        )`
      ),
      env.DB.prepare(
        `CREATE TABLE IF NOT EXISTS inquiries (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          phone TEXT NOT NULL,
          email TEXT NOT NULL DEFAULT '',
          kind TEXT NOT NULL DEFAULT 'catering',
          day TEXT NOT NULL DEFAULT '',
          guests INTEGER,
          message TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'new',
          created_at TEXT NOT NULL
        )`
      ),
    ]).catch((err) => { schemaReady = null; throw err; });
  }
  return schemaReady;
}

async function seatsLeft(env, day, time) {
  const row = await env.DB.prepare(
    "SELECT COALESCE(SUM(party), 0) AS taken FROM bookings WHERE day = ? AND time = ? AND status = 'confirmed'"
  ).bind(day, time).first();
  return Math.max(0, CAPACITY - Number(row ? row.taken : 0));
}

function makeRef() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  let ref = 'OT-';
  for (const b of bytes) ref += REF_ALPHABET[b % REF_ALPHABET.length];
  return ref;
}

// ---------- endpoints ----------
async function availability(env, dayRaw) {
  const day = cleanDay(dayRaw);
  const { results } = await env.DB.prepare(
    "SELECT time, COALESCE(SUM(party), 0) AS taken FROM bookings WHERE day = ? AND status = 'confirmed' GROUP BY time"
  ).bind(day).all();
  const taken = new Map((results || []).map((r) => [r.time, Number(r.taken)]));
  return json(200, {
    day,
    capacity: CAPACITY,
    slots: SLOTS.map((t) => ({
      time: t,
      label: timeLabel(t),
      seats_left: Math.max(0, CAPACITY - (taken.get(t) || 0)),
      capacity: CAPACITY,
    })),
  });
}

async function createBooking(env, payload) {
  const name = cleanName(payload.name);
  const { phone, norm } = cleanPhone(payload.phone);
  const day = cleanDay(payload.day);
  const time = cleanTime(payload.time);
  const party = cleanParty(payload.party);

  const dup = await env.DB.prepare(
    "SELECT ref FROM bookings WHERE phone_norm = ? AND day = ? AND time = ? AND status = 'confirmed'"
  ).bind(norm, day, time).first();
  if (dup) {
    return fail(409, 'duplicate',
      `You already have a table at ${timeLabel(time)} that day (${dup.ref}). Call us if you need to change it.`);
  }
  const left = await seatsLeft(env, day, time);
  if (left < party) {
    const message = left === 0
      ? 'That time is full. Please pick another time.'
      : `Only ${left} seat${left === 1 ? '' : 's'} left at ${timeLabel(time)}. Please pick another time or a smaller table.`;
    return fail(409, 'slot_full', message, 'time');
  }

  for (let attempt = 0; attempt < 4; attempt++) {
    const ref = makeRef();
    const createdAt = new Date().toISOString();
    let res;
    try {
      res = await env.DB.prepare(
        `INSERT INTO bookings (ref, name, phone, phone_norm, day, time, party, status, created_at)
         SELECT ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?
         WHERE (SELECT COALESCE(SUM(party), 0) FROM bookings WHERE day = ? AND time = ? AND status = 'confirmed') + ? <= ?`
      ).bind(ref, name, phone, norm, day, time, party, createdAt, day, time, party, CAPACITY).run();
    } catch (err) {
      const msg = String(err && err.message ? err.message : err);
      if (/UNIQUE/i.test(msg)) {
        return fail(409, 'duplicate',
          `You already have a table at ${timeLabel(time)} that day. Call us if you need to change it.`);
      }
      throw err;
    }
    if (res.meta && res.meta.changes === 0) {
      return fail(409, 'slot_full', 'That time is full. Please pick another time.', 'time');
    }
    const remaining = await seatsLeft(env, day, time);
    const booking = { reference: ref, name, day, time, time_label: timeLabel(time), party, seats_left: remaining };
    return json(201, {
      booking,
      message: `Thanks, ${name}. Table for ${party}, ${day} at ${timeLabel(time)}. Your reference is ${ref}. We will text you back to say yes.`,
    });
  }
  return fail(500, 'server_error', 'Something went wrong on our side. Please call us.');
}

async function adminList(env, url) {
  if (!env.ADMIN_KEY) return fail(503, 'admin_disabled', 'Set ADMIN_KEY on the server to use this endpoint.');
  const key = request_key(url);
  if (key !== env.ADMIN_KEY) return fail(401, 'unauthorized', 'Wrong admin key.');
  const day = url.searchParams.get('day') || '';
  let sql = "SELECT ref, name, phone, day, time, party, status, created_at FROM bookings WHERE status = 'confirmed'";
  const params = [];
  if (day) { sql += ' AND day = ?'; params.push(day); }
  sql += ' ORDER BY day, time, id';
  const stmt = params.length ? env.DB.prepare(sql).bind(...params) : env.DB.prepare(sql);
  const { results } = await stmt.all();
  const bookings = (results || []).map((r) => ({ ...r, time_label: timeLabel(r.time) }));
  return json(200, { count: bookings.length, bookings });
}
function request_key(url) {
  return url.searchParams.get('key') || '';
}

// ---------- guest reviews + catering inquiries ----------
async function listReviews(env) {
  const { results } = await env.DB.prepare(
    'SELECT id, name, rating, dish, body, created_at FROM reviews ORDER BY id DESC LIMIT 30'
  ).all();
  return json(200, { count: (results || []).length, reviews: results || [] });
}

async function createReview(env, payload) {
  const name = cleanName(payload.name);
  const rating = Number(payload.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return fail(400, 'invalid_rating', 'Please pick a star rating from 1 to 5.', 'rating');
  }
  const body = cleanLongText(payload.body, 10, 600,
    'Please write a few words about your visit (10 to 600 characters).', 'body');
  const dish = String(payload.dish ?? '').replace(/[<>]/g, '').trim().slice(0, 40);
  const createdAt = new Date().toISOString();
  const res = await env.DB.prepare(
    'INSERT INTO reviews (name, rating, dish, body, created_at) VALUES (?, ?, ?, ?, ?)'
  ).bind(name, rating, dish, body, createdAt).run();
  const review = {
    id: res.meta && res.meta.last_row_id ? res.meta.last_row_id : null,
    name, rating, dish, body, created_at: createdAt,
  };
  return json(201, { review, message: `Thank you, ${name}. Your review is up.` });
}

async function createInquiry(env, payload) {
  const name = cleanName(payload.name);
  const { phone } = cleanPhone(payload.phone);
  const email = cleanEmail(payload.email);
  const kind = ['catering', 'event', 'press', 'other'].includes(payload.kind) ? payload.kind : 'catering';
  const day = String(payload.day ?? '').trim().slice(0, 40);
  const guests = Number(payload.guests);
  const people = Number.isInteger(guests) && guests > 0 && guests <= 500 ? guests : null;
  const message = cleanLongText(payload.message, 5, 800,
    'Please tell us a little about your plans (5 to 800 characters).', 'message');
  const createdAt = new Date().toISOString();
  await env.DB.prepare(
    'INSERT INTO inquiries (name, phone, email, kind, day, guests, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(name, phone, email, kind, day, people, message, createdAt).run();
  return json(201, { message: `Thanks, ${name}. We have your note and will call you back within one business day.` });
}

async function handleApi(request, url, env) {
  await ensureSchema(env);
  const path = url.pathname;
  try {
    if (request.method === 'GET' || request.method === 'HEAD') {
      if (path === '/api/health') return json(200, { ok: true, capacity: CAPACITY });
      if (path === '/api/availability') return await availability(env, url.searchParams.get('day'));
      if (path === '/api/bookings') return await adminList(env, url);
      if (path === '/api/reviews') return await listReviews(env);
      return fail(404, 'not_found', 'Unknown endpoint.');
    }
    if (request.method === 'POST') {
      const known = ['/api/bookings', '/api/reviews', '/api/inquiries'];
      if (!known.includes(path)) return fail(404, 'not_found', 'Unknown endpoint.');
      const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || 'unknown';
      if (rateLimited(ip.split(',')[0].trim())) {
        return fail(429, 'rate_limited', 'Too many tries. Please wait a few minutes or call us.');
      }
      const ctype = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      if (ctype !== 'application/json') return fail(415, 'bad_type', 'Send JSON with Content-Type: application/json.');
      const text = await request.text();
      if (!text || text.length > MAX_BODY) return fail(413, 'bad_body', 'Please send a small JSON body.');
      let payload;
      try { payload = JSON.parse(text); } catch { return fail(400, 'bad_json', 'The data is not valid JSON.'); }
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        return fail(400, 'bad_json', 'The data is not valid JSON.');
      }
      if (path === '/api/bookings') return await createBooking(env, payload);
      if (path === '/api/reviews') return await createReview(env, payload);
      return await createInquiry(env, payload);
    }
    return fail(405, 'method_not_allowed', 'Method not allowed.');
  } catch (err) {
    if (err && err.code && err.status) return fail(err.status, err.code, err.message, err.field || null);
    return fail(500, 'server_error', 'Something went wrong on our side. Please call us.');
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      const res = await handleApi(request, url, env);
      if (request.method === 'HEAD') return new Response(null, { status: res.status, headers: res.headers });
      return res;
    }
    return env.ASSETS.fetch(request);
  },
};
