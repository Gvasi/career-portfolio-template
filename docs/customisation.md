# Customisation

The starter ships with a fictional person, Alex Example. Making it yours is a short list of files, in this order. Paths are relative to the repository root.

Want to see two small changes first? [Your first portfolio](first-portfolio.md) walks through changing the greeting and one project before you work through this field map.

## 1. `src/config/site.ts` — who and where

One object, imported by pages, components, emails and structured data alike. Change every field:

| field | used by |
|---|---|
| `name`, `firstName`, `monogram` | header wordmark, phone menu, footer, page titles, structured data, email sender name and sign-off, the About invitation |
| `role`, `tagline`, `description`, `keywords` | page metadata, the social preview image, the About metadata, structured data |
| `location` | Home, About, Contact, footer, structured data and social preview. Set `timeZone` to an IANA time zone such as `Europe/Lisbon` for the About clock. |
| `url` (or `NEXT_PUBLIC_SITE_URL`) | `metadataBase`, canonical URLs, sitemap, robots, structured data, email links, the analytics origin gate and the email `Message-ID` domain — set it before your first production build |
| `contactEmail` | footer, contact page (direct email and error links), privacy page, acknowledgement `Reply-To`, structured data. This is the public address, not the private inbox (`CONTACT_TO_EMAIL`, see [setup](setup.md)) |
| `github`, `linkedin` | hero links, phone menu, footer, structured data |
| `socialRail` | footer. Remove any TikTok, Instagram, YouTube, X or Facebook profiles you do not use. |
| `chat` | optional footer chat row (for example a WhatsApp Business short link); leave `undefined` to omit the row |
| `twitterHandle` | the `twitter:creator` card field, if you have one |
| `assets` | paths of the About portrait, CV, favicon and Apple touch icon (the hero portrait keeps a fixed file name, see below) |

Email placeholders use the reserved `example.com` domain. Social links use `your-handle` paths for illustration; replace or remove them rather than assuming that a username is unclaimed.

## 2. `src/content/` — what the pages say

| file | content |
|---|---|
| `home.ts` | `hero` for the introduction, `codeStories` for the terminal, `HOW_I_WORK` for simulations, `NOTES` for About, `invitation` for the contact routes |
| `career.ts` | `milestones` (career chapters with their illustrations), `credentials` (title, short title, issuer shown as text or a logo you may reproduce, year, skills, status, verification link), `aboutIntro`, `journeyHeading`, `aboutCta` |
| `projects.ts` | Project IDs, names, status, links, artwork, decisions and tools. Each ID becomes a shareable `/projects/<id>` page, a social preview and an analytics identifier. Use the subtitle to explain what the project is. Add an optional `story.opening` if you want the full page to begin differently from the summary on Home. Its title and status appear on the share card and every story is linked from the footer. |
| `illustrations.ts` | Editable sample data, control labels and spoken descriptions for the two example charts. Remove a project’s entry from `sampleModes` to use its static cover. |
| `toolkit.tsx` | the tool catalogue with its marks, the two marquee rows, three explorer categories and plain-language tool descriptions |
| `contact.ts` | the three topics, the progressive notes, the confirmation lines and the `?intent=` values that preselect a topic |

Story `map.kind` (`journey` / `workflow` / `questions`) and part `icon` names come from a fixed set in `src/components/sections/Projects/projectTypes.ts`; pick the closest.

## 3. `public/` — your images and documents

| replace | with |
|---|---|
| `images/profile/portrait-source.png` | your hero portrait (square works best) — keep the file name; `pnpm dev` or `pnpm build` regenerates `portrait-256 … 1200.webp` and the sharing-card portrait from it |
| `images/profile/about-portrait.webp` | Your About portrait as a WebP under 180 KB. For a different file name, update `site.assets.aboutPortrait`. Write its alternative text in `aboutIntro.portraitAlt` in `src/content/career.ts`. |
| `images/career/*.webp` | one landscape illustration or photograph per chapter (1280 px wide, about 3:2), referenced from `career.ts` |
| `images/projects/portfolio-v2-desktop.png` and `portfolio-v2-mobile.png` | Your home page at 1265 × 791 and 375 × 750. The `site-preview` artwork also has an interactive booking example. |
| `images/projects/research-dashboard.png`, `retention-signals.png` | your project covers (1448×1086, transparent background works best) |
| `documents/sample-cv.pdf` | your CV; update `assets.cv` in `site.ts` if you rename it |
| `images/favicon.webp`, `apple-touch-icon.png`, `src/app/favicon.ico` | your icons (256², 180², 32/16 px) |
| `src/assets/opengraph/portrait.png` | generated automatically from `portrait-source.png`; do not edit this derivative |

See [ASSETS.md](../ASSETS.md) for what the bundled placeholders are and their terms.

## 4. Things that still take a component edit

The starter keeps copy that is generic inside the components that render it. Change these if you want different words:

- Edit the three simulations in `src/components/sections/HowIWork/`. Keep numbers in `simulationModels.ts` and `TriageScene.tsx` consistent with the words in `HOW_I_WORK`, including the step descriptions used by assistive technology. The sample classifier uses fixed tags. It sends nothing to an AI service.
- Edit the four About note layouts in `src/components/sections/WhatMovesMe/`. Their text and example details live in `NOTES`.
- Section headings live in each section component under `src/components/sections/`. The contact links in `invitation` should match the intent keys in `src/content/contact.ts`.
- Contact stage headings, success copy and the direct-email sentence: `src/app/contact/ContactClient.tsx`; booking wording: `src/app/contact/BookingPanel.tsx`.
- Credential skill icons and one-line details: `src/components/sections/about/credentialFocus.ts` (a skill without an entry gets a compass icon and "Focus area").
- Email wording: `src/lib/email/templates.ts`; Calendar event text: `src/lib/google/calendar.ts`; calendar attachments and notifications: `src/lib/google/delivery.ts`.
- Privacy page text: `src/app/privacy/page.tsx`. Describe the services you actually enable, their account retention settings and a working contact address. The example is not a policy for every deployment. Ideas page placeholder: `src/app/blog/page.tsx`.
- Colours, fonts and spacing: `src/app/globals.css` (palette variables) and `src/app/layout.tsx` (Newsreader, Poppins and Fira Code through `next/font`).
- The shared social preview layout lives in `src/app/social-card.tsx`. Check the home and project previews after replacing the portrait and project questions.

## 5. Behaviour you may want to keep as it is

- Terminal cadence (450 ms entrance, 4 000 ms dwell) and the reel's wheel constants are named constants in `HeroTerminal.tsx` and `src/hooks/useCollectionGesture.ts`; the tests assert them.
- The security gates fail closed in production. Keep them; configure Turnstile and Redis instead of bypassing them.
- Analytics load only after consent and only on `site.url`.

## 6. Search-and-replace checklist

Run `pnpm check:content` before publishing your version. It exits with a checklist while known placeholders remain; that is expected in the untouched template. It does not read private environment files or validate your credentials.

The project rotation and tool-discovery tests follow your configured titles, IDs, tools and toolkit categories, so the [worked project rename](first-portfolio.md#3-make-two-small-edits) needs no test edits. Other browser cases still check example-specific links or structure. Review those expectations when changing labels, IDs or whole sections; preserve rotation, keyboard, layout, motion and security checks. See [Tests](../tests/README.md#after-changing-the-example-content) before running the browser suite on your version.

Set `site.exampleContent` to `false` only after replacing Alex’s story and profile URLs. This removes the demo labels, displays your configured social profiles and allows search indexing when demo mode is also off. While example or demo mode is active, crawlers can read the noindex directive and the sitemap stays empty. Example profiles stay hidden while fictional content is enabled, and the example portfolio project links to this template's source. Replace that project link with your own repository when adapting the project story. Remove `example: true` from each credential once it represents your own qualification, and add a real verification URL where available. The footer credit is optional; the MIT licence notice must stay with redistributed source.

Also search the source for `Alex`, `Example`, `example.com`, `your-handle`, `Lisbon`, `Northwind`, `Harbourline` and `Porto`; every hit is a place that still refers to the fictional example.

### Toolkit and project detail layout

The BI case study at `/case-studies/data-alerts` is a worked example with fictional activity counts. Edit its framing in `src/app/case-studies/data-alerts/story.ts` and the explanation in `page.tsx` next to it. Its model uses the same four feeds as the home simulation. Keep the equivalent SQL, CSV and browser results in sync and run `pnpm test:unit` after changing inputs. To remove the example, update its links in HowIWork and Footer, its sitemap entry and the matching tests.

The toolkit explorer keeps the same frame when switching categories. It fits complete rows to the available viewport, then offers pages; phones show at most two rows. Edit `explorerCategories`, `marqueeRows` and `toolNotes` in `src/content/toolkit.tsx` together. Keep notes to about 25–35 words so the common note panel stays compact. The 20 tools are examples, not a recommendation to claim all of them. Keep only tools you can discuss from experience.

Project tool notes belong in `projects.ts`: `detail` explains their role in that project and `why` explains the choice. Put core build tools before optional integrations. An optional `label` gives a long tool name a shorter tile label; its full `name` still appears in the detail panel and accessible name. Overview diagrams use `journey`, `workflow` or `questions`; only a workflow draws connecting lines.
