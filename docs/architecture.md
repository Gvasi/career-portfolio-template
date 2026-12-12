# Architecture

How the site is put together, what owns which state, and the invariants a change must keep. Running and personalising it are covered by [setup.md](setup.md) and [customisation.md](customisation.md).

## Client and server

- **Pages** (`src/app/*/page.tsx`) are server components. The root layout supplies metadata, fonts and the inline consent bootstrap. Keep the framework file names for `robots.ts`, `sitemap.ts` and each page’s `opengraph-image.tsx`.
- **Project discovery** uses the links in the footer and the project titles on Home. `/projects` redirects to `/#projects`. Each story and its `opengraph-image/route.ts` build from the same project list. The project name, subtitle and status appear on the card and in its alternative text. `siteMetadata.tsx` connects About and each project to the same author. While example content or demo mode is enabled, pages omit personal structured data, request no indexing and stay out of the sitemap.
- **Public configuration and content** live in `src/config/site.ts` (editable identity, destinations and asset paths; safe on both sides, never a secret) and `src/content/` (the words and records each page renders). Creator attribution, service URLs and privacy explanations also appear in their relevant components; the customisation checklist covers those separately.
- **Sections** (`src/components/sections/<Feature>/`) keep feature hooks and styles beside their components. Shared hooks live in `src/hooks/`; shared UI and motion helpers live in `src/components/ui/`, `src/components/layout/` and `src/lib/selectionMotion.ts`. `globals.css` owns design tokens, base styles and shared dialog rules. Feature directories are PascalCase after their principal component; `layout`, `ui` and `about` are grouping folders.
- **API routes** (`src/app/api/**/route.ts`) call the server integrations for Google, Turnstile verification and Upstash. Browser code reaches these operations through `fetch`; nothing under `src/components` or `src/app/contact` imports `src/lib/google`, `src/lib/security` or `src/lib/email`. The public Turnstile challenge widget still loads in the browser.
- **Optional services announce themselves through the server.** Without Google configuration the availability route answers `503 { reason: "unconfigured" }`; the contact page then leads with direct email instead of a calendar. The private notification inbox is `CONTACT_TO_EMAIL` only: `getNotificationRecipient()` refuses a missing or malformed value and the routes answer "not configured" before any send or calendar write.

## Feature ownership

| feature | renders in | state owner | notes |
|---|---|---|---|
| Hero (`sections/Hero`) | `Hero.tsx` | `HeroTerminal` owns the story index, timed rotation and reader pause. `TypedStory` renders the lines. | The introduction stays readable while the terminal cycles through `src/content/home.ts`. |
| Projects (`sections/Projects`) | `Projects.tsx`, `app/projects/[slug]/page.tsx` | `Projects` owns the current project and dialog. `useProjectReel` and `useCollectionGesture` manage scrolling and swipes. | `src/content/projects.ts` supplies the summaries, case studies and metadata. The on-page preview and full story share the same interactive artwork. |
| Business simulations (`sections/HowIWork`) | `HowIWork.tsx` | The selected case owns a three-step simulation. Buttons select a step or replay the case. | `src/content/home.ts` provides the visible and accessible text. `simulationModels.ts` and `TriageScene.tsx` contain the fictional data. |
| BI case study (`/case-studies/data-alerts`) | The server renders the article, metadata and reproducible downloads. | A single radio group lets the reader compare missing, zero and late readings. | The case shares the home simulation inputs. Unit tests execute the downloadable SQL in SQLite and reconcile all three results with the browser model. |
| Toolkit (`sections/TechStack`) | `TechStack.tsx` | marquee pause, explorer dialog | catalogue and notes in `src/content/toolkit.tsx`, mark renderers in `TechIcons.tsx`, feature styles in `tech-stack.css` |
| Closing invitation (`sections/Cta`) | `Cta.tsx` | Server-rendered links open booking or a contact topic. | Edit `invitation` in `src/content/home.ts` and keep topic IDs aligned with the contact page. |
| Contact (`src/app/contact`) | `ContactClient.tsx` | one `useContactForm` invocation (mode, topic, slot, both submissions, one in-flight guard) with `useBookingAvailability` and `useEmailSubmission` beneath it; the page also owns the bot-check handle and focus moves | `BookingPanel` and `MessageForm` render from explicit values and callbacks |
| About (`sections/about`) | `AboutExperience`, `WhatMovesMe`, `CredentialsVault` / `MobileCredentials`, `ConnectedSignoff` | Each carousel owns its cursor. `LocalTime` updates once per minute while visible. | `src/content/career.ts` and `src/content/home.ts` supply the biography and interactive notes. |

## Motion invariants

- Page roots include the header and content in one normal-flow block. Keep the
  block in `ClientPageWrapper` and Privacy (Contact has its own): a fragment lets
  Next.js scroll individual siblings and place main behind the sticky header.
  Leave hash targeting and history scroll restoration to the router/browser;
  do not reset scroll in pathname effects.

- Every animation respects `prefers-reduced-motion`: `useMotionActivity` reports `reduced`, and reduced rendering shows the same content without cycling.
- The terminal waits 450 ms before typing and gives each story 4 seconds. It pauses on keyboard focus. The desktop project reel advances every 12 seconds while visible and idle. Hover, focus or interaction pauses it. Phones use named project selectors and swipes.
- Simulations play once when at least 55% of the figure is visible. The final state stays on screen. Reduced motion starts there and keeps the manual controls. Changes to the sample inputs must also update the descriptions and the unit tests.
- Short sounds follow intentional selections only. The footer toggle stores an opt-out for the current tab. Hovering, scrolling and automatic playback are silent.
- Timers, animation frames, observers and listeners are cleaned up on unmount; a remount starts fresh.
- Stable keys and `layoutId`s (story file names, project ids, credential ids) keep transitions continuous.

## Project reel wheel behaviour

The reel follows the wheel continuously. `useCollectionGesture` (option `wheel: true`) owns the listener and the pure accumulator `accumulateWheelSteps`: a pixel-mode delta of `COARSE_WHEEL_DELTA` (50 px) or more, or any line/page-mode delta, is one whole step at once — a mouse notch moves one project immediately; smaller pixel deltas (a trackpad) accumulate to one step per `WHEEL_STEP_PIXELS` (60 px), so the reel keeps moving while the fingers move; partial accumulation is dropped after `WHEEL_IDLE_RESET_MS` (220 ms) or on a direction change.

- These are interaction tuning values, not device facts: browsers expose no reliable device identity, and a large pixel delta can come from a notched mouse or a fast trackpad flick alike.
- Steps chain while the reel is still travelling instead of waiting for the previous move to settle; arrow keys chain the same way. Travel is bounded to `MAX_ROWS_AHEAD` rows ahead of the visible position and only the rows around the cursor are rendered, so a free-spinning wheel cannot pile up work.
- Modifier, horizontal-dominant, phone-viewport and non-cancelable packets pass through to the browser; every other vertical packet over the reel is claimed (preventDefault), even below the step threshold, so the page does not scroll under the reel.
- Synthetic tests prove the rules, not devices. `tests/manual/wheel-trace-capture.mjs` records a real mouse or trackpad for the owner's check.

## Booking invariants

- A visitor can switch between booking and email without entering their name and email address twice. The forms keep separate message drafts in memory. An expired month refresh leaves the selection summary in place and blocks confirmation until the slot is verified.
- Tab enters the calendar once. The arrow keys browse offered dates. Enter selects one and the next Tab reaches the times on desktop. Phone layouts move focus to the time heading.
- The initial calendar has no server-local dates. `BookingPanel` fills in the visitor’s month after hydration. The availability endpoint and booking request use the visitor’s timezone. The portfolio preview uses local example data and never calls those endpoints.

- Availability is loaded independently of the selected contact mode. An unconfigured response must reveal direct email even when an intent link opens the message form or the visitor changes modes while loading.
- Real and demo availability share calendar-date validation in `src/lib/contact/dateRange.ts`. Validate the range before provider queries or slot allocation; demo limits are fixed at 62 days per request and 180 days ahead.
- The server is authoritative for slot length and instants: the availability response carries `slotMinutes` and each slot's `end`; the browser submits the offered `end`, never a reconstructed one, and derives its duration copy from the payload.
- Configured windows keep their wall-clock time across daylight-saving changes (`localTimeAtMinute`).
- A booking reaches FreeBusy before it writes; a busy overlap is rejected with no Calendar insert and no email. One attempt id per slot and email keeps a double submit to one request.
- Turnstile verification and the Redis-backed rate limit fail closed; the analytics client only loads on the production origin after consent.

## The Google / email / security services

Routes import the stable public API from `src/lib/google/workspace.ts`. Implementation lives in focused modules:

| Module | Owns |
|---|---|
| `config.ts` | Environment parsing, availability rules, identity aliases and configuration errors |
| `oauth.ts` | OAuth clients, consent URL and setup token exchange |
| `availability.ts` | Date ranges, timezone conversion, slot generation and alignment checks |
| `calendar.ts` | FreeBusy requests and Calendar/Meet creation through the booking coordinator |
| `delivery.ts` | Calendar attachments, Gmail delivery and post-booking notifications |
| `bookingCoordinator.ts` | Reservations, idempotency and recovery through the security store |
| `freeBusy.ts` | Validation of Google's FreeBusy response |

`src/lib/security/*` holds request guards, Turnstile and the store; `src/lib/email/*` builds MIME messages and templates. The small modules make each responsibility easier to locate, but do not change the transaction boundary: validate availability before insertion, persist the booking receipt before notification, and do not insert a second event when retrying. Preserve the timezone, concurrency and privacy guarantees covered by the unit tests.

## Tests

See `tests/README.md` for the layout, commands and the record of retired cases.
