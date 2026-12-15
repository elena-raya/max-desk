"""Checks that the SQL in sql/ reproduces the numbers shown on the site.

Run from the repository root:  python3 tests/check_completeness.py
No dependencies beyond the Python standard library.
"""
import csv
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# What the integration-map chart shows for EHR B: (week, claims, pct with a lesion count).
EXPECTED_EHR_B = [(1, 12, 100), (2, 18, 100), (3, 21, 100), (4, 13, 100),
                  (5, 17, 82), (6, 19, 63), (7, 15, 47), (8, 17, 53)]


def load():
    con = sqlite3.connect(":memory:")
    con.executescript((ROOT / "sql" / "schema.sql").read_text())
    with open(ROOT / "data" / "sample-claims.csv", newline="") as f:
        rows = [(int(r["claim_id"]), int(r["week"]), r["ehr"],
                 int(r["lesion_count"]) if r["lesion_count"] else None,
                 int(r["modifier_25_missing"]), int(r["diagnosis_general"]), int(r["denied"]))
                for r in csv.DictReader(f)]
    con.executemany("insert into claims values (?,?,?,?,?,?,?)", rows)
    return con, rows


def main():
    con, rows = load()
    assert len(rows) == 520, f"expected 520 claims, found {len(rows)}"

    got = [(w, n, int(p)) for _, w, n, p in con.execute((ROOT / "sql" / "completeness.sql").read_text())]
    assert got == EXPECTED_EHR_B, f"completeness mismatch:\n{got}\n{EXPECTED_EHR_B}"

    # The drop alert: 10 points under the connection's own four week baseline.
    baseline = sum(p for _, _, p in got[:4]) / 4
    first_alert = next(w for w, _, p in got if p < baseline - 10)
    assert first_alert == 5, f"alert should fire in week 5, fired in week {first_alert}"

    weekly = con.execute((ROOT / "sql" / "first-pass-acceptance.sql").read_text()).fetchall()
    assert len(weekly) == 8 and sum(r[1] for r in weekly) == 520
    assert sum(r[3] for r in weekly) == sum(r[6] for r in rows), "denied totals disagree"

    print("ok: 520 claims, EHR B completeness matches the chart, alert fires in week", first_alert)


if __name__ == "__main__":
    main()
