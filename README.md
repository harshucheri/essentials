# Essentials

The things you get right once a year: which card for what, which insurance is worth buying, and why.

Live: https://harshucheri.github.io/essentials/

## What is here

- `index.html`, `styles.css`, `app.js` — a single-page app, no build step, no dependencies.
- `data/cards.json` — 29 Indian credit cards, each with fee, earn, caps, announced changes, sources, and two computed net annual values (at ₹40,000 and ₹1,50,000 of monthly spend).
- `data/guide.json` — ten "which card for what" answers, each pointing at a card id.
- `data/insurance.json` — health, term, vehicle and travel: what actually decides a claim, the pick with its trade-off, what to check before paying, and sources.

## How the card numbers are made

Same spend mix for every card: travel 15%, dining 15%, grocery 15%, online shopping 20%, utilities 8%, fuel 8%, other 19%. Rent, EMI and wallet loads earn nothing and are excluded. Annual fee is charged with 18% GST unless the spend waiver is met. Milestones are added when annual spend crosses the threshold. Points are valued at the card's own transfer or redemption route.

Net a year = rewards − fee with GST. "Pays for itself at" is the monthly spend where net crosses zero.

## Updating

1. Edit the JSON. Nothing else needs to change.
2. Change the `?v=` on `styles.css` and `app.js` in `index.html` if those files change.
3. Bump `CACHE` in `sw.js` when data changes, so phones pick it up.
4. Commit and push to `main`. Pages redeploys in about a minute.

## Standing rules

- Never invent a figure. If it cannot be verified, the page says "not verified".
- Every recommendation names its trade-off.
- Figures carry the date they were checked.
- A reference, not advice.
