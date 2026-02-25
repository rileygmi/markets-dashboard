# Financial Markets Dashboard

A comprehensive financial markets dashboard built with Next.js 14, displaying live data for stocks, ETFs, indices, commodities, and cryptocurrencies. Data is sourced from Twelve Data (stocks/ETFs) and CoinGecko (crypto) with in-memory caching and automatic rate limiting.

---

## Features

- **Overview Tab** — Real-time quotes and multi-timeframe returns (1D, 1W, 1M, YTD, 1Y, 5Y) for 13 major assets, plus detailed market cards showing price, volume, 52-week range, and market cap
- **Return Profiles Tab** — Performance comparison across four asset classes (1M, YTD, 1Y):
  - US Equity Sectors: Technology, Healthcare, Financials, Consumer Disc., Energy, S&P 500
  - Fixed Income: Treasury, Corporate, Municipal, High Yield, International, Agg Bond
  - Commodities: Gold, Silver, Crude Oil, Natural Gas, Agriculture, Commodities Index
  - Crypto Assets: Bitcoin, Ethereum, Binance Coin, Cardano, Solana, Crypto Market Avg

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm, yarn, or bun

### Installation

1. Clone the repository:
```bash
git clone https://github.com/rii1997/markets-dashboard.git
cd markets-dashboard
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file in the project root and add your API keys:
```env
NEXT_PUBLIC_TWELVE_DATA_API_KEY=your_twelve_data_key_here
NEXT_PUBLIC_COINGECKO_API_KEY=your_coingecko_key_here   # optional
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

> **Note:** `NEXT_PUBLIC_TWELVE_DATA_API_KEY` is required for all stock/ETF data. CoinGecko works without a key but is rate limited on the free tier.

---

## Project Structure

```
markets-dashboard/
├── app/
│   ├── layout.tsx              # Root layout — sets metadata and global HTML structure
│   ├── page.tsx                # Main page — tab state and navigation
│   └── globals.css             # Tailwind CSS directives
├── components/
│   ├── OverviewTab.tsx         # Overview tab — returns table + market detail cards
│   └── ReturnProfilesTab.tsx   # Return Profiles tab — four asset class tables
├── lib/
│   ├── marketData.ts           # All data fetching, caching, and return calculations
│   └── apiExamples.ts          # Reference examples for alternative APIs (not used in app)
├── types/
│   └── market.ts               # Exported TypeScript interfaces
└── public/                     # Static assets
```

---

## Components

### `app/layout.tsx` — `RootLayout`

The Next.js root layout. Wraps all pages in the HTML shell and sets global metadata.

| Item | Value |
|------|-------|
| Type | Server Component |
| Props | `children: React.ReactNode` |
| Metadata | title: `Markets Dashboard`, description: `Financial markets dashboard with live data` |

---

### `app/page.tsx` — `Home`

The main page component. Manages tab selection state and renders the active tab.

| Item | Value |
|------|-------|
| Type | Client Component |
| State | `activeTab: 'overview' \| 'returnProfiles'` |
| Renders | Header, tab navigation buttons, active tab component |

---

### `components/OverviewTab.tsx` — `OverviewTab`

Fetches and displays two panels side by side:

**Left — Returns Table**

A table with columns `ASSET | 1D | 1W | 1M | YTD | 1Y | 5Y`. Each row is color-coded: green for positive returns, red for negative, gray for zero/unavailable.

| Asset | Symbol(s) |
|-------|-----------|
| S&P 500 | SPY |
| QQQ | QQQ |
| Dow Jones | DIA |
| Russell 2000 | IWM |
| VIX | VIX |
| Japan (EWJ) | EWJ |
| UK (EWU) | EWU |
| Germany (EWG) | EWG |
| China (FXI) | FXI |
| Gold | GLD |
| Bitcoin | CoinGecko: `bitcoin` |
| Oil | USO |
| USD | UUP |

**Right — Market Detail Cards**

A 3×3 grid of `MarketCard` subcomponents for 8 key markets. Each card shows:

| Field | Description |
|-------|-------------|
| Price | Current price |
| Market Cap | Formatted (B/M/K) |
| Range | Today's low – high |
| Volume | Today's volume with % change vs average |
| Avg Volume (10D) | 10-day average volume |
| 52W High / Low | 52-week high and low prices |

Cards: **S&P 500**, **QQQ**, **Dow Jones**, **VIX**, **Bitcoin**, **Gold**, **USD**, **Oil**

**State:**

| Variable | Type | Description |
|----------|------|-------------|
| `assetReturns` | `AssetReturn[]` | Return data for the left table |
| `marketDetails` | `Record<string, MarketDetail>` | Data for the right panel cards |
| `loading` | `boolean` | Shows loading message while fetching |

**Data fetching:** Calls `getAssetReturns()` and `getMarketDetails()` in parallel via `Promise.all()` on mount.

---

### `components/ReturnProfilesTab.tsx` — `ReturnProfilesTab`

Fetches and renders four performance comparison tables showing 1M, YTD, and 1Y returns.

**Tables:**

| Table | Assets | ETF Symbols |
|-------|--------|-------------|
| US Equity Sectors | Technology, Healthcare, Financials, Consumer Disc., Energy, S&P 500 | XLK, XLV, XLF, XLY, XLE, SPY |
| Fixed Income | Treasury, Corporate, Municipal, High Yield, International, Agg Bond | TLT, LQD, MUB, HYG, BWX, AGG |
| Commodities | Gold, Silver, Crude Oil, Natural Gas, Agriculture, Commodities | GLD, SLV, USO, UNG, DBA, DJP |
| Crypto Assets | Bitcoin, Ethereum, Binance Coin, Cardano, Solana, Crypto Market Avg | CoinGecko: bitcoin, ethereum, binancecoin, cardano, solana |

**State:**

| Variable | Type |
|----------|------|
| `sectorReturns` | `SectorReturn[]` |
| `fixedIncomeReturns` | `CategoryReturn[]` |
| `commoditiesReturns` | `CategoryReturn[]` |
| `cryptoReturns` | `CryptoReturn[]` |
| `loading` | `boolean` |

**Data fetching:** Calls `getSectorReturns()`, `getFixedIncomeReturns()`, `getCommoditiesReturns()`, and `getCryptoReturns()` in parallel via `Promise.all()` on mount.

---

## Data Layer — `lib/marketData.ts`

All external API calls, caching, and return calculations live here. No API routes are used — data is fetched directly from the client.

### Exported Functions

| Function | Returns | Description |
|----------|---------|-------------|
| `getAssetReturns()` | `Promise<AssetReturn[]>` | Multi-timeframe returns for 13 assets |
| `getMarketDetails()` | `Promise<Record<string, MarketDetail>>` | Detail card data for 8 markets |
| `getSectorReturns()` | `Promise<SectorReturn[]>` | 1M/YTD/1Y returns for 6 sector ETFs |
| `getFixedIncomeReturns()` | `Promise<CategoryReturn[]>` | 1M/YTD/1Y returns for 6 bond ETFs |
| `getCommoditiesReturns()` | `Promise<CategoryReturn[]>` | 1M/YTD/1Y returns for 6 commodity ETFs |
| `getCryptoReturns()` | `Promise<CryptoReturn[]>` | 1M/YTD/1Y returns for 5 crypto assets + market avg |

### Internal Helpers

| Function | Description |
|----------|-------------|
| `ensureAllDataLoaded()` | Pre-fetches and caches all 18 stock symbols before any calculation |
| `fetchTwelveDataBatchQuotes(symbols)` | Batch quote fetch from Twelve Data |
| `fetchTwelveDataTimeSeries(symbol, outputsize)` | Historical daily close prices from Twelve Data |
| `fetchCoinGeckoMarkets()` | Current prices and % changes for all tracked crypto |
| `fetchCoinGeckoMarketChart(coinId, days)` | Historical price chart data from CoinGecko |
| `getReturnFromTimeSeries(timeSeries, daysAgo)` | Calculates return at a specific lookback period |
| `getYTDReturn(timeSeries)` | Calculates year-to-date return from time series |
| `calculatePercentageChange(current, previous)` | Returns formatted string e.g. `"+5.25%"` |
| `formatVolume(volume)` | Formats large numbers to B/M/K notation |
| `getCached(key)` | Returns cached value if within 10-minute window |
| `setCache(key, data)` | Stores value in in-memory cache with timestamp |
| `rateLimitedDelay()` | Enforces 8-second minimum gap between Twelve Data requests |

### Configuration Constants

| Constant | Value | Description |
|----------|-------|-------------|
| `CACHE_DURATION` | 600,000 ms | 10-minute cache TTL |
| `MIN_REQUEST_INTERVAL` | 8,000 ms | Rate limit for Twelve Data (8 req/min) |
| `FULL_FETCH_INTERVAL` | 600,000 ms | Minimum time between full data refreshes |
| `TWELVE_DATA_BASE_URL` | `https://api.twelvedata.com` | Twelve Data API base URL |
| `COINGECKO_BASE_URL` | `https://api.coingecko.com/api/v3` or pro URL | CoinGecko base URL (switches if pro key set) |

---

## External APIs

### Twelve Data

Used for all stock and ETF data (quotes and historical time series).

- **Base URL:** `https://api.twelvedata.com`
- **Free tier:** 800 requests/day, 8 requests/minute
- **Sign up:** https://twelvedata.com/
- **Env var:** `NEXT_PUBLIC_TWELVE_DATA_API_KEY`

#### Endpoints

**`GET /quote`** — Current quote for one or more symbols

| Parameter | Value | Description |
|-----------|-------|-------------|
| `symbol` | e.g. `SPY,QQQ,DIA` | Comma-separated ticker symbols |
| `apikey` | `NEXT_PUBLIC_TWELVE_DATA_API_KEY` | Your API key |

Response fields used: `close`, `open`, `high`, `low`, `volume`, `previous_close`, `change`, `percent_change`, `fifty_two_week.low`, `fifty_two_week.high`

**`GET /time_series`** — Daily OHLCV history for a symbol

| Parameter | Value | Description |
|-----------|-------|-------------|
| `symbol` | e.g. `SPY` | Ticker symbol |
| `interval` | `1day` | Daily bars |
| `outputsize` | `260` or `365` | Number of data points (trading days) |
| `apikey` | `NEXT_PUBLIC_TWELVE_DATA_API_KEY` | Your API key |

Response fields used: `datetime`, `close`

#### Symbols Tracked

| Category | Symbols |
|----------|---------|
| Broad market | SPY, QQQ, DIA, IWM, VIX |
| International | EWJ, EWU, EWG, FXI |
| Commodities | GLD, SLV, USO, UNG, DBA, DJP |
| Currency | UUP |
| Sectors | XLK, XLV, XLF, XLY, XLE |
| Fixed Income | TLT, LQD, MUB, HYG, BWX, AGG |

---

### CoinGecko

Used for all cryptocurrency data (current prices, % changes, and historical charts).

- **Free base URL:** `https://api.coingecko.com/api/v3`
- **Pro base URL:** `https://pro-api.coingecko.com/api/v3`
- **Free tier:** No key required (rate limited)
- **Pro tier:** Higher rate limits; set `NEXT_PUBLIC_COINGECKO_API_KEY`
- **Sign up:** https://www.coingecko.com/en/api

#### Endpoints

**`GET /coins/markets`** — Market data for multiple coins

| Parameter | Value | Description |
|-----------|-------|-------------|
| `vs_currency` | `usd` | Quote currency |
| `ids` | `bitcoin,ethereum,...` | Comma-separated CoinGecko coin IDs |
| `order` | `market_cap_desc` | Sort order |
| `per_page` | `10` | Results per page |
| `page` | `1` | Page number |
| `price_change_percentage` | `24h,7d,30d,1y` | % change timeframes to include |

Response fields used: `current_price`, `market_cap`, `total_volume`, `high_24h`, `low_24h`, `price_change_percentage_24h`, `price_change_percentage_7d_in_currency`, `price_change_percentage_30d_in_currency`, `price_change_percentage_1y_in_currency`

**`GET /coins/{coinId}/market_chart`** — Historical price chart for a coin

| Parameter | Value | Description |
|-----------|-------|-------------|
| `vs_currency` | `usd` | Quote currency |
| `days` | `365` or `1825` | Lookback period in days |

Response fields used: `prices` (array of `[timestamp, price]` tuples)

#### Coins Tracked

| CoinGecko ID | Asset |
|--------------|-------|
| `bitcoin` | Bitcoin (BTC) |
| `ethereum` | Ethereum (ETH) |
| `binancecoin` | Binance Coin (BNB) |
| `cardano` | Cardano (ADA) |
| `solana` | Solana (SOL) |

---

## TypeScript Interfaces

Defined in `types/market.ts`:

```typescript
interface AssetReturn {
  asset: string
  '1D': string    // e.g. "+1.25%"
  '1W': string
  '1M': string
  'YTD': string
  '1Y': string
  '5Y': string
}

interface MarketDetail {
  name: string
  price: number
  marketCap?: string       // e.g. "450.25B"
  range: string            // e.g. "150.25 - 155.50"
  volume: string           // formatted with % change
  avgVolume10D: number
  avgVolume52W?: number
  high52W: number
  low52W: number
}

interface SectorReturn {
  sector: string
  '1M': string
  'YTD': string
  '1Y': string
}

interface CategoryReturn {
  category: string
  '1M': string
  'YTD': string
  '1Y': string
}

interface CryptoReturn {
  currency: string
  '1M': string
  'YTD': string
  '1Y': string
}
```

---

## Caching

All API responses are cached in memory to minimize external requests and respect rate limits.

| Property | Value |
|----------|-------|
| Storage | In-memory object (per Node.js process) |
| TTL | 10 minutes |
| Scope | Shared across all requests in a single server process |
| Keys | Based on symbol/endpoint, e.g. `timeseries_SPY_260`, `coingecko_markets` |

On first load, `ensureAllDataLoaded()` pre-fetches all 18 stock symbols in a single batch before any individual calculation runs. Subsequent calls within the cache window return instantly from memory.

---

## Data Flow

```
Home (page.tsx)
├── <OverviewTab />
│   ├── getAssetReturns()
│   │   ├── Twelve Data /time_series  → 18 symbols (260 + 1825 days)
│   │   └── CoinGecko /coins/markets + /market_chart (bitcoin 1825d)
│   └── getMarketDetails()
│       ├── Twelve Data /quote        → SPY, QQQ, DIA, VIX, GLD, USO, UUP
│       └── CoinGecko /coins/markets  → bitcoin
└── <ReturnProfilesTab />
    ├── getSectorReturns()            → Twelve Data /time_series (XLK, XLV, XLF, XLY, XLE, SPY)
    ├── getFixedIncomeReturns()       → Twelve Data /time_series (TLT, LQD, MUB, HYG, BWX, AGG)
    ├── getCommoditiesReturns()       → Twelve Data /time_series (GLD, SLV, USO, UNG, DBA, DJP)
    └── getCryptoReturns()            → CoinGecko /coins/markets + /market_chart (5 coins, 365d)
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14.1.0 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 3.3.0 |
| HTTP Client | Axios 1.6.5 |
| Stock/ETF Data | Twelve Data API |
| Crypto Data | CoinGecko API |

---

## Scripts

```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Production build
npm start        # Start production server
npm run lint     # Run Next.js ESLint
```

---

## Deployment

Works on any platform that supports Next.js:

- **Vercel** (recommended — zero config)
- Netlify
- AWS Amplify
- Any Node.js host

---

## License

MIT
