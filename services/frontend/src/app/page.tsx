'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, Activity, AlertCircle, BarChart3 } from 'lucide-react'

import { Dashboard } from '@/components/Dashboard'
import { MarketOverview } from '@/components/MarketOverview'
import { PriceChart } from '@/components/PriceChart'
import { TechnicalIndicators } from '@/components/TechnicalIndicators'
import { AlertsPanel } from '@/components/AlertsPanel'
import { useWebSocket } from '@/hooks/useWebSocket'
import { useMarketData } from '@/hooks/useMarketData'

export default function HomePage() {
  const [selectedSymbol, setSelectedSymbol] = useState('BTC/USDT')
  const [timeframe, setTimeframe] = useState('1h')

  // WebSocket connection for real-time data
  const { isConnected, marketData, alerts } = useWebSocket()

  // Market data fetching
  const { data: historicalData, isLoading } = useMarketData(selectedSymbol, timeframe)

  const stats = [
    {
      label: 'Total Value',
      value: '$2.1T',
      change: '+5.2%',
      icon: TrendingUp,
      positive: true
    },
    {
      label: 'Active Pairs',
      value: '1,234',
      change: '+12',
      icon: Activity,
      positive: true
    },
    {
      label: 'Alerts',
      value: alerts?.length || 0,
      change: '-2',
      icon: AlertCircle,
      positive: false
    },
    {
      label: 'Volume 24h',
      value: '$89.2B',
      change: '+8.1%',
      icon: BarChart3,
      positive: true
    }
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
          CRYPTO VIZ
        </h1>
        <p className="text-xl text-gray-300 mb-2">
          Real-time Cryptocurrency Monitoring Platform
        </p>
        <div className="flex items-center justify-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-sm text-gray-400">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20"
          >
            <div className="flex items-center justify-between mb-4">
              <stat.icon className="w-8 h-8 text-blue-400" />
              <span className={`text-sm font-medium ${
                stat.positive ? 'text-green-400' : 'text-red-400'
              }`}>
                {stat.change}
              </span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{stat.value}</h3>
            <p className="text-gray-400 text-sm">{stat.label}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Main Dashboard */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Dashboard
          selectedSymbol={selectedSymbol}
          onSymbolChange={setSelectedSymbol}
          timeframe={timeframe}
          onTimeframeChange={setTimeframe}
        />
      </motion.div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Market Overview & Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="lg:col-span-2 space-y-8"
        >
          {/* Market Overview */}
          <MarketOverview marketData={marketData} />

          {/* Price Chart */}
          <PriceChart
            symbol={selectedSymbol}
            timeframe={timeframe}
            data={historicalData}
            isLoading={isLoading}
            realtimeData={marketData?.find(data => data.symbol === selectedSymbol)}
          />
        </motion.div>

        {/* Right Column - Indicators & Alerts */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="space-y-8"
        >
          {/* Technical Indicators */}
          <TechnicalIndicators symbol={selectedSymbol} />

          {/* Alerts Panel */}
          <AlertsPanel alerts={alerts} />
        </motion.div>
      </div>
    </div>
  )
}