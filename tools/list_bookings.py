#!/usr/bin/env python3
"""List or cancel bookings straight from the SQLite database.

Usage:
  python3 tools/list_bookings.py                 # all bookings
  python3 tools/list_bookings.py 2026-12-24      # one day
  python3 tools/list_bookings.py --cancel OT-ABC123
"""

import os
import sqlite3
import sys
from datetime import datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB = os.environ.get("OTTO_DB", os.path.join(ROOT, "data", "bookings.db"))


def main():
    if not os.path.exists(DB):
        print("No database yet at", DB)
        return 1
    con = sqlite3.connect(DB)
    con.row_factory = sqlite3.Row
    args = sys.argv[1:]
    if len(args) == 2 and args[0] == "--cancel":
        cur = con.execute(
            "UPDATE bookings SET status = 'cancelled' WHERE ref = ? AND status = 'confirmed'",
            (args[1],),
        )
        con.commit()
        print("Cancelled", args[1] if cur.rowcount else "(nothing: reference not found)")
        return 0
    if args:
        rows = con.execute(
            "SELECT * FROM bookings WHERE day = ? AND status = 'confirmed' ORDER BY time, id",
            (args[0],),
        ).fetchall()
    else:
        rows = con.execute(
            "SELECT * FROM bookings WHERE status = 'confirmed' ORDER BY day, time, id"
        ).fetchall()
    if not rows:
        print("No bookings.")
        return 0
    print(f"{'REF':10} {'DAY':10} {'TIME':5} {'PPL':>3}  {'NAME':24} PHONE")
    for r in rows:
        print(f"{r['ref']:10} {r['day']:10} {r['time']:5} {r['party']:>3}  {r['name'][:24]:24} {r['phone']}")
    total = sum(r["party"] for r in rows)
    print(f"\n{len(rows)} bookings, {total} seats.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
