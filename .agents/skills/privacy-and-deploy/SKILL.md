---
name: privacy-and-deploy
description: Blocks search indexing of personal photos and configures clean static deployment on Netlify. Trigger when setting up auth gate, meta tags, or deploy configs.
---

# Privacy & Deploy Rules

- **Block crawlers:** Include `<meta name="robots" content="noindex, nofollow, noarchive">` in `index.html` and add `public/robots.txt` containing `User-agent: *` and `Disallow: /`.
- **Passcode gate:** Validate input against a SHA-256 hash instead of storing the raw passcode in JSX. Mount the 3D gallery and fetch photo textures only after unlock succeeds.
- Keep all photos bundled locally under `public/memories/`; zero third-party CDNs, analytics, or tracking scripts.
- Add `public/_redirects` with `/* /index.html 200` for clean Netlify SPA routing, and exclude any hosting badges or watermarks from the UI.
