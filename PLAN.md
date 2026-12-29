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

## Later service boundaries

    Business UI
        └── UI backend
            ├── Workspace membership and permissions
            ├── Customer summaries, audiences and permissions to contact
            ├── Shared WhatsApp service for Studio and the standalone API product
            ├── Google Business Profile service
            └── Future Facebook and Instagram publishing services

One UI backend can assemble a dashboard even when one provider is unavailable. Enforce business membership and action permissions on each request. Keep provider credentials server-side. Only the messaging service needs eligible recipient details. The Google service receives public content and the authorised location. Keep bulk work asynchronous and return a separate operation ID per channel. Recheck suppression before dispatch, deduplicate retries and reconcile outcomes before repeating uncertain requests.

Start with logical boundaries. Defer separate deployments until ownership, scaling or provider requirements justify them. Verify which existing messaging capabilities can be reused before building adapters.

## Open decisions

- Which merchant type has the clearest repeat cycle and usable summary export?
- Are customers shared across locations of the same business? Default to the authorised scope and show it.
- Who may import, correct totals, prepare drafts, approve spending and publish? Test owner, staff and read-only views.
- Can Google approve the planned multi-business workflow? Keep manual publishing available until confirmed.
