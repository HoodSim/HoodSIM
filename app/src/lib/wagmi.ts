import { createConfig, http, injected } from "wagmi";
import type { Chain } from "viem";
import { robinhoodChain } from "@/config/chain";

/**
 * Wallet config: Robinhood Chain ONLY (mainnet 4663), injected EVM
 * providers (MetaMask etc.) discovered via EIP-6963 plus the legacy
 * window.ethereum fallback.
 *
 * TODO(M3): add WalletConnect for Robinhood Wallet users (CLAUDE.md §9) —
 * needs a WalletConnect project id in env. Testnet checkout (chain 46630)
 * also lands at M3.
 */
export const chain = robinhoodChain as unknown as Chain;

export const wagmiConfig = createConfig({
  chains: [chain],
  connectors: [injected()],
  multiInjectedProviderDiscovery: true,
  transports: {
    [chain.id]: http(robinhoodChain.rpcUrls.default.http[0]),
  },
  ssr: true,
});

export function shortAddress(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export function explorerAddressUrl(address: string): string {
  return `${robinhoodChain.blockExplorers.default.url}/address/${address}`;
}
