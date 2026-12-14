# Project notes

The working record for this site: what's live, what was decided and why, and what's still open.
Read this first when picking the work back up.

Last updated: 14 Dec 2026 (after commit `61e4036`).

---

## 1. Where things are

| | |
|---|---|
| Repo | `pronay/pronay-jalvi-studio` |
| Hosting | Vercel. Every push to `main` deploys to production. |
| Production | https://pronay-jalvi-studio.vercel.app/ |
| Working branch | `claude/voxel-avatars-website-review-4e6iuo` |
| Stack | React 18, Vite 6, Tailwind 3.4, Three.js, Lenis |

**Use the production domain, not a single deployment's link.** A link such as `pronay-jalvi-studio-ooa694k17-….vercel.app` is a frozen snapshot of one old build and never shows newer changes.

### Versions

| Version | Folder | How to open | Status |
|---|---|---|---|
| v3.4 | `src/v3_4/` | `/` | **Live homepage** |
| v3.5 | `src/v3_5/` | `/?v=35` | Hidden preview (not indexed) |
| v4 | `src/v4/` | `/?v=4` | Hidden preview (not indexed). Latest work. |
| v1–v3.3 | `src/ClassicV1App.jsx`, `src/v2` … `src/v3_3` | Not linked | Kept in the repo, not live |

Routing lives in `src/App.jsx` (`previewVersion()`). v4 reuses most v3.5 components, so changing a `src/v3_5/` file can change v4 too.

**The homepage stays on v3.4 until Pronay signs off.** At that point v3.4 becomes an old version (kept, not live).

---

## 2. Working rules (Pronay's standing instructions)

- "Keep the old versions, separately, not in the live version."
- Commits are authored by Pronay Jalvi only. **No Claude co-author, Co-Authored-By or session lines** in commits.
- Push to `main` by default: push to the working branch **and** `git push origin HEAD:main`, then confirm the Vercel statuses on the commit succeeded:
  `gh api repos/pronay/pronay-jalvi-studio/commits/<sha>/statuses`
- No pull requests unless asked.
- Keep answers short. "Just answer" means: answer, don't build.
- Never put Pronay's email address or phone number on the site or send them to outside services.
- Lock decisions before building. Big changes are discussed first, then built on "Go".

---

## 3. What Pronay sells and how the site should feel

- A one-page site centred on Pronay and the services offered. **Not a portfolio.** The images and videos are demos of what can be done, labelled as sample work, not past client work. The site itself is the "first-hand experience before deciding".
- No invented results or numbers. Facts now, results later.
- Animations, sound and games must never overshadow what is being sold. Sound is off by default.
- Consistently dark look; demos are shown as lit exhibits.
- Reference for the level of craft (not to copy): https://naveen-meena-beta.vercel.app/ — one intentional, guided experience rather than separate pieces.

### Services and prices

India prices (the original set, used by v3.4 and v3.5):

| Service | Price | Scope |
|---|---|---|
| AI shoots | From ₹16,999 + GST | 6 stills + 1 reel in 48 hours (same scope as the old ₹18.5k) |
| Websites / storefronts | From ₹43,999 + GST | |
| Ops systems / AI tools | From ₹70,999 + GST | |
| Strategy | Custom or monthly + GST | |

Prices are always "from / x+", never a fixed x, because the final quote depends on the requirement. GST is 18%. The 999 endings were Pronay's choice.

---

## 4. Version history (what was built)

**v3.4 (live)**
- Voxel avatars of Pronay in 4 roles: Artist, Engineer, Operator, Strategist. Built in code from photos; no facial hair, no glasses; clothing and props per role.
- Spotlight stage with a floating figure, a shadow and role actions (wave, then the role's action).
- Phones and tablets: full-screen roles that play like Stories, one role per swipe, with a hold so fast flicks can't skip. Desktop roles were left as they were.
- Full-screen Game Boy with six games, swipeable cartridges.
- A pixel-hand page guide that walks visitors through each section, with quiet coins and an off switch in the footer.
- Header hides on scroll down and comes back on scroll up.
- Brief form posts to `api/brief.js` (Google Sheet still to be connected; see §7).

**v3.5 (`/?v=35`) — "Player Two", sell first and play second**
- Problem picker: the visitor's chosen problem (the "quest") changes the calculators, the highlighted price, the dock and the pre-filled brief.
- Four working business calculators (shoot, store, ops, priority planner). Every assumption is tagged as your input, assumption or source, can be edited and shows a range. They never quote a final price, only the payback at the starting price. Results can be attached to the brief.
- Prices section, Career trail (year, company, role, one result; replaces the chess board), House rules, demos framed as "Sample work", console dock, optional melodic sound palette.

**v4 (`/?v=4`)**
- "PJ" mark restored (the J had gone missing in v3.5).
- One dotted guide line runs through the whole page like a drawing: it draws itself as you scroll and a small sprite rides its tip. It is not a straight line.
- Desktop gets sideways chapters: roles are held one at a time, and the career years travel horizontally.
- Browser scrollbar hidden; the dotted right-edge trail from v3.5 removed.
- **Prices by market** (see §5).

---

## 5. Prices by market (v4)

Each market is priced against what local providers charge, not converted from rupees. All prices live in one file: `src/v3_5/data/marketsV35.js`.

| Market | AI shoot | Store build | Ops tool | Tax shown |
|---|---|---|---|---|
| India | ₹16,999 | ₹43,999 | ₹70,999 | "+ GST", with the incl. GST price beside it |
| Europe (EU/EEA, Switzerland) | €390 | €1,900 | €3,900 | excl. VAT (business clients account for it themselves) |
| UK | £340 | £1,690 | £3,390 | excl. local taxes |
| US & Canada | $449 | $2,190 | $4,490 | excl. local taxes |
| UAE & Gulf | AED 1,599 | AED 7,499 | AED 14,999 | excl. local taxes |
| Rest of world | $349 | $1,490 | $2,990 | excl. local taxes |

**How a market is chosen:** `?market=` in the link → the visitor's saved choice → a time-zone guess → Vercel's country lookup (`api/geo.js`). Visitors can switch with the "Prices for" dropdown, and the choice is remembered.

**Test any market:** `/?v=4&market=in` (or `eu`, `uk`, `us`, `gulf`, `intl`).

The calculators also switch to local currency and local starting figures (wages, order values, return costs). India-only sources are shown as assumptions elsewhere. Each brief records the market and currency the visitor saw.

**Market rates the prices were set against:**
- Traditional shoots: ~€25–150 per image in Europe (most €40–90); a Paris photographer €600–1,200/day; a Dubai commercial model AED 1,500–3,000/day.
- Shopify builds: $2–10k (US freelancer); £900–3.9k (UK freelancer), £2.35–9.4k (UK agency); €1–10k (France), agency median ~€15k; AED 5–10k (UAE starter site).
- Custom internal tools: typically $15–35k.

Sources:
[Modelia](https://modelia.ai/blog/cost-ai-fashion-model-generation),
[Aura Studio](https://aurastudio-ai.com/guides/ai-fashion-photography-cost-per-image),
[Adstronaut](https://adstronaut.net/blog/how-much-does-a-fashion-photoshoot-cost),
[SoloHourly](https://solohourly.com/rates/photographer-rates-in-france),
[Shopify](https://shopify.com/blog/product-photography-pricing),
[Diva Dubai](https://divadubai.com/blog/269),
[Whatmore](https://whatmore.ai/product-photography/dubai/),
[Redberries](https://redberries.ae/?p=3670),
[Damongo](https://damongo.com/freelance-shopify-developer-rates-2026/),
[HT Business Group](https://htbusinessgroup.com/shopify-development-cost-in-2026/),
[ProjectCostEstimator](https://projectcostestimator.com/cost/shopify/uk),
[ExpertSure](https://expertsure.com/uk/web-design/freelance-web-designer-costs/),
[La Fabrique du Net](https://lafabriquedunet.fr/creation-site-ecommerce/articles/cout-creation-site-ecommerce/),
[Codeur](https://codeur.com/pages/combien-coute-site-shopify),
[NoCode Assistant](https://nocodeassistant.agency/blog/custom-internal-tool-cost-2026/),
[QA Digital Partners](https://qadigitalpartners.com/blog/how-much-does-a-custom-internal-tool-cost).

---

## 6. Briefs (contact form)

- No email address or WhatsApp number on the site. Visitors send a brief instead.
- `api/brief.js` checks the brief, filters spam, rate-limits, and adds one row to a private Google Sheet. The visitor gets a reference number only once the Sheet confirms the row.
- The Sheet side is `scripts/brief-sheet.gs` (Google Apps Script). Setup steps are at the top of that file.
- The Sheet link and secret live only in Vercel environment variables `BRIEF_SHEET_URL` and `BRIEF_SHEET_SECRET`; they never reach the browser.

---

## 7. Open items

**To do**
- [ ] Connect the Google Sheet: follow `scripts/brief-sheet.gs`, add the two Vercel variables, redeploy, then send a real test brief. (Deferred by Pronay: "complete the google script part later".)
- [ ] Sign off on the market prices in §5.
- [ ] Ask the CA to confirm the LUT (lets you bill foreign clients without charging GST) and the invoicing setup for exports.
- [ ] Payments: Razorpay for India; Stripe or Wise for other countries.
- [ ] Decide which version becomes the homepage (v3.5 or v4). Switch only on Pronay's sign-off.

**Not yet done in v4**
- Sample work still scrolls vertically.
- The role loops on the guide line don't fill with colour yet.
- No closing credits roll.

**Known issues noted during audits (not fixed)**
- The page is long (about 16 phone screens), and the services part is the longest.
- On iPhone, tilt effects need permission, so they only work where the browser allows tilt without asking.
- On narrow foldable phones the layout is limited by width.

---

## 8. Checking changes locally

```bash
npm install
npx vite build
npx vite preview --port 4173 --strictPort
```

Then open http://localhost:4173/?v=4 (or `/?v=35`, or `/` for v3.4). `/api/geo` and `/api/brief` only run on Vercel, so locally the market comes from the time zone or `?market=`.
