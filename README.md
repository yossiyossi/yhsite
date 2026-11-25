# yhsite

Static personal site for Yossi Hertzberg with a lightweight retro look and simple hyperlink-based navigation.

## Local development

This repo is set up to use `pnpm` as the package manager, but the site itself is dependency-free.

```bash
pnpm dev
```

The local dev server runs at `http://localhost:4321`.

## Build

```bash
pnpm build
```

This copies the site from `src/` into `dist/`, which is the directory to deploy.

## Cloudflare hosting

Production runs on the `yhsite` Cloudflare Worker using static assets, serving `yossi.party`, `yossihertzberg.com`, and `www.yossihertzberg.com`. Build into `dist/` before deploying. The AdSense verification update was deployed through the Cloudflare MCP on 2026-11-24.

## AdSense verification

`src/index.html` contains the account meta tag for `ca-pub-1328216753005293`; `src/ads.txt` authorizes Google for that publisher. In AdSense, use the **Meta tag** verification method for `yossi.party` and request review. Advertising scripts and ad units are not enabled. Configure privacy disclosures, applicable consent, and placements before enabling ads. The quiz at `areyoucool.yossi.party` uses the same publisher ID.

## Editing content

The main content lives in [src/index.html](/Users/yossi/git/yhsite/src/index.html) and the styling lives in [src/styles.css](/Users/yossi/git/yhsite/src/styles.css).

Project and profile URLs were not included in the initial content, so their labels are shown as plain text placeholders for now. You can convert them into links directly in the HTML whenever you have the URLs ready.
