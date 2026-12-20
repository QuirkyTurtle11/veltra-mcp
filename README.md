# veltra-mcp

[![npm version](https://img.shields.io/npm/v/@veltradata/mcp.svg)](https://www.npmjs.com/package/@veltradata/mcp)
[![license](https://img.shields.io/npm/l/@veltradata/mcp.svg)](./LICENSE)

A [Model Context Protocol](https://modelcontextprotocol.io) server for the
[Veltra](https://veltradata.io) wallet trade-history API. Ask Claude Code, Claude Desktop,
Cursor or any MCP client about a wallet address and it calls `get_wallet_history` on its own,
getting back the wallet's most recent trades (100 by default, more if you ask) and the total
number of trades the wallet has made.

## Tools

| Tool | What it does | Needs API key |
| --- | --- | --- |
| `get_wallet_history` | Fetch a wallet's newest trades (up to `limit`), plus total trade count and a pagination cursor. Args: `address`, `chain?`, `limit?`. | Yes |

## Install & configure

The server runs over stdio and is launched by your assistant. Point your MCP client at it and
set `VELTRA_API_KEY` (get a key at [veltradata.io](https://veltradata.io)). There is nothing to
install first: `npx` fetches the package on the assistant's first launch.

### Claude Code

One command:

```bash
claude mcp add veltra -e VELTRA_API_KEY=your-key -- npx -y @veltradata/mcp
```

### Claude Desktop

Add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "veltra": {
      "command": "npx",
      "args": ["-y", "@veltradata/mcp"],
      "env": { "VELTRA_API_KEY": "your-key" }
    }
  }
}
```

### Cursor

Add to `.cursor/mcp.json` (or the global MCP settings):

```json
{
  "mcpServers": {
    "veltra": {
      "command": "npx",
      "args": ["-y", "@veltradata/mcp"],
      "env": { "VELTRA_API_KEY": "your-key" }
    }
  }
}
```

Restart the assistant, and you can ask things like *"get the last 50 trades for wallet X"* or
*"pull wallet Y's trade history on ethereum and work out its realized PnL."*

Requires Node.js 18+.

## More

- [API documentation](https://veltradata.io/docs)
- [Pricing](https://veltradata.io/docs/pricing) (100,000 trades free, no card)
- [@veltradata/sdk](https://github.com/QuirkyTurtle11/veltra-sdk) for the same API from TypeScript
- [@veltradata/cli](https://github.com/QuirkyTurtle11/veltra-cli) for the same API from a terminal

## Contributing

```bash
git clone https://github.com/QuirkyTurtle11/veltra-mcp
cd veltra-mcp
npm install
npm run typecheck
npm test
npm run build
```

CI runs all three on every push and pull request.

To point a client at your local build instead of the published package, swap the command for
an absolute path to the built entry file:

```json
{
  "mcpServers": {
    "veltra": {
      "command": "node",
      "args": ["/absolute/path/to/veltra-mcp/dist/server.js"],
      "env": { "VELTRA_API_KEY": "your-key" }
    }
  }
}
```

Running it directly (`VELTRA_API_KEY=your-key npm start`) is a valid smoke test, but it speaks
MCP over stdio, so it sits waiting for a client rather than printing anything.

## License

MIT
