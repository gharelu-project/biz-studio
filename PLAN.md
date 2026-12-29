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

## Architecture · one frontend, multiple services

**Agreed direction.** Biz Studio is the single user-facing web application. Build, deploy and scale it independently of the backend services. UMS handles authentication and sign-in sessions. Each module renders inside Studio and uses its corresponding service API.

    Biz Studio UI
    ├── Sign-in and session ───────── UMS
    ├── WhatsApp screens ──────────── Sandesh API
    ├── Google Business Profile ───── Profile service API (future)
    └── Advertising ───────────────── Ads service API (future)

**Proposed implementation.** Share navigation, organisation selection, session handling and the Iris design across modules. Give each module its own frontend API client. Keep business data, provider credentials, webhooks and background jobs in the responsible backend. No Studio backend or new gateway is required for the first module.

- Use the existing Sandesh screens as a workflow reference. Implement the WhatsApp experience inside Studio. An owner can manage contacts, groups, templates, campaigns and accounts without opening another app.
- Map the selected organisation to an authorised Sandesh workspace. Validate the mapping before connecting real organisations. UMS supplies identity and access information. Each service enforces permissions on its own resources.
- Start with fictional browser data for a sign-in-free demo. Test the Sandesh API with an isolated development identity and simulated delivery. Keep UMS authentication in shared environments.
- Verify switching organisations clears the previous organisation’s data and rejects stale responses. Test that an unauthorised workspace request fails at the API.
- Meta Embedded Signup, WABA-specific template approvals and real Cloud API delivery need separate integration work in Sandesh. Future profile and advertising services can integrate independently.

## Open decisions

- Which merchant type has the clearest repeat cycle and usable summary export?
- Are customers shared across locations of the same business? Default to the authorised scope and show it.
- Who may import, correct totals, prepare drafts, approve spending and publish? Test owner, staff and read-only views.
- Can Google approve the planned multi-business workflow? Keep manual publishing available until confirmed.
