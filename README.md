# @fluidwallet/fluid-ticker

**Crypto spot prices for traders, developers, and AI agents.**  
11 fallback sources · median-aggregated · 100 free calls/month · no signup · pay in USDC on Base.

```bash
npx @fluidwallet/fluid-ticker@latest
cd fluid-ticker-demo
npm run dev
```

Opens `localhost:5173` with live BTC, ETH, SOL prices instantly.

---

## Table of Contents

- [For Traders](#for-traders)
- [For Developers](#for-developers)
- [For AI Agents](#for-ai-agents)
- [API Reference](#api-reference)
- [Pricing & Tiers](#pricing--tiers)
- [Error Handling](#error-handling)
- [Rate Limits](#rate-limits)

---

## For Traders

Fluid Ticker pulls prices from **11 sources simultaneously** and returns a median-aggregated value — meaning no single exchange can skew the price you see.

**Sources used (in priority order):**
1. Binance
2. Kraken
3. Coinbase
4. CoinCap
5. CoinPaprika
6. DexScreener
7. Jupiter (Solana DEX)
8. GeckoTerminal
9. Pyth Network (on-chain oracle)
10. Odos
11. CoinLore

**Supported coins:** BTC, ETH, SOL, BNB, AVAX, ADA, UNI, AAVE, INJ, RAY, JUP, OP, ARB, DOT, NEAR, ATOM, and 100+ more via coin ID.

**Free tier:** 100 calls/month — no signup, no API key, no credit card.

---

## For Developers

### Quick install

```bash
npm install @fluidwallet/fluid-ticker
```

### Try the instant demo (no existing project needed)

```bash
npx @fluidwallet/fluid-ticker@latest
cd fluid-ticker-demo
npm run dev
```

Scaffolds a full Vite + React app with live prices at `localhost:5173`.

### Basic usage

```ts
import { FluidTicker } from '@fluidwallet/fluid-ticker';

// Explorer tier — 100 free calls/month, no key needed
const ticker = new FluidTicker();

// Single price
const { data } = await ticker.getPrice('bitcoin');
console.log(data.usd); // 94250.12

// Batch prices
const { data: prices } = await ticker.getPrices(['bitcoin', 'ethereum', 'solana']);
console.log(prices.bitcoin.usd);   // 94250.12
console.log(prices.ethereum.usd);  // 1823.45
console.log(prices.solana.usd);    // 142.30
```

### With an API key (paid tier)

```ts
const ticker = new FluidTicker({ apiKey: 'fw_ticker_your_key_here' });

// Market data (Build tier+)
const { data: markets } = await ticker.getMarkets({ perPage: 25 });

// Trending coins (Build tier+)
const { data: trending } = await ticker.getTrending();

// Search by name or symbol (Build tier+)
const { data: results } = await ticker.search('pepe');

// Historical chart — 30 days (Ship tier+)
const { data: chart } = await ticker.getMarketChart('bitcoin', 30);
console.log(chart.prices); // [[timestamp, price], ...]

// Global market stats (Build tier+)
const { data: global } = await ticker.getGlobal();
```

### React example

```tsx
import { useEffect, useState } from 'react';
import { FluidTicker } from '@fluidwallet/fluid-ticker';

const ticker = new FluidTicker();

export function PriceCard({ coinId }: { coinId: string }) {
  const [price, setPrice] = useState<number | null>(null);

  useEffect(() => {
    ticker.getPrice(coinId).then(({ data }) => setPrice(data.usd));
    const id = setInterval(() => {
      ticker.getPrice(coinId).then(({ data }) => setPrice(data.usd));
    }, 30_000);
    return () => clearInterval(id);
  }, [coinId]);

  return <div>${price?.toLocaleString() ?? 'Loading...'}</div>;
}
```

### Node.js / backend example

```ts
import { FluidTicker } from '@fluidwallet/fluid-ticker';

const ticker = new FluidTicker({ apiKey: process.env.FLUID_TICKER_KEY });

async function getPriceAlert(coinId: string, threshold: number) {
  const { data } = await ticker.getPrice(coinId);
  if (data.usd > threshold) {
    console.log(`🚨 ${coinId} hit $${data.usd} — above threshold $${threshold}`);
  }
}

getPriceAlert('bitcoin', 100_000);
```

### Python (REST API directly)

```python
import requests

res = requests.get(
    'https://fluidnative.com/api/ticker/price/bitcoin',
    headers={'x-fluid-ticker-key': 'fw_ticker_your_key_here'}  # optional
)
data = res.json()
print(data['data']['usd'])  # 94250.12
```

### curl

```bash
# No key — Explorer tier
curl https://fluidnative.com/api/ticker/price/bitcoin

# With API key
curl https://fluidnative.com/api/ticker/price/bitcoin \
  -H 'x-fluid-ticker-key: fw_ticker_your_key_here'

# Batch prices
curl 'https://fluidnative.com/api/ticker/prices?ids=bitcoin,ethereum,solana'

# Markets
curl 'https://fluidnative.com/api/ticker/markets?per_page=10' \
  -H 'x-fluid-ticker-key: fw_ticker_your_key_here'
```

---

## For AI Agents

Fluid Ticker exposes a simple REST API that any agent can call with no authentication for the first 100 calls/month.

### Base URL
```
https://fluidnative.com/api/ticker
```

### Authentication
Add the header `x-fluid-ticker-key: fw_ticker_...` for paid tiers. Omit it for Explorer (100 free calls/month).

### Endpoints

| Method | Path | Tier | Description |
|--------|------|------|-------------|
| GET | `/price/:coinId` | All | Single spot price |
| GET | `/prices?ids=a,b,c` | All | Batch spot prices |
| GET | `/markets` | Build+ | Paginated market list |
| GET | `/trending` | Build+ | Trending coins |
| GET | `/search?q=bitcoin` | Build+ | Search by name/symbol |
| GET | `/chart/:coinId?days=7` | Ship+ | Historical OHLC data |
| GET | `/global` | Build+ | Global market stats |
| GET | `/info` | None | Tier config + limits |

### Response shape

```json
// GET /api/ticker/price/bitcoin
{
  "data": { "usd": 94250.12 },
  "meta": { "tier": "explorer", "remaining": 97 }
}

// GET /api/ticker/prices?ids=bitcoin,ethereum
{
  "data": {
    "bitcoin":  { "usd": 94250.12 },
    "ethereum": { "usd": 1823.45 }
  },
  "meta": { "tier": "explorer", "remaining": 96 }
}
```

### Rate limit error (429)

```json
{
  "error": "Rate limit exceeded.",
  "tier": "explorer",
  "limit_per_month": 100,
  "reason": "monthly_quota",
  "retry_after_ms": null,
  "upgrade_url": "https://fluidnative.com/ticker#pricing"
}
```

### Agent usage example (tool call)

```ts
// Claude / GPT tool definition
{
  name: 'get_crypto_price',
  description: 'Get the current USD price of a cryptocurrency',
  parameters: {
    coinId: { type: 'string', description: 'CoinGecko coin ID e.g. bitcoin, ethereum, solana' }
  },
  execute: async ({ coinId }) => {
    const res = await fetch(`https://fluidnative.com/api/ticker/price/${coinId}`);
    const { data } = await res.json();
    return { price_usd: data.usd };
  }
}
```

---

## API Reference

### `getPrice(coinId, currency?)`
- **Tiers:** All
- **Returns:** `PriceResponse`

```ts
const { data, meta } = await ticker.getPrice('ethereum', 'usd');
// data.usd → 1823.45
// meta.tier → 'explorer'
// meta.remaining → 97
```

### `getPrices(coinIds[], currency?)`
- **Tiers:** All
- **Returns:** `BatchPriceResponse`

```ts
const { data } = await ticker.getPrices(['bitcoin', 'solana']);
// data.bitcoin.usd → 94250.12
// data.solana.usd  → 142.30
```

### `getMarkets(options?)`
- **Tiers:** Build+
- **Options:** `{ currency?, page?, perPage? }`
- **Returns:** `MarketsResponse`

```ts
const { data } = await ticker.getMarkets({ perPage: 10, page: 1 });
// data[0] → { id, symbol, name, current_price, market_cap, price_change_percentage_24h, ... }
```

### `getTrending()`
- **Tiers:** Build+
- **Returns:** `TrendingResponse`

```ts
const { data } = await ticker.getTrending();
// data.coins[0].item → { id, name, symbol, market_cap_rank }
```

### `search(query)`
- **Tiers:** Build+
- **Returns:** `SearchResponse`

```ts
const { data } = await ticker.search('pepe');
// data.coins → [{ id, name, symbol, market_cap_rank }, ...]
```

### `getMarketChart(coinId, days?)`
- **Tiers:** Ship+
- **Returns:** `ChartResponse`

```ts
const { data } = await ticker.getMarketChart('bitcoin', 30);
// data.prices → [[timestamp, price], ...]
// data.market_caps → [[timestamp, cap], ...]
// data.total_volumes → [[timestamp, vol], ...]
```

### `getGlobal()`
- **Tiers:** Build+
- **Returns:** `GlobalResponse`

```ts
const { data } = await ticker.getGlobal();
// data.data.total_market_cap.usd → 2.4T
// data.data.market_cap_percentage.btc → 52.3
```

---

## Pricing & Tiers

Get your key at [fluidnative.com/ticker](https://fluidnative.com/ticker) — pay in USDC on Base, key issued instantly on-chain.

| Tier | Price/mo | Calls/mo | Rate | Endpoints |
|------|----------|----------|------|-----------|
| **Explorer** | Free | 100 | 1/sec | price, prices |
| **Spark** | $0.10 USDC | 500 | 1/sec | price, prices |
| **Build** | $1 USDC | 10,000 | 5/sec | + markets, trending, search, global |
| **Ship** | $4 USDC | 50,000 | 20/sec | + chart |
| **Scale** | $9 USDC | 125,000 | 50/sec | all |
| **Growth** | $49 USDC | 100,000 | 50/sec | all |
| **Enterprise** | $199 USDC | Custom | Custom | all |

No credit card. No signup. Pay once on Base mainnet → key arrives in your inbox.

---

## Error Handling

```ts
import type { FluidTickerError } from '@fluidwallet/fluid-ticker';

try {
  const { data } = await ticker.getPrice('bitcoin');
} catch (err) {
  const e = err as FluidTickerError;

  if (e.status === 429) {
    // Rate limited
    console.log(`Tier: ${e.tier}`);
    console.log(`Retry after: ${e.retryAfterMs}ms`);
    console.log(`Upgrade: ${e.upgradeUrl}`);
  }

  if (e.status === 402) {
    // Key expired — renew at fluidnative.com/ticker
  }

  if (e.status === 403) {
    // Endpoint requires higher tier
    console.log(`Upgrade at: ${e.upgradeUrl}`);
  }
}
```

---

## Rate Limits

| Tier | Per second | Per month |
|------|-----------|-----------|
| Explorer | 1 | 100 |
| Spark | 1 | 500 |
| Build | 5 | 10,000 |
| Ship | 20 | 50,000 |
| Scale | 50 | 125,000 |
| Growth | 50 | 100,000 |
| Enterprise | unlimited | unlimited |

When rate limited you receive HTTP `429` with `retry_after_ms` telling you exactly how long to wait.

---

## Links

- npm: [npmjs.com/package/@fluidwallet/fluid-ticker](https://www.npmjs.com/package/@fluidwallet/fluid-ticker)
- Docs & keys: [fluidnative.com/ticker](https://fluidnative.com/ticker)
- Fluid Wallet: [fluidnative.com](https://fluidnative.com)
- Issues: [github.com/fluidbase9/fluid-ticker/issues](https://github.com/fluidbase9/fluid-ticker/issues)
