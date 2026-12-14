# ZipTap

An Expo/React Native demo of shopping with a camera scanner, a shared cart, simulated checkout, and staff receipt lookup. **Never enter real credentials or use a demo receipt as proof of payment.** Demo rewards have no cash value.

## Run locally

Use Node 20.19+ and install the Expo SDK 54 dependencies with `npm ci`. Run `npx expo start`, then open the app on an Android or iOS device using an SDK-compatible Expo client or development build. An EAS build requires your own linked project; the project ID in `app.json` is a placeholder.

## Demo flow

1. Open **Shopper demo**. Choose a product from Scan or use a test barcode below.
2. Optionally create a shared cart on one device and join with the six-character code on the other. Only the host's UI permits checkout. Checkout records the demo receipt and closes the group in a single database transaction.
3. Choose **Demo UPI**, **Demo card**, or **Demo cash**. No payment is taken. Canceling the cash preview does not create an order or clear the cart. Digital demo receipts are marked **Simulated**; cash receipts are marked **Demo pending**.
4. Open **Staff demo** to see receipts saved on this device. Use the receipt ID for local lookup. For a shared receipt you can scan its demo QR or enter both the receipt ID and shared-cart code from a second device with database access.
5. Receipts, history, and demo rewards are stored locally on the checkout device. Local-only receipts aren't available to another phone. The app no longer takes passwords or sends OTPs; it clears obsolete session data and strips legacy local password fields.

### Barcode test data

The catalog includes ten checksum-valid EAN-13 numbers for demo use. They do not represent retail product registrations. Generate EAN-13 labels using the values in `src/data/products.js` and point the camera at a printed label or another screen. Arbitrary store barcodes won't match this sample catalog.

## Checks

```sh
node --test tests/demo-checkout.test.mjs
npx expo export --platform android
```

## Before any real use

This is not a production point-of-sale system. The shared demo relies on the Firebase project already referenced by the repository. A working connection and appropriate rules are required; this change does not deploy or loosen live rules. Keep shared data to demo products only. Host controls and staff roles in this demo are not server-side authorization. Production would require verified accounts, authorized database rules, server-calculated orders and totals, a payment provider with server confirmation, and signed expiring exit passes.
