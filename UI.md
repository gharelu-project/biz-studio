# First UI walkthrough

Design question for each screen — can the owner tell which business, who will see the content and what will happen next?

## Navigation

Show the five destinations below for full Studio access. For [WhatsApp-only access](PRODUCTS.md), open the existing sender and hide unrelated tools. Place business switching, team permissions and channel connections in the account area. Use the existing EaseYourBiz type direction with Manrope headings, DM Sans body text and IBM Plex Mono for counts and identifiers. Keep one action colour and label every status in words.

| Screen | First thing visible | Primary action |
| --- | --- | --- |
| Today | Selected business, location, connection issues, drafts and customers due back | Prepare an offer |
| Customers | Phone or email lookup, source freshness, saved groups | Review a group |
| Campaigns | WhatsApp sender, drafts, scheduled sends and outcomes | Create a campaign |
| Google Business | Connected location, profile checks, posts and approval states | Prepare an update |
| Reports | Separate panels for customer mix, message delivery and Google activity | Inspect results |

On mobile, show the business name above every confirmation, a bottom navigation bar and one full-screen step at a time. On desktop, use a left navigation rail and a right preview. Keep the two channels independent so a shop can use either one alone.

## Clickable prototype brief

1. **Sign in and select a business.** Use a demo account. A first-time owner can explore sample data, import summaries or connect one channel. A disconnected Google account never blocks customer lookup. Switching businesses clears search results, unsaved recipients and previews after warning about changes.
2. **Today.** Show “42 regulars are due back” with the underlying rule and data date. Show “1 Google offer awaiting review” separately. An empty workspace explains what to supply. No invented zeroes for disconnected services.
3. **Customer drawer.** Search by phone or email. Show [the summary](research/customers.md), the reason for each label, permission status and correction action. Include no match, shared number, stale import, missing date and opt-out cases. No orders tab.
4. **Offer draft.** Enter dates, location, offer, terms and image. Choose public Google post, private WhatsApp message or both. Reuse only public-safe details. A private reward must be removed or rewritten before Google can be selected.
5. **WhatsApp review.** Pick an approved template, map variables and preview a sample. Show 42 matched, 6 without permission, 3 opted out, 2 invalid numbers and 1 duplicate. Each exclusion counts once. The button reads “Simulate send to 30 customers”. A changed count requires fresh confirmation.
6. **Google review.** Show a public card with the location, dates, terms and booking action. Label it “Visible to everyone on Search and Maps if approved”. Offer “Simulate submission” or “Copy post”. Show pending, live, rejected and reconnect states.
7. **Results.** If WhatsApp succeeds but Google rejects the image, keep the WhatsApp result visible. Let the owner fix only Google. An unknown send status prompts a status check before retry. A demo banner stays visible throughout.

## Priorities

Prototype lookup, audience exclusions, two separate previews and partial failure first. Postpone full profile editing, review replies, multi-location bulk actions, social calendars, AI suggestions, automated win-back journeys and points balances until the core flow is understood.
