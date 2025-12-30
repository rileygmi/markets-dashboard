'use client'

import { useEffect, useState } from 'react'
import { AssetReturn, MarketDetail } from '@/types/market'
import { getAssetReturns, getMarketDetails } from '@/lib/marketData'

export default function OverviewTab() {
  const [assetReturns, setAssetReturns] = useState<AssetReturn[]>([])
  const [marketDetails, setMarketDetails] = useState<Record<string, MarketDetail>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const [returns, details] = await Promise.all([
        getAssetReturns(),
        getMarketDetails()
      ])
      setAssetReturns(returns)
      setMarketDetails(details)
      setLoading(false)
    }
    fetchData()
  }, [])

  const formatValue = (value: string) => {
    const isPositive = value.startsWith('+')
    const isNegative = value.startsWith('-')
    const isZero = value === '0%'

    return (
      <span className={`${
        isPositive ? 'text-green-600' :
        isNegative ? 'text-red-600' :
        'text-gray-900'
      }`}>
        {value}
      </span>
    )
  }

  if (loading) {
    return <div className="text-center py-12">Loading market data...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left side: Assets Table */}
      <div className="border-2 border-gray-900 rounded-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-gray-900">
              <th className="text-left p-3 font-bold bg-white">ASSET</th>
              <th className="text-left p-3 font-bold bg-white">1D</th>
              <th className="text-left p-3 font-bold bg-white">1W</th>
              <th className="text-left p-3 font-bold bg-white">1M</th>
              <th className="text-left p-3 font-bold bg-white">YTD</th>
              <th className="text-left p-3 font-bold bg-white">1Y</th>
              <th className="text-left p-3 font-bold bg-white">5Y</th>
            </tr>
          </thead>
          <tbody>
            {assetReturns.map((asset, idx) => (
              <tr key={asset.asset} className={idx < assetReturns.length - 1 ? 'border-b border-gray-300' : ''}>
                <td className="p-3 font-medium">{asset.asset}</td>
                <td className="p-3">{formatValue(asset['1D'])}</td>
                <td className="p-3">{formatValue(asset['1W'])}</td>
                <td className="p-3">{formatValue(asset['1M'])}</td>
                <td className="p-3">{formatValue(asset['YTD'])}</td>
                <td className="p-3">{formatValue(asset['1Y'])}</td>
                <td className="p-3">{formatValue(asset['5Y'])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Right side: Market Detail Cards */}
      <div className="grid grid-cols-1 gap-6">
        {/* Row 1: S&P, QQQ, Dow */}
        <div className="grid grid-cols-3 gap-4">
          <MarketCard details={marketDetails['S&P']} />
          <MarketCard details={marketDetails['QQQ']} />
          <MarketCard details={marketDetails['Dow']} />
        </div>

        {/* Row 2: VIX, Bitcoin, Gold */}
        <div className="grid grid-cols-3 gap-4">
          <MarketCard details={marketDetails['VIX']} />
          <MarketCard details={marketDetails['Bitcoin']} />
          <MarketCard details={marketDetails['Gold']} />
        </div>

        {/* Row 3: USD, Oil */}
        <div className="grid grid-cols-3 gap-4">
          <MarketCard details={marketDetails['USD']} />
          <MarketCard details={marketDetails['Oil']} />
          <div></div>
        </div>
      </div>
    </div>
  )
}

function MarketCard({ details }: { details?: MarketDetail }) {
  if (!details) return null

  const formatNumber = (num: number) => {
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  const formatChange = (value: string) => {
    if (value.includes('-')) {
      return <span className="text-red-600">{value}</span>
    } else if (value.includes('+')) {
      return <span className="text-green-600">{value}</span>
    }
    return value
  }

  return (
    <div className="border-2 border-gray-900 rounded-sm p-3 bg-gray-50">
      <div className="text-center font-bold text-sm mb-2 border-b border-gray-400 pb-2">
        {details.name}
      </div>
      <div className="space-y-1 text-xs">
        <div className="flex justify-between">
          <span className="text-gray-700">Price:</span>
          <span className="font-medium">{formatNumber(details.price)}</span>
        </div>
        {details.marketCap && (
          <div className="flex justify-between">
            <span className="text-gray-700">Market:</span>
            <span className="font-medium">{details.marketCap}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-gray-700">Range:</span>
          <span className="font-medium text-right">{details.range}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-700">Volume:</span>
          <span className="font-medium text-right">{formatChange(details.volume)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-700">10D Avg Vol:</span>
          <span className="font-medium">{details.avgVolume10D.toFixed(2)}</span>
        </div>
        {details.avgVolume52W && (
          <div className="flex justify-between">
            <span className="text-gray-700">52-Week Avg:</span>
            <span className="font-medium">{formatNumber(details.avgVolume52W)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-gray-700">52-Week High:</span>
          <span className="font-medium text-right">{formatChange(`${formatNumber(details.high52W)} +${((details.high52W / details.price - 1) * 100).toFixed(2)}%`)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-700">52-Week Low:</span>
          <span className="font-medium text-right">{formatChange(`${formatNumber(details.low52W)} -${((1 - details.low52W / details.price) * 100).toFixed(2)}%`)}</span>
        </div>
      </div>
    </div>
  )
}
