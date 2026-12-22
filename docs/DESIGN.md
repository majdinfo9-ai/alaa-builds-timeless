# الباب: design plan

The logo is an open door and the site is the building behind it. The visitor arrives, walks in, moves through the rooms, and meets the same door again at the end. That second door opens onto the brief that becomes a WhatsApp message.

## Rules in code

- One slope: `SLOPE` in `src/scene/geometry.ts`. Slab tops, wipes, light shafts, masks and button cuts all use it.
- Four curves and one beat (600 ms), shared by canvas, CSS and Framer Motion.
- Every scene is `draw(ctx, viewport, progress, time)`, a pure function. The same progress always gives the same picture, forwards or backwards.
- Canvas is decoration (`aria-hidden`). Every word, link and control is HTML.
- `html.motion` is set by a tiny inline script, only when JavaScript runs and the visitor accepts motion. Without it the page is a stack of finished compositions. Reduced motion and no JavaScript therefore share one designed version.

## The page

| # | Section | Pinned | How it moves | Hands over by |
|---|---|---|---|---|
| 0 | الباب | yes | Plays once, 3.2 s. SVG and CSS, so it starts with the first paint | The finished logo is the first frame of the scroll scene |
| 1 | العتبة | same pin | Camera goes through the doorway, rooms arrive right to left | The rooms shrink and stand up |
| 2 | الأفق | same pin | City rises, `h1` lands in the sky, photo buildings open | Street and next section are both paper |
| 3 | من نحن | no | Still. Headline lines rise once | Stillness |
| 4 | الحرفتان | yes | Two photo walls close into the two halves of the logo; photos change inside | Paper is cut at 30° by the concrete |
| 5 | مواد | no | Light crosses four walls with scroll: concrete, walnut, steel, stone | The last wall is cut at 30° |
| 6 | الأعمال | no | Tilted drifting wall straightens into a grid you can browse | Paper |
| 7 | أربع مراحل | yes | Survey, drawing, floors, lights. The van leaves at handover | Evening indigo becomes the type band |
| 8 | الفريق، ثقة | no | Weight ripple in the band, then type only | Paper |
| 9 | إنستجرام | no | Plays once in view, about 4 s: tiles flip, one becomes the avatar | White card leaves, wall goes dark |
| 10 | الباب مرة أخرى | no | Door opens with scroll, leaf becomes the right half of the logo | The pool of light on the floor is the contact form |

Pins: the opening, the two crafts, the building site. Their scroll distance is about a quarter of the page, and less on phones.

## Phone first

Two rooms instead of four, five buildings instead of ten, tower above and text below. The header keeps a WhatsApp button at all times, so the job (see work, write to us) never depends on reaching the end.

## Other pages

- **Services** open with one half of the logo as a window onto that service, on that service's material.
- **Projects** is the full archive: filter in the URL, one viewer, arrow keys and swipe.
- **Links** stays a light standalone card, same links.
- **404 and errors** are a closed door with a line of light.
- **Page change** is a 30° wipe of 600 ms with the View Transitions API. Browsers without it change page at once.

## Photos

`public/images/<folder>` is still the only thing the owner touches. The build finds every image, drops exact duplicates, grades each category and writes AVIF and WebP at several widths. `src/content/photo-notes.json` is optional: it holds alt text and which photos lead.
