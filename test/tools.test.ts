import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getWalletHistory, type VeltraLike } from '../src/tools.js'
import { VeltraError } from '../src/veltra/index.js'
import type { HistoryPage } from '../src/veltra/index.js'

const samplePage: HistoryPage = {
  wallet: 'W',
  complete: false,
  tradeCount: 500,
  pageSize: 2,
  totalPages: 250,
  trades: [
    { signature: 's1', side: 'buy', token: 'BONK', tokenMint: 'm', amountSol: 1, amount: 10, dex: 'Raydium', blockTime: null },
  ],
  cursor: 'c1',
}

const okClient: VeltraLike = {
  async getPage() {
    return samplePage
  },
}

test('get_wallet_history returns a text result with the page summary', async () => {
  const res = await getWalletHistory(okClient, { address: 'W' })
  assert.equal(res.isError, undefined)
  assert.equal(res.content[0].type, 'text')
  const payload = JSON.parse(res.content[0].text)
  assert.equal(payload.tradeCount, 500)
  assert.equal(payload.returned, 1)
  assert.equal(payload.cursor, 'c1')
})

test('get_wallet_history defaults limit to 100', async () => {
  let seenLimit: number | undefined
  const client: VeltraLike = {
    async getPage(opts) {
      seenLimit = opts.limit
      return samplePage
    },
  }
  await getWalletHistory(client, { address: 'W' })
  assert.equal(seenLimit, 100)
})

test('API errors become an isError tool result, not a throw', async () => {
  const failing: VeltraLike = {
    async getPage() {
      throw new VeltraError(401, 'Invalid or inactive API key', 'INVALID_SESSION')
    },
  }
  const res = await getWalletHistory(failing, { address: 'W' })
  assert.equal(res.isError, true)
  assert.match(res.content[0].text, /401/)
  assert.match(res.content[0].text, /Invalid or inactive/)
})
