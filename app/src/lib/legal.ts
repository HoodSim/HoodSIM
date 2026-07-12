/**
 * Long-form legal content for /terms and /privacy. Drafted 2026-07-11 to
 * match how the product actually works (non-custodial, no PII, fulfillment
 * partner is the merchant of record). Have counsel review before mainnet.
 */

export type LegalSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type LegalDoc = {
  title: string;
  metaTitle: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
};

export const termsDoc: LegalDoc = {
  title: "Terms of Service",
  metaTitle: "Terms of Service — HoodSIM",
  updated: "July 11, 2026",
  intro:
    'These Terms of Service ("Terms") govern your access to and use of hoodsim.cc and the HoodSIM application (together, the "Service"), operated by the HoodSIM team ("HoodSIM", "we", "us"). By connecting a wallet to the Service or purchasing through it, you agree to these Terms. If you do not agree, do not use the Service.',
  sections: [
    {
      heading: "The Service",
      paragraphs: [
        "HoodSIM is a non-custodial interface for purchasing prepaid travel eSIM data plans. Payment is made in digital assets on Robinhood Chain. Plans are provisioned and delivered by our fulfillment partner, which acts as the merchant of record and holds the applicable telecom and wholesale agreements. HoodSIM provides the interface, the on-chain payment layer, and order tracking.",
        "The Service does not require an account, email address, or identity verification. Your wallet signature is your means of authenticating to your orders.",
      ],
    },
    {
      heading: "Eligibility and Acceptable Use",
      paragraphs: [
        "You must be of legal age in your jurisdiction to use the Service. You are responsible for ensuring that your use of the Service — including the purchase and use of mobile data — complies with the laws that apply to you, including telecommunications, tax, export-control, and sanctions laws.",
        "You agree not to use the Service for any unlawful purpose, to interfere with its operation, or to attempt to access systems or data not intended for you.",
      ],
    },
    {
      heading: "Orders, Pricing and Payment",
      paragraphs: [
        "Plan prices are displayed in US dollars. When you request a quote, the exact settlement amount is locked for five minutes; payment must be completed within that window or the quote expires.",
        "Payments are made on-chain and are irreversible once confirmed. You are responsible for network (gas) fees and, when paying with a token other than the settlement asset, for any swap routing outcome within the slippage tolerance you accept. Each order is identified by an order ID; the on-chain transaction is your receipt.",
      ],
    },
    {
      heading: "Delivery and Activation",
      paragraphs: [
        "Activation details (QR code, one-tap install link, and manual SM-DP+ parameters) are delivered in the app after payment confirms. Delivery is performed by our fulfillment partner as merchant of record.",
        "eSIM activation requires an eSIM-capable, carrier-unlocked device. Checking device compatibility before purchase is your responsibility — dial *#06#; if an EID is shown, your device supports eSIM. Network coverage, speed, and availability are provided by local mobile network operators and are not guaranteed by HoodSIM.",
      ],
    },
    {
      heading: "Refunds",
      paragraphs: [
        "If fulfillment fails after payment, the order is automatically refunded in the settlement stablecoin to the wallet that paid. Once an eSIM has been provisioned or delivered, the order is final and non-refundable, including for unused or partially used data allowances, incompatible devices, or coverage expectations.",
      ],
    },
    {
      heading: "Wallets and No Custody",
      paragraphs: [
        "HoodSIM never takes custody of your private keys and never holds your funds beyond the settlement flow of the payments contract. You are solely responsible for your wallet, its security, and its recovery methods. If you lose access to the wallet used for a purchase, we cannot restore your access to the associated orders.",
      ],
    },
    {
      heading: "Third-Party Services",
      paragraphs: [
        "The Service depends on third parties we do not control, including our fulfillment partner (the merchant of record responsible for provisioning and delivery), local mobile network operators, blockchain networks, wallet software, and decentralized exchange routing. We are not responsible for outages, delays, or failures of third-party systems, except that the automatic refund path in the Refunds section applies to failed fulfillment.",
      ],
    },
    {
      heading: "Intellectual Property",
      paragraphs: [
        "The HoodSIM name, brand, and the content of the Service are owned by us or our licensors. We grant you a limited, non-exclusive, non-transferable license to use the Service for its intended purpose. You may not copy, modify, or distribute the Service or its content except as permitted by law.",
      ],
    },
    {
      heading: "Disclaimers",
      paragraphs: [
        'The Service is provided "as is" and "as available", without warranties of any kind, express or implied, including merchantability, fitness for a particular purpose, and non-infringement. We do not warrant uninterrupted operation of the Service, any particular network coverage or data speed, or the continued availability of any plan.',
        "Digital assets are volatile. You bear all risks associated with holding and transacting in digital assets, including the risk of total loss of value between quote and settlement on the swap leg you choose.",
      ],
    },
    {
      heading: "Limitation of Liability",
      paragraphs: [
        "To the maximum extent permitted by law, HoodSIM's aggregate liability arising out of or relating to the Service is limited to the amount you paid for the order giving rise to the claim. We are not liable for indirect, incidental, special, consequential, or punitive damages, or for lost profits, data, or goodwill.",
      ],
    },
    {
      heading: "Indemnification",
      paragraphs: [
        "You agree to indemnify and hold HoodSIM harmless from claims, damages, and expenses (including reasonable legal fees) arising from your breach of these Terms or your misuse of the Service.",
      ],
    },
    {
      heading: "Suspension and Changes to the Service",
      paragraphs: [
        "We may suspend or modify the Service, in whole or in part, for security, legal, or operational reasons. The automatic refund path for failed orders is unaffected by any suspension.",
      ],
    },
    {
      heading: "Changes to These Terms",
      paragraphs: [
        "We may update these Terms from time to time. The date above reflects the latest revision. Continued use of the Service after an update constitutes acceptance of the revised Terms.",
      ],
    },
    {
      heading: "Governing Law and Contact",
      paragraphs: [
        "These Terms are governed by the laws of the jurisdiction in which the Service operator is established, without regard to conflict-of-laws principles. Questions about these Terms should be directed to team@hoodsim.cc; we ask that disputes be raised with us informally first.",
      ],
    },
    {
      heading: "No Affiliation",
      paragraphs: [
        "HoodSIM is an independent project built on Robinhood Chain. Not affiliated with, endorsed by, or sponsored by Robinhood Markets, Inc.",
      ],
    },
  ],
};

export const privacyDoc: LegalDoc = {
  title: "Privacy Policy",
  metaTitle: "Privacy Policy — HoodSIM",
  updated: "July 11, 2026",
  intro:
    "HoodSIM is built so that we do not need to know who you are. There is no account, no email, no name, and no identity verification anywhere in the product. This policy explains the small amount of information we do process, why, and what we deliberately never collect.",
  sections: [
    {
      heading: "Information We Process",
      paragraphs: [
        "To operate the Service we process only what an order strictly requires:",
      ],
      bullets: [
        "The wallet address you connect and pay from",
        "Order data: order ID, the plan purchased, and order status",
        "On-chain transaction data related to your payment (public by the nature of blockchains)",
      ],
    },
    {
      heading: "Information We Never Collect",
      paragraphs: ["By design, the Service does not collect:"],
      bullets: [
        "Names, email addresses, or phone numbers",
        "Government ID or any KYC information",
        "Payment card details",
        "IP address logs tied to orders",
        "Cookies, advertising identifiers, or third-party analytics",
      ],
    },
    {
      heading: "On-Chain Data Is Public",
      paragraphs: [
        "Blockchain transactions are public and immutable. Anyone can view the activity of a wallet address on a block explorer, and nothing published to a blockchain can be deleted by us. Consider your wallet hygiene — for example, using a dedicated wallet for purchases — if linkability is a concern for you.",
      ],
    },
    {
      heading: "How We Use Information",
      paragraphs: [
        "We use the data above to deliver and track orders, process automatic refunds for failed orders, prevent fraud and abuse of the Service, and respond when you contact us.",
      ],
    },
    {
      heading: "Sharing",
      paragraphs: [
        "Our fulfillment partner — the merchant of record — receives the order details needed to provision your plan. Infrastructure providers (such as RPC and webhook services) process on-chain events to operate the Service. We do not sell data, and there are no advertising networks on the Service.",
      ],
    },
    {
      heading: "If You Contact Us",
      paragraphs: [
        "If you email team@hoodsim.cc or message us on Telegram or X, you necessarily reveal the address or handle you contact us from. We use it only to respond to you. Ask us to delete the correspondence at any time and we will.",
      ],
    },
    {
      heading: "Retention",
      paragraphs: [
        "Order records are kept only as long as needed for operations, refunds, and legal obligations. Application logs are scrubbed of anything resembling personal data.",
      ],
    },
    {
      heading: "Security",
      paragraphs: [
        "Our primary security control is holding as little data as possible. What we do hold is protected by restricted access and standard secrets management. No system is perfectly secure; we design so that a breach would expose as close to nothing as we can manage.",
      ],
    },
    {
      heading: "Your Rights",
      paragraphs: [
        "Because we hold almost nothing tied to your identity, most privacy rights — access, deletion, portability — are satisfied by design. For anything else, contact team@hoodsim.cc.",
      ],
    },
    {
      heading: "Children",
      paragraphs: [
        "The Service is not directed to children and may not be used by anyone under the age of legal majority in their jurisdiction.",
      ],
    },
    {
      heading: "Changes to This Policy",
      paragraphs: [
        "We may update this policy from time to time; the date above reflects the latest revision. Material changes will be visible here.",
      ],
    },
    {
      heading: "Contact",
      paragraphs: [
        "team@hoodsim.cc.",
        "HoodSIM is an independent project built on Robinhood Chain. Not affiliated with, endorsed by, or sponsored by Robinhood Markets, Inc.",
      ],
    },
  ],
};
