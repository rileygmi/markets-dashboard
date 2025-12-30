/**
 * API Integration Examples
 *
 * This file contains examples of how to integrate with various financial data APIs.
 * Uncomment and modify the functions you want to use in marketData.ts
 */

import axios from 'axios'

// =============================================================================
// TWELVE DATA API
// =============================================================================

export async function fetchTwelveDataQuote(symbol: string) {
  const apiKey = process.env.NEXT_PUBLIC_TWELVE_DATA_API_KEY
  if (!apiKey) throw new Error('Twelve Data API key not configured')

  const response = await axios.get('https://api.twelvedata.com/quote', {
    params: {
      symbol,
      apikey: apiKey
    }
  })
  return response.data
}

export async function fetchTwelveDataTimeSeries(symbol: string, interval: string = '1day') {
  const apiKey = process.env.NEXT_PUBLIC_TWELVE_DATA_API_KEY
  if (!apiKey) throw new Error('Twelve Data API key not configured')

  const response = await axios.get('https://api.twelvedata.com/time_series', {
    params: {
      symbol,
      interval,
      outputsize: 30,
      apikey: apiKey
    }
  })
  return response.data
}

// =============================================================================
// ALPHA VANTAGE API
// =============================================================================

export async function fetchAlphaVantageQuote(symbol: string) {
  const apiKey = process.env.NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY
  if (!apiKey) throw new Error('Alpha Vantage API key not configured')

  const response = await axios.get('https://www.alphavantage.co/query', {
    params: {
      function: 'GLOBAL_QUOTE',
      symbol,
      apikey: apiKey
    }
  })
  return response.data['Global Quote']
}

export async function fetchAlphaVantageDaily(symbol: string) {
  const apiKey = process.env.NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY
  if (!apiKey) throw new Error('Alpha Vantage API key not configured')

  const response = await axios.get('https://www.alphavantage.co/query', {
    params: {
      function: 'TIME_SERIES_DAILY',
      symbol,
      apikey: apiKey
    }
  })
  return response.data['Time Series (Daily)']
}

// =============================================================================
// FINNHUB API
// =============================================================================

export async function fetchFinnhubQuote(symbol: string) {
  const apiKey = process.env.NEXT_PUBLIC_FINNHUB_API_KEY
  if (!apiKey) throw new Error('Finnhub API key not configured')

  const response = await axios.get('https://finnhub.io/api/v1/quote', {
    params: {
      symbol,
      token: apiKey
    }
  })
  return response.data
}

export async function fetchFinnhubCandles(symbol: string, from: number, to: number) {
  const apiKey = process.env.NEXT_PUBLIC_FINNHUB_API_KEY
  if (!apiKey) throw new Error('Finnhub API key not configured')

  const response = await axios.get('https://finnhub.io/api/v1/stock/candle', {
    params: {
      symbol,
      resolution: 'D',
      from,
      to,
      token: apiKey
    }
  })
  return response.data
}

// =============================================================================
// COINGECKO API (Crypto - No API Key Required)
// =============================================================================

export async function fetchCoinGeckoPrice(coinId: string) {
  const response = await axios.get(`https://api.coingecko.com/api/v3/simple/price`, {
    params: {
      ids: coinId,
      vs_currencies: 'usd',
      include_24hr_change: true,
      include_market_cap: true
    }
  })
  return response.data[coinId]
}

export async function fetchCoinGeckoMarketChart(coinId: string, days: number = 365) {
  const response = await axios.get(`https://api.coingecko.com/api/v3/coins/${coinId}/market_chart`, {
    params: {
      vs_currency: 'usd',
      days
    }
  })
  return response.data
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Calculate percentage change between two values
 */
export function calculatePercentageChange(current: number, previous: number): string {
  const change = ((current - previous) / previous) * 100
  const formatted = change.toFixed(2)
  return change > 0 ? `+${formatted}%` : `${formatted}%`
}

/**
 * Get data points for different time periods from time series data
 */
export function getTimeSeriesReturns(timeSeries: any[]) {
  // Assumes timeSeries is sorted from newest to oldest
  const current = timeSeries[0]?.close || 0

  return {
    '1D': calculatePercentageChange(current, timeSeries[1]?.close || current),
    '1W': calculatePercentageChange(current, timeSeries[7]?.close || current),
    '1M': calculatePercentageChange(current, timeSeries[30]?.close || current),
    '1Y': calculatePercentageChange(current, timeSeries[252]?.close || current),
  }
}

// =============================================================================
// EXAMPLE USAGE
// =============================================================================

/*
Example: Fetching real-time S&P 500 data with Twelve Data

async function getRealSP500Data() {
  try {
    const quote = await fetchTwelveDataQuote('SPY')  // SPY is S&P 500 ETF
    const timeSeries = await fetchTwelveDataTimeSeries('SPY')

    return {
      price: parseFloat(quote.close),
      change: quote.percent_change,
      volume: quote.volume,
      // Calculate returns from time series data
      returns: getTimeSeriesReturns(timeSeries.values)
    }
  } catch (error) {
    console.error('Error fetching S&P 500 data:', error)
    return null
  }
}

Example: Fetching Bitcoin data with CoinGecko

async function getRealBitcoinData() {
  try {
    const price = await fetchCoinGeckoPrice('bitcoin')
    const chart = await fetchCoinGeckoMarketChart('bitcoin', 365)

    return {
      price: price.usd,
      change24h: price.usd_24h_change,
      marketCap: price.usd_market_cap,
      // Process chart data for different time periods
    }
  } catch (error) {
    console.error('Error fetching Bitcoin data:', error)
    return null
  }
}
*/
