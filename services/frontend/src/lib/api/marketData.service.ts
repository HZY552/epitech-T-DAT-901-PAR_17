/**
 * Service pour les données de marché
 */

import { apiClient } from './client'
import { API_ENDPOINTS } from './config'
import { Crypto, PriceHistory, MarketData } from '@/types/crypto'

export class MarketDataService {
  /**
   * Récupérer toutes les cryptos
   */
  async getAllCryptos(): Promise<Crypto[]> {
    return apiClient.get<Crypto[]>(API_ENDPOINTS.getAllCryptos)
  }

  /**
   * Récupérer une crypto spécifique
   */
  async getCrypto(symbol: string): Promise<Crypto> {
    return apiClient.get<Crypto>(API_ENDPOINTS.getCrypto(symbol))
  }

  /**
   * Récupérer l'historique des prix
   */
  async getHistory(symbol: string, timeframe: string = '1h'): Promise<PriceHistory[]> {
    return apiClient.get<PriceHistory[]>(API_ENDPOINTS.getHistory(symbol, timeframe))
  }

  /**
   * Récupérer les données complètes de marché
   */
  async getMarketData(symbol: string): Promise<MarketData> {
    const [crypto, history] = await Promise.all([
      this.getCrypto(symbol),
      this.getHistory(symbol),
    ])

    return {
      crypto,
      history,
    }
  }

  /**
   * Vérifier la santé de l'API
   */
  async checkHealth(): Promise<{ status: string; timestamp: string }> {
    return apiClient.get(API_ENDPOINTS.health)
  }
}

export const marketDataService = new MarketDataService()

