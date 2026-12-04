# TUFA · Drop 01 · Pink City

A made-up streetwear label from Yerevan, named after the pink tuff stone the city is built from. Drop 01 is a full drop built end to end: brand, product photos, lookbook, a live drop page with checkout, and a Telegram Mini App with order tracking.

Designed and built by **Numinae Studio**. Hub: [numinae.github.io](https://numinae.github.io) · Telegram: [@NuminaeStudio](https://t.me/NuminaeStudio)

![The TUFA drop page during a live drop, next to the Telegram Mini App: a product with stock per size, and order tracking](docs/preview.webp)

**TUFA is not a real brand. Nothing here is for sale, and nothing is ever charged, sent or shipped.**

## Try it

| | |
|---|---|
| Drop page | https://numinae.github.io/tufa-drop/ |
| Telegram Mini App | [@TufaDropBot](https://t.me/TufaDropBot?startapp) (menu button "Shop the drop") |
| Mini App in a browser | https://numinae.github.io/tufa-drop/miniapp/?demo |
| Jump to a drop state | add `?state=before`, `?state=live` or `?state=sold` to the drop page |
| Early-access code | `PINKCITY` (the page shows it) |

## What's in it

**The drop**
- A weekly drop: countdown to Friday 20:00 Yerevan time, two hours live, then sold out until Saturday 20:00, then the next countdown. The page never shows a dead clock.
- A demo switch (Before · Live · Sold out) so anyone can see all three states at any time.
- Stock per size that sells down at its own pace while the drop is live, with "Low: 4 left" and "Last one" labels and a units-left counter in the hero.
- Sold-out sizes open a waitlist right under the size. Before 20:00, checkout is locked unless you enter the early-access code.

**Shopping**
- Product view: a side panel on wide screens, a full page on phones. Photos (product shot plus lookbook crops), size tiles with stock, a size guide in cm, fabric, care, and "complete the look". Every product has its own address, e.g. `#p/basalt-hoodie`.
- Checkout inside the bag: details, delivery (Yerevan courier, pickup, worldwide), then a press-and-hold demo payment. No card fields anywhere.
- Order confirmation as a TUFA receipt, with a preview of the email receipt (marked as not sent). The bag and the last orders are kept on the device.

**Lookbook**
- A full-screen viewer with the photo next to the pieces worn in it. Dots on each piece open a small card, then the product. Swipe or use the arrow keys. Each look has its own address, e.g. `#look/2`.

**Telegram Mini App** (`miniapp/`)
- Same drop, stock, early access and waitlist as the drop page, from one shared file.
- Checkout with Telegram's Main Button, Back button and haptics, ending in a TUFA demo payment sheet marked DEMO.
- Order tracking: Paid → Packed → Out for delivery (or Ready for pickup / Shipped) → Delivered, timed off the drop clock, with a "Demo: next stage" button. Orders, early access and the waitlist are saved in Telegram's cloud storage for the bot.
- Deep links: `t.me/TufaDropBot?startapp=orders`, `?startapp=p_basalt` (a product), `?startapp=o_<order number>`.
- Outside Telegram it draws its own header and Main Button so the whole flow can be shown in a browser.

**Small things:** a tab icon, a home-screen icon, a 404 page ("Wrong stairs"), and a footer with the studio's links.

## How it's built

Plain HTML, CSS and JavaScript. No framework, no build step, no server.

```
index.html            drop page
miniapp/index.html    Telegram Mini App
shared/drop-core.js   products, drop clock, stock, early access, saved orders, pic() for photos
404.html              page for any missing address
favicon.svg           tab icon
img/                  original photos (10 JPGs, made with Flux 2)
img/web/              lighter WebP copies, 640 and 1024 px wide, plus the PNG icons
docs/preview.webp     the picture at the top of this file
```

- **Photos:** the originals in `img/` are never changed. Pages load the WebP copies through `pic()`, which lets each image take the 640 or 1024 px copy for the size it is shown at.
- **The bot** has no backend. BotFather points its menu button and Main Mini App at `https://numinae.github.io/tufa-drop/miniapp/`. Tapping Start gets no reply. People use the menu button or the `?startapp` link.
- **Payments** are a demo only. There is no payment provider, no invoice and no card field.
- **Publishing:** GitHub Pages builds the site from the `gh-pages` branch. Push the same commit to `main` and `gh-pages`.

Brand: colours Tuff `#D69A8A`, Tuff in shadow `#9E5A4A`, Concrete `#8E8A85`, Basalt `#151413`, Signal `#FF5B1F`, Bone `#F1ECE6`. Type: Big Shoulders Display, Instrument Sans, Martian Mono.

## Licence

Code is MIT. Names, images, films and sound are all rights reserved. See [LICENSE.md](LICENSE.md).
