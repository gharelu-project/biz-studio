# Validation and delivery proposal

## Before coding

* [ ] 

Compare two paths with fictional data. One starts from an audience, the other from an offer. Let owners who only use one channel finish without connecting another. Ask which path they would use next week and what they would stop paying for.

## UI-only pilot

Build a separate prototype with mock responses. No actual login, file upload, messages, OAuth grants or public posts. Test narrow phones, desktop, keyboard navigation and long business names.

* [ ] TaskProposed decision ruleFind a customer and explain their labelsAt least four of five owners succeed unaided within 30 secondsPrepare one offer for both channelsAt least four finish unaided and can identify the public destination and eligible audienceRecover from a rejected Google postNo participant repeats a successful WhatsApp send or exposes a private offerSupply trustworthy totalsAt least three owners can describe a repeatable source and correction process

These are proposed usability gates, not research results. If totals are unreliable, test a simpler contacts and offers product. If owners prefer their existing tools, stop before funding integrations. Validate willingness to pay with a concrete pilot commitment.

## Architecture · one frontend, multiple services

**Agreed direction.** Biz Studio is the single user-facing web application. Build, deploy and scale it independently of the backend services. UMS handles authentication and sign-in sessions. Each module renders inside Studio and uses its corresponding service API.

    Biz Studio UI
    ├── Sign-in and session ───────── UMS
    ├── WhatsApp screens ──────────── Sandesh API
    ├── Google Business Profile ───── Profile service API (future)
    └── Advertising ───────────────── Ads service API (future)

**Proposed implementation.** Share navigation, organisation selection, session handling and the Iris design across modules. Give each module its own frontend API client. Keep business data, provider credentials, webhooks and background jobs in the responsible backend. No Studio backend or new gateway is required for the first module.

- Provide Sandesh’s WhatsApp capabilities inside Studio, including its existing workflows and features. Customers manage contacts, groups, templates, campaigns and accounts without opening another app. Sandesh remains responsible for WhatsApp configuration, workspace management, permissions, data and operations.
- Use the authorised workspaces managed by Sandesh. UMS supplies identity and access information. Sandesh enforces permissions on its resources.
- Start with fictional browser data for a sign-in-free demo. Test the Sandesh API with an isolated development identity and simulated delivery. Keep UMS authentication in shared environments.
- Verify switching organisations clears the previous organisation’s data and rejects stale responses. Test that an unauthorised workspace request fails at the API.
- Meta Embedded Signup, WABA-specific template approvals and real Cloud API delivery need separate integration work in Sandesh. Future profile and advertising services can integrate independently.

## Open decisions

- Which merchant type has the clearest repeat cycle and usable summary export?
- Are customers shared across locations of the same business? Default to the authorised scope and show it.
- Who may import, correct totals, prepare drafts, approve spending and publish? Test owner, staff and read-only views.
- Can Google approve the planned multi-business workflow? Keep manual publishing available until confirmed.

## Direct service calls

**Decision.** Studio is frontend only. Each module calls its service directly. No backend for frontend (BFF) is planned.

Studio starts sign-in on port 19106. UMS hosts the branded form on 19101 and redirects back to Studio for the authorization code exchange with PKCE. Studio keeps the short-lived token in the browser session and sends it to Sandesh. UMS includes the user’s Sandesh access and workspace roles in Studio tokens when the user holds Sandesh access. Sandesh must enforce organisation membership on each request.

Integrate the existing Sandesh capabilities into Studio in stages. Test that switching workspaces cannot expose another workspace’s data. Google Business Profile will use its own service later.

A BFF would add another deployment and network hop. Revisit it if a service cannot support browser clients or multiple screens need the same cross-service aggregation.

## Studio access to Sandesh

Studio calls Sandesh directly with the UMS-signed Studio token. UMS includes Sandesh permissions and workspace roles for users with Sandesh access. Sandesh validates the issuer, signature, token audience and client, then checks Sandesh access and workspace permissions. Sandesh still checks its database for workspace status and service policy. Browser requests use the configured Studio origin.

The first connection displays real Sandesh workspace names for the signed-in user. The remaining WhatsApp screens still use demo data and need API integration before they can be used as the real workspace.

## WhatsApp implementation status

Studio calls Sandesh with the signed-in user’s UMS token. The account workspace supports reading and creating contacts, groups, saved messages and campaigns. Contacts and saved messages can be edited, group membership can be managed, and campaigns can have audiences, message drafts and reviews. The current demo remains available without sign-in.

Sandesh currently simulates number pairing and message delivery. Saved messages are local records, rather than Meta-approved templates. Studio reads `/api/v1/whatsapp/capabilities` so the account screen reflects the current connection capability. Real Embedded Signup, account registration, Meta template submission and delivery callbacks need provider integration and an appropriately configured Meta application. Meta’s [Embedded Signup documentation](https://www.postman.com/meta/whatsapp-business-platform/documentation/du6gzjv/embedded-signup) describes the application review and onboarding flow.

## Studio interface previews

The overview uses available workspace data and leaves message limits and usage unavailable until there is a real source. Profile details come from the existing account API. Profile photos are local previews. CSV column matching and file preview do not import contacts yet. The template editor saves the existing name, category and message fields. AI generation, image headers, language and Meta approval remain previews.

Product groups in the sidebar expand and collapse independently. Overview and workspace selection remain visible.

## Signed-in interface refinement

The signed-in workspace follows the WhatsApp demo's compact Iris styling, colourful section icons and interactive states. Workspace switching and details are in the header; the signed-in user's profile and sign-out are at the bottom of the sidebar. Overview figures continue to use actual workspace data, and unavailable usage remains clearly labelled.
