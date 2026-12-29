# Studio sign-in · Local integration

[Desktop](desktop.png) · [Phone](phone.png)

Serve the mockups directory with `python3 -m http.server 19106 --bind 127.0.0.1` and visit http://localhost:19106/login/. Requires locally running Gharelu UMS with the Studio client and callback registered as documented in UMS. Use fictional accounts on a test instance.

The Iris entry page redirects to the hosted UMS flow for Google, email or registration. UMS owns credential collection. This preview checks callback state and exchanges the one-time code with PKCE. It discards the token because no protected API is connected. Signing out locally requests fresh login next time and leaves the shared Gharelu session alone.

The WhatsApp demo remains accessible without sign-in. A successful login does not grant access to a real business. Confirm API audience and organisation membership before connecting downstream services.
