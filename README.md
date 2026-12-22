# Glotonito Sourdough website

A small site in English and Thai, served by GitHub Pages. There's no build step: edit a file, push to `main`, and the site updates.

| File | What it is |
| --- | --- |
| `index.html` | Home page: hero, How it works (`#how`), menu price table (`#prices`), Bread care (`#care`), Allergies and FAQ (`#faq`), Contact (`#contact`). Old links `/#menu` jump to the menu page |
| `menu.html` | Price table, menu tabs (Sourdough, Other bread, Drinks) and the order builder |
| `this-week.html` | Pre-order dates: this round, year calendar (Monday first), rules, price table. **Edit the `THIS_WEEK` block near the bottom** to move or skip a week |
| `bread-care.html` | Bread care. Not in the top menu: it's the page the LINE rich menu links to |
| `assets/menu.js` | **The menu**: loaves, prices, allergens, photos |
| `assets/site.js` | **Settings** (LINE ID, round dates, pickup, PromptPay) and the language toggle |
| `assets/order.js` | The order builder (menu page only) |
| `assets/prices.js` | Draws the price table from `assets/menu.js` |
| `assets/styles.css` | Look and colours (Jamonito office palette) |
| `assets/loaf-line.png` | Mai's one-line loaf drawing |
| `assets/photos/` | Real loaf photos, square, about 900 px |

The top menu (Home, Menu, Pre-order dates) is the same on every page. To add a page, copy one page, change its `<title>`, the `data-title-*`/`data-desc-*` on `<html>`, its canonical/og:url, and add it to the header menu on every page and to `sitemap.xml`.

## Change the menu

Open `assets/menu.js`. Each loaf is one block:

```js
{ id: 'sesame', onMenu: true,
  name:  { en: 'Sesame', th: 'งา' },
  blurb: { en: '…', th: '…' },
  price: { full: 310, half: 185 },
  weight:{ full: '950 g', half: '475 g' },  // dough before baking
  allergens: ['wheat', 'sesame'],
  photo: '' }                           // e.g. 'assets/photos/sesame.jpg'
```

- `half` in the code is the **Mini** loaf; customers always see "Mini".
- Big-order deal numbers are in `BIG` in the same file (5 loaves free delivery, 10 loaves 10% off, 2 Minis = 1). The wording is also in the FAQ, How to order and price notes.
- Set `onMenu: false` to hide a loaf without deleting it.
- A loaf with no photo shows a simple drawn loaf until you add one. Use real photos only.
- Allergen words live in `WORDS` at the bottom of the same file.

## Menu tabs: Sourdough, Other bread, Drinks

The menu page has three tabs. **Sourdough** holds the order builder (loaves from `assets/menu.js`). **Other bread** (`id="panel-other"`) shows Focaccia and Bagels, and **Drinks** (`id="panel-drinks"`) shows Cold brew; both say "Coming soon" for now. Edit their text in `menu.html`. Links ending in `#other` or `#drinks` open that tab (old `#focaccia` and `#bagel` links open Other bread).

## Fill in the settings

Open `assets/site.js`, `CONFIG` at the top. Anything left as `''` stays hidden.

| Setting | What it does |
| --- | --- |
| `lineId` | e.g. `'@glotonito'`. Turns on "Send order on LINE" with the order already typed. Until then the site offers Copy + Instagram DM + email. |
| `firstRound` | Dates for the first round. After that the site counts weekly: close Wednesday 20:00, bread Sunday. |
| `closeDay`, `closeHour`, `deliveryDaysAfterClose` | Change these if the weekly days move. |
| `deliveryWindow` | e.g. `{ en: 'before 12:00', th: 'ก่อนเที่ยง' }` |
| `pickup` | Pickup place, both languages |
| `phone` | Shows a phone number under Contact (tap to call) |
| `chatHours` | Shows chat hours under Contact |
| `promptPayName`, `promptPayQr` | Shows the PromptPay name and QR in the FAQ answer “How do I pay?” |

## Logo

The header uses a text wordmark. To use the hand-drawn logo, put it at `assets/logo.png` (or `.svg`) and swap the `.brand` text in `index.html` for an `<img>`.

## Editing text

Every piece of text appears twice in each page, side by side. Change both:

```html
<span lang="en">Sunday</span><span lang="th">วันอาทิตย์</span>
```

## Publishing

GitHub: **Settings → Pages → Deploy from a branch → `main` / `(root)`**.

Visitors see Thai if their browser is Thai, otherwise English, and their choice is remembered. `?lang=th` or `?lang=en` links straight to one language.

## Google and search

- The site lives at https://glotonitosourdough.github.io/Glotonito-webpage/ (GitHub Pages, from the `main` branch).
- `menu.html` holds a copy of the menu inside `#menu-list` so Google and other search tools can read the loaf names and prices without running JavaScript. In a browser, `assets/order.js` redraws it from `assets/menu.js`. After you change the menu, update that copy too (or ask Claude to).
- `sitemap.xml` lists the page. Submit it once in Google Search Console (URL-prefix property for the address above).
- The page head has the bakery's details for Google (the `application/ld+json` block).
- If you move to your own domain, change the address in four places: the `canonical` and `og:url`/`og:image` lines and the `ld+json` block in `index.html`, and `sitemap.xml`. Also update the website on the Google Business Profile.
