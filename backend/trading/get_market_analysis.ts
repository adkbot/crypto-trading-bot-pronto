import { api } from "encore.dev/api";
import type { TradingSignal, WyckoffAnalysis, VWAPAnalysis, SPXAnalysis } from "./types";

interface MarketAnalysisParams {
  symbol?: string;
  timeframe?: string;
}

// Retrieves current market analysis including Wyckoff, VWAP, and SPX data.
export const getMarketAnalysis = api<MarketAnalysisParams, TradingSignal>(
  { expose: true, method: "GET", path: "/trading/analysis" },
  async (params) => {
    const symbol = params.symbol || 'BTC/USDT';
    const timeframe = params.timeframe || '15m';

    // In a real implementation, this would fetch and analyze real market data
    // For now, we'll return mock analysis data
    
    const wyckoff: WyckoffAnalysis = {
      phase: 'accumulation',
      confidence: 0.75,
      volumeConfirmation: true,
      priceAction: 'Consolidação com volume decrescente, possível spring detectado',
    };

    const vwap: VWAPAnalysis = {
      value: 43250.50,
      trend: 'bullish',
      distance: 125.30,
      distancePercentage: 0.29,
    };

    const spx: SPXAnalysis = {
      price: 4185.25,
      change: 15.75,
      changePercentage: 0.38,
      correlation: 'positive',
      sentiment: 'risk_on',
    };

    // Determine trading signal based on analysis
    let action: 'buy' | 'sell' | 'hold' = 'hold';
    let confidence = 0.5;

    if (wyckoff.phase === 'accumulation' && vwap.trend === 'bullish' && spx.sentiment === 'risk_on') {
      action = 'buy';
      confidence = 0.8;
    } else if (wyckoff.phase === 'distribution' && vwap.trend === 'bearish' && spx.sentiment === 'risk_off') {
      action = 'sell';
      confidence = 0.8;
    }

    return {
      action,
      confidence,
      timeframe,
      wyckoff,
      vwap,
      spx,
      entryPrice: action !== 'hold' ? 43375.80 : undefined,
      stopLoss: action === 'buy' ? 43100.00 : action === 'sell' ? 43650.00 : undefined,
      takeProfit: action === 'buy' ? 43800.00 : action === 'sell' ? 43000.00 : undefined,
    };
  }
);
