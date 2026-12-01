# Daily Table site architecture

This describes the current demo site. The menu and cart run entirely in the browser; there is no ordering API, database, delivery dispatch, or payment service connected.

```mermaid
flowchart LR
  customer[Customer] --> page[Responsive ordering page]
  page --> ui[Bootstrap layout, navigation and modals]
  page --> app[app.js]
  app --> menu[Static dish catalogue]
  app --> filters[Category filters and search]
  app --> details[Dish detail modal]
  details --> cart[In-memory cart]
  filters --> menu
  cart --> drawer[Cart drawer and INR totals]
  drawer --> checkout[Sample checkout form]
  checkout --> confirmation[Demo confirmation]
  assets[Bootstrap CDN, Google Fonts and Unsplash images] -.-> page
```

## Files

- `index.html` — page structure, Bootstrap components, cart drawer and dialogs.
- `styles.css` — site styling and responsive breakpoints.
- `app.js` — static dish data, filtering, dish details, cart state, and sample checkout.

## Data flow

1. The page loads the static menu from `app.js` and renders dish cards.
2. Search and category selection filter that in-memory menu.
3. Selecting a dish opens its detail modal; adding it updates the in-memory cart.
4. The cart drawer calculates the subtotal in INR.
5. Checkout displays a demo confirmation. It does not save or transmit an order.

External assets (Bootstrap, Google Fonts, and Unsplash photos) require an internet connection. Replace those dependencies and connect a backend before accepting real orders.

