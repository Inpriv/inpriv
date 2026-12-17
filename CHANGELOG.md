# Changelog

## 17 December 2026

- Add Inpriv Cloud to the landing page and to status.inpriv.xyz, where it is checked every 5 minutes like the other sites.
- Bring the design work from Cloud to inpriv.xyz, Mail and Temp:
  - Weaker devices keep clear glass and drifting codes. Only the bending at the edges goes, where panels used to turn solid. Computers without graphics hardware also hold the codes still.
  - Glass no longer turns black for a moment while a page fades in.
  - Pills that change width keep the right bend instead of jumping.
  - Toasts have a calm middle, so they can be read over text.
  - The letters in the backdrop no longer touch.
  - Headlines arrive word by word, and Temp's countdown turns over digit by digit.
- Document the design of Cloud in .cloud/DESIGN.md.

## 16 December 2026

- Clear glass on inpriv.xyz, Mail and Temp: panels lose their frost and bend the backdrop at the rounded edge, with a faint rainbow rim, in Chromium browsers. Other browsers keep a light blur; lite mode and reduced transparency keep solid or frosted panels.
- The backdrop codes are easier to see behind clear glass, and the theme button is a glass control next to the Inpriv ID badge and the app switcher.
- New sun and moon icons. On inpriv.xyz the note and the questions are glass, and questions open with a softer spring.
- Add DESIGN.md, the reference for the design system.
- Mail: message rows are clear glass, and opening Mail no longer looks like it loads twice (one loading card that changes its words, then fades over the first rows). The backdrop codes are sharp again.
- A larger brand in the header. Mail's loading screen is brighter and clear glass, and Mail keeps the glass lens on phones (the performance tiers handle weaker ones).
- Faster clear glass on every device: a simple tier without the rainbow rim for mid-range devices and slow frames, half-resolution lens maps drawn only for panels near the screen and a few at a time, and backdrop codes that step 30 times a second. Every device checks its tier again once.

## 9 November 2026

- Load older Mail in pages of 200 messages, including messages with matching timestamps.
- Require the current mailbox key before replacing it, and a fresh second factor for sensitive account changes when two-factor authentication is on.
- Reject reused authenticator codes across ID and Mail; protect verification and recovery codes at rest while keeping existing recovery codes usable.
- Confirm recovery-email ownership before binding a new address, enforce database uniqueness, and limit verification emails per destination.
- Remove an account's security and access-log entries when the account is deleted; use network prefixes for Temp creation counters.
- Apply shared sending budgets to external account and operator mail. External account mail requires a confirmed recovery email.
- Retain maintenance locks when the control panel is unreachable; keep operator messages in the authenticated panel.
- Add additive D1 migrations, expiry and pagination indexes, CI before deployment, shared server helpers, linting, and checks for all shared UI copies.

Recovery, aliases, attachments, threads, server-side search, passkeys, and push delivery are not part of this release. Compatibility dates remain unchanged pending testing in isolated staging resources. Existing security-event tables use explicit deletion rather than a table rebuild to add a foreign key.
