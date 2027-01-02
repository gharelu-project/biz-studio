# Biz Studio

**Current focus** · [WhatsApp prototype and walkthrough](mockups/whatsapp/README.md) · [Platform research](research/whatsapp.md). Google Business Profile is next. Earlier plans below describe the broader direction.

Public product research and UI proposal · 29 December 2026 · No live integrations

**Should we build it?** Prototype it with businesses that already have repeat customers and a reliable way to count purchases. Test whether an owner can prepare a public offer and reach the right returning customers in one sitting. The tools exist separately. The value of bringing them together still needs customer evidence.

* [ ] ReadDecision[Product access](PRODUCTS.md)One Studio interface across services, with UMS sign-in[Research and sources](research/findings.md)Where existing products overlap, what the platforms permit and what needs validation[Screen plan](UI.md)What an owner sees, from sign-in to follow-up[Customer summaries](research/customers.md)What to keep, how to classify customers and what the numbers cannot prove[Pilot and service boundaries](PLAN.md)How to test the idea before connecting accounts

## First scenario

A neighbourhood salon has spare weekday appointments. Its owner prepares a weekday offer, publishes a public version on Google and invites eligible regulars who have not visited lately on WhatsApp. A customer calls. Staff look up their mobile number and see six completed visits, the last one 52 days ago. They see no receipts or purchase history.

The Google offer is public. A loyalty reward meant only for regulars stays private. Each channel has its own preview and confirmation.

## Scope

The requested direction is one business login, customer lookup by phone or email, summary-only purchase statistics, WhatsApp campaigns and Google Business Profile management. WhatsApp is the only direct messaging channel. Bulk SMS is out of scope. Facebook and Instagram are planned for public posts. The repository contains planning notes, a local UMS sign-in flow and an interactive WhatsApp prototype with fictional data. No campaigns are sent.

Studio is the shared entry point for multiple services. UMS grants Studio access separately and includes Sandesh permissions and workspace roles in the Studio token when applicable. A signed-in user without WhatsApp access can still enter Studio; WhatsApp actions are disabled with an explanation. Sandesh independently enforces its own permissions. Future services need their own access checks rather than inheriting WhatsApp access.

## Local sign-in

[Studio sign-in preview and integration notes](mockups/login/README.md)

## Local development

Run `make install` once, then `make run` and open http://localhost:19106. Use `make build` to build and `make clean` to remove the build. The existing login and WhatsApp screens remain prototypes alongside the React entry point.

For Meta development testing, an authorized number manager can open **WhatsApp Business → Accounts → Development settings** and enter the Meta app ID, Embedded Signup configuration ID, HTTPS test origin and app secret. Sandesh stores the secret encrypted and applies edits without restarting. Opening **Show webhook details** displays the callback and verification token for Meta; keep the token private. Starting the tunnel and allowing the displayed domain and callback in Meta and UMS remain separate steps. Use UMS authentication and test data; the local development impersonation mode must not be exposed through a tunnel. **Send test message** submits a real single message through Meta using an approved static template or a confirmed recent-message reply window. Meta delivery status, real campaigns and inbox messaging are not implemented.

### Staging image

Build the Studio image with `--build-arg STUDIO_UMS_ORIGIN=https://dev-ums.easeyourbiz.in` for staging. The default is local UMS. The image serves Studio and proxies its UMS token and Sandesh API routes to the `ums` and `sandesh` services on the Compose network.
