# Validation and delivery proposal

## Before coding

Interview five owners who manage repeat customers, including at least two who do not use a formal billing platform. Ask them to demonstrate their last promotion with private details hidden. Record time spent, switching between tools, how they identify regulars, where permission is recorded, and who controls their Google listing. Request a blank export header only.

Compare two paths with fictional data. One starts from an audience, the other from an offer. Let owners who only use one channel finish without connecting another. Ask which path they would use next week and what they would stop paying for.

## UI-only pilot

Build a separate prototype with mock responses. No actual login, file upload, messages, OAuth grants or public posts. Test narrow phones, desktop, keyboard navigation and long business names.

| Task | Proposed decision rule |
| --- | --- |
| Find a customer and explain their labels | At least four of five owners succeed unaided within 30 seconds |
| Prepare one offer for both channels | At least four finish unaided and can identify the public destination and eligible audience |
| Recover from a rejected Google post | No participant repeats a successful WhatsApp send or exposes a private offer |
| Supply trustworthy totals | At least three owners can describe a repeatable source and correction process |

These are proposed usability gates, not research results. If totals are unreliable, test a simpler contacts and offers product. If owners prefer their existing tools, stop before funding integrations. Validate willingness to pay with a concrete pilot commitment.

## WhatsApp architecture proposal

Biz Studio stays UI-only. Reuse Gharelu’s existing Sandesh API for WhatsApp. Relay is deferred unless several services eventually need a shared API.

    Biz Studio UI ──────┐
                       ├── Sandesh API ── messaging provider
    Sandesh UI ────────┘

- Resolve the selected organisation to an authorised Sandesh workspace. Confirm the mapping before connecting real organisations. Keep server-side membership, role and sender ownership checks.
- Start with a single frontend API client for contacts and groups. Test two organisations and verify that changes appear in both interfaces for the same workspace only. Then connect templates, campaigns and results. Keep the inbox out of the first UI.
- Use fictional browser data for a sign-in-free demo. For API testing, use an isolated local Sandesh instance with a development identity and simulated delivery. Keep shared environments authenticated through UMS.
- Meta Embedded Signup, WABA-specific template approvals and real Cloud API delivery need separate integration work in the messaging service. Never place provider secrets in the UI.
- Revisit the backend boundary when adding Google Business Profile. Its service should receive public content and authorised locations only.

## Open decisions

- Which merchant type has the clearest repeat cycle and usable summary export?
- Are customers shared across locations of the same business? Default to the authorised scope and show it.
- Who may import, correct totals, prepare drafts, approve spending and publish? Test owner, staff and read-only views.
- Can Google approve the planned multi-business workflow? Keep manual publishing available until confirmed.
