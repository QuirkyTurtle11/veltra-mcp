#!/usr/bin/env node
/**
 * @veltradata/mcp — a Model Context Protocol server that gives AI assistants tools to query the
 * Veltra wallet trade-history API over stdio.
 *
 * Tools:
 *   - get_wallet_history(address, chain?, limit?)  (needs VELTRA_API_KEY)
 *
 * Configure it in your assistant (e.g. Claude Desktop) — see the README.
 */

import { createRequire } from 'node:module'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { Veltra } from './veltra/index.js'
import { getWalletHistory } from './tools.js'

// Deliberately not throwing when the key is unset: the server still starts, and the missing key
// surfaces as a readable 401 inside the assistant on the first call. Failing at startup instead
// would only show the user a generic "server failed to start" with nothing to act on.
const client = new Veltra({ apiKey: process.env.VELTRA_API_KEY ?? 'none' })

// Read from package.json so the version clients display cannot drift from the published one.
// `../package.json` resolves from both src/ (tsx) and dist/ (published build).
const { version } = createRequire(import.meta.url)('../package.json') as { version: string }

const server = new McpServer({ name: 'veltra', version })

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
