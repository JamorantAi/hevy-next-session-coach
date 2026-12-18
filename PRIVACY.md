# Privacy Policy — Next Session Coach

Last updated: 18 December 2026

Next Session Coach connects to Hevy with read-only OAuth 2.0 scopes (read-workout, read-routine, read-exercise, read-body-measurement) only after you authorize it in Hevy. It never writes to your Hevy account.

## What we process

- Recent workout/exercise history returned by the Hevy API, used only to generate your next-session plan.
- Readiness inputs you enter on the page (sleep, soreness, goal, available time).

## How it is processed

- A Cloudflare Worker exchanges the OAuth authorization code server-side; the client secret and access token are never exposed to the browser and are not stored in a database.
- The Worker returns only a mapped recent-exercise summary to your browser.
- That summary may be kept in your browser localStorage so the plan remains visible; clearing site data removes it.

## What we do not do

- We do not sell user data.
- We do not use user data to train AI models.
- We do not run analytics or advertising trackers in the app.

## Your choices

You can revoke access at any time in Hevy's connected-apps settings and clear this site's local storage in your browser.

## Contact

Tra Young — aihjmaixj@gmail.com
