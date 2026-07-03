---
name: Reclaim website deck card data
description: The website deck's card text is duplicated from the mobile app; how to regenerate it.
---
The interactive deck on the marketing website (`artifacts/reclaim-website/site/deck.html`) renders each drawn card as an HTML/CSS template populated from `artifacts/reclaim-website/site/cards-data.js` (`window.RECLAIM_CARDS`, fields `n,t,m,q`).

That data is a **copy** extracted from the mobile app's source of truth, `artifacts/reclaim-yourself/constants/cards.ts` (the `CARDS` array, 44 cards).

**Why:** the website is a standalone static artifact (plain HTML served verbatim, no build transforms) and cannot import from the Expo app.

**How to apply:** if card text (title/message/prompt) changes in `cards.ts`, regenerate `cards-data.js` — read `cards.ts`, eval the `CARDS` array literal, map each to `{n:i+1, t:title, m:message, q:prompt}`, and write `window.RECLAIM_CARDS = [...]`. Do not hand-edit `cards-data.js`.
