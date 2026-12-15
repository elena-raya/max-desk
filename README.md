# max-desk

A working sample for a Technical Product Manager role in medical billing. It is a small static site, a few SQL files and a test, all on invented data. No build step.

## The case
A dermatology group's first-pass acceptance is dropping. Over six steps you pick a response, read the denial pattern, hear from five roles, plan a ten point sprint, judge a pilot, and write the memo. The simulation is 520 seeded claims over eight weeks, with one EHR connection that quietly stops sending a lesion count in week 5.

## What is in it
| Area | Where | What it shows |
|---|---|---|
| Specs engineers can build | `docs/monitor-spec.md`, `sql/schema.sql` | A data model, an interface, rules, scope and open questions for a field completeness monitor |
| Metrics with SQL | `sql/completeness.sql`, `sql/first-pass-acceptance.sql` | The queries behind the integration chart and the weekly report |
| Integration thinking | site, "Integration map" | Four invented EHRs delivering the same field in four ways, and how to watch each |
| Client reporting as a product | `docs/client-report.md`, site, "Client report" | Weekly and monthly views with definitions and design rules |
| On-site implementation | `docs/week-on-site.md`, site, "A week on site" | Monday to Friday plan and a go-live check |
| Roadmap and discovery | site, "Claim desk", "Roadmap", "Discovery" | Tickets triaged into themes with hypotheses, acceptance criteria and a replan scenario |
| AI features | site, "AI, responsibly" | A confidence gate priced in biller minutes, and where a person stays in the loop |
| First 90 days | site | Month by month plan |

## Run it
```
git clone <this repo>
cd max-desk
npm start        # serves src/ locally
npm test         # syntax check plus the SQL check below
```
Or open `src/index.html` directly.

## The test
`tests/check_completeness.py` loads `data/sample-claims.csv` into SQLite, runs `sql/completeness.sql` and checks the result against the chart: 520 claims, connection B at 100 percent through week 4 and 53 percent by week 8, and the drop alert firing in week 5. Standard library only.

## Layout
```
src/    index.html, app.js, styles.css (the site)
sql/    schema and queries
data/   520 invented claims as CSV
docs/   spec, report design, on-site plan
tests/  completeness check
```

## Limits
- Every claim, EHR, metric and workflow is invented. Nothing comes from Max AI or any real practice.
- Billing codes (CPT 17000, 17003, 17004, modifier 25, ICD-10 L57.0, CARC 50 and 97) are used for realism. I have read about them and checked them against public references, but a professional coder should review them before anyone relies on them.
- I have not worked in medical billing. The sample shows how I would approach the work, not domain expertise I do not have.

Elena Raya, elenaraya.hi@gmail.com
