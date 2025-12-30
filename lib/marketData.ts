import { AssetReturn, MarketDetail, SectorReturn, CategoryReturn, CryptoReturn } from '@/types/market'

// This file provides market data. In production, this would call real APIs.
// For now, it uses mock data that mimics the screenshots provided.

export async function getAssetReturns(): Promise<AssetReturn[]> {
  // In production, this would call APIs like Twelve Data, Alpha Vantage, or Finnhub
  // For demo purposes, returning mock data based on the screenshots

  return [
    { asset: 'BTC', '1D': '+2.15%', '1W': '+1.25%', '1M': '-2.78%', 'YTD': '-10.57%', '1Y': '+32.96%', '5Y': '+847.23%' },
    { asset: 'S&P500', '1D': '+0.13%', '1W': '+0.28%', '1M': '-5.91%', 'YTD': '-10.18%', '1Y': '+5.19%', '5Y': '+67.45%' },
    { asset: 'QQQ', '1D': '-0.02%', '1W': '-0.47%', '1M': '-6.28%', 'YTD': '-13%', '1Y': '+4.93%', '5Y': '+95.82%' },
    { asset: 'Gold', '1D': '-0.44%', '1W': '+4.71%', '1M': '+9.34%', 'YTD': '+26.43%', '1Y': '+39.41%', '5Y': '+72.18%' },
    { asset: 'DJI', '1D': '-1.33%', '1W': '-1.14%', '1M': '-5.87%', 'YTD': '-8%', '1Y': '+3.68%', '5Y': '+42.56%' },
    { asset: 'Russell', '1D': '+0.92%', '1W': '+2.69%', '1M': '-8.26%', 'YTD': '-15.67%', '1Y': '-3.46%', '5Y': '+31.27%' },
    { asset: 'VIX', '1D': '-9.16%', '1W': '-27.19%', '1M': '+36.64%', 'YTD': '+70.89%', '1Y': '+62.82%', '5Y': '-15.34%' },
    { asset: 'Oil', '1D': '+2.55%', '1W': '+6.37%', '1M': '-3.78%', 'YTD': '-8.03%', '1Y': '-11.95%', '5Y': '+28.64%' },
    { asset: 'DXY', '1D': '-0.13%', '1W': '-0.53%', '1M': '-4.04%', 'YTD': '-8.51%', '1Y': '-6.5%', '5Y': '+12.87%' },
    { asset: 'Nikkei', '1D': '+1.03%', '1W': '+3.41%', '1M': '-8%', 'YTD': '-12.94%', '1Y': '-8.8%', '5Y': '+54.32%' },
    { asset: 'FTSE', '1D': '0%', '1W': '+4.58%', '1M': '-4.93%', 'YTD': '+1.26%', '1Y': '+5.45%', '5Y': '+18.76%' },
    { asset: 'DAX', '1D': '-0.49%', '1W': '+3.13%', '1M': '-9.3%', 'YTD': '+6.51%', '1Y': '+19.34%', '5Y': '+45.89%' },
    { asset: 'Shanghai', '1D': '-0.11%', '1W': '+1.19%', '1M': '-4.37%', 'YTD': '-2.24%', '1Y': '+6.59%', '5Y': '-8.92%' },
  ]
}

export async function getMarketDetails(): Promise<Record<string, MarketDetail>> {
  // In production, this would call real-time APIs
  return {
    'S&P': {
      name: 'S&P',
      price: 5282.7,
      marketCap: '5,328.31',
      range: '255.58 - 5328.31',
      volume: '3.14B -51.97%',
      avgVolume10D: 6.54,
      high52W: 6147.43,
      low52W: 4835.04,
    },
    'QQQ': {
      name: 'QQQ',
      price: 444.1,
      marketCap: '447,7496',
      range: '41.37 - 447.7496',
      volume: '44.53M -48.03%',
      avgVolume10D: 85.67,
      avgVolume52W: 540.81,
      high52W: 540.81,
      low52W: 402.39,
    },
    'Dow': {
      name: 'Dow',
      price: 39142.23,
      marketCap: '-39745.6',
      range: '8950.3 - 39745.6',
      volume: '657.41M -30.63%',
      avgVolume10D: 947.63,
      high52W: 45073.63,
      low52W: 36611.78,
    },
    'VIX': {
      name: 'VIX',
      price: 29.65,
      range: '29.65 - 29.65',
      volume: '0 0.00%',
      avgVolume10D: 0,
      high52W: 35.05,
      low52W: 15.53,
    },
    'Bitcoin': {
      name: 'Bitcoin',
      price: 89752.25,
      marketCap: '90002.25',
      range: '252.25 - 90002.25',
      volume: '18.23B -52.64%',
      avgVolume10D: 38.50,
      avgVolume52W: 109114.88,
      high52W: 109114.88,
      low52W: 49121.24,
    },
    'Gold': {
      name: 'Gold',
      price: 306.12,
      range: '302.74 - 307.13',
      volume: '17.79M -0.86%',
      avgVolume10D: 17.94,
      high52W: 308.06,
      low52W: 210.71,
    },
    'USD': {
      name: 'USD',
      price: 99.254,
      range: '99.238 - 99.478',
      volume: '0 0.00%',
      avgVolume10D: 0,
      high52W: 110.18,
      low52W: 99.01,
    },
    'Oil': {
      name: 'Oil',
      price: 69.48,
      range: '68.15 - 70.05',
      volume: '4.76M -29.02%',
      avgVolume10D: 6.70,
      high52W: 84.58,
      low52W: 60.67,
    },
  }
}

export async function getSectorReturns(): Promise<SectorReturn[]> {
  return [
    { sector: 'Technology', '1M': '+2.8%', 'YTD': '+25.6%', '1Y': '+45.3%' },
    { sector: 'Healthcare', '1M': '-1.2%', 'YTD': '+8.1%', '1Y': '+12.7%' },
    { sector: 'Financials', '1M': '+0.9%', 'YTD': '+12.3%', '1Y': '+18.5%' },
    { sector: 'Consumer Disc.', '1M': '+1.5%', 'YTD': '+14.7%', '1Y': '+22.1%' },
    { sector: 'Energy', '1M': '-2.4%', 'YTD': '-5.2%', '1Y': '+3.8%' },
    { sector: 'S&P 500', '1M': '+0.8%', 'YTD': '+15.3%', '1Y': '+24.7%' },
  ]
}

export async function getFixedIncomeReturns(): Promise<CategoryReturn[]> {
  return [
    { category: 'Treasury', '1M': '-0.6%', 'YTD': '-1.2%', '1Y': '+2.1%' },
    { category: 'Corporate', '1M': '-0.3%', 'YTD': '+0.8%', '1Y': '+3.6%' },
    { category: 'Municipal', '1M': '-0.2%', 'YTD': '+1.4%', '1Y': '+4.2%' },
    { category: 'High Yield', '1M': '+0.5%', 'YTD': '+3.7%', '1Y': '+8.3%' },
    { category: 'International', '1M': '-0.8%', 'YTD': '-2.1%', '1Y': '+1.5%' },
    { category: 'Agg Bond', '1M': '-0.4%', 'YTD': '+0.2%', '1Y': '+3.1%' },
  ]
}

export async function getCommoditiesReturns(): Promise<CategoryReturn[]> {
  return [
    { category: 'Gold', '1M': '+2.8%', 'YTD': '+8.9%', '1Y': '+15.2%' },
    { category: 'Silver', '1M': '+3.2%', 'YTD': '+9.5%', '1Y': '+18.7%' },
    { category: 'Crude Oil', '1M': '+4.6%', 'YTD': '-3.5%', '1Y': '+6.8%' },
    { category: 'Natural Gas', '1M': '-5.1%', 'YTD': '-12.6%', '1Y': '-8.2%' },
    { category: 'Agriculture', '1M': '-1.2%', 'YTD': '+2.3%', '1Y': '+5.4%' },
    { category: 'Commodities', '1M': '+1.8%', 'YTD': '+3.1%', '1Y': '+7.9%' },
  ]
}

export async function getCryptoReturns(): Promise<CryptoReturn[]> {
  return [
    { currency: 'Bitcoin', '1M': '+12.5%', 'YTD': '+65.3%', '1Y': '+132.7%' },
    { currency: 'Ethereum', '1M': '+8.7%', 'YTD': '+48.2%', '1Y': '+92.5%' },
    { currency: 'Binance Coin', '1M': '+5.3%', 'YTD': '+32.6%', '1Y': '+65.8%' },
    { currency: 'Cardano', '1M': '-3.2%', 'YTD': '+28.9%', '1Y': '+54.3%' },
    { currency: 'Solana', '1M': '+15.7%', 'YTD': '+125.8%', '1Y': '+215.6%' },
    { currency: 'Crypto Market', '1M': '+9.8%', 'YTD': '+58.4%', '1Y': '+118.3%' },
  ]
}
