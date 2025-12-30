export interface AssetReturn {
  asset: string
  '1D': string
  '1W': string
  '1M': string
  'YTD': string
  '1Y': string
  '5Y': string
}

export interface MarketDetail {
  name: string
  price: number
  marketCap?: string
  range: string
  volume: string
  avgVolume10D: number
  avgVolume52W?: number
  high52W: number
  low52W: number
}

export interface SectorReturn {
  sector: string
  '1M': string
  'YTD': string
  '1Y': string
}

export interface CategoryReturn {
  category: string
  '1M': string
  'YTD': string
  '1Y': string
}

export interface CryptoReturn {
  currency: string
  '1M': string
  'YTD': string
  '1Y': string
}
