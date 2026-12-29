# WhatsApp account onboarding: research and UI proposal

Research snapshot: 30 December 2026. This is a proposal, not an implemented provider integration.

## Goal

Show the numbers a workspace can use, with their real connection state, and guide a business through connecting or setting up a number. The [interactive preview](../mockups/connections/index.html) uses fictional accounts and never connects to Meta or a third party.

## What Meta supports

- [Embedded Signup](https://www.postman.com/meta/whatsapp-business-platform/documentation/du6gzjv/embedded-signup) is Meta's guided onboarding for tech providers and partners. Studio launches Meta's flow with its JavaScript SDK; Sandesh completes and stores the server-side integration. Meta's current collection calls for App Review and Advanced Access to `business_management` and `whatsapp_business_management` for release; messaging also requires the applicable `whatsapp_business_messaging` permission. Check the current partner dashboard for exact requirements and eligibility.
- Users can select or create business assets during Meta's flow. An existing provider's number/account is not automatically available: access, migration and eligibility need to be checked with Meta and the current provider. Do not promise that every migration preserves history or settings.
- Meta describes using the [WhatsApp Business app and the API with the same phone number](https://developers.facebook.com/documentation/business-messaging/whatsapp/overview/). Coexistence is eligibility-dependent; do not promise availability or history sync until checked for the customer's account and current rules.
- A normal mobile number can be used for business registration if eligible and verifiable. That does not mean an existing personal WhatsApp app can keep operating unchanged while using the official API. A personal WhatsApp user needs to understand Meta's current migration and business-app options first.
- [Meta's Cloud API collection](https://www.postman.com/meta/whatsapp-business-platform/documentation/wlk6lh4/whatsapp-cloud-api) describes test credentials and developer setup. Meta provides test assets; [Postman describes a free test number](https://marketing.postman.com/customer-stories/whatsapp/). A recipient number that can receive WhatsApp messages is still needed to test delivery. Developer testing is distinct from production onboarding of customer businesses.

## Third-party WAPI

“WAPI” is ambiguous: [WAPI](https://wapi.tr/pricing?hl=en) and [WaAPI](https://waapi.app/index.php/alternatives/wati) are different services, as are similarly named open-source projects. The user has not supplied the provider URL. WaAPI describes pairing an existing app via QR or pairing code; confirm its actual implementation, terms, data handling and permissions directly before making a provider decision. Do not label it an official Meta integration without evidence. A QR-linked unofficial provider may be incompatible with WhatsApp's terms and carries potential account restriction and privacy risks; see [360dialog's comparison](https://360dialog.com/blog/official-unofficial-whatsapp-api/). [Wati](https://www.wati.io/whatsapp-business-api/) is a separate provider describing official Meta Embedded Signup. Whether to support any particular third party remains an open product decision.

## Proposed experience

1. **Accounts:** show workspace-scoped numbers with display name, masked number, connection type and status. Offer Add number, details, and an honest empty state. Do not show simulated entries as real.
2. **Add number:** ask whether the customer has a new/available number, a WhatsApp Business app, an existing API account, or a personal/third-party setup. Explain eligibility and risks before an irreversible migration or handover.
3. **Meta flow:** launch Meta's own interface; do not recreate a Facebook login in Studio. Show an explicit return, cancellation, incomplete setup and retry state. Finish server-side registration and webhook setup in Sandesh; only show Connected after verified provider status. Do not expose provider secrets to the browser.
4. **Provider alternatives:** research the specific WAPI before designing a real connector. Show it separately from Meta; don't imply QR pairing is Meta Embedded Signup or that it supports the same templates, consent, reliability or data handling.
5. **Existing accounts:** Sandesh must retrieve the authenticated user's authorized workspace connections. Confirm what is already present in Sandesh before introducing provider migrations or APIs; access controls must remain server-enforced.

## Open questions

- Which WAPI product URL does the user mean, and is support for it a requirement or research only?
- Which customer countries, coexistence eligibility, billing model, number migration and permissions are in scope for the first release?
- Does Sandesh already store and return real Meta WABAs and phone-number IDs? How should statuses and reconnection be reconciled with provider webhooks?
- Which Meta app, app-review permissions, Business verification and testing requirements apply to this tech-provider onboarding configuration?

## Customer prerequisites clarified

The customer does not create a Meta developer app: the provider's app runs Embedded Signup. The business representative signs in through Meta, chooses or creates the business portfolio and WhatsApp assets, grants access, and verifies the number as required. Existing WhatsApp Business app numbers may be eligible for coexistence; it is not automatic. See [Meta's Embedded Signup collection](https://www.postman.com/meta/whatsapp-business-platform/documentation/du6gzjv/embedded-signup) and [360dialog's onboarding guide](https://docs.360dialog.com/docs/hub/embedded-signup). Provider production access remains subject to Meta's review and permissions.

## Sending an image with text

For a permitted customer-service message, Cloud API supports an image with a caption. Sandesh can first upload the image to Meta's media endpoint and send its returned media ID, or supply an accessible image URL in the message request. [Meta image request](https://www.postman.com/meta/whatsapp-business-platform/http-request/13382743-625ef3a4-06af-4567-9cd4-ccf87f6e60fd). For business-initiated campaigns, use an approved media template with an image header and text body, subject to Meta's messaging and consent rules. [Meta media templates](https://www.postman.com/meta/whatsapp-business-platform/request/2qbotrb/send-message-template-media). The present Studio template image is a local preview and Sandesh delivery remains simulated; this is an integration proposal.

## Starter template library (proposal)

Offer a curated, clearly labelled library of editable examples (such as order updates, appointment reminders, welcome messages and promotions). Choosing an example creates a draft for the selected customer's WhatsApp business account; it is not already approved. The business reviews and submits its version, Sandesh submits it to Meta on its behalf, and Meta reviews it. Show draft, in review, approved, rejected and provider-supplied paused/disabled statuses, with rejection details if available. Account-specific approval is distinct from the provider's app review. Changed templates may require review again. Consent and WhatsApp's customer-service-window rules still apply. Existing Studio template editor remains a local draft and does not submit to Meta. References: [Meta template API](https://www.postman.com/meta/whatsapp-business-platform/request/o65u5m5/send-message-template-text), [AWS approval guide](https://docs.aws.amazon.com/pdfs/social-messaging/latest/userguide/social-ug.pdf).

The first Studio implementation provides three editable starters when creating a template. Bracketed fields are literal text and must be replaced by the user; no personalisation or Meta approval is implied. Current saves remain Sandesh drafts, and image, language and Meta submission remain previews.

The starter browser groups examples by category in a scrollable list and displays the selected WhatsApp-style preview before the user chooses to edit it.

The starter browser now includes a wider range of message lengths and illustrative image-header examples. Example artwork is preview-only and is not uploaded or saved with a draft.

## Campaign variable mapping (proposal)

A template defines placeholders and sample values for Meta review; each send provides actual parameter values. In Studio, propose three sources: contact fields (name), one value for the campaign, and a per-recipient CSV column (e.g. appointment date/time), mapped explicitly to template placeholders. Phone number identifies the recipient and is not necessarily a message variable. Preview resolved messages per recipient; validate required values and normalized phone numbers, detect duplicate/ambiguous matches, show excluded rows and block sends for missing values unless the user chooses an explicit safe fallback. Treat per-campaign values as campaign data rather than persistent contact fields; retention and permissions need a decision. Sandesh resolves and validates account-scoped recipient data and sends approved template parameters to Meta. Current bracketed starter text is literal, CSV upload is preview-only, and Meta template submission/delivery are not implemented. Source: [Meta WhatsApp template example](https://www.postman.com/meta/whatsapp-business-platform/documentation/wlk6lh4/whatsapp-cloud-api?entity=request-13382743-f3c15cc2-420a-447e-9a61-1788e0ba1a58).

## Proposed variable UI following user clarification

Fixed contact fields: phone number and customer name. Campaign-only CSV includes phone plus arbitrary additional columns; normalize the number and match only within the selected workspace. Template editor inserts named, descriptive variables (e.g. customer name, appointment date, appointment time) and collects review examples; map them to Meta's required parameter representation when submitting. Campaign steps: choose approved template and audience; upload CSV and map phone and each variable to a CSV column (customer name from contact); show matched/unmatched, missing, duplicate/ambiguous rows, with a resolved per-recipient preview; resolve errors or explicitly exclude them before send. No silent fallback, cross-workspace match, or raw placeholders. Persist transient campaign data only as required by delivery/retry and an agreed retention policy. This remains a proposal: current bracketed text is literal, CSV import is preview-only and Meta approval/sending is not integrated.

The [campaign variable mapping mock](../mockups/campaign-variables/index.html) demonstrates a template, a local sample CSV, column mapping and recipient previews with flagged invalid rows. It uses fictional contacts, performs only local preview matching, and never sends or saves data. The sample's phone matching defaults 10-digit numbers to India solely for illustration; production country handling and persistence remain decisions.

## Group-filtered campaign CSV (proposed)

The customer may select a saved contact group as the campaign audience. Normalize phone numbers and match CSV rows to contacts within the selected workspace, then use only contacts who belong to the selected group and have an eligible, unambiguous row with all required variable values. Extra CSV numbers outside the group are ignored and reported; group members without matching CSV data are reported and excluded unless resolved. Show duplicate/ambiguous numbers, missing values, and consent exclusions separately before the user confirms the final audience. Never silently send to extra CSV rows. The user can review counts and recipient previews; the current mock and actual integration do not yet implement group filtering.

## Cloud API campaign sending (research)

Meta's standard Cloud API messages endpoint sends to an individual `to` recipient per request. A bulk campaign is therefore a Sandesh-managed set of individual, potentially concurrent, personalised requests. Distinguish technical per-number throughput from portfolio/account messaging limits for business-initiated outreach, recipient-specific limits, quality and eligibility. Third-party documentation describes a default of up to 80 messages/second per business number including incoming/outgoing traffic, with eligible upgrades and different coexistence/provider limits; confirm current account-specific limits rather than hardcoding. Meta states Cloud API can reach up to 1,000 messages/second for eligible capacity. Suggested implementation: durable per-recipient queue, bounded rate/concurrency, status webhooks, careful retry with backoff and handling ambiguous outcomes to avoid duplicates; internal chunk size is our implementation choice and not a Meta batch limit. Sources: [Meta Cloud API overview](https://developers.facebook.com/documentation/business-messaging/whatsapp/overview), [Meta Cloud API throughput ceiling](https://developers.facebook.com/docs/whatsapp/on-premises/sunset/), [Genesys throughput](https://help.genesys.cloud/406051/). Actual Sandesh delivery is still simulated.

## Inbox mock: multiple business numbers

The [separate inbox mock](../mockups/inbox/index.html) presents separate conversation threads for the same customer across five fictional business numbers. Users can filter by all numbers or one number and by open/closed status. The mock runs locally and does not send messages. Actual visibility depends on workspace access; current Sandesh inbox APIs limit threads to the sender owner. Confirm Meta connection, webhook handling, coexistence and permission behavior before making cross-number or history promises.

The inbox mock's WhatsApp navigation is ordered Contacts, Inbox, Groups, Templates, Campaigns, and Accounts, with Accounts last as a setup-oriented section. The user also mentioned a separate “Campaign property”; its intended purpose is not yet confirmed. This updates the mock only, as requested before changes to the real application.
