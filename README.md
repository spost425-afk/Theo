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
- **A hype reel.** Every pick opens with a stories-style reel of its top
  dishes, plus one-tap links to recent Instagram reels and TikTok visits so
  you can get excited before you commit. Map and Beli lookup links included.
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

## Running it

No build step, no dependencies. It's a static site:

```bash
# any static server works
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just open `index.html` in a browser. Deploys as-is to GitHub Pages,
Netlify, or Vercel.

## How the brain works

- `js/data.js` — the knowledge base. Every restaurant is tagged across
  cuisine, area, price, vibe, noise, occasions, category (classic / trendy /
  new / hidden-gem / casual / splurge), booking difficulty, and signature
  dishes. `TASTE_BRIDGES` encodes curated "connective tissue" between
  restaurants (handmade-pasta, old-new-york, scene-and-be-seen…) that powers
  the "similar to a place you loved" explanations.
- `js/engine.js` — the decision engine. Scores every candidate against
  tonight's inputs plus a learned per-token weight profile
  (`vibe:sceney`, `cuisine:thai`, `noise:loud`, …) stored in `localStorage`.
  Dislike feedback is dimensional: it only penalizes the tokens for the
  dimensions you flagged. Standout restaurants absorb only 40% of a learned
  aversion. Repeat recommendations decay so Theo doesn't nag.
- `js/app.js` — the UI. Vanilla JS, four screens: decide → thinking →
  reveal (with the dish reel) → feedback, plus the taste-profile page.

## Beli

Beli doesn't expose a public API yet, so friend overlays are stubbed: every
pick includes a "Find on Beli" lookup link, and the profile page has a
link-Beli toggle ready for a real integration when the API lands.
