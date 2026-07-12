/**
 * All user-facing strings live here — no strings scattered in components
 * (CLAUDE.md §9). Brand voice per §2: confident, terse, no exclamation marks.
 * Long-form legal content lives in src/lib/legal.ts.
 */

export type PlanCard = {
  slug: string;
  title: string;
  link: string;
};

export const copy = {
  brand: {
    name: "HoodSIM",
    xHandle: "@hoodsimcc",
    xUrl: "https://x.com/hoodsimcc",
    tgHandle: "@HoodSIM",
    tgUrl: "https://t.me/HoodSIM",
    githubUrl: "https://github.com/HoodSim",
    email: "team@hoodsim.cc",
  },

  meta: {
    title: "HoodSIM",
    description:
      "Global eSIMs, paid with any token on Robinhood Chain. No KYC, no signup, no email — a QR code in seconds.",
  },

  hero: {
    // §9 hero copy — use exactly.
    h1: "No name. Full bars.",
    // Split for the redaction-bar signature element (§9 design direction).
    h1Parts: { pre: "No ", redacted: "name", post: ". Full bars." },
    sub: "Global eSIMs, paid with any token on Robinhood Chain. No KYC, no signup, no email — a QR code in seconds.",
    steps: "Pay → Scan → Connected.",
    // Contract address. TODO(phase 3): replace `value` with the deployed token
    // CA when it exists (see §10 — no token page/claims in v1; this is just the
    // address string). The button copies `value`; the toast reads
    // "Contract Address {value}".
    ca: {
      label: "CA:",
      value: "TBA",
      copyAria: "Copy contract address",
      copiedPrefix: "Contract Address",
    },
  },

  header: {
    nav: [
      { label: "What you get", href: "#features" },
      { label: "How it works", href: "#how" },
      { label: "Token", href: "#token" },
      { label: "Destinations", href: "#destinations" },
      { label: "Whitepaper", href: "/whitepaper" },
    ],
    // Shown instead of the section nav on subpages (support, legal).
    subNav: [
      { label: "Home", href: "/" },
      { label: "Support", href: "/support" },
      { label: "Whitepaper", href: "/whitepaper" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
    ],
    // /app store header. History is inert for now; $SIM is greyed out
    // until the token exists.
    appNav: [
      { label: "Dashboard", kind: "dashboard" },
      { label: "History", kind: "inert" },
      { label: "$SIM", kind: "disabled" },
    ],
    cta: "Get eSIM",
    ctaHref: "/app",
  },

  wallet: {
    placeholder: "0x00000",
    modal: {
      title: "Connect a wallet",
      sub: "Robinhood Chain only — any injected EVM wallet, like MetaMask.",
      connecting: "Connecting…",
      noWallet: "No EVM wallet detected.",
      noWalletHint: "Install MetaMask (or any injected wallet), then reload.",
      error: "Connection failed or was rejected. Try again.",
    },
    menu: {
      copy: "Copy address",
      copiedToast: "Address copied",
      explorer: "View on RobinhoodScan",
      disconnect: "Disconnect",
      disconnectedToast: "Wallet disconnected",
    },
  },

  // NOTE(sorrowz 2026-07-11): no user-facing fulfillment-partner naming
  // anywhere pre-launch. Revisit for the real checkout/delivery screens —
  // the partner guidelines require disclosure there (CLAUDE.md §7).
  footer: {
    tagline: "Global data, zero identity.",
    columns: {
      product: {
        label: "Product",
        links: [
          { label: "What you get", href: "#features", section: true },
          { label: "How it works", href: "#how", section: true },
          { label: "$SIM token", href: "#token", section: true },
          { label: "Destinations", href: "#destinations", section: true },
          { label: "Open app", href: "/app", section: false },
        ],
      },
      company: {
        label: "Support & legal",
        links: [
          { label: "Support", href: "/support", section: false },
          { label: "FAQ", href: "/support#faq", section: false },
          { label: "Whitepaper", href: "/whitepaper", section: false },
          { label: "Terms of Service", href: "/terms", section: false },
          { label: "Privacy Policy", href: "/privacy", section: false },
        ],
      },
    },
    copyright: "© 2026 HoodSIM. All rights reserved.",
    // §2 mandatory string — ships in the footer of every page. Non-negotiable.
    independence:
      "HoodSIM is an independent project built on Robinhood Chain. Not affiliated with, endorsed by, or sponsored by Robinhood Markets, Inc.",
  },

  // Section 1 — value props (adapted from tailark features-5).
  features: {
    eyebrow: "Why HoodSIM",
    title: "Global data, zero identity.",
    sub: "Getting online abroad usually means an account, an email, a card on file, and an ID check. We deleted all of it. Connect a wallet, pick a plan, scan a QR.",
    items: [
      { icon: "fingerprint", text: "No KYC, no signup, no email" },
      { icon: "wallet", text: "Pay with any token on Robinhood Chain" },
      { icon: "qr", text: "eSIM QR in seconds — one-tap install" },
      { icon: "globe", text: "190+ countries and regions" },
    ],
  },

  // Section 2 — how it works (adapted from tailark features-10 bento).
  bento: {
    eyebrow: "How it works",
    title: "Three steps. Nothing they can ask for.",
    cards: {
      plan: {
        icon: "map",
        kicker: "Pick a plan",
        title: "Any country, any duration — priced in USD, paid in crypto.",
        mapCaption: "190+ regions",
        mapAlt: "Earth at night — city lights across the globe",
      },
      pay: {
        icon: "coins",
        kicker: "Pay your way",
        title: "Any token, one transaction. 0x routes it to settlement; the quote is locked five minutes.",
      },
      privacy: {
        title: "Delivered to your wallet. Not your inbox.",
        // Rendered as excluded/struck chips: the PII we never collect.
        excluded: ["Name", "Email", "ID", "Card"],
        caption: "We store your wallet, your order, and its status. Nothing else.",
      },
    },
  },

  // Token section (§10 override 2026-07-11: sorrowz ships $SIM on the
  // landing page pre-launch). GUARDRAIL: utility/discount framing ONLY —
  // never yield, never profit-sharing language, disclaimer always shipped.
  token: {
    ticker: "$SIM",
    eyebrow: "$SIM",
    title: "Hold $SIM. Pay less.",
    sub: "The HoodSIM utility token — for people who actually use the network. Live with the store.",
    chainLine: "HoodSIM utility token · Robinhood Chain",
    benefits: [
      {
        icon: "percent",
        title: "Pay in $SIM",
        body: "Check out with $SIM and every plan costs less.",
      },
      {
        icon: "cashback",
        title: "Cashback",
        body: "A cut of every purchase comes back to you in $SIM.",
      },
      {
        icon: "stake",
        title: "Stake for data",
        body: "Staking tiers unlock free monthly data drops.",
      },
      {
        icon: "burn",
        title: "Buyback & burn",
        body: "A share of plan margin buys $SIM back and burns it.",
      },
    ],
    antiFake: "Announced on @hoodsimcc first. Anything else is a fake.",
    disclaimer: "Utility token — access and discounts, not an investment.",
  },

  // Section 3 — destinations carousel (adapted from Aceternity apple-cards).
  destinations: {
    eyebrow: "Where you'll connect",
    title: "Land, scan, you're online.",
    // TODO(M2): teaser plans only — wire to the real /plans/[region] catalog.
    cta: "Browse plans",
    modal: {
      productSuffix: "eSIM",
      pitch:
        "Priced in USD, paid with any token on Robinhood Chain. No KYC, no signup, no email — your QR lands in-app seconds after payment confirms.",
      checkoutNote: "Checkout opens at launch.",
    },
    cards: [
      { slug: "japan", region: "Japan", city: "Tokyo", plan: "10 GB · 15 days", src: "/destinations/tokyo.jpg" },
      { slug: "europe", region: "Europe", city: "Paris", plan: "20 GB · 30 days", src: "/destinations/paris.jpg" },
      { slug: "united-states", region: "United States", city: "New York", plan: "10 GB · 30 days", src: "/destinations/new-york.jpg" },
      { slug: "thailand", region: "Thailand", city: "Bangkok", plan: "15 GB · 15 days", src: "/destinations/bangkok.jpg" },
      { slug: "uae", region: "UAE", city: "Dubai", plan: "5 GB · 15 days", src: "/destinations/dubai.jpg" },
      { slug: "global", region: "Global", city: "Anywhere", plan: "20 GB · 30 days", src: "/destinations/global.jpg" },
    ],
  },

  support: {
    metaTitle: "Support — HoodSIM",
    eyebrow: "Support",
    title: "Something not connecting.",
    sub: "Answers to the common stuff below. For everything else — one email or a Telegram message. No ticket maze, no chatbot.",
    channels: {
      email: {
        title: "Email",
        note: "Opens a ticket form. Best for order issues — we reply by email.",
      },
      telegram: {
        title: "Telegram",
        note: "Community and quick questions.",
      },
      x: {
        title: "X",
        note: "Announcements and status updates.",
      },
    },
    faqTitle: "FAQ",
  },

  // /support/ticket — simulated for now. TODO(resend): POST to a backend
  // route that relays via Resend. The reply email is user-volunteered,
  // support-scoped PII — never join it to orders (CLAUDE.md rule 3).
  ticket: {
    metaTitle: "Support ticket — HoodSIM",
    eyebrow: "Support",
    title: "Open a ticket.",
    sub: "One form, straight to the team. We reply by email.",
    fields: {
      email: { label: "Reply-to email", placeholder: "you@wherever.tld" },
      orderId: { label: "Order ID (optional)", placeholder: "HS-… or tx hash" },
      topic: {
        label: "Topic",
        options: ["Order issue", "Activation / eSIM", "Payment", "Other"],
      },
      message: {
        label: "What happened?",
        placeholder: "Keep it simple. Device model and country help.",
      },
    },
    privacyNote: "Your email is used only to reply. Never joined to orders.",
    submit: "Send ticket",
    submitting: "Sending…",
    toast: "Ticket sent",
    success: {
      title: "Ticket sent.",
      body: "We reply by email. Your reference:",
      again: "Open another",
      back: "Back to support",
    },
    mailtoAlt: "Prefer plain email?",
  },

  faq: [
    {
      q: "Is my phone eSIM-ready?",
      a: "Most phones from the last five years are. Dial *#06# — if an EID shows up, you're good. Your phone also needs to be carrier-unlocked.",
    },
    {
      q: "Why no KYC — is this legal?",
      a: "Yes. Travel eSIMs don't require end-user ID checks. Our fulfillment partner is the merchant of record and holds the telecom agreements. We simply don't ask who you are.",
    },
    {
      q: "What tokens can I pay with?",
      a: "Any token with liquidity on Robinhood Chain. One transaction — 0x routes it to the settlement stablecoin. Your quote is locked for five minutes.",
    },
    {
      q: "What if my order fails?",
      a: "Failed orders refund automatically, in stablecoin, to the wallet that paid. Provisioned eSIMs are final — that's why checkout sits behind a device check.",
    },
    {
      q: "Who's behind delivery?",
      a: "A licensed fulfillment partner — the merchant of record holding the telecom and wholesale agreements. We're the interface, the payment layer, and the brand.",
    },
    {
      q: "Are you affiliated with Robinhood?",
      a: "No. HoodSIM is an independent project built on Robinhood Chain. Not affiliated with, endorsed by, or sponsored by Robinhood Markets, Inc.",
    },
    {
      q: "When can I buy?",
      a: "Soft launch is close. The store opens with our mainnet launch — watch @hoodsimcc on X or the Telegram for the date.",
    },
  ],

  appPage: {
    metaTitle: "App — HoodSIM",
    eyebrow: "HoodSIM // Store",
    title: "The store, before the store.",
    sub: "Full checkout preview. Wallet connect and live pricing land with the mainnet launch.",
    previewBadge: "Preview",
    steps: {
      plan: "01 · Pick a plan",
      device: "02 · Device check",
      pay: "03 · Pay",
    },
    search: "Search destinations",
    perMonth: "sample price",
    device: {
      title: "Is your phone eSIM-ready?",
      body: "Dial *#06# — if an EID shows up, you're good. Your phone must also be carrier-unlocked.",
      confirm: "My device supports eSIM and is carrier-unlocked",
      warning: "Provisioned eSIMs are final. This gate exists for a reason.",
    },
    payWith: "Pay with",
    quote: {
      lock: "Lock quote",
      locked: "Quote locked",
      note: "Sample pricing until the live catalog lands.",
      expired: "Quote expired — lock again.",
    },
    payCta: "Pay",
    payPreviewNote: "Preview — no transaction is sent.",
    timeline: ["Created", "Paid", "Fulfilling", "Delivered"],
    delivered: {
      title: "Scan to install.",
      demoNote: "Demo QR — real activations at launch.",
      manualLabel: "Manual install",
      ios: "One-tap install · iOS",
      android: "One-tap install · Android",
      atLaunch: "at launch",
      newOrder: "New order",
    },
  },

  legal: {
    eyebrow: "Legal",
    updatedPrefix: "Last updated:",
  },

  // TODO(M2): SAMPLE store data — replace with the real marked-up catalog
  // once /catalog is live. Prices are illustrative placeholders only.
  storePlans: [
    { slug: "united-states", region: "United States", data: "10 GB", days: 30, priceUsd: 18.99 },
    { slug: "europe", region: "Europe", data: "20 GB", days: 30, priceUsd: 24.99 },
    { slug: "global", region: "Global", data: "20 GB", days: 30, priceUsd: 34.99 },
    { slug: "japan", region: "Japan", data: "10 GB", days: 15, priceUsd: 14.99 },
    { slug: "united-kingdom", region: "United Kingdom", data: "10 GB", days: 30, priceUsd: 15.99 },
    { slug: "turkiye", region: "Türkiye", data: "10 GB", days: 30, priceUsd: 12.99 },
    { slug: "thailand", region: "Thailand", data: "15 GB", days: 15, priceUsd: 11.99 },
    { slug: "uae", region: "UAE", data: "5 GB", days: 15, priceUsd: 13.99 },
    { slug: "mexico", region: "Mexico", data: "5 GB", days: 15, priceUsd: 9.99 },
    { slug: "brazil", region: "Brazil", data: "10 GB", days: 30, priceUsd: 16.99 },
    { slug: "south-korea", region: "South Korea", data: "10 GB", days: 15, priceUsd: 14.99 },
    { slug: "indonesia", region: "Indonesia", data: "10 GB", days: 30, priceUsd: 12.99 },
    { slug: "vietnam", region: "Vietnam", data: "5 GB", days: 15, priceUsd: 8.99 },
    { slug: "india", region: "India", data: "10 GB", days: 30, priceUsd: 10.99 },
    { slug: "argentina", region: "Argentina", data: "5 GB", days: 15, priceUsd: 9.99 },
  ],

  // TODO(M2): placeholder cards only — replace with the real CryptoRefills
  // catalog (marked-up) once /catalog is live. Links go nowhere until
  // /plans/[region] exists.
  planCards: [
    { slug: "united-states", title: "United States · 10 GB · 30 days", link: "#" },
    { slug: "europe", title: "Europe · 20 GB · 30 days", link: "#" },
    { slug: "global", title: "Global · 20 GB · 30 days", link: "#" },
    { slug: "japan", title: "Japan · 10 GB · 15 days", link: "#" },
    { slug: "united-kingdom", title: "United Kingdom · 10 GB · 30 days", link: "#" },
    { slug: "turkiye", title: "Türkiye · 10 GB · 30 days", link: "#" },
    { slug: "thailand", title: "Thailand · 15 GB · 15 days", link: "#" },
    { slug: "uae", title: "UAE · 5 GB · 15 days", link: "#" },
    { slug: "mexico", title: "Mexico · 5 GB · 15 days", link: "#" },
    { slug: "brazil", title: "Brazil · 10 GB · 30 days", link: "#" },
    { slug: "south-korea", title: "South Korea · 10 GB · 15 days", link: "#" },
    { slug: "indonesia", title: "Indonesia · 10 GB · 30 days", link: "#" },
    { slug: "vietnam", title: "Vietnam · 5 GB · 15 days", link: "#" },
    { slug: "india", title: "India · 10 GB · 30 days", link: "#" },
    { slug: "argentina", title: "Argentina · 5 GB · 15 days", link: "#" },
  ] satisfies PlanCard[],
} as const;
