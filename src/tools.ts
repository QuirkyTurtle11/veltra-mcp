/**
 * The tool implementations, kept separate from the MCP server wiring so they can be unit-tested
 * with a fake client. Each returns the MCP tool-result shape.
 */

import { VeltraError } from './veltra/index.js'
import type { HistoryPage, WalletEstimate } from './veltra/index.js'

export interface ToolResult {
  // Index signature so this structurally matches the MCP SDK's CallToolResult type.
  [key: string]: unknown
  content: { type: 'text'; text: string }[]
  isError?: boolean
}

/** The slice of the Veltra client these tools use (so tests can pass a fake). */
export interface VeltraLike {
  getPage(opts: { address: string; chain?: string; limit?: number }): Promise<HistoryPage>
  estimate(addresses: string[], chain?: string): Promise<WalletEstimate[]>
}

export async function getWalletHistory(
  client: VeltraLike,
  args: { address: string; chain?: string; limit?: number }
): Promise<ToolResult> {
  try {
    const page = await client.getPage({
      address: args.address,
      chain: args.chain,
      limit: args.limit ?? 100,
    })
    const payload = {
      wallet: page.wallet,
      tradeCount: page.tradeCount,
      complete: page.complete,
      returned: page.trades.length,
      cursor: page.cursor,
      trades: page.trades,
    }
    return textResult(JSON.stringify(payload, null, 2))
  } catch (err) {
    return errorResult(err)
  }
}

export async function estimateWallet(
  client: VeltraLike,
  args: { address: string; chain?: string }
): Promise<ToolResult> {
  try {
    const [estimate] = await client.estimate([args.address], args.chain)
    return textResult(JSON.stringify(estimate, null, 2))
  } catch (err) {
    return errorResult(err)
  }
}

function textResult(text: string): ToolResult {
  return { content: [{ type: 'text', text }] }
}

function errorResult(err: unknown): ToolResult {
  const message =
    err instanceof VeltraError
      ? `Veltra API error ${err.status}: ${err.message}`
      : err instanceof Error
        ? err.message
        : String(err)
  return { content: [{ type: 'text', text: message }], isError: true }
}
