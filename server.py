#!/usr/bin/env python3
"""Otto's cafe server.

Serves the static site in ./public and a real booking API backed by SQLite.

  GET  /api/health                     -> {ok: true}
  GET  /api/availability?day=YYYY-MM-DD -> seats left per 30-minute slot
  POST /api/bookings                   -> create a booking (validated, stored)
  GET  /api/bookings?day=YYYY-MM-DD    -> list bookings (needs ADMIN_KEY)
  GET  /api/reviews                    -> latest guest reviews
  POST /api/reviews                    -> add a guest review
  POST /api/inquiries                  -> catering / event inquiry

Environment:
  PORT            (default 3000)
  HOST            (default 0.0.0.0)
  OTTO_DB         (default ./data/bookings.db)
  SLOT_CAPACITY   seats per slot, default 24
  ADMIN_KEY       optional key for the admin listing endpoint
"""

import json
import os
import re
import secrets
import sqlite3
import threading
import time
from datetime import date, datetime, timedelta
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

ROOT = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.join(ROOT, "public")
DB_PATH = os.environ.get("OTTO_DB", os.path.join(ROOT, "data", "bookings.db"))
HOST = os.environ.get("HOST", "0.0.0.0")
PORT = int(os.environ.get("PORT", "3000"))
CAPACITY = max(1, int(os.environ.get("SLOT_CAPACITY", "24")))
ADMIN_KEY = os.environ.get("ADMIN_KEY", "")

MAX_PARTY = 8
DAYS_AHEAD = 40            # today + 39 days
OPEN_MIN, CLOSE_MIN, STEP = 6 * 60, 14 * 60, 30
SLOTS = [f"{m // 60:02d}:{m % 60:02d}" for m in range(OPEN_MIN, CLOSE_MIN + 1, STEP)]
SLOT_SET = set(SLOTS)
REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
MAX_BODY = 8 * 1024
RATE_LIMIT = 10            # booking attempts per IP ...
RATE_WINDOW = 600          # ... per 10 minutes

DAY_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
NAME_RE = re.compile(r"^[^\W\d_][\w .,'\-]*$", re.UNICODE)


# --------------------------------------------------------------------------
# Storage
# --------------------------------------------------------------------------
os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
_db_lock = threading.Lock()
_db = sqlite3.connect(DB_PATH, check_same_thread=False)
_db.row_factory = sqlite3.Row
with _db_lock:
    _db.execute(
        """CREATE TABLE IF NOT EXISTS bookings (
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
        )"""
    )
    _db.execute(
        "CREATE INDEX IF NOT EXISTS idx_bookings_day_time ON bookings(day, time, status)"
    )
    _db.execute(
        "CREATE INDEX IF NOT EXISTS idx_bookings_dup ON bookings(phone_norm, day, time)"
    )
    _db.execute(
        """CREATE TABLE IF NOT EXISTS reviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            rating INTEGER NOT NULL,
            dish TEXT NOT NULL DEFAULT '',
            body TEXT NOT NULL,
            created_at TEXT NOT NULL
        )"""
    )
    _db.execute(
        """CREATE TABLE IF NOT EXISTS inquiries (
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
        )"""
    )
    _db.commit()


class ValidationError(Exception):
    def __init__(self, code, message, field=None, status=400):
        super().__init__(message)
        self.code = code
        self.message = message
        self.field = field
        self.status = status


def valid_days():
    today = date.today()
    return [(today + timedelta(days=i)).isoformat() for i in range(DAYS_AHEAD)]


def time_label(hhmm):
    h, m = (int(x) for x in hhmm.split(":"))
    suffix = "pm" if h >= 12 else "am"
    h12 = ((h + 11) % 12) + 1
    return f"{h12}{':' + f'{m:02d}' if m else ''} {suffix}"


def normalize_phone(raw):
    raw = str(raw or "").strip()
    digits = re.sub(r"\D", "", raw)
    if raw.startswith("+"):
        return "+" + digits, digits
    return digits, digits


def clean_name(raw):
    name = re.sub(r"\s+", " ", str(raw or "")).strip()
    if not (2 <= len(name) <= 60):
        raise ValidationError("invalid_name", "Please tell us your name (2 to 60 letters).", "name")
    if not NAME_RE.match(name) or not any(ch.isalpha() for ch in name):
        raise ValidationError("invalid_name", "Please use letters only in your name.", "name")
    return name


def clean_day(raw):
    day = str(raw or "").strip()
    if not DAY_RE.match(day):
        raise ValidationError("invalid_day", "Please pick a day.", "day")
    try:
        date.fromisoformat(day)
    except ValueError:
        raise ValidationError("invalid_day", "Please pick a day.", "day")
    if day not in valid_days():
        raise ValidationError(
            "invalid_day", "We take tables from today up to 40 days ahead.", "day"
        )
    return day


def clean_time(raw):
    t = str(raw or "").strip()
    if t not in SLOT_SET:
        raise ValidationError("invalid_time", "Please pick a time between 6 am and 2 pm.", "time")
    return t


def clean_party(raw):
    try:
        party = int(raw)
    except (TypeError, ValueError):
        raise ValidationError("invalid_party", "Please pick how many people are coming.", "party")
    if not (1 <= party <= MAX_PARTY):
        raise ValidationError(
            "invalid_party", f"We take tables of 1 to {MAX_PARTY} online.", "party"
        )
    return party


def seats_left(day, time):
    row = _db.execute(
        "SELECT COALESCE(SUM(party), 0) AS taken FROM bookings "
        "WHERE day = ? AND time = ? AND status = 'confirmed'",
        (day, time),
    ).fetchone()
    return max(0, CAPACITY - int(row["taken"]))


def create_booking(payload):
    name = clean_name(payload.get("name"))
    phone, phone_norm = normalize_phone(payload.get("phone"))
    digits = re.sub(r"\D", "", phone)
    if not (7 <= len(digits) <= 15):
        raise ValidationError(
            "invalid_phone", "Please add a phone number we can text (7 to 15 digits).", "phone"
        )
    day = clean_day(payload.get("day"))
    time_ = clean_time(payload.get("time"))
    party = clean_party(payload.get("party"))

    with _db_lock:
        _db.execute("BEGIN IMMEDIATE")
        try:
            dup = _db.execute(
                "SELECT ref FROM bookings WHERE phone_norm = ? AND day = ? AND time = ? "
                "AND status = 'confirmed'",
                (phone_norm, day, time_),
            ).fetchone()
            if dup:
                _db.execute("ROLLBACK")
                raise ValidationError(
                    "duplicate",
                    f"You already have a table at {time_label(time_)} that day ({dup['ref']}). "
                    "Call us if you need to change it.",
                    None,
                    409,
                )
            left = seats_left(day, time_)
            if left < party:
                _db.execute("ROLLBACK")
                msg = (
                    "That time is full. Please pick another time."
                    if left == 0
                    else f"Only {left} seat{'s' if left != 1 else ''} left at {time_label(time_)}. "
                    "Please pick another time or a smaller table."
                )
                raise ValidationError("slot_full", msg, "time", 409)
            ref = "OT-" + "".join(secrets.choice(REF_ALPHABET) for _ in range(6))
            _db.execute(
                "INSERT INTO bookings (ref, name, phone, phone_norm, day, time, party, created_at) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                (ref, name, phone, phone_norm, day, time_, party,
                 datetime.now().astimezone().isoformat(timespec="seconds")),
            )
            _db.execute("COMMIT")
        except ValidationError:
            raise
        except Exception:
            _db.execute("ROLLBACK")
            raise

    return {
        "reference": ref,
        "name": name,
        "day": day,
        "time": time_,
        "time_label": time_label(time_),
        "party": party,
        "seats_left": seats_left(day, time_),
    }


def availability(day):
    day = clean_day(day)
    out = []
    for slot in SLOTS:
        out.append({
            "time": slot,
            "label": time_label(slot),
            "seats_left": seats_left(day, slot),
            "capacity": CAPACITY,
        })
    return {"day": day, "capacity": CAPACITY, "slots": out}


# --------------------------------------------------------------------------
# Guest reviews + catering inquiries
# --------------------------------------------------------------------------
def _now_iso():
    return datetime.now().astimezone().isoformat(timespec="seconds")


EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


def _clean_long_text(raw, lo, hi, message, field):
    s = str(raw or "").replace("\r\n", "\n").strip()
    if not (lo <= len(s) <= hi):
        raise ValidationError("invalid_text", message, field)
    return s


def clean_email(raw):
    email = str(raw or "").strip()
    if not email:
        return ""
    if len(email) > 120 or not EMAIL_RE.match(email):
        raise ValidationError("invalid_email", "Please check the email address.", "email")
    return email


def list_reviews():
    rows = [dict(r) for r in _db.execute(
        "SELECT id, name, rating, dish, body, created_at FROM reviews ORDER BY id DESC LIMIT 30"
    ).fetchall()]
    return {"count": len(rows), "reviews": rows}


def create_review(payload):
    name = clean_name(payload.get("name"))
    try:
        rating = int(payload.get("rating"))
    except (TypeError, ValueError):
        rating = 0
    if not (1 <= rating <= 5):
        raise ValidationError("invalid_rating", "Please pick a star rating from 1 to 5.", "rating")
    body = _clean_long_text(
        payload.get("body"), 10, 600,
        "Please write a few words about your visit (10 to 600 characters).", "body"
    )
    dish = str(payload.get("dish") or "").replace("<", "").replace(">", "").strip()[:40]
    created = _now_iso()
    with _db_lock:
        cur = _db.execute(
            "INSERT INTO reviews (name, rating, dish, body, created_at) VALUES (?, ?, ?, ?, ?)",
            (name, rating, dish, body, created),
        )
        _db.commit()
        rid = cur.lastrowid
    review = {"id": rid, "name": name, "rating": rating, "dish": dish, "body": body, "created_at": created}
    return review, f"Thank you, {name}. Your review is up."


def create_inquiry(payload):
    name = clean_name(payload.get("name"))
    phone, _ = normalize_phone(payload.get("phone"))
    if not (7 <= len(re.sub(r"\D", "", phone)) <= 15):
        raise ValidationError("invalid_phone", "Please add a phone number we can call (7 to 15 digits).", "phone")
    email = clean_email(payload.get("email"))
    kind = payload.get("kind") if payload.get("kind") in ("catering", "event", "press", "other") else "catering"
    day = str(payload.get("day") or "").strip()[:40]
    try:
        guests = int(payload.get("guests"))
    except (TypeError, ValueError):
        guests = None
    if guests is not None and not (1 <= guests <= 500):
        guests = None
    message = _clean_long_text(
        payload.get("message"), 5, 800,
        "Please tell us a little about your plans (5 to 800 characters).", "message"
    )
    created = _now_iso()
    with _db_lock:
        _db.execute(
            "INSERT INTO inquiries (name, phone, email, kind, day, guests, message, created_at) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (name, phone, email, kind, day, guests, message, created),
        )
        _db.commit()
    return f"Thanks, {name}. We have your note and will call you back within one business day."


# --------------------------------------------------------------------------
# HTTP handler
# --------------------------------------------------------------------------
_rate_hits = {}
_rate_lock = threading.Lock()


def rate_limited(ip):
    now = time.time()
    with _rate_lock:
        hits = [t for t in _rate_hits.get(ip, []) if now - t < RATE_WINDOW]
        if len(hits) >= RATE_LIMIT:
            _rate_hits[ip] = hits
            return True
        hits.append(now)
        _rate_hits[ip] = hits
        # keep memory flat
        if len(_rate_hits) > 5000:
            for k in list(_rate_hits)[:1000]:
                _rate_hits.pop(k, None)
    return False


class Handler(SimpleHTTPRequestHandler):
    server_version = "OttoCafe/1.0"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=PUBLIC, **kwargs)

    # ---- helpers ----
    def _send_json(self, status, data, extra_headers=None):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        for k, v in (extra_headers or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def _error(self, status, code, message, field=None):
        self._send_json(status, {"error": code, "message": message, "field": field})

    def _client_ip(self):
        fwd = self.headers.get("X-Forwarded-For", "")
        return (fwd.split(",")[0].strip() if fwd else self.client_address[0]) or "unknown"

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        path = urlparse(self.path).path
        if path.startswith("/api/"):
            self.send_header("Cache-Control", "no-store")
        elif path.endswith((".html", "/")) or path.endswith((".js", ".css")):
            self.send_header("Cache-Control", "no-cache")
        else:
            self.send_header("Cache-Control", "public, max-age=86400")
        super().end_headers()

    # ---- GET ----
    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        if not path.startswith("/api/"):
            return super().do_GET()
        query = parse_qs(parsed.query)
        try:
            if path == "/api/health":
                return self._send_json(200, {"ok": True, "capacity": CAPACITY})
            if path == "/api/availability":
                day = (query.get("day") or [""])[0]
                return self._send_json(200, availability(day))
            if path == "/api/bookings":
                return self._admin_list(query)
            if path == "/api/reviews":
                return self._send_json(200, list_reviews())
            self._error(404, "not_found", "Unknown endpoint.")
        except ValidationError as exc:
            self._error(exc.status, exc.code, exc.message, exc.field)

    def do_HEAD(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self.send_response(200)
            self.end_headers()
            return
        return super().do_HEAD()

    def _admin_list(self, query):
        if not ADMIN_KEY:
            return self._error(503, "admin_disabled", "Set ADMIN_KEY on the server to use this endpoint.")
        key = self.headers.get("X-Admin-Key") or (query.get("key") or [""])[0]
        if not secrets.compare_digest(key, ADMIN_KEY):
            return self._error(401, "unauthorized", "Wrong admin key.")
        sql = (
            "SELECT ref, name, phone, day, time, party, status, created_at "
            "FROM bookings WHERE status = 'confirmed'"
        )
        params = []
        day = (query.get("day") or [""])[0]
        if day:
            sql += " AND day = ?"
            params.append(day)
        sql += " ORDER BY day, time, id"
        rows = [dict(r) for r in _db.execute(sql, params).fetchall()]
        for r in rows:
            r["time_label"] = time_label(r["time"])
            r["seats"] = r["party"]
        return self._send_json(200, {"count": len(rows), "bookings": rows})

    # ---- POST ----
    def do_POST(self):
        parsed = urlparse(self.path)
        route = parsed.path
        if route not in ("/api/bookings", "/api/reviews", "/api/inquiries"):
            return self._error(404, "not_found", "Unknown endpoint.")
        if rate_limited(self._client_ip()):
            return self._error(429, "rate_limited", "Too many tries. Please wait a few minutes or call us.")
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_BODY:
            return self._error(413, "bad_body", "Please send a small JSON body.")
        ctype = (self.headers.get("Content-Type") or "").split(";")[0].strip().lower()
        if ctype != "application/json":
            return self._error(415, "bad_type", "Send JSON with Content-Type: application/json.")
        try:
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            return self._error(400, "bad_json", "The booking data is not valid JSON.")
        if not isinstance(payload, dict):
            return self._error(400, "bad_json", "The booking data is not valid JSON.")
        try:
            if route == "/api/bookings":
                booking = create_booking(payload)
                return self._send_json(201, {
                    "booking": booking,
                    "message": (
                        f"Thanks, {booking['name']}. Table for {booking['party']}, "
                        f"{booking['day']} at {booking['time_label']}. "
                        f"Your reference is {booking['reference']}. We will text you back to say yes."
                    ),
                })
            if route == "/api/reviews":
                review, message = create_review(payload)
                return self._send_json(201, {"review": review, "message": message})
            message = create_inquiry(payload)
            return self._send_json(201, {"message": message})
        except ValidationError as exc:
            return self._error(exc.status, exc.code, exc.message, exc.field)
        except Exception:
            return self._error(500, "server_error", "Something went wrong on our side. Please call us.")


def main():
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    server.daemon_threads = True
    print(f"Otto's server on http://{HOST}:{PORT}  (db: {DB_PATH}, seats per slot: {CAPACITY})", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
