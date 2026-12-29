# Studio sign-in · Local integration

Run `make install` once, then `make run` from the Biz Studio repository and visit http://localhost:19106/. Requires locally running Gharelu UMS with the Studio client and callback registered as documented in UMS. Use fictional accounts on a test instance.

Studio opens a single Iris sign-in screen hosted by UMS. Enter a username or email and password, continue with Google, or select Create an account. An active UMS session may skip the form. UMS owns credential collection. This preview checks callback state and exchanges the one-time code with PKCE. It keeps the short-lived token in this tab and opens the Studio workspace. Studio calls Sandesh directly for the user’s authorised workspaces and read-only lists. Sandesh verifies the token and its own access rules. Signing out locally requests fresh login next time and leaves the shared Gharelu session alone.

Studio sign-in and Sandesh access are separate. UMS includes Sandesh access in the Studio token only when the user holds it, and Sandesh enforces workspace membership.

Studio opens UMS sign-in first, with a link to the sample demo that requires no sign-in. Signing in opens the workspace directly.
