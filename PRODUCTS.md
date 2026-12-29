# Two ways to use WhatsApp

## Agreed direction

Offer a standalone WhatsApp API product alongside Biz Studio. Customers who only need the API can go straight to it. When authorised users enter Biz Studio, they see the same WhatsApp account in the same business workspace. Avoid a second setup and duplicate connections.

## Proposed experience

Use **Sandesh** as a working name with **WhatsApp API** as the visible descriptor. Keep Wapi as a naming alternative. Neither name has been cleared for public branding.

| Entry point | First screen | Primary tasks |
| --- | --- | --- |
| Sandesh · WhatsApp API | Connected number, API status and latest delivery errors | Send a test, manage templates, configure webhooks, manage API keys and inspect delivery |
| Biz Studio | Business overview or WhatsApp when that is the only enabled module | Select an audience, prepare a campaign and review results |

A developer opens Sandesh and sees a connected number ending in 0142. The same person enters Biz Studio for the same shop and sees that number already selected under WhatsApp. No second provider sign-in is needed while the connection is valid. If the shop has several numbers, show the permitted ones and ask which to use before sending.

### Access rules to prototype

- One sign-in identifies the person. Business membership determines which workspace they can enter. Product access and role determine which actions they see.
- Give WhatsApp-only users a focused WhatsApp view when they enter Studio. Hide unrelated modules and avoid upgrade prompts on the main screen. A direct link to either product should respect the chosen destination.
- A connected sender does not by itself grant campaign sending, API key access or permission to change billing. A campaign operator should never see a developer secret.
- Keep sender connections, templates, delivery records and usage in one WhatsApp service. Both interfaces read from it. Distinguish API traffic from campaigns in reports to avoid counting the same message twice.
- If access is revoked, remove it in both views. If provider authorisation expires, show one reconnect action for an authorised admin. Switching businesses clears the prior sender and recipients.

## Prototype acceptance checks

1. An API-only customer reaches a test send without seeing social publishing or customer retention setup.
2. Opening Studio shows the existing connected sender without asking to add it again.
3. A second business under the same login cannot see the first business’s senders or templates.
4. A viewer can check status but cannot send, rotate keys or reconnect a number.

## Open commercial decision

Should API-only access include campaign creation? Proposed default is to show the existing connection and enable campaign creation only when both the business plan and member role allow it. No pricing decision has been made.
