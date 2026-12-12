# SMOKE & BUN: Restaurant Website (Portfolio Demo)

A responsive website for **SMOKE & BUN**, a fictional burger and grill restaurant in Cairo, Egypt.
It is built with plain HTML, CSS and JavaScript, with no frameworks and no build step.

> **Demo website.** The restaurant, address, phone number, reviews and prices are fictional.
> No orders, payments or reservations are processed, and no data leaves the browser.

## Features

- Full-screen hero with a slow zoom, floating embers, animated stats and a live "Open now / Closed" badge
- Sticky header that turns solid on scroll, highlights the current section, and opens a full-screen menu on mobile
- Menu with tabs for **Burgers, Grilled Food, Sides and Drinks** (23 items, prices in EGP)
- Cart drawer with add, remove and quantity controls, 12% service, 14% VAT and a delivery fee (free over EGP 750). The cart is saved in `localStorage`
- Simulated 3-step checkout: delivery or pickup, cash or card on delivery, review, then a confirmation with an order number
- Table reservations: date (today to 60 days ahead), times built from the opening hours, a guest stepper and validation
- Contact cards, an embedded map, and a contact form with validation
- WhatsApp chat widget using a placeholder number (demo mode)
- Footer with social links, a newsletter form and a clear **DEMO WEBSITE** notice
- Accessibility: keyboard support, Escape closes overlays, ARIA labels, a skip link and `prefers-reduced-motion` support

## Project structure

```
my-second-website/
├── index.html              Page markup and the inline SVG icon sprite
├── css/
│   └── styles.css          All styles (design tokens at the top, responsive rules at the end)
├── js/
│   ├── data.js             Menu items, categories, opening hours and settings: edit this to rebrand
│   ├── utils.js            DOM helpers, price formatting, toasts, modals, validation
│   ├── cart.js             Cart state, localStorage and the drawer
│   ├── checkout.js         Simulated checkout flow
│   ├── forms.js            Reservation, contact and newsletter forms
│   └── main.js             Menu rendering, navigation, animations, WhatsApp widget, start-up
└── assets/
    ├── favicon.svg
    └── images/             Hero and interior photos
        └── menu/           One photo per menu item
```

## Preview locally

**Option 1: just open it.** Double-click `index.html`. Everything works straight from the file.

**Option 2: VS Code Live Server (recommended while editing).**
Install the "Live Server" extension, right-click `index.html`, and choose **Open with Live Server**.
The page reloads automatically when you save.

**Option 3: any static server.** For example, with Node installed:

```
npx serve .
```

Then open the address it prints.

## Customising for a real client

| What | Where |
|---|---|
| Menu items, prices, photos, tags | `MENU_ITEMS` in `js/data.js` |
| Delivery fee, service charge, VAT, free-delivery threshold | `SITE_CONFIG` in `js/data.js` |
| Opening hours (badge, reservation times) | `OPENING_HOURS` in `js/data.js`, and the hours list in `index.html` |
| WhatsApp number | `SITE_CONFIG.whatsappNumber`: digits in international format; the button then opens a real chat |
| Colours and fonts | CSS variables at the top of `css/styles.css` |

For a live site you would also connect the reservation, contact and checkout forms to a backend or a form service, and remove the demo notices.

## Credits

Food and interior photos are from [Unsplash](https://unsplash.com) (free to use under the Unsplash License).
Fonts: Bebas Neue and Inter from Google Fonts.
