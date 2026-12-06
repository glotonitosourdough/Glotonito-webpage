# Glotonito Sourdough — website

A single static page (English / Thai) served by GitHub Pages. No build step.

| File | What it is |
| --- | --- |
| `index.html` | All page content, in both languages |
| `assets/styles.css` | Styling |
| `assets/site.js` | Site settings (links, LINE ID, PromptPay) and the language toggle |

## Filling in the missing details

Open `assets/site.js` and fill in the `CONFIG` block at the top. Anything left as `''` stays hidden on the page.

| Setting | Effect when filled in |
| --- | --- |
| `orderFormUrl` | Shows the "Open the order form" button and removes the "opening soon" note |
| `lineUrl`, `lineId` | Shows the LINE order button and the LINE contact links |
| `chatHours` | Shows the chat hours row under Contact |
| `promptPayName`, `promptPayQr` | Shows the account name and QR code under Payment |

## Editing text

Every piece of text appears twice in `index.html`, side by side:

```html
<span lang="en">Saturday</span><span lang="th">วันเสาร์</span>
```

Change both when you change one. Prices are in the Menu section.

## Publishing

On GitHub: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`**.
The site then updates each time you push to `main`.

Visitors see Thai if their browser is set to Thai, otherwise English, and their choice is remembered.
Add `?lang=th` or `?lang=en` to the address to link straight to one language.
