# Clearline Mobile Detailing (demo)

Demo site for Booked Solid's website offer. Clearline is a sample shop; names, prices and photos are placeholders.

Plain static site: `index.html`, `site.css`, `tokens.css`, `base.css`, `site.js`, images in `img/`.

## Cloudflare Pages settings
- Framework preset: None
- Build command: leave empty
- Build output directory: `/`

## Hero photos
The scroll-wash hero uses `img/car-clean.jpg` and `img/car-dirty.jpg` (same car, same angle, 1600 x 1000). If only the clean photo exists, the page fakes the dirt with a filter.

## Booking form
Preview mode: the form validates and shows the confirmation but sends nothing (see `site.js`). At delivery it posts to the shop's booking tool, Cal.com or a Google Calendar appointment page.
