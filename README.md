# Financial Markets Dashboard

A comprehensive financial markets dashboard with live data for stocks, indices, commodities, crypto, and more.

## Features

- **Overview Tab**: Real-time data for major assets including stocks (S&P 500, QQQ, Dow), crypto (Bitcoin), commodities (Gold, Oil), and indices
- **Return Profiles Tab**: Performance metrics across different asset classes:
  - US Equity Sectors (Technology, Healthcare, Financials, Consumer Disc., Energy, S&P 500)
  - Fixed Income (Treasury, Corporate, Municipal, High Yield, International, Agg Bond)
  - Commodities (Gold, Silver, Crude Oil, Natural Gas, Agriculture, Commodities)
  - Crypto Assets (Bitcoin, Ethereum, Binance Coin, Cardano, Solana, Crypto Market)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd markets-dashboard
```

2. Install dependencies:
```bash
npm install
```

3. Add your API keys to a `.env.local` file (see [Live Data Integration](#live-data-integration) below)

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Live Data Integration

The dashboard uses live financial data via two APIs:

### Twelve Data (Stocks & ETFs)
- Used for: all stock/ETF quotes and historical time series
- Free tier: 800 requests/day, 8 requests/minute
- Sign up: https://twelvedata.com/
- Add to `.env.local`:
```
NEXT_PUBLIC_TWELVE_DATA_API_KEY=your_api_key_here
```

### CoinGecko (Crypto)
- Used for: all cryptocurrency prices and historical data
- Free tier: no API key required (rate limited)
- Pro tier: optional, for higher rate limits
- Add to `.env.local` (optional):
```
NEXT_PUBLIC_COINGECKO_API_KEY=your_api_key_here
```

> **Note**: Without API keys the dashboard will not display live data. Twelve Data is required for stock/ETF data. CoinGecko works without a key but may be rate limited.

## Project Structure

```
markets-dashboard/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Main page with tab navigation
│   └── globals.css         # Global styles
├── components/
│   ├── OverviewTab.tsx     # Overview tab component
│   └── ReturnProfilesTab.tsx # Return profiles tab component
├── lib/
│   └── marketData.ts       # Live data fetching (Twelve Data + CoinGecko)
├── types/
│   └── market.ts           # TypeScript interfaces
└── public/                 # Static assets
```

## Technology Stack

- **Framework**: Next.js 14
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Data Fetching**: Axios
- **Stock/ETF Data**: Twelve Data API
- **Crypto Data**: CoinGecko API

## Building for Production

```bash
npm run build
npm start
```

## Deployment

This Next.js app can be deployed to:
- Vercel (recommended)
- Netlify
- AWS Amplify
- Any Node.js hosting platform

## License

MIT
