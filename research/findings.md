# Is there a real product here?

Desk research · 29 December 2026 · No interviews, provider approvals or integration tests have been conducted.

## Where the idea is strong

| Evidence | Implication for Biz Studio |
| --- | --- |
| [Google Business Profile](https://support.google.com/business/answer/7342169?hl=en) already supports scheduled and recurring posts. [Zoho Social](https://help.zoho.com/portal/en/kb/social/faqs/social-channels/google-my-business/articles/google-business-profile-frequently-asked-questions) supports publishing to a listing. | A Google composer alone gives someone who already uses Google little reason to switch. |
| [Buffer](https://buffer.com/publish) combines Google Business Profile and social publishing. | Reuse media and dates across public destinations. A shared calendar can wait until owners regularly manage several channels. |
| [Interakt](https://www.interakt.shop/resource-center/all-users-contact-management-with-whatsapp-business-platform-all-user-tab/) offers contact filters and dynamic WhatsApp audiences. | A contact list alone is a weak differentiator. Show why each customer qualifies and who will actually receive a campaign. |
| [Shopify](https://help.shopify.com/en/manual/reports-and-analytics/shopify-reports/report-types/analytics-fields) exposes order count and last purchase date for segmentation. | A merchant with those fields can test the idea without moving their invoices. Check actual export formats before designing an integration. |

The strongest hypothesis is that small teams lose time moving between billing exports, a messaging tool and a Google listing. These examples establish feature feasibility. They do not establish market size, uniqueness, willingness to pay or a preference for one combined dashboard.

## Channel constraints that change the screens

### Google Business Profile

- [Access prerequisites](https://developers.google.com/my-business/content/prereqs) include a project approval process and managing a verified, active profile for at least 60 days for the applicant. Distinguish platform approval from an individual merchant connecting a location.
- [Google’s third-party policies](https://developers.google.com/my-business/content/policies) restrict indirect project access and automated use. Require manual sign-in, explicit location selection, approval of the actual action and an accessible disconnect path. Validate the proposed multi-business access model with Google before offering direct publishing. A common backend alone does not settle permission. Keep a copy-and-open-Google fallback.
- [The posts API](https://developers.google.com/my-business/content/posts-data) supports offers, events and updates with actions. Start with one location and one offer. Keep customer lists, private discounts and personalised fields out of public previews. Follow [Google’s post statuses](https://support.google.com/business/answer/7342169?hl=en) and distinguish pending from live. Native scheduling does not prove equivalent API scheduling support.
- [Google’s ranking guidance](https://support.google.com/business/answer/7091?hl=en) highlights relevance, distance and prominence. Offer a profile checklist for hours, category, photos and contact information. Avoid ranking promises. [Location metrics](https://developers.google.com/maps/architecture/store-locator) such as call clicks and directions are signals of interest. They cannot establish appointments or sales caused by one post.

### WhatsApp

[WhatsApp Business Messaging Policy](https://business.whatsapp.com/policy) requires permission and respect for opt-outs. Business-initiated conversations need approved templates. The 24-hour reply window relates to customer messages. Use approved marketing templates for outbound promotions throughout the prototype.

Show the sender, template language, mapped variables, missing values, exclusions and final audience before confirmation. Recheck eligibility on send. If a template is paused or someone opts out after a draft is saved, update the preview. Never infer permission from a purchase. Keep proof of permission separate from transaction summaries. Confirm provider onboarding, current fees, delivery limits and callback support before pricing. Show unavailable estimates as unknown.

### Expansion

[TRAI’s sender guidance](https://www.trai.gov.in/advice-to-senders) addresses Indian bulk SMS registration, headers and templates. Treat SMS as its own onboarding flow. Never silently fall back to SMS. Add Instagram or Facebook only after validating account eligibility, scopes, media rules and review requirements for each. Verify applicable privacy obligations before any real-data pilot.

## Decision

Test a salon or similar repeat-service business first. Compare with a retailer whose purchase intervals vary. If owners cannot supply reliable counts, keep manual lookup and public publishing useful independently. If few have evidence of messaging permission, prioritise permission capture before campaign volume.

## Facebook and Instagram automation

**Proposed extension.** One approved image can become two independent scheduled posts. Start with single-image feed posts. No accounts have been connected and no publishing is enabled.

| Destination | Eligibility and approach |
| --- | --- |
| Facebook | Connect a Page through someone with publishing access. Publish the image and caption using [Meta’s Page Photos API](https://developers.facebook.com/docs/graph-api/reference/page/photos/). Exclude personal profiles. |
| Instagram | Connect a Business or Creator account. [Instagram Login](https://developers.facebook.com/docs/instagram/platform/instagram-api/changelog/) allows connection without a linked Facebook Page. Follow [Meta’s publishing flow](https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api) for media creation and publication. |

### Pilot flow

A bakery uploads a cake photo and enters a weekend offer. Biz Studio prepares two editable captions and previews. Show the exact Page, Instagram handle, image crop, offer expiry and local time. The owner approves both for Friday at 5 pm. Allow editing or cancellation before dispatch. Changes to content or destination require fresh approval.

- **Automate first** — prepare drafts from approved offers, send review reminders and publish approved posts at the chosen time. Keep private customer fields and WhatsApp-only rewards out of public content.
- **Later** — generate a weekly draft from current products and brand assets. Skip expired offers. Do not automatically repeat old promotions.
- **Service design** — keep the schedule in Biz Studio. At dispatch, recheck authorisation and media eligibility per destination. Track queued, published, needs attention and unconfirmed separately. If Instagram fails after Facebook succeeds, retry Instagram alone after checking its status.
- **Launch gate** — confirm required Meta permissions, app review and access level for external businesses. Test disconnection and expired authorisation. Provide a download-and-copy fallback while access is pending.
