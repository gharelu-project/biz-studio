# Customer lookup without a transaction ledger

## What staff see

> **Asha K.** · Example Salon · Regular · Due back
> 6 completed visits · Last visit 52 days ago · Updated yesterday from billing
> WhatsApp offers permitted · View permission details

All examples are fictional. Search within the selected business only. Use a business-specific customer ID. Normalise phone numbers with a confirmed country code and trim email whitespace. Show masked matches for authorised staff. A shared family number, recycled number or conflicting phone and email requires review. Never automatically combine totals. Never reveal a match from another business.

## Minimum data

| Field | Use |
| --- | --- |
| Business ID, scoped customer ID, optional display name, phone or email | Lookup and access control |
| Completed purchase count and optional last completed purchase date | Repeat behaviour and recency |
| Optional first purchase date, net spend and currency | Tenure or value only if reliably supplied |
| Source, coverage start, as-of time and revision | Explain freshness, incomplete history and conflicting changes |
| Separate channel, purpose, permission status, source, time and withdrawal evidence | Determine send eligibility independently of loyalty |

No line items, invoices, individual purchase amounts, purchase event stream or historical sequence of snapshots. Do not retain import files or raw identifiers in application logs. Campaign delivery records and permission evidence have their own purposes and retention decisions. Define access, correction, deletion and expiry before collecting real data.

## Where totals come from

Start with a summary CSV or manual replacement of the current total. A sample import row could be customer C014, six completed visits, last visit 7 November 2026, as of 28 December 2026. Confirm how the merchant counts completed, cancelled and refunded visits. Use one authoritative source per customer scope.

1. Preview matched, new, ambiguous, invalid and stale rows. A blank value means unknown.
2. Replace the current summary with a newer authoritative total. Importing six twice still gives six. Never add overlapping totals from several locations.
3. Reject older snapshots. Ask for review if the same revision has different values or totals decrease. A correction from six to five needs a reason. Keep a minimal administrative audit without a purchase history.
4. For businesses without billing software, let staff set a corrected total and date. Editing a contact must never imply a visit. If a source only sends individual orders, aggregate upstream or defer that connection.

## Classification proposal

Use independent labels. These thresholds are test fixtures for a salon, adjustable to the buying cycle.

| Dimension | Example rules |
| --- | --- |
| Frequency | Unknown if missing, no purchase at 0, first purchase at 1, repeat at 2–4, regular at 5+ |
| Recency | Unknown if missing, recent at 0–30 days, due back at 31–60, inactive after 60 |
| Contactability | Allowed, unknown, withdrawn or suppressed per channel and purpose. Only allowed contacts passing all checks are eligible. |

Count alone supports frequency. It cannot tell whether a regular has stopped visiting. Missing dates stay outside time-based segments. A customer with no purchases has no visit recency. Never call someone high-value solely because they came often.

**Measurement boundary.** A current snapshot supports the share of known buyers with two or more completed purchases. For example, 40 repeat buyers out of 100 known buyers gives 40%. Exclude unknown counts and show their number. This is a repeat-buyer share. Historical retention, exact visit intervals, revenue attributable to a campaign and customer-level purchase timelines require additional evidence. If a merchant wants redemption reporting, test a merchant-supplied aggregate code count separately.
