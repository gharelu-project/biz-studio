# WhatsApp first · 29 December 2026

**Recommendation.** Let an owner answer three questions before spending money. Which number is sending? Who will receive it? What will each person see? Keep those answers in one campaign review. The [working mock](../mockups/whatsapp/README.md) uses fictional data. It tests a workflow, not platform access.

## Five sections

| Section | Owner task | Design choice |
| --- | --- | --- |
| Campaigns | Resume a draft, check an individual message and review the recipients | Open here when connected. No funnel, deal stages or sales forecast. |
| Contacts | Find someone by name or phone and record their marketing preference | A business has one address book. Default to unknown permission. Reject duplicate numbers. |
| Groups | Combine regulars, event guests and other private lists | One contact can belong to many groups. Removing a membership keeps the contact. Each recipient gets an individual message. No participant list is exposed. |
| Templates | Turn an offer into editable copy and see a personalised preview | Start with English marketing messages and one first-name placeholder. Save a draft before requesting review. |
| Accounts | Reuse an authorised sender or connect one | Separate workspace, WhatsApp Business Account and phone selection. Keep credentials and technical configuration out of the main view. |

Google Business Profile has one reserved navigation entry. Its editing and publishing flows are deferred. SMS, sales pipelines, ticket assignment, social scheduling and a general-purpose automation canvas are outside this iteration.

## What the platform changes

### Connection and ownership

[Meta’s Embedded Signup collection](https://www.postman.com/meta/whatsapp-business-platform/documentation/du6gzjv/embedded-signup) describes partner onboarding, permissions, business access and registration. [360dialog’s onboarding guide](https://docs.360dialog.com/docs/hub/embedded-signup) illustrates a provider implementation. Verify the current [Embedded Signup version and configuration](https://support.twilio.com/hc/en-us/articles/54890520784027-How-to-update-your-Meta-configuration-for-Embedded-Signup-ESU-v4) for the selected provider before engineering. Provider instructions can differ from a direct integration.

1. Check existing workspace authorisation first. A business already connected through Sandesh should see the same assets. Do not register them again.
2. For a new connection, an authorised admin chooses a business portfolio, WhatsApp Business Account (WABA) and phone number through Meta. Existing assets may be unavailable depending on ownership, provider and migration requirements. Mock assets are illustrative.
3. Offer Business app coexistence only after an eligibility check. [Provider documentation](https://docs.360dialog.com/docs/hub/embedded-signup/coexistence-onboarding) describes app and QR steps. Never promise that every existing number can be linked in place.
4. In production, bind the returned assets to the signed-in workspace on the server. Validate granted permissions, account ownership, registration, billing readiness where required, webhook subscription and [account health](https://developers.facebook.com/docs/graph-api/reference/whats-app-business-account/). A completed window alone cannot establish send readiness. Allow cancellation, reconnect and removal of access.
5. Decide between a direct technology-provider integration and a partner before building. Confirm App Review, business verification and access requirements for the chosen model, including applicable business management, WhatsApp management and messaging permissions. Never ask an owner to paste tokens or credentials into Studio.

**Data boundary.** A Studio workspace is an internal permission boundary. A Meta business portfolio owns assets. A WABA can have multiple numbers. [Twilio’s sender guide](https://help.twilio.com/hc/en-us/articles/360039246774-Creating-WhatsApp-Sender-Numbers-and-Templates) explains shared templates. [Meta’s template endpoint](https://developers.facebook.com/docs/graph-api/reference/whats-app-business-account/message_templates) is account scoped. Keep campaign history tied to the actual sender and audience snapshot. A different business must never inherit contact permissions merely because it shares an owner.

### Templates and permission

[WhatsApp policy](https://business.whatsapp.com/policy) requires permission and respect for withdrawals. The customer-service reply window is separate from outbound promotion. Use approved marketing templates for these campaigns. Keep order notifications and authentication out of the promotions editor. For the pilot, prefer a predictable offer-to-draft generator with manual edits over an unrestricted AI writer.

A local draft is not a Meta submission. In production, store template identifier, language, category and latest provider status. Validate variables and non-sensitive examples before submission. Surface rejection feedback. Block pending, rejected, paused and disabled templates, including when opening older drafts. [Template status guidance](https://docs.360dialog.com/partner/messaging/template-messages/template-statuses) and [Meta’s sending example](https://www.postman.com/meta/whatsapp-business-platform/request/q2k7j58/send-sample-text-message) inform those checks. A real operator cannot approve their own template.

Store the business, channel, purpose, source, time and evidence of permission separately from group membership. The mock assumes all senders in a workspace represent the same brand and purpose. Require narrower consent when that assumption fails. The sample STOP line is illustrative. Real withdrawal handling needs inbound processing, immediate suppression and a manual correction path.

### Audience and results

The sample Coffee club and Weekend regulars groups each have nine memberships. Three overlap. Of 15 unique contacts, two have unknown permission and one opted out. Twelve remain eligible. This is a reproducible test case.

In production normalise numbers with country codes. Deduplicate within the business. Validate suppressed, invalid and missing-variable rows before confirmation. Freeze the reviewed audience. Recheck consent, template and sender at dispatch. Never add newly eligible recipients to an already approved send. Require confirmation of material changes.

[Meta pricing](https://business.whatsapp.com/products/platform-pricing) depends on delivery, category and market. Use a dated estimate once billing is connected. Include provider fees separately. Do not present attempted sends as final spend. [Message status notifications](https://www.postman.com/meta/whatsapp-business-platform/http-request/13382743-6716a047-77e9-470c-af51-8a4f70f90ac3) can arrive out of order. Reconcile by message ID and timestamp, prevent duplicate dispatches and distinguish accepted, delivered, read where available and failed. Missing read events do not prove the message was ignored.

## What to test with an owner next

- Can they distinguish the business selector from the sender selector and recognise the number before sending?
- Do they understand that groups are private lists and can explain why 18 memberships produce 12 messages?
- Can they recover from a rejected template and a pending sender without contacting support?
- Ask whether a CSV preview, a scheduled send or another language would save the most time. Add only the most useful next step.

## Tech Provider ownership and proposed entry choices

Biz Studio plans to operate as a Tech Provider. The provider owns and configures the Meta developer app for Embedded Signup. A customer authorises access to business assets and does not have to build a developer app. [Meta Tech Provider verification](https://developers.facebook.com/docs/development/release/tech-providers/) and app permission review are separate. [Twilio’s onboarding example](https://www.twilio.com/docs/whatsapp/isv/tech-provider-program/integration-guide) illustrates the split in responsibilities. No intermediary provider has been selected.

Proposed first question — Which number would you like to use?

- **Use my existing WhatsApp number.** Ask whether the number runs in the WhatsApp Business phone app or on the Business Platform. Check coexistence eligibility for the former and supported sharing, provider changes or migration for the latter. Reuse an existing Studio connection when available.
- **Set up a new WhatsApp number.** Register a number the business controls. Select eligible existing business assets or create them during signup where supported. A new number does not necessarily mean a new WABA.

These are Studio entry choices. The [provider-specific flow](https://docs.360dialog.com/docs/hub/embedded-signup) varies by registration and eligibility. Never assume a customer needs to transfer a developer app or disconnect a current provider first.

## Organisation scope and testing without a dedicated sender

**Decision.** Use the internal organisation ID as the tenant boundary for Studio and its downstream services. Authorise membership and role on the server. Scope contacts, groups, permissions, campaigns and account associations to that organisation. Within it, map each Meta portfolio, WABA and phone-number ID explicitly. Share templates only within the correct WABA. Route callbacks using verified asset associations, never a browser-provided organisation ID alone.

**Proposed test order**

1. Use two synthetic organisations in the offline mock. Try the same fictional number in both, change a membership in one and confirm that the other is unchanged. Real tenant isolation must be tested separately on the backend.
2. In the provider app, check WhatsApp API Setup for a Meta-issued test sender. Add and verify a consenting WhatsApp recipient, then send the sample template shown in the dashboard. No dedicated business SIM is needed for this step. Without any recipient, simulate events only.
3. For Embedded Signup, check WhatsApp Quickstart and Partner Tools for sandbox availability. Use an app-role tester and a test organisation. Verify cancellation, asset mapping, reconnect and duplicated callbacks. A successful test message alone does not test onboarding. See the [development-mode guide](https://omni.z-api.io/academy/articles/whatsapp-embedded-signup-development-mode-testing/) and [Meta Embedded Signup collection](https://www.postman.com/meta/whatsapp-business-platform/documentation/du6gzjv/embedded-signup).
4. Keep credentials and asset mappings separate by environment. Allow only verified test recipients. Replay synthetic status events to test deduplication. Confirm real phone ownership, migration or coexistence and external business access in a later authorised pilot.

No sandbox has been provisioned. Dashboard options depend on provider access. Never commit tokens or customer numbers.

## Meta developer app setup for local testing

Requested direction: create an EaseYourBiz Studio provider app for development first. UMS remains the sign-in service, Sandesh owns WhatsApp integration, and Studio is the interface. No Meta app has been created or verified in this session because the browser access host was unavailable.

1. Sign in at Meta for Developers and open My Apps → Create App. Choose the WhatsApp customer-connection use case, or the Business app type if that is what the dashboard presents. Use the provider's actual Meta business portfolio if prompted. App setup and any terms or verification steps must be completed in the account.
2. Open the WhatsApp Quickstart or API Setup and follow its test setup. Meta's test sender can be used without registering a dedicated business sender number. An actual test message still needs a verified recipient with WhatsApp. Without one, use simulated responses and inspect the API setup only.
3. For app settings, the intended public privacy and data-deletion pages are https://easeyourbiz.in/privacy-policy and https://easeyourbiz.in/data-deletion. Both returned HTTP 200 on 30 December 2026. Reachability alone does not establish that their contents describe the eventual WhatsApp integration or satisfy Meta's requirements.
4. Keep any access token, app secret and webhook verify token in a private secret store or ignored local environment, never in this public repository or chat. App ID, test sender ID and test WABA ID can be recorded separately once verified.
5. Test Embedded Signup as a separate step from sending a test message. Follow the dashboard's current sandbox and tester instructions. Tech Provider access verification and App Review are separate processes. Udyam registration and public policies are supporting materials, not proof that Meta verification or review will succeed. Public customer onboarding needs Meta's required access and review.

Sources: [Meta Tech Provider guidance](https://developers.facebook.com/docs/development/release/tech-providers/), [Meta Embedded Signup collection](https://www.postman.com/meta/whatsapp-business-platform/documentation/du6gzjv/embedded-signup), [Meta App Review](https://developers.facebook.com/docs/resp-plat-initiatives/app-review/introduction/).
