# A&Z Girls Fashion — mobile app

The A&Z Girls Fashion store as a mobile app: the same products, prices, stock, shipping fees and orders as the website on [azs.business](https://azs.business), because both read the same public storefront API. Nothing is duplicated in the app: no second database, no separate prices.

## What it covers

| Screen | What it does |
| --- | --- |
| Home | Brand hero, new arrivals, our picks |
| Products | Search, category chips, sort (newest / price), size and colour filters |
| Product | Photo gallery with thumbnails and tap-to-zoom, size and colour, live stock, add to cart |
| Cart | Quantities, remove, subtotal, saved on the device |
| Checkout | Name, mobile, governorate (fee and free-shipping threshold come from the store), address, notes, cash on delivery |
| Order confirmation | Order number, total, payment method |
| Track order | Order number + mobile, the same four statuses the dashboard moves an order through |
| Contact | WhatsApp, call, email, social links, from the store settings |
| Pages | FAQ, privacy, terms, returns, shipping — read from the dashboard, with the bundled copy as a fallback |

Arabic and English with a mirrored layout, dark and light themes, black and gold brand identity, Cairo font.

## Stack

- React Native with Expo (SDK 58), TypeScript, expo-router.
- No backend code here. The app talks to `https://azs.business/api/storefront/*` (store info, categories, products, pages, order create, order track).
- Cart, language and theme are stored on the device.

## Run it

```bash
npm install
npm start          # Expo dev server, then press a / i / w
npm run typecheck  # tsc --noEmit
```

To point the app at another backend (a staging copy, or a local mock):

```bash
EXPO_PUBLIC_API_URL=http://127.0.0.1:8099 npm start
```

The default is `https://azs.business`.

## Build

```bash
npx eas build -p android --profile preview   # APK for testing
npx eas build -p android --profile production
npx eas build -p ios --profile production
```

`com.emaxsolution.azgirls` is the Android package and the iOS bundle identifier; both can be changed before the first store upload.

## Payments

Cash on delivery today, the same as the website. Card payment is shown as coming soon until the store turns it on in the dashboard and the app adds the hosted payment page in a WebView.
