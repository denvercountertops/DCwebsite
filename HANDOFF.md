# Denver Countertops handoff

Updated December 6, 2026 (hosting moved from Netlify to Cloudflare; see the first section). Preserve the current design; this handoff changes documentation only.

## Source and publishing

- Source of truth: https://github.com/denvercountertops/DCwebsite, branch `main`.
- Live preview: https://dcwebsite.denvercountertops.workers.dev/ (Cloudflare Workers, project `dcwebsite`, in the owner's Cloudflare account). It is hidden from search engines.
- Cloudflare builds and publishes automatically from GitHub `main` (about 2 minutes). Commit and push changes to `main`. Local edits alone do not update the site. Settings: build `npm run build`; deploy `npx wrangler deploy --assets=./dist --compatibility-date=2026-12-01`; build variables `NODE_VERSION=22` and `URL` (the site's address). `wrangler.jsonc` serves `404.html` for unknown addresses.
- The earlier Netlify test site (https://denvercountertops123.netlify.app/) ran out of credits and is no longer updated. Ignore it.
- Before this handoff, the working tree was clean and matched freshly fetched `origin/main`; no website edits were waiting to upload. Latest website change: `d6a859c` (homepage kitchen photo), verified Published on Netlify.
- Use this repository rather than older exported ZIPs or ChatGPT previews. The README's manual-upload instructions are a generic alternative, not the active deployment setup. Custom-domain/DNS status for denvercounter.com was not checked in this handoff.

## Finished

- Four pricing programs: Build Your Own, Standard Service, DC Value, and Trade & Volume for contractors, designers, developers and fabricators.
- Both `/pricing` and `/pricing-preview` use vertically stacked expandable program rows: mouse hover opens them; touch/keyboard can toggle them.
- Sketch tool and ballpark estimator share pricing/program/add-on state. Standard is $42/sq ft. Build Your Own headline is "Starting at $18/sq ft" (fabrication only), with installation +$12/sq ft ($30 installed). The estimator has an Installation checkbox (on by default) so customers can price fabrication only.
- Build Your Own has an optional, initially selected $250 template appointment. Declining removes the fee and shows customer responsibility for measurement mistakes, modifications and remakes. Standard Service alone includes the free template; quotes remain free for everyone.
- Build Your Own quantity add-ons: undermount fabrication $200, vein matching $200/slab, sink/cooktop cutout $150, vanity fabrication $150, sink attachment $80. Removal is priced after a visit and excluded from totals. Standard hides these add-ons.
- Itemized labor estimates and low-key disclaimers are implemented. Material is excluded: its cost can range from $0 for supplied/promotional material to the full selected slab price. There is intentionally no material-price selector.
- Header uses “since 2008,” “one-day installation,” and “Slab Clearance.” Intro uses “nearly 20 years.” Some older copy still needs correction below.
- Kitchen photo added beneath “The perfect countertop is just a call away” using `public/images/gallery/kitchen-1.webp`; verified on the live homepage.
- Existing content includes services, materials, gallery, clearance/remnants, FAQs, blog and service-area pages, with prerendered page metadata, sitemap and redirects.

## Pending / in progress

No partially implemented local work is pending. The owner expects the Framework marketing team to help with these integrations:

- Analytics: `src/lib/analytics.ts` can forward events to existing GA4/GTM, but this repository installs neither service. Connect the owner's GA4 measurement ID or GTM container and validate collection. Hooks exist for `sketch_started`, `estimate_program_selected`, and `exact_price_clicked`; event types alone do not mean reporting is active.
- Chatbot: provider/embed and the one-minute sketch nudge are not implemented. Start the timer on first drawing/shape/size interaction, defer while dragging/resizing, show once per visitor session, suppress after manual chat opening or dismissal, and use a small bubble/minimized state on mobile. Track `chatbot_nudge_shown` and `chatbot_nudge_replied` when connected.
- Requested nudge copy: “Looks like you're sketching your countertops! I can help double-check your measurements, explain your estimate, or get you an exact quote. What can I help with?”

## Before launch (owner says the developers will handle these)

- Quote form, chatbot and analytics (see below).
- Confirm the six Slab Clearance listings (prices, quantities) are current.
- Add showroom photos (`showroomPhotos` in `src/data/site.ts`).
- Brand logos in `public/images/brands/` came from the suppliers' websites; confirm each supplier allows their use. Neolith, Earth Elements, Pure Surfaces and Nautilo still show names only.
- Point denvercounter.com at the new site (domain/DNS), set the `URL` build variable to the real address, redeploy, and confirm pages no longer say `noindex`. Do not change the current denvercounter.com site or its GoHighLevel account until then.

## Known problems to address next

- Quote requests are not delivered: `FORM_ENDPOINT` is empty in `src/data/site.ts`; the form displays a call-us fallback. Connect the destination and test real receipt. Its current `no-cors` submission cannot verify server acceptance.
- `index.html` still contains structured-data `foundingDate: "2002"`; the correct year is 2008. The prerender script retains this block.
- Older claims about “largest in-stock slab selection,” “70+ variations in stock,” and stocked DC Value colors conflict with the owner's statement that slabs are purchased from vendors. Review `src/components/site/hero.tsx`, `src/components/site/countertops.tsx`, `src/pages/materials.tsx`, and content in `src/data/{site,cities,seo,faqs}.ts`. These were documented, not edited during handoff.
- Previous production build passed with a bundle-size warning; performance optimization remains optional work. No full-site regression audit was performed for this documentation-only handoff.

## Design decisions and developer starting points

- Keep the approved navy/red/cream palette, DM Serif Display headings, Montserrat body text, spacing and page layout. Do not redesign while making content or functional corrections.
- Keep the expandable pricing experience on the main `/pricing` route, not only the preview route. Keep disclaimers small; do not turn them into warning boxes.
- React + TypeScript + Vite + Tailwind. Run `npm ci`, then `npm run dev`. Build with `npm run build`; static output is `dist/`. Hosting settings live in the Cloudflare dashboard plus `wrangler.jsonc`.
- Build script: `scripts/prerender.mjs`. Site URLs use `SITE_URL`, then the `URL` build variable, then `https://www.denvercounter.com`. Review canonical URLs when connecting a custom domain.
- Content: `src/data/site.ts`; routes: `src/App.tsx`; pricing UI: `src/components/site/pricing-accordion.tsx`; calculations: `src/lib/estimate.ts`; shared estimator controls: `src/components/site/estimate-options.tsx`; sketch: `src/components/site/countertop-sketch.tsx`; homepage photo: `src/components/site/intro.tsx`.
- Regression checks on Node 24: `node --test tests/estimate.test.mjs tests/analytics.test.mjs`. The latest website build passed and the new homepage photo was visually verified before this handoff.
