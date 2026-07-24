#!/usr/bin/env node
/**
 * veltra-mcp — a Model Context Protocol server that gives AI assistants tools to query the
 * Veltra wallet trade-history API over stdio.
 *
 * Tools:
 *   - get_wallet_history(address, chain?, limit?)  (needs VELTRA_API_KEY)
 *   - estimate_wallet(address, chain?)             (no key required)
 *
 * Configure it in your assistant (e.g. Claude Desktop) — see the README.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { Veltra } from './veltra/index.js'
import { getWalletHistory, estimateWallet } from './tools.js'

// A placeholder key still lets estimate_wallet (which is unauthenticated) work; get_wallet_history
// will surface a clear 401 from the API if the key is missing/invalid.
const client = new Veltra({ apiKey: process.env.VELTRA_API_KEY ?? 'none' })

const server = new McpServer({ name: 'veltra', version: '0.1.0' })

server.registerTool(
  'get_wallet_history',
  {
    title: 'Get wallet trade history',
    description:
      "Fetch a wallet's buy/sell trade history from Veltra (Solana, every major EVM chain, or Tron). " +
      'Returns the newest trades (up to `limit`) plus the wallet\'s total trade count and a pagination ' +
      'cursor. Requires a Veltra API key set via the VELTRA_API_KEY environment variable.',
    inputSchema: {
      address: z.string().describe('The wallet address to look up.'),
      chain: z.string().optional().describe('Chain slug (default: sol; e.g. eth, base, bsc, tron).'),
      limit: z.number().optional().describe('Maximum number of trades to return (default 100).'),
    },
  },
  async (args) => getWalletHistory(client, args)
)

server.registerTool(
  'estimate_wallet',
  {
    title: 'Estimate wallet size',
    description:
      'Estimate how many trades a wallet has (and get a few sample trades) before committing to a ' +
      'full fetch. No API key required.',
    inputSchema: {
      address: z.string().describe('The wallet address to estimate.'),
      chain: z.string().optional().describe('Chain slug (default: sol).'),
    },
  },
  async (args) => estimateWallet(client, args)
)

async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
  // Log to stderr only — stdout is the protocol channel and must stay clean.
  console.error('veltra-mcp running on stdio')
}

main().catch((err) => {
  console.error('veltra-mcp failed to start:', err instanceof Error ? err.message : err)
  process.exit(1)
})
