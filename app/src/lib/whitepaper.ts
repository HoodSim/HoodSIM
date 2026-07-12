import type { LegalDoc } from "@/lib/legal";

/**
 * HoodSIM whitepaper v1 (2026-07-11). Reuses the LegalDoc structure so it
 * renders through LegalArticle with scroll-reveal animation. Guardrails:
 * §2 marketing rules (anonymous = we don't ask who you are; never
 * untraceable/lawless), §10 token rules (utility/discounts only, never
 * yield or profit language), fulfillment partner never named.
 */
export const whitepaperDoc: LegalDoc = {
  title: "HoodSIM Whitepaper",
  metaTitle: "Whitepaper — HoodSIM",
  updated: "July 2026 · v1.0",
  intro:
    "HoodSIM is an anonymous global eSIM store on Robinhood Chain. A traveler connects a wallet, picks a data plan for any country, pays in any token in a single transaction, and receives an eSIM QR code seconds later. No KYC, no account, no email, no name — the wallet signature is the account. This paper describes the product, the payment architecture, the privacy model, and the $SIM token.",
  sections: [
    {
      heading: "The Problem",
      paragraphs: [
        "Getting mobile data anywhere in the world usually means an account, an email address, a payment card on file, and often an identity check — for a product that is, at its core, a prepaid voucher for bytes. Travel eSIMs made connectivity instant; the identity overhead stayed.",
        "Meanwhile, millions of people hold value in wallets that can settle payment in seconds without revealing who they are. The infrastructure for identity-free commerce exists. Almost nothing consumer-grade is built on it.",
      ],
    },
    {
      heading: "The Product",
      paragraphs: [
        "HoodSIM sells prepaid travel eSIM data plans for 190+ countries and regions, paid for on Robinhood Chain. The experience is five steps:",
      ],
      bullets: [
        "Pick a plan — country, region, or global; data amount; duration",
        "Device check — a hard gate before checkout, because eSIMs are non-refundable once provisioned",
        "Pay with any token — one transaction; routing to the settlement asset happens inside it",
        "Get the QR — activation appears in-app seconds after payment confirms, with one-tap install and manual SM-DP+ fallback",
        "Orders live on the wallet — a wallet signature (SIWE) is the only credential that unlocks an order page",
      ],
    },
    {
      heading: "Why Robinhood Chain",
      paragraphs: [
        "Robinhood Chain is an Arbitrum-stack Ethereum L2 with ETH gas, ~100ms blocks, first-class ERC-4337 account abstraction, and millions of active users — and, at launch, effectively zero consumer utility applications. HoodSIM is built to be the first thing those users can spend their wallets on in the physical world.",
        "Live infrastructure HoodSIM builds on: 0x for any-token swap routing (live on Robinhood Chain since day one), Uniswap for liquidity, and Alchemy for infrastructure. Gas sponsorship via paymaster is planned so first-time users never need to think about gas.",
      ],
    },
    {
      heading: "Payment Architecture",
      paragraphs: [
        "Quotes are priced in USD and locked for five minutes. At checkout, whatever token the buyer holds is routed to the settlement stablecoin and delivered to the HoodSIMPayments contract in the same transaction; slippage lives entirely on the swap leg, never on the settlement leg. The contract accepts exactly one payment per order id, emits OrderPaid, and the backend fulfills against that event.",
        "The failure path is a product feature: if fulfillment fails after payment, the contract refunds the exact recorded amount to the original paying wallet — single-shot, backend-triggered, and deliberately operational even while payments are paused. The refund path is verified by an on-chain test suite and is already live on Robinhood Chain testnet.",
        "The contract is intentionally boring: no proxy, no upgradability, no on-chain price logic. Two-step ownership sits with a team multisig; a constrained operator key can only trigger refunds.",
      ],
    },
    {
      heading: "Privacy Model",
      paragraphs: [
        "Anonymous means we do not ask who you are. It does not mean untraceable: blockchains are public, and wallet activity is visible to anyone. HoodSIM's contribution is holding nothing that links a wallet to a person.",
        "What the system stores per order: the paying wallet address, an order id, the plan purchased, and its status. What it never collects: names, emails, phone numbers, identity documents, payment cards, IP logs, cookies, or third-party analytics. If a feature appears to require personal data, the feature is redesigned.",
      ],
    },
    {
      heading: "Fulfillment",
      paragraphs: [
        "Plans are provisioned and delivered by a licensed fulfillment partner — the merchant of record holding the telecom and wholesale agreements. HoodSIM is the interface, the on-chain payment layer, and the brand. Revenue is a markup inside the quote, on top of partner pricing.",
      ],
    },
    {
      heading: "The $SIM Token",
      paragraphs: [
        "$SIM is HoodSIM's utility token on Robinhood Chain, designed for people who actually use the network. Its contract address will be announced on @hoodsimcc first — any other address is a fake.",
        "Utility:",
      ],
      bullets: [
        "Pay in $SIM — checkout priced lower when settled in $SIM",
        "Cashback — a cut of every purchase returned in $SIM",
        "Staking tiers — free monthly data drops for stakers",
        "Buyback & burn — a share of plan margin buys $SIM back and burns it",
      ],
    },
    {
      heading: "Roadmap",
      paragraphs: ["Shipping order, not promises of dates:"],
      bullets: [
        "Live: marketing site, store preview dashboard, payments contract on testnet",
        "Next: real catalog and quoting; any-token checkout on testnet end-to-end",
        "Then: full pipeline — real eSIM delivered from a testnet payment, refund drill included",
        "Mainnet soft launch: US, EU, and Global corridors first, then catalog expansion",
        "Later: mobile top-ups and gift cards through the same adapter; $SIM launch",
      ],
    },
    {
      heading: "Disclaimers",
      paragraphs: [
        "$SIM is a utility token providing access and discounts. It is not an investment, carries no profit expectation, and represents no claim on revenue or equity. Availability of plans, coverage, and speeds depends on local mobile networks and the fulfillment partner. Nothing in this document is financial, legal, or tax advice.",
        "HoodSIM is an independent project built on Robinhood Chain. Not affiliated with, endorsed by, or sponsored by Robinhood Markets, Inc.",
      ],
    },
  ],
};
