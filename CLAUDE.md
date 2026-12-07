# Denver Countertops test website: working instructions

Read `HANDOFF.md` first. Where it and this file disagree, this file wins.
(`HANDOFF.md` says to commit and push to `main`. Do not do that without the owner's approval.)

## The site

- Repository: `denvercountertops/DCwebsite`, branch `main`.
- Test site (hosted on Cloudflare Workers, project `dcwebsite`): https://dcwebsite.denvercountertops.workers.dev/
- Cloudflare rebuilds and publishes automatically from `main` (about 2 minutes), so anything pushed or merged there goes public. It has no credit limit.
- The old Netlify site (https://denvercountertops123.netlify.app/) is out of credits and no longer updated; ignore it.
- Cloudflare build settings: build command `npm run build`; deploy command `npx wrangler deploy --assets=./dist --compatibility-date=2026-12-01`; build variables `NODE_VERSION=22` and `URL=https://dcwebsite.denvercountertops.workers.dev`. `wrangler.jsonc` makes unknown addresses show `404.html`.
- The new site is not live and has no launch date.
- The test site is hidden from search engines (any `.netlify.app`, `.workers.dev` or `.pages.dev` address; see `scripts/prerender.mjs`). Before launch: attach the real domain to the Cloudflare project, set the `URL` build variable to that domain (for example `https://www.denvercounter.com`), redeploy, and check pages no longer say `noindex` and canonical links use the real domain.
- Work only on this test site. Do not change the current denvercounter.com website, its domain or DNS, or its GoHighLevel account.
- Use a fresh copy from GitHub, not older local folders or exports.

## Business facts

- Denver Countertops, 2101 W College Ave, Englewood, CO 80110. Phone (720) 620-1189. Since 2008.
- Granite, quartz, quartzite and laminate fabrication and installation, residential and commercial, with in-house CNC.

## Goal

An interesting, easy-to-view site that leads customers to call, request a quote, use the sketch tool or visit the showroom.

**Key message:** compare samples from many brands in one showroom, instead of driving from vendor to vendor.

**Audiences (both matter):**
- Homeowners: higher price per job.
- Builders and contractors: higher volume.

## Rules

- Keep the current design (colors, fonts, spacing, layout).
- Work on a separate branch and show the owner a preview. Do not push to or merge into `main` until the owner approves.
- Never invent claims, prices, reviews, hours or credentials. Ask the owner.
- The marketing team handles chatbot, lead capture and analytics. Don't build those, but say so if something looks broken.
- Explain things in plain language. Give the answer first, and say so if you think the owner is wrong.

## Open questions (ask before working on these)

- Are the six Slab Clearance listings, with their prices and quantities, still current?

## Decided

- Build Your Own headline shows "Starting at $18/sq ft" (fabrication only, owner 2026-12-06: some customers want only fabrication), with installation at +$12/sq ft ($30 installed) underneath. The estimator still adds both ($30).
- Do not claim slabs are in stock. Slabs are bought from vendors.
- Laminate is a service the business offers.
- We never subcontract, and most projects take 7–10 business days from template to install (owner approved publishing on this basis).
- Showroom hours: Monday–Friday 8:00am–4:30pm, Saturday by appointment only, Sunday closed.
- Showroom visits and shop tours: no appointment needed, but recommended (Saturday is by appointment only).
- We have remnants and some slabs at the shop. To see natural stone slabs (granite, quartzite, marble, soapstone and so on), recommend an appointment to meet at a vendor's warehouse. Don't word it as granite only. Edge samples, countertops on display, quartz, quartzite and granite samples. Customers can tour the fabrication facility.
- Brands: Cambria, Arizona Tile, Silestone, MSI, Dorado, Daltile, Francini and others.
- Make the site inviting to contractors, builders, developers and designers.
- Showroom photos are coming from the owner later (add them to `showroomPhotos` in `src/data/site.ts`).

## Next ideas (propose a plan first, one at a time)

1. Showroom section: key message, sample display photos, brands, hours, directions and a "Visit our showroom" button.
2. "For Builders" page linked in the menu: what we offer, example projects and how to request a bid.
3. Full review on phone and computer: links, sketch tool, pricing math, load speed and search basics. Rank findings as Fix now, Improve soon or Idea.

## Waiting on the marketing team

- Quote requests are not being delivered yet.
- Chatbot and analytics are not connected.

## Developer notes

- `npm ci`, `npm run dev`, `npm run build` (output in `dist/`).
- Tests: `node --test tests/estimate.test.mjs tests/analytics.test.mjs`.

## Brands carried (owner, 2026-12-05)

- Everything The Stone Collection carries, plus LX Viatera and NuStone quartz, and porcelain or sintered surfaces from Dorado (Infinity), Daltile, Arizona Tile, Dekton and Neolith.
- Brand lists for the Materials page are in `src/data/brands.ts`.
- Solid surface (owner, 2026-12-05): Corian, HIMACS (LX Hausys) and Hanex (the owner mentioned ESI). Owner confirmed: fabricated and installed from our own shop, with samples in the showroom.

## Photo permissions

- The owner confirmed (2026-12-05) that they have permission to use Arizona Tile granite, quartzite and marble photos and names. Keep the credit line.
- The owner also confirmed permission for Dorado Surfaces soapstone photos and names. Don't show their slab counts, sizes or arrival dates.
- Ask before using any other supplier's photos.
- Brand logos: the owner asked (2026-12-05) for logos downloaded from the suppliers' sites; files are in `public/images/brands/`.
