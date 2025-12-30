'use client'

import { useState } from 'react'
import OverviewTab from '@/components/OverviewTab'
import ReturnProfilesTab from '@/components/ReturnProfilesTab'

export default function Home() {
  const [activeTab, setActiveTab] = useState<'overview' | 'returnProfiles'>('overview')

  return (
    <main className="min-h-screen bg-white p-8">
      <h1 className="text-4xl font-bold text-center mb-8">Markets</h1>

      <div className="flex justify-center gap-4 mb-8">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-8 py-3 text-lg font-medium rounded border-2 transition-colors ${
            activeTab === 'overview'
              ? 'border-blue-600 text-blue-600 bg-white'
              : 'border-gray-300 text-gray-600 bg-white hover:border-gray-400'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('returnProfiles')}
          className={`px-8 py-3 text-lg font-medium rounded border-2 transition-colors ${
            activeTab === 'returnProfiles'
              ? 'border-blue-600 text-blue-600 bg-white'
              : 'border-gray-300 text-gray-600 bg-white hover:border-gray-400'
          }`}
        >
          Return Profiles
        </button>
      </div>

      {activeTab === 'overview' ? <OverviewTab /> : <ReturnProfilesTab />}
    </main>
  )
}
