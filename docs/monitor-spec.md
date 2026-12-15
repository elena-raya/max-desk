# Field completeness monitor

A written spec in the form I would hand to engineering. Every number and system in it is invented for the sample.

## Problem
A field can stop arriving from an EHR connection without raising any error. A format change, a renamed field or a new template is enough. The practice finds out from denials weeks later.

## Goal
Notice within one day, per connection and per field. Today it takes weeks.

## Users
- Integrations engineers receive the alert.
- Billers see a banner on the affected claims.
- The weekly client report reads the same numbers.

## Out of scope for version 1
Repairing the data, blocking claims, payer-specific rules.

## Data model
See `sql/schema.sql`, table `field_completeness`. A nightly rollup from claim lines at intake. Alerts and the client report read the same table, so they cannot disagree. No patient data leaves the intake tables.

## Interface
```
GET /v1/connections/{id}/completeness?field=lesion_count&from=2026-10-01
-> [{ "week": "2026-W41", "present_rate": 0.99, "baseline": 0.99 }, ...]

event completeness.drop
  { connection_id, field, rate, baseline, first_seen }
```
Alerts are keyed by connection, field and week, so a retry never sends a second one. Only one alert is open per connection and field at a time.

## Rules
- Fire when the rolling seven day rate is more than 10 points under the connection's own four week baseline, with at least 20 claims in the window.
- Also fire on two low weeks in a row, because small practices have small samples.
- High severity for fields that decide the code or units, such as lesion count. Medium for the rest.
- Version 1 covers lesion count, modifier 25 and rendering provider.

## Trade-offs and open questions
- A daily window is noisy at low volume, so version 1 uses a rolling seven days evaluated daily. Revisit after a month of real alerts.
- Which connections report the service date and which only the received date?
- Who is on call for a High alert?

## How it is checked here
`tests/check_completeness.py` loads the sample claims, runs `sql/completeness.sql` and confirms the alert fires in week 5 for connection B.
