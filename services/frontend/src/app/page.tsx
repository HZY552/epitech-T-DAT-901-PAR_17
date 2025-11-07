'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CryptoChart } from '@/components/CryptoChart'
import { getAllCryptos, getMarketData, generateRealtimeUpdate } from '@/lib/fixtures'
import { Crypto, MarketData } from '@/types/crypto'

export default function HomePage() {
  const [cryptos, setCryptos] = useState<Crypto[]>([])
  const [marketDataMap, setMarketDataMap] = useState<Map<string, MarketData>>(new Map())
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const [mounted, setMounted] = useState(false)
  const isConnected = true

  // Éviter l'erreur d'hydratation
  useEffect(() => {
    setMounted(true)
    setLastUpdate(new Date())
  }, [])

  // Charger les données initiales
  useEffect(() => {
    const initialCryptos = getAllCryptos()
    setCryptos(initialCryptos)

    // Charger l'historique pour chaque crypto
    const dataMap = new Map<string, MarketData>()
    initialCryptos.forEach(crypto => {
      const data = getMarketData(crypto.symbol)
      if (data) {
        dataMap.set(crypto.symbol, data)
      }
    })
    setMarketDataMap(dataMap)
    setIsLoading(false)
  }, [])

  // Simuler les mises à jour en temps réel toutes les 30 secondes
  useEffect(() => {
    if (cryptos.length === 0) return

    console.log('🔄 Démarrage de l\'intervalle de mise à jour (30s)')
    
    const interval = setInterval(() => {
      console.log('📊 Mise à jour des données...', new Date().toLocaleTimeString())
      
      // Mettre à jour les prix
      setCryptos(prevCryptos => 
        prevCryptos.map(crypto => {
          const update = generateRealtimeUpdate(crypto.symbol)
          return update ? { ...crypto, ...update } : crypto
        })
      )

      // Ajouter un nouveau point à l'historique de chaque crypto
      setMarketDataMap(prevMap => {
        const newMap = new Map(prevMap)
        
        prevMap.forEach((data, symbol) => {
          const crypto = cryptos.find(c => c.symbol === symbol)
          if (crypto && data) {
            const newPoint = {
              timestamp: Date.now(),
              open: crypto.price,
              high: crypto.high24h,
              low: crypto.low24h,
              close: crypto.price,
              volume: crypto.volume24h,
            }
            
            // Garder seulement les 50 derniers points
            const updatedHistory = [...data.history.slice(-49), newPoint]
            newMap.set(symbol, {
              ...data,
              history: updatedHistory,
            })
          }
        })
        
        return newMap
      })

      setLastUpdate(new Date())
    }, 30000) // 30 secondes

    return () => {
      console.log('🛑 Arrêt de l\'intervalle')
      clearInterval(interval)
    }
  }, [cryptos])

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
          Crypto Viz
        </h1>
        <p className="text-xl text-gray-300">
          Monitoring des cryptomonnaies en temps réel
        </p>
        <div className="mt-4 flex items-center justify-center space-x-2">
          <div className={`w-2 h-2 rounded-full animate-pulse ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-sm text-gray-400">
            {isConnected 
              ? mounted && lastUpdate 
                ? `Données en temps réel - Dernière mise à jour: ${lastUpdate.toLocaleTimeString()}` 
                : 'Données en temps réel'
              : 'Connexion en cours...'}
          </span>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="text-center text-gray-400">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4" />
          <p>Chargement des données...</p>
        </div>
      )}

      {/* Market Overview */}
      {!isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {cryptos.map((crypto) => {
          const isPositive = crypto.changePercent24h >= 0
          return (
            <motion.div
              key={crypto.symbol}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.2 }}
              className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20 hover:border-white/30 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400 font-medium">{crypto.symbol}</span>
                <motion.span
                  key={crypto.changePercent24h}
                  initial={{ scale: 1.2 }}
                  animate={{ scale: 1 }}
                  className={`text-xs font-medium px-2 py-1 rounded ${
                    isPositive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                  }`}
                >
                  {isPositive ? '+' : ''}{crypto.changePercent24h.toFixed(2)}%
                </motion.span>
              </div>
              <motion.div
                key={crypto.price}
                initial={{ scale: 1.1, color: isPositive ? '#22c55e' : '#ef4444' }}
                animate={{ scale: 1, color: '#ffffff' }}
                transition={{ duration: 0.3 }}
                className="text-xl font-mono font-bold"
              >
                ${crypto.price.toLocaleString('en-US', { 
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2 
                })}
              </motion.div>
              <div className="text-xs text-gray-400 mt-1">
                Vol: ${(crypto.volume24h / 1e9).toFixed(2)}B
              </div>
            </motion.div>
          )
        })}
      </div>
      )}

      {/* Charts Grid */}
      {!isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {cryptos.map((crypto) => {
          const marketData = marketDataMap.get(crypto.symbol)
          if (!marketData) return null

          return (
            <CryptoChart
              key={crypto.symbol}
              symbol={crypto.symbol}
              name={crypto.name}
              currentPrice={crypto.price}
              changePercent={crypto.changePercent24h}
              history={marketData.history}
            />
          )
        })}
      </div>
      )}

      {/* Footer Info */}
      <div className="mt-12 text-center text-sm text-gray-500">
        <p>
          {process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true' 
            ? 'Les données affichées sont des simulations à des fins de démonstration'
            : 'Données en temps réel depuis l\'API'}
        </p>
        <p className="mt-1">Mise à jour automatique toutes les 30 secondes</p>
      </div>
    </div>
  )
}

