# veltra-mcp

A [Model Context Protocol](https://modelcontextprotocol.io) server for the
[Veltra](https://veltrabot.com) wallet trade-history API. It gives AI assistants (Claude
Desktop, Cursor, etc.) tools to look up any wallet's trade history and estimate its size.

## Tools

| Tool | What it does | Needs API key |
| --- | --- | --- |
| `get_wallet_history` | Fetch a wallet's newest trades (up to `limit`), plus total trade count and a pagination cursor. Args: `address`, `chain?`, `limit?`. | Yes |
| `estimate_wallet` | Estimate how many trades a wallet has, with a few samples. Args: `address`, `chain?`. | No |

## Install & configure

The server runs over stdio and is launched by your assistant. Point your MCP client at it and
set `VELTRA_API_KEY` (get a key at [veltrabot.com](https://veltrabot.com)).

> **Not on npm yet.** The `npx` configs below are what you'll use once it is published. Until
> then, clone and build, then point your client at the built entry file — see
> [Run from source](#run-from-source).

### Claude Desktop

Add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "veltra": {
      "command": "npx",
      "args": ["-y", "veltra-mcp"],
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
      "args": ["-y", "veltra-mcp"],
      "env": { "VELTRA_API_KEY": "your-key" }
    }
  }
}
```

Restart the assistant, and you can ask things like *"use veltra to estimate wallet X"* or
*"get the last 50 trades for wallet Y on ethereum."*

## Run from source

Until the npm package is published, clone and build, then point your MCP client at the built
entry file with an absolute path:

```bash
git clone https://github.com/QuirkyTurtle11/veltra-mcp
cd veltra-mcp
npm install
npm run build
```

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

To run it directly for a quick check (it speaks MCP over stdio, so it will sit waiting for a
client rather than printing anything):

```bash
VELTRA_API_KEY=your-key npm start
```

Requires Node.js 18+.

## Development

```bash
npm run typecheck
npm test
npm run build
```

CI runs all three on every push and pull request.

## License

MIT
