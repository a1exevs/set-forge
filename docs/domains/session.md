# Session and account

Who the user is and what they agreed to: registration with separate consents, login (with a captcha after failed
attempts), a short-lived access token refreshed through an httpOnly cookie, route guards, re-acceptance of changed legal
documents, logout and account deletion. Legal duties behind this domain: `.claude/rules/personal-data-compliance.md`.

## Glossary

- **Auth session** — the signed-in state on the client: an access token in memory plus the current user in the query
  cache.
- **Bootstrap** — verifying the auth session when no user is cached (an app open, or after the session-expired
  handler cleared the cache): refresh the access token and load the current user.
- **Signed-in device** — a browser holding a refresh token of its own; every sign-in starts one, logout ends it.
- **Refresh cookie** — the httpOnly cookie that holds the refresh token; the server keeps no other session cookie.
- **Trusted device** — a browser the user signed in on, marked by a cookie of its own; one browser may be trusted for
  several accounts.
- **Failed sign-in count** — the failed sign-ins of an account over the last minutes, per address and across all, kept on
  the server as pseudonyms of the email and the address; the captcha comes from it.
- **Consent** — agreement to personal-data processing; **terms acceptance** — agreement to the Terms of Use. Two
  separate, explicit acts at registration.
- **Document versions** — the required Privacy Policy / Terms versions, shipped with the release together with the
  text; the user's accepted versions are stamped on acceptance.
- **Last release** — the newest `vX.Y.Z` tag; document versions and contract migrations are measured against it.
- **Pending acceptance** — the user accepted an older version (or none, legacy users); derived, never stored.
- **Re-consent gate** — a blocking dialog: accept the current documents or log out.
- **Public page** — the page at the site root, a site of its own next to the app, in every interface language; it knows
  no session and asks the server nothing.
- **Signed-in mark** — a flag on the device saying that someone is signed in, without who; it only chooses which way in
  the public page offers.
- **Legal pages** — the Privacy Policy and the Terms of Use as pages of the public site, each at an address of its own
  in every interface language.
- **Interface language** — the language of the interface on this device (English or Russian); a device preference,
  not account data.

## Invariants

Each id is proven by the tests tagged `// @invariant session/<id>`; `npm run lint:root` checks them.

| Id | Invariant |
|---|---|
| email-unique | Email is unique: a registration with a taken email is told the email is taken — also the one that loses a race of two registrations with one email |
| user-has-role | A user never exists without the user role: registration stores both or neither, so a failed registration leaves the email free |
| separate-consent | Registration requires `consent` and `termsAccepted`, both explicitly true, validated separately |
| register-password-confirmed | Registration requires the password typed twice and both values equal; the confirmation never leaves the browser |
| pending-derived | Pending acceptance is derived from accepted vs required versions (legacy users included) |
| acceptance-stamps | Acceptance stamps the current versions and the time |
| version-follows-text | A document whose visible text (in any language) changed since the last release requires that release's version plus one and a later effective date; an unchanged one keeps both — every change asks users to re-accept, and nothing else does; one release raises a document once |
| reconsent-gate | The gate blocks every app route until accept or logout; the documents it asks about open outside the app, so they stay readable |
| deletion-cascade | Account deletion removes every user-owned row (DB cascade) |
| refresh-single-flight | Concurrent token refreshes share one request |
| refresh-token-lifetime | A refresh token is accepted only within its lifetime from issue — each refresh issues a new one — and refused after it even when the browser still holds it; logout with it still succeeds |
| refresh-token-single-use | A refresh token is spent by its first use also when requests overlap: of refreshes racing with one token only one gets a new token, and a refresh racing the logout of its token gets none, so a logged-out user stays logged out |
| deletion-during-sign-in | A sign-in or a refresh that overlaps the deletion of its account is answered as unauthenticated and leaves no session behind |
| access-token-only | Only the access token the server issued opens a protected request; the refresh token works only to refresh and to log out |
| signed-in-devices | Up to 5 devices stay signed in at once; signing in on one more silently ends the session of the device that refreshed least recently and keeps every other one |
| no-open-redirect | After sign-in only an in-app `redirect` target is followed (no open redirect) |
| captcha-counts-login-only | Only failed sign-ins lead to the captcha, counted on the server whatever cookies the client sends: once an account has failed 5 times from one address, or 20 times from devices it does not trust, within the last 15 minutes, the login demands it before it looks at the password. An account is counted as one whatever spelling of its email finds it, and an unknown email counts like a wrong password; a wrong captcha keeps demanding it and counts too; a solved captcha opens one attempt, also when attempts overlap, and lives 5 minutes; a successful sign-in starts its account-and-address count over and leaves the account-wide one to run out; a failed request elsewhere (an expired session) never counts; while the counts cannot be kept, the sign-in is refused for a while instead of going unguarded |
| sign-in-rate-limit | At most 20 sign-in attempts a minute come from one address — every attempt counts, refused ones too — the next is refused for a while, saying how long, in the chosen language; nothing else from that address is limited, and an address is the client's own, not that of the proxies in front of the server |
| trusted-device | A device the user signed in on — or registered on — is trusted for that account for 90 days from the last sign-in there: the account-wide count of failed sign-ins neither counts nor stops it, while its own address still counts; logout keeps the trust, deleting the account removes it, and only a mark the server issued is ever trusted |
| logout-ends-on-login | Logout ends on `/login` also when the request fails; account deletion ends there once the account is deleted or the session has already ended, and keeps the user signed in on any other failure |
| user-scoped | All workout data is scoped to the signed-in user |
| route-guards | Guest-only (`/login`, `/register`) and protected routes; an app route is never open to everyone |
| public-page | The site root shows the public page to everyone, in the language the browser prefers (Russian → Russian, anything else → English) and switchable there; it offers a guest to sign in or sign up and a signed-in visitor to go to the app, whose home is `/lists`; the installed app opens at its home, never at the public page |
| legal-pages | The Privacy Policy and the Terms of Use are public pages in every interface language, readable without scripts and without a session; the app opens them in its own language, an address without a language leads to the one of the browser, and the installed app keeps them open |
| unknown-address | An address of neither the public site nor the app answers 404 with a page of the public site that leads to its home, in the language of its section or of the browser |
| signed-in-mark | The device holds the signed-in mark exactly while the app holds an access token; it carries nothing about the user and opens nothing — the app verifies the auth session itself |
| bootstrap-once | The auth session is verified once per app open; navigation between screens and link intent (hover, touch, focus) never request the current user again — a cleared refresh cookie is discovered by the next data request, a refresh token revoked on the server by the first refresh after the access token expires |
| hooks-dont-navigate | Auth session hooks never navigate — the calling flow does — ❌ review |
| server-errors-in-language | An error the server answers is shown in the chosen language by its code — under its field when the screen has it, else for the whole form or as a toast, and follows a language switch while it is on screen; a code the client does not know shows the server's English text |
| interface-language | The interface language is detected once, on the first open of the app on a device (a Russian browser → Russian, anything else → English), and kept on that device until the user changes it |

## Flows

### Opening the app

The root route bootstraps the auth session once per app open, on the first route that asks who is there
(protected or guest-only), and retries once; no user on a protected route → clear every cached query and redirect to `/login?redirect=<path>`.
From then on every navigation reads the cached user and a screen starts loading its own data at once; hovering,
touching or focusing a link sends nothing. The next bootstrap happens on the next app open, or after the
session-expired handler cleared the cache. Signed-in users are sent home (`/lists`) from the auth pages.

### Opening the site

The site root redirects to the public page of the browser's language. Before the first paint the page reads the
signed-in mark and shows the matching way in, following a sign-in or logout in another tab; without scripts everyone is a guest. A mark
that outlived its session (it ended on the server) leads to the app, which finds that out and asks to sign in; a
session without its mark is found by the sign-in form, which leads to the app. The language chosen on the public
page is its address; the app detects its own on its first open.

### Sign in / register

A successful login or registration primes the current user and then follows the `redirect` target (a full page load)
or goes home. A login answered with "captcha required" shows a captcha image and retries with the code and the id of
that image; every new demand brings a new image. Too many attempts from one address are refused for a while, and the
form says how long to wait. A rejected
login or registration shows the server's errors in the chosen language, each under its field when the form has it.

### Re-accepting documents

A release whose document text changed requires its new version as soon as it runs — nothing is set on the server,
and a rollback brings back the older text and version together. A signed-in user who accepted a lower version sees
the gate on every app route: accepting stamps the new versions, logging out ends the auth session.

### Choosing the language

The first open on a device takes the browser's first language (Russian → Russian, anything else → English) and keeps
it. From then on the choice changes only by hand — on Settings (from Profile), or on the sign-in and register
screens — in one and the same control; the whole app follows at once and the device remembers it. The legal pages open
in the chosen language, also from the re-consent gate; switching the language there changes the page only, and the
versions of the documents do not depend on it.

### Logout and account deletion

Both clear every cached query and end on `/login` once the session has ended. Logout does so also when it fails: the
user wants out anyway. Deleting the account asks for confirmation and runs inside it; it ends on `/login` once the
account is deleted or the server answers that the session has already ended. Any other failure — a server error, a
lost connection — keeps the user signed in with the dialog open and says the account was not deleted, so a failure
never passes for success. While logout is in flight, deletion waits, and the other way round. Both
revoke the refresh token on the server and clear the refresh cookie, which every open tab shares: a request without
it is answered as unauthenticated — the same answer as for an expired access token — so another tab ends on `/login`
with its next data request, without waiting for its access token to expire. Logout succeeds whatever state the refresh
token is in — expired, damaged or already revoked: the cookie is cleared and the token's record, when the server can
tell which one it is, removed. A refresh with such a token is answered as unauthenticated. Two tabs refreshing with
the shared cookie at the same moment get one new token between them: the other tab ends on `/login`.

## Map

| Part | Code |
|---|---|
| Client entity | `client/src/entities/session` |
| Token and refresh | `client/src/shared/api` |
| Route guards | `client/src/app/routes/__root.tsx` |
| Public page, unknown address | `landing` · `client/nginx.conf` · `client/scripts/public-site.ts` |
| Legal pages | `landing/src/legal` · `landing/src/page/legal-document` |
| Logout | `client/src/features/logout` |
| Screens | `client/src/pages/auth` · `client/src/pages/profile` · `client/src/pages/settings` |
| Interface language | `client/src/shared/lib/i18n` · `client/src/shared/ui/language-select` · `client/src/app/i18n` |
| Legal links and gate | `client/src/widgets/legal-footer` · `client/src/widgets/document-reconsent` |
| Server modules | `server/src/auth` · `server/src/users` · `server/src/roles` · `server/src/security` · `server/src/redis` |
| Models | `server/src/users/users.model.ts` · `server/src/users/users-roles.model.ts` · `server/src/roles/roles.model.ts` · `server/src/auth/refresh-tokens.model.ts` · `server/src/auth/trusted-devices.model.ts` |
| Document versions | `server/src/common/constants/document-versions.ts` · `scripts/legal-documents.ts` (the check against the last release) |
| HTTP contract | `server/src/auth/auth.controller.ts` (Swagger) |

## Related

- `.claude/rules/personal-data-compliance.md` — what to update when personal data or the documents change.
- `.claude/rules/i18n.md` — dictionaries, the `t` prop and the literal-text lint.
