'use client'

import { useEffect, useState } from 'react'
import { SectorReturn, CategoryReturn, CryptoReturn } from '@/types/market'
import { getSectorReturns, getFixedIncomeReturns, getCommoditiesReturns, getCryptoReturns } from '@/lib/marketData'

export default function ReturnProfilesTab() {
  const [sectorReturns, setSectorReturns] = useState<SectorReturn[]>([])
  const [fixedIncomeReturns, setFixedIncomeReturns] = useState<CategoryReturn[]>([])
  const [commoditiesReturns, setCommoditiesReturns] = useState<CategoryReturn[]>([])
  const [cryptoReturns, setCryptoReturns] = useState<CryptoReturn[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const [sectors, fixedIncome, commodities, crypto] = await Promise.all([
        getSectorReturns(),
        getFixedIncomeReturns(),
        getCommoditiesReturns(),
        getCryptoReturns()
      ])
      setSectorReturns(sectors)
      setFixedIncomeReturns(fixedIncome)
      setCommoditiesReturns(commodities)
      setCryptoReturns(crypto)
      setLoading(false)
    }
    fetchData()
  }, [])

  const formatValue = (value: string) => {
    const isPositive = value.startsWith('+')
    const isNegative = value.startsWith('-')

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
    return <div className="text-center py-12">Loading return profiles...</div>
  }

  return (
    <div className="grid grid-cols-1 gap-6">
      {/* Top row: Sectors, Fixed Income, Commodities */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* US Equity Sectors */}
        <div className="border-2 border-gray-900 rounded-sm overflow-hidden">
          <div className="text-center font-bold text-lg p-4 border-b-2 border-gray-900 bg-white">
            US Equity Sectors
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-900">
                <th className="text-left p-3 font-bold bg-white">Sector</th>
                <th className="text-left p-3 font-bold bg-white">1M</th>
                <th className="text-left p-3 font-bold bg-white">YTD</th>
                <th className="text-left p-3 font-bold bg-white">1Y</th>
              </tr>
            </thead>
            <tbody>
              {sectorReturns.map((sector, idx) => (
                <tr key={sector.sector} className={idx < sectorReturns.length - 1 ? 'border-b border-gray-300' : ''}>
                  <td className="p-3 font-medium">{sector.sector}</td>
                  <td className="p-3">{formatValue(sector['1M'])}</td>
                  <td className="p-3">{formatValue(sector['YTD'])}</td>
                  <td className="p-3">{formatValue(sector['1Y'])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Fixed Income */}
        <div className="border-2 border-gray-900 rounded-sm overflow-hidden">
          <div className="text-center font-bold text-lg p-4 border-b-2 border-gray-900 bg-white">
            Fixed Income
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-900">
                <th className="text-left p-3 font-bold bg-white">Category</th>
                <th className="text-left p-3 font-bold bg-white">1M</th>
                <th className="text-left p-3 font-bold bg-white">YTD</th>
                <th className="text-left p-3 font-bold bg-white">1Y</th>
              </tr>
            </thead>
            <tbody>
              {fixedIncomeReturns.map((category, idx) => (
                <tr key={category.category} className={idx < fixedIncomeReturns.length - 1 ? 'border-b border-gray-300' : ''}>
                  <td className="p-3 font-medium">{category.category}</td>
                  <td className="p-3">{formatValue(category['1M'])}</td>
                  <td className="p-3">{formatValue(category['YTD'])}</td>
                  <td className="p-3">{formatValue(category['1Y'])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Commodities */}
        <div className="border-2 border-gray-900 rounded-sm overflow-hidden">
          <div className="text-center font-bold text-lg p-4 border-b-2 border-gray-900 bg-white">
            Commodities
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-900">
                <th className="text-left p-3 font-bold bg-white">Type</th>
                <th className="text-left p-3 font-bold bg-white">1M</th>
                <th className="text-left p-3 font-bold bg-white">YTD</th>
                <th className="text-left p-3 font-bold bg-white">1Y</th>
              </tr>
            </thead>
            <tbody>
              {commoditiesReturns.map((commodity, idx) => (
                <tr key={commodity.category} className={idx < commoditiesReturns.length - 1 ? 'border-b border-gray-300' : ''}>
                  <td className="p-3 font-medium">{commodity.category}</td>
                  <td className="p-3">{formatValue(commodity['1M'])}</td>
                  <td className="p-3">{formatValue(commodity['YTD'])}</td>
                  <td className="p-3">{formatValue(commodity['1Y'])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom row: Crypto Assets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="border-2 border-gray-900 rounded-sm overflow-hidden">
          <div className="text-center font-bold text-lg p-4 border-b-2 border-gray-900 bg-white">
            Crypto Assets
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-900">
                <th className="text-left p-3 font-bold bg-white">Currency</th>
                <th className="text-left p-3 font-bold bg-white">1M</th>
                <th className="text-left p-3 font-bold bg-white">YTD</th>
                <th className="text-left p-3 font-bold bg-white">1Y</th>
              </tr>
            </thead>
            <tbody>
              {cryptoReturns.map((crypto, idx) => (
                <tr key={crypto.currency} className={idx < cryptoReturns.length - 1 ? 'border-b border-gray-300' : ''}>
                  <td className="p-3 font-medium">{crypto.currency}</td>
                  <td className="p-3">{formatValue(crypto['1M'])}</td>
                  <td className="p-3">{formatValue(crypto['YTD'])}</td>
                  <td className="p-3">{formatValue(crypto['1Y'])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
