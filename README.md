# Gedji website

One-page site for Gedji, an animation and motion design studio in Richmond, VA. It's plain HTML, CSS and JS with no build step, so Netlify serves it as-is.

## Deploy (Cursor → GitHub → Netlify)

1. Open this folder in Cursor, commit, and push to a new GitHub repo.
2. In Netlify, import the repo. Leave the build command blank and set the publish directory to `.`. `netlify.toml` already handles headers and caching.
3. After the first deploy, open **Forms** in Netlify. The contact form shows up as **project**. Add an email notification so new briefs land in your inbox.
4. Add the custom domain.

## Before launch: fill these in

| What | Where |
|---|---|
| Real domain (currently `https://gedji.com/`) | `index.html` (canonical, og:url, og:image), `robots.txt`, `sitemap.xml` |
| Business email / phone (none shown yet; the form is the only contact) | Footer in `index.html` and the JSON-LD block in the `<head>` |
| Instagram / TikTok / YouTube links (left out until the handles exist) | Footer "Studio" column |
| Netlify form notification email | Netlify dashboard → Forms |

## What's where

- `index.html`: the whole page (hero, showreel, statement, marquees, work, The Candy Shop case study, services, process, contact, footer).
- `assets/css/site.css`: all styles, including the brand-gradient scrollbar and the reduced-motion fallback.
- `assets/js/site.js`: all motion: preloader, per-section color changes, hero squash-and-stretch letters, floating characters, pinned showreel, word-by-word statement, speed-reactive marquees, horizontal work gallery, Candy Shop lineup, service hover previews, stacking process cards, contact drop-in, custom cursor, magnetic buttons, lightbox.
- `assets/vendor/`: GSAP 3.15 (ScrollTrigger, SplitText) and Lenis, self-hosted.
- `assets/video/`: web-sized clips (960px) plus poster frames. `keep-a-business-name.mp4` is the full Candy Shop video with sound.
- `404.html` and `thanks.html` (where the form lands after submit).

## Swapping work

Each work card in `index.html` is one `<article class="card">`. To swap a piece:

1. Drop a new `.mp4` and `.jpg` into `assets/video/`.
2. Change the `data-video`, `data-poster`, `<video src>` and `poster` attributes.
3. Update the title and line.

Use `card--h` for 16:9 and `card--v` for 9:16. Keep clips under about 2 MB:

```
ffmpeg -i in.mp4 -vf scale=960:-2 -an -c:v libx264 -crf 28 -preset slow -movflags +faststart out.mp4
```

## Notes

- `_work/` holds scratch files from the build and is git-ignored. Delete it whenever you like.
- Copy never mentions how pieces are produced. It sells the work and the studio.
