# 🎯 Theo — Your table, decided.

Stop the "I don't know, what do you want?" spiral. Theo picks the perfect NYC
restaurant for tonight — and gets smarter about your taste every time you eat.

## What it does

- **One ultimate pick.** Tell Theo the mood — cuisine, neighborhood, vibe,
  budget, occasion, and how adventurous you feel — and it hands you a single
  confident answer (plus two runners-up if you want an out).
- **Deep NYC knowledge.** 101 hand-tagged restaurants spanning the whole scene:
  untouchable classics (Carbone, Keens, Katz's), the trendy set (Don Angie,
  COTE, Tatiana), brand-new 2025–26 openings still being discovered (Or'esh,
  Gymkhana, Gigi's, Pangat, Kabawa, Dishoom NYC), hidden gems (Dean's, Kochi,
  Clover Hill, Zaab Zaab), and casual legends (Taqueria Ramirez, L'industrie,
  Los Tacos No. 1).
- **Real neighborhoods, not blobs.** Search and pick specific neighborhoods —
  Upper East Side, Upper West Side, and Harlem are three different places, and
  so are Williamsburg, Greenpoint, and Bushwick. 33 neighborhoods grouped by
  zone, filtered so you only ever see areas that actually have restaurants.
- **A personal profile with dietary restrictions.** Set vegetarian, vegan,
  gluten-free, or pescatarian and Theo will *never* recommend a place that
  can't accommodate it (a vegan will never be sent to Peter Luger). Halal and
  kosher are flagged with a "confirm when you book" note rather than guessed.
  Set a home neighborhood to default your search.
- **A hype reel.** Every pick opens with a stories-style reel of its top
  dishes, plus one-tap links that actually work: recent Instagram reels (via
  the restaurant's hashtag, which opens the app on your phone), TikTok visits,
  Google Maps, Resy booking, and a Beli lookup.
- **It learns you — dimensionally.** Rate a place after you go. Love it, and
  Theo hunts for more places with that DNA. Hate it, and Theo asks *what*
  missed — the food, the vibe, the value, the noise, the scene, the location —
  and only steers around that dimension. Bad vibe at one spot won't nuke a
  cuisine you love.
- **Standout exceptions.** Truly exceptional places can override a learned
  aversion — "normally we'd steer you away from this vibe, but this one is
  worth it" — exactly like a friend who knows your taste would.
- **Receipts.** Every recommendation explains itself, including what it shares
  with places you already loved ("Like I Sodi, which you loved, it's got
  serious handmade pasta and that candlelit-townhouse romance").
- **💞 Match Mode.** Can't agree? Don't. Set the mood, tap *"Or swipe on it
  together"*, and text your partner the generated link. You each swipe the
  same 12-card deck on your own phones — dating-app style, LIKE/NOPE stamps
  and all. When you're done, each phone shows a short code (e.g. `T-2FAK`);
  trade codes, and the first restaurant you *both* swiped right on is revealed
  as the decision — no takebacks. Extra mutual likes are auto-saved for future
  nights, and a zero-overlap round deals a fresh deck. Works with no backend:
  the deck travels inside the share link, and each side's swipes compress into
  the code — so it deploys anywhere static files do.

## Running it

No build step, no dependencies. It's a static site:

```bash
# any static server works
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just open `index.html` in a browser. Deploys as-is to GitHub Pages,
Netlify, or Vercel.

## Design

Theo dresses like a candlelit supper club: **Fraunces** (a soft editorial
serif) for display, **Libre Franklin** (a Franklin Gothic descendant — quietly
New York) for everything else, an espresso-and-oxblood palette with brass
detailing, and a linen light mode. It follows the viewer's light/dark theme.
No emoji clutter — action buttons use clean line icons.

## How the brain works

- `js/data.js` — the knowledge base. Every restaurant is tagged across
  cuisine, precise neighborhood, price, vibe, noise, occasions, category
  (classic / trendy / new / hidden-gem / casual / splurge), booking
  difficulty, and signature dishes. `NEIGHBORHOODS`/`ZONES` define the real
  geography; dietary accommodation is inferred from cuisine with
  per-restaurant overrides. `TASTE_BRIDGES` encodes curated "connective
  tissue" between restaurants (handmade-pasta, old-new-york, scene-and-be-seen…)
  that powers the "similar to a place you loved" explanations.
- `js/engine.js` — the decision engine. Scores every candidate against
  tonight's inputs plus a learned per-token weight profile
  (`vibe:sceney`, `cuisine:thai`, `noise:loud`, …) stored in `localStorage`.
  Dietary restrictions are a hard, non-relaxable filter applied before
  everything else. Dislike feedback is dimensional: it only penalizes the
  tokens for the dimensions you flagged. Standout restaurants absorb only 40%
  of a learned aversion. Repeat recommendations decay so Theo doesn't nag.
- `js/app.js` — the UI. Vanilla JS: decide → thinking → reveal (with the
  dish reel) → feedback, the taste-profile page, and the Match Mode flow
  (share link → swipe deck → code exchange → match reveal). Match sessions
  are encoded as base64url JSON in the URL hash; swipe results are a bitmask
  rendered as a 4-character checksummed code.

Every reveal screen links out to recent Instagram reels, TikTok visits,
Google Maps, Resy search, and a Beli lookup for the pick.

## Beli

Beli doesn't expose a public API yet, so friend overlays are stubbed: every
pick includes a "Find on Beli" lookup link, and the profile page has a
link-Beli toggle ready for a real integration when the API lands.
