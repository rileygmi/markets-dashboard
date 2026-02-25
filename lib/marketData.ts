import { AssetReturn, MarketDetail, SectorReturn, CategoryReturn, CryptoReturn } from '@/types/market'
import axios from 'axios'

// =============================================================================
// CONFIGURATION
// =============================================================================

const TWELVE_DATA_API_KEY = process.env.NEXT_PUBLIC_TWELVE_DATA_API_KEY
const TWELVE_DATA_BASE_URL = 'https://api.twelvedata.com'
const COINGECKO_API_KEY = process.env.NEXT_PUBLIC_COINGECKO_API_KEY
const COINGECKO_BASE_URL = COINGECKO_API_KEY
  ? 'https://pro-api.coingecko.com/api/v3'
  : 'https://api.coingecko.com/api/v3'

// =============================================================================
// LOGGING
// =============================================================================

const LOG_PREFIX = '[MarketData]'

function log(message: string, data?: any) {
  const timestamp = new Date().toISOString()
  if (data !== undefined) {
    console.log(`${LOG_PREFIX} ${timestamp} - ${message}`, data)
  } else {
    console.log(`${LOG_PREFIX} ${timestamp} - ${message}`)
  }
}

function logError(message: string, error?: any) {
  const timestamp = new Date().toISOString()
  console.error(`${LOG_PREFIX} ${timestamp} - ERROR: ${message}`, error)
}

// Log configuration on load
log('=== CONFIGURATION ===')
log(`Twelve Data API Key: ${TWELVE_DATA_API_KEY ? `${TWELVE_DATA_API_KEY.substring(0, 8)}...` : 'NOT SET'}`)
log(`Twelve Data Base URL: ${TWELVE_DATA_BASE_URL}`)
log(`CoinGecko API Key: ${COINGECKO_API_KEY ? `${COINGECKO_API_KEY.substring(0, 8)}...` : 'NOT SET (using free tier)'}`)
log(`CoinGecko Base URL: ${COINGECKO_BASE_URL}`)

// Cache with longer duration to respect rate limits (8 requests/min on free tier)
const cache: Record<string, { data: any; timestamp: number }> = {}
const CACHE_DURATION = 10 * 60 * 1000 // 10 minutes to reduce API calls

function getCached<T>(key: string): T | null {
  const cached = cache[key]
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    const age = Math.round((Date.now() - cached.timestamp) / 1000)
    log(`CACHE HIT: ${key} (age: ${age}s)`)
    return cached.data as T
  }
  log(`CACHE MISS: ${key}`)
  return null
}

function setCache(key: string, data: any): void {
  log(`CACHE SET: ${key}`, { dataType: typeof data, isArray: Array.isArray(data), length: Array.isArray(data) ? data.length : 'N/A' })
  cache[key] = { data, timestamp: Date.now() }
}

// Rate limiting: track last request time
let lastTwelveDataRequest = 0
const MIN_REQUEST_INTERVAL = 8000 // 8 seconds between requests (safe for 8/min limit)

async function rateLimitedDelay(): Promise<void> {
  const now = Date.now()
  const timeSinceLastRequest = now - lastTwelveDataRequest
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    const waitTime = MIN_REQUEST_INTERVAL - timeSinceLastRequest
    log(`Rate limiting: waiting ${waitTime}ms before next Twelve Data request`)
    await new Promise(resolve => setTimeout(resolve, waitTime))
  }
  lastTwelveDataRequest = Date.now()
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function calculatePercentageChange(current: number, previous: number): string {
  if (!previous || previous === 0) {
    log(`calculatePercentageChange: previous is 0 or null (current=${current}, previous=${previous})`)
    return '0.00%'
  }
  const change = ((current - previous) / previous) * 100
  const formatted = change.toFixed(2)
  return change >= 0 ? `+${formatted}%` : `${formatted}%`
}

function formatVolume(volume: number): string {
  if (volume >= 1e9) return `${(volume / 1e9).toFixed(2)}B`
  if (volume >= 1e6) return `${(volume / 1e6).toFixed(2)}M`
  if (volume >= 1e3) return `${(volume / 1e3).toFixed(2)}K`
  return volume.toString()
}

// =============================================================================
// TWELVE DATA API - BATCH REQUESTS
// =============================================================================

interface TwelveDataQuote {
  symbol: string
  name: string
  close: string
  open: string
  high: string
  low: string
  volume: string
  previous_close: string
  change: string
  percent_change: string
  fifty_two_week?: {
    low: string
    high: string
  }
}

interface TwelveDataTimeSeriesValue {
  datetime: string
  open: string
  high: string
  low: string
  close: string
  volume: string
}

// Fetch multiple quotes in a single batch request
async function fetchTwelveDataBatchQuotes(symbols: string[]): Promise<Record<string, TwelveDataQuote>> {
  const cacheKey = `batch_quotes_${symbols.sort().join(',')}`
  const cached = getCached<Record<string, TwelveDataQuote>>(cacheKey)
  if (cached) return cached

  await rateLimitedDelay()

  const url = `${TWELVE_DATA_BASE_URL}/quote`
  log(`API CALL [Twelve Data Batch Quotes]: ${url}`)
  log(`Symbols: ${symbols.join(', ')}`)

  try {
    const response = await axios.get(url, {
      params: {
        symbol: symbols.join(','),
        apikey: TWELVE_DATA_API_KEY
      }
    })

    log(`API RESPONSE [Twelve Data Batch Quotes]: Status ${response.status}`)
    log(`Response data keys:`, Object.keys(response.data))

    const result: Record<string, TwelveDataQuote> = {}

    // Handle single vs multiple symbol response
    if (symbols.length === 1) {
      if (!response.data.code) {
        result[symbols[0]] = response.data
        log(`Parsed quote for ${symbols[0]}:`, { close: response.data.close, percent_change: response.data.percent_change })
      } else {
        logError(`Twelve Data error for ${symbols[0]}:`, response.data)
      }
    } else {
      for (const symbol of symbols) {
        if (response.data[symbol] && !response.data[symbol].code) {
          result[symbol] = response.data[symbol]
          log(`Parsed quote for ${symbol}:`, { close: response.data[symbol].close, percent_change: response.data[symbol].percent_change })
        } else if (response.data[symbol]?.code) {
          logError(`Twelve Data error for ${symbol}:`, response.data[symbol])
        } else {
          logError(`No data found for ${symbol} in response`)
        }
      }
    }

    log(`Successfully parsed ${Object.keys(result).length}/${symbols.length} quotes`)
    setCache(cacheKey, result)
    return result
  } catch (error: any) {
    logError('Error fetching batch quotes:', { message: error.message, response: error.response?.data })
    return {}
  }
}

// Fetch time series for a single symbol (needed for historical returns)
async function fetchTwelveDataTimeSeries(
  symbol: string,
  outputsize: number = 365
): Promise<TwelveDataTimeSeriesValue[] | null> {
  const cacheKey = `timeseries_${symbol}_${outputsize}`
  const cached = getCached<TwelveDataTimeSeriesValue[]>(cacheKey)
  if (cached) return cached

  await rateLimitedDelay()

  const url = `${TWELVE_DATA_BASE_URL}/time_series`
  log(`API CALL [Twelve Data Time Series]: ${url}`)
  log(`Symbol: ${symbol}, interval: 1day, outputsize: ${outputsize}`)

  try {
    const response = await axios.get(url, {
      params: {
        symbol,
        interval: '1day',
        outputsize,
        apikey: TWELVE_DATA_API_KEY
      }
    })

    log(`API RESPONSE [Twelve Data Time Series ${symbol}]: Status ${response.status}`)

    if (response.data.code) {
      const errorCode = response.data.code
      const errorMsg = response.data.message || 'Unknown error'

      if (errorCode === 429) {
        logError(`⚠️ TWELVE DATA RATE LIMIT EXCEEDED for ${symbol}:`, errorMsg)
        console.error(`[MarketData] ⚠️ API RATE LIMIT: ${errorMsg}`)
      } else {
        logError(`Twelve Data time series error for ${symbol}:`, { code: errorCode, message: errorMsg })
      }
      return null
    }

    const values = response.data.values || []
    log(`Time series for ${symbol}: ${values.length} data points`)

    if (values.length > 0) {
      log(`${symbol} - First entry (most recent):`, values[0])
      log(`${symbol} - Last entry (oldest):`, values[values.length - 1])
    }

    setCache(cacheKey, values)
    return values
  } catch (error: any) {
    logError(`Error fetching time series for ${symbol}:`, { message: error.message, response: error.response?.data })
    return null
  }
}

// =============================================================================
// COINGECKO API FUNCTIONS (No rate limit issues)
// =============================================================================

interface CoinGeckoMarketData {
  id: string
  symbol: string
  name: string
  current_price: number
  market_cap: number
  total_volume: number
  high_24h: number
  low_24h: number
  price_change_percentage_24h: number
  price_change_percentage_7d_in_currency?: number
  price_change_percentage_30d_in_currency?: number
  price_change_percentage_1y_in_currency?: number
  ath: number
  atl: number
}

async function fetchCoinGeckoMarkets(): Promise<CoinGeckoMarketData[]> {
  const cacheKey = 'coingecko_markets'
  const cached = getCached<CoinGeckoMarketData[]>(cacheKey)
  if (cached) return cached

  const url = `${COINGECKO_BASE_URL}/coins/markets`
  log(`API CALL [CoinGecko Markets]: ${url}`)
  log(`Using Pro API: ${COINGECKO_API_KEY ? 'YES' : 'NO (free tier)'}`)

  try {
    const response = await axios.get(url, {
      params: {
        vs_currency: 'usd',
        ids: 'bitcoin,ethereum,binancecoin,cardano,solana',
        order: 'market_cap_desc',
        per_page: 10,
        page: 1,
        sparkline: false,
        price_change_percentage: '24h,7d,30d,1y'
      },
      headers: COINGECKO_API_KEY ? { 'x-cg-pro-api-key': COINGECKO_API_KEY } : {}
    })

    log(`API RESPONSE [CoinGecko Markets]: Status ${response.status}`)
    log(`Received ${response.data.length} coins`)

    for (const coin of response.data) {
      log(`${coin.id}: price=${coin.current_price}, 24h=${coin.price_change_percentage_24h?.toFixed(2)}%, 7d=${coin.price_change_percentage_7d_in_currency?.toFixed(2)}%`)
    }

    setCache(cacheKey, response.data)
    return response.data
  } catch (error: any) {
    logError('Error fetching CoinGecko markets:', { message: error.message, status: error.response?.status, data: error.response?.data })
    return []
  }
}

async function fetchCoinGeckoMarketChart(coinId: string, days: number): Promise<number[][] | null> {
  const cacheKey = `coingecko_chart_${coinId}_${days}`
  const cached = getCached<number[][]>(cacheKey)
  if (cached) return cached

  const url = `${COINGECKO_BASE_URL}/coins/${coinId}/market_chart`
  log(`API CALL [CoinGecko Market Chart]: ${url}`)
  log(`CoinId: ${coinId}, days: ${days}`)

  try {
    const response = await axios.get(url, {
      params: {
        vs_currency: 'usd',
        days
      },
      headers: COINGECKO_API_KEY ? { 'x-cg-pro-api-key': COINGECKO_API_KEY } : {}
    })

    log(`API RESPONSE [CoinGecko Market Chart ${coinId}]: Status ${response.status}`)

    const prices = response.data.prices || []
    log(`${coinId} chart: ${prices.length} price points over ${days} days`)

    if (prices.length > 0) {
      log(`${coinId} - First price (oldest): ${prices[0][1]?.toFixed(2)} at ${new Date(prices[0][0]).toISOString()}`)
      log(`${coinId} - Last price (most recent): ${prices[prices.length - 1][1]?.toFixed(2)} at ${new Date(prices[prices.length - 1][0]).toISOString()}`)
    }

    setCache(cacheKey, prices)
    return prices
  } catch (error: any) {
    logError(`Error fetching CoinGecko chart for ${coinId}:`, { message: error.message, status: error.response?.status, data: error.response?.data })
    return null
  }
}

// =============================================================================
// RETURN CALCULATION HELPERS
// =============================================================================

function getReturnFromTimeSeries(
  timeSeries: TwelveDataTimeSeriesValue[],
  daysAgo: number
): string {
  if (!timeSeries || timeSeries.length < 2) {
    log(`getReturnFromTimeSeries: Insufficient data (length: ${timeSeries?.length || 0}, need at least 2)`)
    return '0.00%'
  }

  const current = parseFloat(timeSeries[0]?.close || '0')
  const targetIndex = Math.min(daysAgo, timeSeries.length - 1)
  const previous = parseFloat(timeSeries[targetIndex]?.close || '0')

  const result = calculatePercentageChange(current, previous)
  log(`getReturnFromTimeSeries: daysAgo=${daysAgo}, current=${current.toFixed(2)}, previous=${previous.toFixed(2)} (index ${targetIndex}), result=${result}`)

  return result
}

function getYTDReturn(timeSeries: TwelveDataTimeSeriesValue[]): string {
  if (!timeSeries || timeSeries.length < 2) {
    log(`getYTDReturn: Insufficient data (length: ${timeSeries?.length || 0})`)
    return '0.00%'
  }

  const current = parseFloat(timeSeries[0]?.close || '0')
  const currentYear = new Date().getFullYear()

  // Find the last trading day of previous year
  const yearStartEntry = timeSeries.find(entry => {
    const entryDate = new Date(entry.datetime)
    return entryDate.getFullYear() === currentYear - 1 && entryDate.getMonth() === 11
  }) || timeSeries[timeSeries.length - 1]

  const yearStartPrice = parseFloat(yearStartEntry?.close || '0')
  const result = calculatePercentageChange(current, yearStartPrice)

  log(`getYTDReturn: current=${current.toFixed(2)}, yearStart=${yearStartPrice.toFixed(2)} (date: ${yearStartEntry?.datetime}), result=${result}`)

  return result
}

// =============================================================================
// ALL SYMBOLS WE NEED
// =============================================================================

const ALL_STOCK_SYMBOLS = [
  'SPY', 'QQQ', 'DIA', 'IWM', 'VIX',  // US Indices
  'EWJ', 'EWU', 'EWG', 'FXI',          // International ETFs
  'GLD', 'SLV', 'USO', 'UNG', 'DBA', 'DJP', // Commodities
  'UUP',                                // USD
  'XLK', 'XLV', 'XLF', 'XLY', 'XLE',  // Sectors
  'TLT', 'LQD', 'MUB', 'HYG', 'BWX', 'AGG', // Fixed Income
]

// Pre-fetch all data at once and cache it
let allTimeSeriesData: Record<string, TwelveDataTimeSeriesValue[]> = {}
let lastFullFetch = 0
const FULL_FETCH_INTERVAL = 10 * 60 * 1000 // 10 minutes

async function ensureAllDataLoaded(): Promise<void> {
  log('=== ensureAllDataLoaded() called ===')
  const now = Date.now()

  // Check if we have recent cached data for all symbols
  log(`Checking cache for ${ALL_STOCK_SYMBOLS.length} symbols...`)
  const cachedSymbols: string[] = []
  const uncachedSymbols: string[] = []

  for (const symbol of ALL_STOCK_SYMBOLS) {
    const cached = getCached<TwelveDataTimeSeriesValue[]>(`timeseries_${symbol}_260`)
    if (cached !== null) {
      cachedSymbols.push(symbol)
    } else {
      uncachedSymbols.push(symbol)
    }
  }

  log(`Cached symbols (${cachedSymbols.length}): ${cachedSymbols.join(', ')}`)
  log(`Uncached symbols (${uncachedSymbols.length}): ${uncachedSymbols.join(', ')}`)

  if (uncachedSymbols.length === 0) {
    // Load from cache
    log('All symbols cached - loading from cache')
    for (const symbol of ALL_STOCK_SYMBOLS) {
      allTimeSeriesData[symbol] = getCached<TwelveDataTimeSeriesValue[]>(`timeseries_${symbol}_260`) || []
      log(`Loaded ${symbol}: ${allTimeSeriesData[symbol].length} data points`)
    }
    return
  }

  // Need to fetch data - do it sequentially with rate limiting
  log(`Fetching fresh market data for ${uncachedSymbols.length} symbols (this may take a moment due to rate limits)...`)

  for (const symbol of ALL_STOCK_SYMBOLS) {
    const cached = getCached<TwelveDataTimeSeriesValue[]>(`timeseries_${symbol}_260`)
    if (cached) {
      allTimeSeriesData[symbol] = cached
      log(`Using cached data for ${symbol}: ${cached.length} data points`)
    } else {
      log(`Fetching data for ${symbol}...`)
      const data = await fetchTwelveDataTimeSeries(symbol, 260)
      allTimeSeriesData[symbol] = data || []
      log(`Fetched ${symbol}: ${allTimeSeriesData[symbol].length} data points`)

      if (!data || data.length === 0) {
        logError(`WARNING: No data received for ${symbol}!`)
      }
    }
  }

  lastFullFetch = now
  log('=== ensureAllDataLoaded() complete ===')

  // Summary
  log('Data summary:')
  for (const symbol of ALL_STOCK_SYMBOLS) {
    const data = allTimeSeriesData[symbol] || []
    log(`  ${symbol}: ${data.length} data points ${data.length === 0 ? '⚠️ EMPTY!' : '✓'}`)
  }
}

// =============================================================================
// MAIN DATA FUNCTIONS
// =============================================================================

const ASSET_CONFIG: Record<string, { symbol: string; type: 'stock' | 'crypto' }> = {
  'BTC': { symbol: 'bitcoin', type: 'crypto' },
  'S&P500': { symbol: 'SPY', type: 'stock' },
  'QQQ': { symbol: 'QQQ', type: 'stock' },
  'Gold': { symbol: 'GLD', type: 'stock' },
  'DJI': { symbol: 'DIA', type: 'stock' },
  'Russell': { symbol: 'IWM', type: 'stock' },
  'VIX': { symbol: 'VIX', type: 'stock' },
  'Oil': { symbol: 'USO', type: 'stock' },
  'DXY': { symbol: 'UUP', type: 'stock' },
  'Nikkei': { symbol: 'EWJ', type: 'stock' },
  'FTSE': { symbol: 'EWU', type: 'stock' },
  'DAX': { symbol: 'EWG', type: 'stock' },
  'Shanghai': { symbol: 'FXI', type: 'stock' },
}

export async function getAssetReturns(): Promise<AssetReturn[]> {
  log('=== getAssetReturns() called ===')
  await ensureAllDataLoaded()

  const results: AssetReturn[] = []

  // Fetch crypto data (no rate limit issues with CoinGecko)
  log('Fetching crypto data from CoinGecko...')
  const cryptoData = await fetchCoinGeckoMarkets()
  const bitcoinData = cryptoData.find(c => c.id === 'bitcoin')
  log(`Bitcoin data found: ${!!bitcoinData}`, bitcoinData ? { price: bitcoinData.current_price } : null)

  const btcChart365 = await fetchCoinGeckoMarketChart('bitcoin', 365)
  const btcChart1825 = await fetchCoinGeckoMarketChart('bitcoin', 1825)
  log(`Bitcoin chart data: 365d=${btcChart365?.length || 0} points, 1825d=${btcChart1825?.length || 0} points`)

  for (const [asset, config] of Object.entries(ASSET_CONFIG)) {
    log(`Processing asset: ${asset} (symbol: ${config.symbol}, type: ${config.type})`)

    if (config.type === 'crypto') {
      if (bitcoinData && btcChart365) {
        const current = bitcoinData.current_price
        const prices = btcChart365
        const day1Ago = prices[prices.length - 2]?.[1] || current
        const week1Ago = prices[prices.length - 8]?.[1] || current
        const month1Ago = prices[prices.length - 31]?.[1] || current

        // Calculate days since start of year for YTD
        const now = new Date()
        const startOfYear = new Date(now.getFullYear(), 0, 1)
        const daysSinceYearStart = Math.floor((now.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24))
        const ytdPrice = prices[Math.max(0, prices.length - daysSinceYearStart)]?.[1] || current

        const year1Ago = prices[0]?.[1] || current
        const year5Ago = btcChart1825?.[0]?.[1] || current

        log(`BTC prices: current=${current}, 1d=${day1Ago}, 1w=${week1Ago}, 1m=${month1Ago}, ytd=${ytdPrice}, 1y=${year1Ago}, 5y=${year5Ago}`)

        const returns = {
          asset,
          '1D': calculatePercentageChange(current, day1Ago),
          '1W': calculatePercentageChange(current, week1Ago),
          '1M': calculatePercentageChange(current, month1Ago),
          'YTD': calculatePercentageChange(current, ytdPrice),
          '1Y': calculatePercentageChange(current, year1Ago),
          '5Y': calculatePercentageChange(current, year5Ago),
        }
        log(`${asset} returns:`, returns)
        results.push(returns)
      } else {
        log(`${asset}: Missing data - bitcoinData=${!!bitcoinData}, btcChart365=${!!btcChart365}`)
        results.push({
          asset,
          '1D': '0.00%', '1W': '0.00%', '1M': '0.00%',
          'YTD': '0.00%', '1Y': '0.00%', '5Y': '0.00%'
        })
      }
    } else {
      const timeSeries = allTimeSeriesData[config.symbol] || []
      log(`${asset} (${config.symbol}): ${timeSeries.length} time series data points`)

      if (timeSeries.length > 0) {
        log(`Calculating returns for ${asset}...`)
        const returns = {
          asset,
          '1D': getReturnFromTimeSeries(timeSeries, 1),
          '1W': getReturnFromTimeSeries(timeSeries, 5),
          '1M': getReturnFromTimeSeries(timeSeries, 21),
          'YTD': getYTDReturn(timeSeries),
          '1Y': getReturnFromTimeSeries(timeSeries, 252),
          '5Y': getReturnFromTimeSeries(timeSeries, Math.min(1260, timeSeries.length - 1)),
        }
        log(`${asset} returns:`, returns)
        results.push(returns)
      } else {
        logError(`${asset} (${config.symbol}): NO DATA - returning zeros!`)
        results.push({
          asset,
          '1D': '0.00%', '1W': '0.00%', '1M': '0.00%',
          'YTD': '0.00%', '1Y': '0.00%', '5Y': '0.00%'
        })
      }
    }
  }

  log('=== getAssetReturns() complete ===')
  log('Final results:', results)
  return results
}

export async function getMarketDetails(): Promise<Record<string, MarketDetail>> {
  log('=== getMarketDetails() called ===')
  const details: Record<string, MarketDetail> = {}

  const marketSymbols: Record<string, { symbol: string; type: 'stock' | 'crypto' }> = {
    'S&P': { symbol: 'SPY', type: 'stock' },
    'QQQ': { symbol: 'QQQ', type: 'stock' },
    'Dow': { symbol: 'DIA', type: 'stock' },
    'VIX': { symbol: 'VIX', type: 'stock' },
    'Bitcoin': { symbol: 'bitcoin', type: 'crypto' },
    'Gold': { symbol: 'GLD', type: 'stock' },
    'USD': { symbol: 'UUP', type: 'stock' },
    'Oil': { symbol: 'USO', type: 'stock' },
  }

  // Fetch crypto data
  log('Fetching crypto data for market details...')
  const cryptoData = await fetchCoinGeckoMarkets()
  const bitcoinData = cryptoData.find(c => c.id === 'bitcoin')
  log(`Bitcoin data for details: ${!!bitcoinData}`)

  // Batch fetch all stock quotes
  const stockSymbols = Object.values(marketSymbols)
    .filter(c => c.type === 'stock')
    .map(c => c.symbol)

  log(`Fetching batch quotes for: ${stockSymbols.join(', ')}`)
  const quotes = await fetchTwelveDataBatchQuotes(stockSymbols)
  log(`Received quotes for: ${Object.keys(quotes).join(', ')}`)

  for (const [name, config] of Object.entries(marketSymbols)) {
    log(`Processing market detail: ${name} (symbol: ${config.symbol}, type: ${config.type})`)

    if (config.type === 'crypto') {
      if (bitcoinData) {
        details[name] = {
          name,
          price: bitcoinData.current_price,
          marketCap: formatVolume(bitcoinData.market_cap),
          range: `${bitcoinData.low_24h?.toFixed(2) || 0} - ${bitcoinData.high_24h?.toFixed(2) || 0}`,
          volume: `${formatVolume(bitcoinData.total_volume)} ${bitcoinData.price_change_percentage_24h >= 0 ? '+' : ''}${bitcoinData.price_change_percentage_24h?.toFixed(2) || 0}%`,
          avgVolume10D: bitcoinData.total_volume,
          avgVolume52W: bitcoinData.total_volume,
          high52W: bitcoinData.ath,
          low52W: bitcoinData.atl,
        }
        log(`${name} detail:`, details[name])
      } else {
        logError(`${name}: No bitcoin data available`)
      }
    } else {
      const quote = quotes[config.symbol]

      if (quote) {
        const price = parseFloat(quote.close) || 0
        const high = parseFloat(quote.high) || 0
        const low = parseFloat(quote.low) || 0
        const volume = parseFloat(quote.volume) || 0
        const percentChange = parseFloat(quote.percent_change) || 0
        const high52W = parseFloat(quote.fifty_two_week?.high || '0')
        const low52W = parseFloat(quote.fifty_two_week?.low || '0')

        details[name] = {
          name,
          price,
          range: `${low.toFixed(2)} - ${high.toFixed(2)}`,
          volume: `${formatVolume(volume)} ${percentChange >= 0 ? '+' : ''}${percentChange.toFixed(2)}%`,
          avgVolume10D: volume,
          high52W,
          low52W,
        }
        log(`${name} detail:`, details[name])
      } else {
        logError(`${name} (${config.symbol}): No quote data received - setting defaults`)
        details[name] = {
          name,
          price: 0,
          range: 'N/A',
          volume: 'N/A',
          avgVolume10D: 0,
          high52W: 0,
          low52W: 0,
        }
      }
    }
  }

  log('=== getMarketDetails() complete ===')
  log('Final details:', details)
  return details
}

export async function getSectorReturns(): Promise<SectorReturn[]> {
  log('=== getSectorReturns() called ===')
  await ensureAllDataLoaded()

  const sectorETFs: Record<string, string> = {
    'Technology': 'XLK',
    'Healthcare': 'XLV',
    'Financials': 'XLF',
    'Consumer Disc.': 'XLY',
    'Energy': 'XLE',
    'S&P 500': 'SPY',
  }

  const results: SectorReturn[] = []

  for (const [sector, symbol] of Object.entries(sectorETFs)) {
    const timeSeries = allTimeSeriesData[symbol] || []
    log(`Sector ${sector} (${symbol}): ${timeSeries.length} data points`)

    if (timeSeries.length > 0) {
      const returns = {
        sector,
        '1M': getReturnFromTimeSeries(timeSeries, 21),
        'YTD': getYTDReturn(timeSeries),
        '1Y': getReturnFromTimeSeries(timeSeries, 252),
      }
      log(`${sector} returns:`, returns)
      results.push(returns)
    } else {
      logError(`${sector} (${symbol}): NO DATA - returning zeros!`)
      results.push({
        sector,
        '1M': '0.00%',
        'YTD': '0.00%',
        '1Y': '0.00%',
      })
    }
  }

  log('=== getSectorReturns() complete ===')
  return results
}

export async function getFixedIncomeReturns(): Promise<CategoryReturn[]> {
  log('=== getFixedIncomeReturns() called ===')
  await ensureAllDataLoaded()

  const bondETFs: Record<string, string> = {
    'Treasury': 'TLT',
    'Corporate': 'LQD',
    'Municipal': 'MUB',
    'High Yield': 'HYG',
    'International': 'BWX',
    'Agg Bond': 'AGG',
  }

  const results: CategoryReturn[] = []

  for (const [category, symbol] of Object.entries(bondETFs)) {
    const timeSeries = allTimeSeriesData[symbol] || []
    log(`Fixed Income ${category} (${symbol}): ${timeSeries.length} data points`)

    if (timeSeries.length > 0) {
      const returns = {
        category,
        '1M': getReturnFromTimeSeries(timeSeries, 21),
        'YTD': getYTDReturn(timeSeries),
        '1Y': getReturnFromTimeSeries(timeSeries, 252),
      }
      log(`${category} returns:`, returns)
      results.push(returns)
    } else {
      logError(`${category} (${symbol}): NO DATA - returning zeros!`)
      results.push({
        category,
        '1M': '0.00%',
        'YTD': '0.00%',
        '1Y': '0.00%',
      })
    }
  }

  log('=== getFixedIncomeReturns() complete ===')
  return results
}

export async function getCommoditiesReturns(): Promise<CategoryReturn[]> {
  log('=== getCommoditiesReturns() called ===')
  await ensureAllDataLoaded()

  const commodityETFs: Record<string, string> = {
    'Gold': 'GLD',
    'Silver': 'SLV',
    'Crude Oil': 'USO',
    'Natural Gas': 'UNG',
    'Agriculture': 'DBA',
    'Commodities': 'DJP',
  }

  const results: CategoryReturn[] = []

  for (const [category, symbol] of Object.entries(commodityETFs)) {
    const timeSeries = allTimeSeriesData[symbol] || []
    log(`Commodity ${category} (${symbol}): ${timeSeries.length} data points`)

    if (timeSeries.length > 0) {
      const returns = {
        category,
        '1M': getReturnFromTimeSeries(timeSeries, 21),
        'YTD': getYTDReturn(timeSeries),
        '1Y': getReturnFromTimeSeries(timeSeries, 252),
      }
      log(`${category} returns:`, returns)
      results.push(returns)
    } else {
      logError(`${category} (${symbol}): NO DATA - returning zeros!`)
      results.push({
        category,
        '1M': '0.00%',
        'YTD': '0.00%',
        '1Y': '0.00%',
      })
    }
  }

  log('=== getCommoditiesReturns() complete ===')
  return results
}

export async function getCryptoReturns(): Promise<CryptoReturn[]> {
  log('=== getCryptoReturns() called ===')
  const cryptoIds = ['bitcoin', 'ethereum', 'binancecoin', 'cardano', 'solana']
  const cryptoNames: Record<string, string> = {
    'bitcoin': 'Bitcoin',
    'ethereum': 'Ethereum',
    'binancecoin': 'Binance Coin',
    'cardano': 'Cardano',
    'solana': 'Solana',
  }

  const results: CryptoReturn[] = []
  log('Fetching CoinGecko markets...')
  const marketData = await fetchCoinGeckoMarkets()
  log(`Received ${marketData.length} coins from CoinGecko markets`)

  for (const coinId of cryptoIds) {
    log(`Processing crypto: ${coinId}`)
    const coin = marketData.find(c => c.id === coinId)
    const chart365 = await fetchCoinGeckoMarketChart(coinId, 365)

    if (coin && chart365 && chart365.length > 0) {
      const current = coin.current_price
      const month1Ago = chart365[Math.max(0, chart365.length - 31)]?.[1] || current

      const now = new Date()
      const startOfYear = new Date(now.getFullYear(), 0, 1)
      const daysSinceYearStart = Math.floor((now.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24))
      const ytdPrice = chart365[Math.max(0, chart365.length - daysSinceYearStart)]?.[1] || current

      const year1Ago = chart365[0]?.[1] || current

      log(`${coinId} prices: current=${current}, 1m=${month1Ago}, ytd=${ytdPrice}, 1y=${year1Ago}`)

      const returns = {
        currency: cryptoNames[coinId],
        '1M': calculatePercentageChange(current, month1Ago),
        'YTD': calculatePercentageChange(current, ytdPrice),
        '1Y': calculatePercentageChange(current, year1Ago),
      }
      log(`${coinId} returns:`, returns)
      results.push(returns)
    } else {
      logError(`${coinId}: Missing data - coin=${!!coin}, chart365=${chart365?.length || 0} points`)
      results.push({
        currency: cryptoNames[coinId],
        '1M': '0.00%',
        'YTD': '0.00%',
        '1Y': '0.00%',
      })
    }
  }

  // Add Crypto Market total (average of all)
  if (results.length > 0) {
    const avg1M = results.reduce((sum, r) => sum + parseFloat(r['1M']), 0) / results.length
    const avgYTD = results.reduce((sum, r) => sum + parseFloat(r['YTD']), 0) / results.length
    const avg1Y = results.reduce((sum, r) => sum + parseFloat(r['1Y']), 0) / results.length

    const marketReturns = {
      currency: 'Crypto Market',
      '1M': `${avg1M >= 0 ? '+' : ''}${avg1M.toFixed(2)}%`,
      'YTD': `${avgYTD >= 0 ? '+' : ''}${avgYTD.toFixed(2)}%`,
      '1Y': `${avg1Y >= 0 ? '+' : ''}${avg1Y.toFixed(2)}%`,
    }
    log('Crypto Market average returns:', marketReturns)
    results.push(marketReturns)
  }

  log('=== getCryptoReturns() complete ===')
  log('Final crypto results:', results)
  return results
}
