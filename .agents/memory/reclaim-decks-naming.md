---
name: Reclaim product/deck naming map
description: Which "deck" maps to which artifact — a repeatedly-confused mapping that caused edits on the wrong target.
---

# Reclaim product / deck naming

Two separate products with easily-confused names. Getting this wrong means editing the wrong artifact.

- **"Reclaim & Return" deck** = the Expo app at `artifacts/reclaim-yourself` (yes, the dir is `reclaim-yourself` but its `app.json` name is "Reclaim & Return", slug `reclaim-and-return`). It has **44 cards** (data in `constants/cards.ts`), deployed at reclaimandreturn.com / app.reclaim-yourself.ca. Drawn cards render in `app/(tabs)/index.tsx` (home flip card) and `app/card/[id].tsx` (detail).
- **"Reclaim Yourself (oracle) deck"** = the marketing website `artifacts/reclaim-website`, specifically `site/deck.html` — a **36-image** reveal deck (cards like "Voice Unbound", "Truth Rising"). The website's own copy calls this "the Reclaim Yourself oracle deck".

**Why:** The artifact registry labels the Expo app "Reclaim Yourself", which is the opposite of its product name, and the canvas iframe shows that same misleading label. Card counts are the reliable disambiguator: 44 = Expo (Reclaim & Return), 36 = website deck.html.

**How to apply:** When a task says "Reclaim & Return deck" → the Expo app. "Reclaim Yourself deck" → the website `deck.html`. Confirm via card count / `app.json` before editing.
