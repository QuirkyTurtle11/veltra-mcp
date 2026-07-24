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

## Run locally

```bash
npm install
VELTRA_API_KEY=your-key npm start   # serves on stdio
```

Requires Node.js 18+.

## License

MIT
