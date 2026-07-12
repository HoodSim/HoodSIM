# How it works

Five steps, no identity anywhere in the flow.

## 1 · Pick a plan
Browse by country, region, or global. Choose a data amount and a duration. The catalog is served by the backend, marked up over partner pricing.

## 2 · Device check
A hard gate before checkout: is your phone eSIM-ready and carrier-unlocked? Dial `*#06#` — if an EID appears, you're good. This step exists because **eSIMs are non-refundable once provisioned**; it prevents the overwhelming majority of support cases.

## 3 · Pay with any token
One transaction. Whatever token you hold is routed to the settlement stablecoin via [0x](https://0x.org) and delivered to the payments contract inside the same transaction. The quote is priced in USD and **locked for five minutes**. Slippage lives on the swap leg — never on the settlement leg.

## 4 · Get the QR
Activation appears in the app seconds after payment confirms: a QR code, a one-tap install link (iOS universal link / Android LPA intent), and manual SM-DP+ parameters as a fallback.

## 5 · Orders live on the wallet
Sign-In-With-Ethereum gates each order page. It shows status, remaining data, and a top-up button that creates a new order against the same eSIM. No accounts anywhere.

## When something fails
If fulfillment fails after payment, the order **auto-refunds** in the settlement stablecoin to the paying wallet, and the UI says exactly what happened. The refund path is enforced by the payments contract and covered by its test suite.
