---
name: Reclaim Yourself website
description: How the reclaim-yourself.ca marketing site is hosted and how the reclaim-website artifact relates to it.
---

The public marketing site reclaim-yourself.ca is a hand-built, plain HTML/CSS multi-page
site (no framework, no build step). It is served via GitHub Pages from the repo
`lynndelschuurman-create/reclaim-yourself-deck` (branch `main`, has a CNAME). That GitHub
repo is the canonical source of truth for the live site.

`artifacts/reclaim-website` is NOT the source of truth — it is a Vite static-host preview
mirror of those same files (root points at `site/`, `appType: "mpa"`, files served
verbatim). Its purpose is only to let us preview edits inside Replit.

**Rule:** Do not rebuild/redesign the site or introduce build tooling into the markup.
Only make small in-place HTML/CSS edits. When editing, mirror changes into BOTH the
artifact's `site/` copy (for preview) and a git clone of the GitHub repo (for pushing).

**Why:** The owner maintains the site by hand and wants it kept that way; pushes must land
on the GitHub Pages repo to go live.

**How to apply:** Pushing to the GitHub repo requires the user to connect GitHub via the
Replit GitHub connector (write access). Without that connection the push cannot happen —
surface it and propose the integration.

The Expo app in `artifacts/reclaim-yourself` is a separate product and is out of scope for
website work.
