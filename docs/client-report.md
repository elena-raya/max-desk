# Client report design

The weekly and monthly report is a product with its own users, definitions and rules. Sample numbers only.

## Rules
1. One number first, with its definition one tap away.
2. Every number says what to do about it, or says nothing needs doing.
3. Split causes the practice controls from payer behavior.
4. The report, the app and support use the same definitions.
5. A biller and a practice manager read a draft before it ships.
6. Weekly is for action. Monthly is for trend and for the owners.

## Definitions
| Term | Meaning |
|---|---|
| First-pass acceptance | Claims the payer accepts on first submission, divided by claims submitted |
| Clean claim | Passes our checks before it goes out. A separate number from acceptance |
| Days to paid | Visit date to payment posted, averaged over paid claims |

## Weekly view
First-pass acceptance, change from the prior week, denied claims by cause, and one sentence on what to do. The query is `sql/first-pass-acceptance.sql`.

## Monthly view
Acceptance for the last four weeks against the four before, causes side by side, and a short note for the owners on what moved and what is being done.
