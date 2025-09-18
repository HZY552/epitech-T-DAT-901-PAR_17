'use client'

import { useEffect, useRef, useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  TimeScale,
  Filler
} from 'chart.js'
import { Line, Bar } from 'react-chartjs-2'
import 'chartjs-adapter-date-fns'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, BarChart3, LineChart } from 'lucide-react'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  TimeScale,
  Filler
)

interface PriceChartProps {
  symbol: string
  timeframe: string
  data?: any[]
  isLoading: boolean
  realtimeData?: any
}

export function PriceChart({ symbol, timeframe, data, isLoading, realtimeData }: PriceChartProps) {
  const [chartType, setChartType] = useState<'line' | 'candlestick' | 'volume'>('line')
  const [priceData, setPriceData] = useState<any>(null)
  const chartRef = useRef<any>(null)

  useEffect(() => {
    if (data && data.length > 0) {
      const processedData = processChartData(data, chartType)
      setPriceData(processedData)
    }
  }, [data, chartType])

  // Update chart with real-time data
  useEffect(() => {
    if (realtimeData && chartRef.current) {
      updateRealtimeData(realtimeData)
    }
  }, [realtimeData])

  const processChartData = (rawData: any[], type: string) => {
    const labels = rawData.map(item => new Date(item.timestamp))
    const prices = rawData.map(item => item.close)
    const volumes = rawData.map(item => item.volume)

    const baseConfig = {
      labels,
      datasets: []
    }

    switch (type) {
      case 'line':
        return {
          ...baseConfig,
          datasets: [
            {
              label: `${symbol} Price`,
              data: prices,
              borderColor: 'rgb(59, 130, 246)',
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              borderWidth: 2,
              fill: true,
              tension: 0.4,
              pointRadius: 0,
              pointHoverRadius: 6,
            }
          ]
        }

      case 'volume':
        return {
          ...baseConfig,
          datasets: [
            {
              label: 'Volume',
              data: volumes,
              backgroundColor: volumes.map((_, index, arr) => {
                if (index === 0) return 'rgba(34, 197, 94, 0.6)'
                return prices[index] >= prices[index - 1]
                  ? 'rgba(34, 197, 94, 0.6)'
                  : 'rgba(239, 68, 68, 0.6)'
              }),
              borderColor: 'transparent',
              borderWidth: 0,
            }
          ]
        }

      default:
        return baseConfig
    }
  }

  const updateRealtimeData = (newData: any) => {
    if (!chartRef.current || !priceData) return

    const chart = chartRef.current
    const dataset = chart.data.datasets[0]

    // Add new data point
    chart.data.labels.push(new Date())
    dataset.data.push(newData.close)

    // Keep only last 100 points for performance
    if (chart.data.labels.length > 100) {
      chart.data.labels.shift()
      dataset.data.shift()
    }

    chart.update('none') // No animation for real-time updates
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          title: (context: any) => {
            return new Date(context[0].parsed.x).toLocaleString()
          },
          label: (context: any) => {
            const value = context.parsed.y
            return chartType === 'volume'
              ? `Volume: ${value.toLocaleString()}`
              : `Price: $${value.toLocaleString()}`
          }
        }
      }
    },
    scales: {
      x: {
        type: 'time' as const,
        time: {
          displayFormats: {
            minute: 'HH:mm',
            hour: 'HH:mm',
            day: 'MMM dd',
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
        ticks: {
          color: 'rgba(255, 255, 255, 0.7)',
        }
      },
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
        ticks: {
          color: 'rgba(255, 255, 255, 0.7)',
          callback: function(value: any) {
            return chartType === 'volume'
              ? value.toLocaleString()
              : `$${value.toLocaleString()}`
          }
        }
      }
    },
    elements: {
      point: {
        hoverBackgroundColor: 'white',
        hoverBorderColor: 'rgb(59, 130, 246)',
        hoverBorderWidth: 2,
      }
    }
  }

  const getPriceChange = () => {
    if (!data || data.length < 2) return { change: 0, percentage: 0 }

    const latest = data[data.length - 1]
    const previous = data[data.length - 2]
    const change = latest.close - previous.close
    const percentage = (change / previous.close) * 100

    return { change, percentage }
  }

  const { change, percentage } = getPriceChange()
  const currentPrice = realtimeData?.close || (data && data.length > 0 ? data[data.length - 1].close : 0)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">{symbol}</h2>
          <div className="flex items-center space-x-4">
            <span className="text-3xl font-mono text-white">
              ${currentPrice.toLocaleString()}
            </span>
            <div className={`flex items-center space-x-1 ${
              change >= 0 ? 'text-green-400' : 'text-red-400'
            }`}>
              {change >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              <span className="font-medium">
                {change >= 0 ? '+' : ''}${change.toFixed(2)} ({percentage.toFixed(2)}%)
              </span>
            </div>
          </div>
        </div>

        {/* Chart Type Selector */}
        <div className="flex space-x-2">
          <button
            onClick={() => setChartType('line')}
            className={`p-2 rounded-lg ${
              chartType === 'line'
                ? 'bg-blue-500 text-white'
                : 'bg-white/10 text-gray-300 hover:bg-white/20'
            }`}
          >
            <LineChart className="w-4 h-4" />
          </button>
          <button
            onClick={() => setChartType('volume')}
            className={`p-2 rounded-lg ${
              chartType === 'volume'
                ? 'bg-blue-500 text-white'
                : 'bg-white/10 text-gray-300 hover:bg-white/20'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chart */}
      <div className="h-96 w-full">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400"></div>
          </div>
        ) : priceData ? (
          chartType === 'volume' ? (
            <Bar
              ref={chartRef}
              data={priceData}
              options={chartOptions}
            />
          ) : (
            <Line
              ref={chartRef}
              data={priceData}
              options={chartOptions}
            />
          )
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            No data available
          </div>
        )}
      </div>

      {/* Chart Info */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div>
          <span className="text-gray-400">24h High</span>
          <p className="text-white font-mono">
            ${data && data.length > 0 ? Math.max(...data.slice(-24).map(d => d.high)).toLocaleString() : '--'}
          </p>
        </div>
        <div>
          <span className="text-gray-400">24h Low</span>
          <p className="text-white font-mono">
            ${data && data.length > 0 ? Math.min(...data.slice(-24).map(d => d.low)).toLocaleString() : '--'}
          </p>
        </div>
        <div>
          <span className="text-gray-400">24h Volume</span>
          <p className="text-white font-mono">
            {data && data.length > 0 ? data.slice(-24).reduce((sum, d) => sum + d.volume, 0).toLocaleString() : '--'}
          </p>
        </div>
        <div>
          <span className="text-gray-400">Market Cap</span>
          <p className="text-white font-mono">$1.2T</p>
        </div>
      </div>
    </motion.div>
  )
}