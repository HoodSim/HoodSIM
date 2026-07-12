/**
 * Robinhood Chain network parameters — the canonical pin (CLAUDE.md §5).
 *
 * Every value here was fetched from official sources on 2026-07-11 (rule 1:
 * never hardcode chain params from memory):
 *   - https://docs.robinhood.com/chain/connecting/   (chain IDs, RPCs, explorers)
 *   - https://docs.robinhood.com/chain/contracts/    (canonical token addresses)
 *   - 0x day-one support announcement (Swap API + Cross-Chain API live on
 *     Robinhood Chain since 2026-07-01)
 *
 * Anything marked TODO is genuinely unpublished/undecided — do NOT fill it
 * from memory; update it from the linked source when it lands.
 */

export const robinhoodChain = {
  id: 4663,
  name: "Robinhood Chain",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    // Public endpoint; production traffic goes through Alchemy
    // (https://robinhood-mainnet.g.alchemy.com/v2/{ALCHEMY_API_KEY}).
    default: { http: ["https://rpc.mainnet.chain.robinhood.com"] },
  },
  blockExplorers: {
    default: {
      name: "Blockscout",
      url: "https://robinhoodchain.blockscout.com",
    },
  },
  contracts: {
    // Canonical tokens (mainnet) — docs.robinhood.com/chain/contracts/
    usdg: { address: "0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168" as const },
    weth: { address: "0x0Bd7D308f8E1639FAb988df18A8011f41EAcAD73" as const },
    // TODO(decision, A3): settlement stablecoin for HoodSIMPayments.
    // The docs list USDG (Robinhood's consortium stablecoin) as canonical;
    // no canonical USDC is published on the contracts page as of 2026-07-11.
    // Decide USDG vs bridged USDC with the treasury flow in mind
    // (CryptoRefills is paid in USDC on Base either way).
    // TODO(deploy, A3): paymentsContract address per network after deploy.
  },
} as const;

export const robinhoodChainTestnet = {
  id: 46630,
  name: "Robinhood Chain Testnet",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://rpc.testnet.chain.robinhood.com"] },
  },
  blockExplorers: {
    default: {
      name: "Blockscout",
      url: "https://explorer.testnet.chain.robinhood.com",
    },
  },
  testnet: true,
  faucet: "https://faucet.testnet.chain.robinhood.com",
  contracts: {
    // Deployed 2026-07-11 (A3), source-verified on Blockscout.
    // MockUSDC (6dp) — no canonical testnet stablecoin is published, so
    // M3/M4 settle against our own mock (contracts/test/mocks/MockERC20.sol).
    mockSettlementToken: {
      address: "0x40c7B031E70731e548f8ff35e12AEcC58014277c" as const,
    },
    paymentsContract: {
      address: "0xbF04202285B003a51481E8b8BAb7B39a890198A7" as const,
    },
  },
} as const;

/**
 * 0x — live on Robinhood Chain since day one (Swap API + Cross-Chain API).
 * Standard 0x v2 base URL; the target network is selected per-request via
 * the chainId parameter. TODO(A7): confirm exact request shape against the
 * 0x docs when wiring checkout.
 */
export const zeroEx = {
  baseUrl: "https://api.0x.org",
  chainId: robinhoodChain.id,
} as const;

/** Sequencer endpoints (ops/monitoring, not needed for v1 checkout). */
export const sequencer = {
  mainnet: {
    feed: "wss://feed.mainnet.chain.robinhood.com",
    endpoint: "https://sequencer.mainnet.chain.robinhood.com",
  },
  testnet: {
    feed: "wss://feed.testnet.chain.robinhood.com",
    endpoint: "https://sequencer.testnet.chain.robinhood.com",
  },
} as const;
