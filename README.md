# Financial Markets Dashboard

A comprehensive financial markets dashboard with live data for stocks, indices, commodities, crypto, and more.

## Features

- **Overview Tab**: Real-time data for major assets including stocks (S&P 500, QQQ, Dow), crypto (Bitcoin), commodities (Gold, Oil), and indices
- **Return Profiles Tab**: Performance metrics across different asset classes:
  - US Equity Sectors (Technology, Healthcare, Financials, etc.)
  - Fixed Income (Treasury, Corporate, Municipal, High Yield)
  - Commodities (Gold, Silver, Crude Oil, Natural Gas)
  - Crypto Assets (Bitcoin, Ethereum, Binance Coin, Cardano, Solana)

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

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Live Data Integration

The dashboard currently uses mock data. To integrate live financial data, you have several free API options:

### Option 1: Twelve Data (Recommended)
- Free tier: 800 requests/day
- Covers stocks, forex, crypto, ETFs
- Sign up: https://twelvedata.com/
- Add to `.env.local`:
```
NEXT_PUBLIC_TWELVE_DATA_API_KEY=your_api_key_here
```

### Option 2: Alpha Vantage
- Free tier: 25 requests/day
- Covers stocks, forex, crypto
- Sign up: https://www.alphavantage.co/
- Add to `.env.local`:
```
NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY=your_api_key_here
```

### Option 3: Finnhub
- Free tier: 60 requests/minute
- Covers stocks, forex, crypto
- Sign up: https://finnhub.io/
- Add to `.env.local`:
```
NEXT_PUBLIC_FINNHUB_API_KEY=your_api_key_here
```

### Option 4: CoinGecko (For Crypto)
- Free tier: 10-50 requests/minute
- Best for cryptocurrency data
- No API key required for basic tier
- Docs: https://www.coingecko.com/en/api

## Implementing Live Data

To replace mock data with live API calls:

1. Create a `.env.local` file in the root directory
2. Add your API keys (see options above)
3. Update `/lib/marketData.ts` to fetch from your chosen API
4. See `/lib/apiExamples.ts` for implementation examples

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
│   └── marketData.ts       # Data fetching functions
├── types/
│   └── market.ts           # TypeScript interfaces
└── public/                 # Static assets
```

## Technology Stack

- **Framework**: Next.js 14
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Data Fetching**: Axios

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
