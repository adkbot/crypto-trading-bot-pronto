import { api } from "encore.dev/api";
import { tradingDB } from "./db";

interface RealTimeAnalysisParams {
  symbol: string;
}

interface TechnicalAnalysis {
  rsi: number;
  volumeScore: number;
  momentum: 'bullish' | 'bearish' | 'neutral';
  supportResistance: number;
}

interface MacroAnalysis {
  globalSentiment: 'bullish' | 'bearish' | 'neutral';
  dxyImpact: number;
  fearGreedIndex: number;
  btcCorrelation: number;
}

interface DerivativesAnalysis {
  gexExposure: number;
  openInterest: number;
  fundingRate: number;
  liquidations24h: number;
}

interface RealTimeAnalysisResponse {
  overallScore: number;
  technicalScore: number;
  macroScore: number;
  derivativesScore: number;
  recommendation: string;
  technical: TechnicalAnalysis;
  macro: MacroAnalysis;
  derivatives: DerivativesAnalysis;
  lastUpdate: Date;
}

// Provides comprehensive real-time analysis including technical, macro, and derivatives data.
export const getRealTimeAnalysis = api<RealTimeAnalysisParams, RealTimeAnalysisResponse>(
  { expose: true, method: "GET", path: "/trading/real-time-analysis" },
  async (params) => {
    const { symbol } = params;

    // In a real implementation, this would:
    // 1. Fetch real-time data from multiple sources using ccxt and external APIs
    // 2. Calculate technical indicators (RSI, MACD, Volume analysis)
    // 3. Fetch macro data (DXY, Fear & Greed Index, Treasury rates)
    // 4. Get derivatives data (GEX, funding rates, open interest)
    // 5. Apply machine learning models for scoring

    // Mock comprehensive analysis
    const technical: TechnicalAnalysis = {
      rsi: 45 + Math.random() * 30, // RSI between 45-75
      volumeScore: Math.round(Math.random() * 100),
      momentum: Math.random() > 0.6 ? 'bullish' : Math.random() > 0.3 ? 'neutral' : 'bearish',
      supportResistance: getBasePrice(symbol) * (0.95 + Math.random() * 0.1),
    };

    const macro: MacroAnalysis = {
      globalSentiment: Math.random() > 0.5 ? 'bullish' : 'bearish',
      dxyImpact: (Math.random() - 0.5) * 4, // -2% to +2%
      fearGreedIndex: Math.round(Math.random() * 100),
      btcCorrelation: 0.6 + Math.random() * 0.3, // 60-90% correlation
    };

    const derivatives: DerivativesAnalysis = {
      gexExposure: (Math.random() - 0.5) * 200000000, // -100M to +100M
      openInterest: Math.random() * 500000000 + 100000000, // 100M to 600M
      fundingRate: (Math.random() - 0.5) * 0.002, // -0.1% to +0.1%
      liquidations24h: Math.random() * 50000000, // 0 to 50M
    };

    // Calculate scores
    const technicalScore = Math.round(
      (technical.rsi > 30 && technical.rsi < 70 ? 70 : 30) +
      (technical.volumeScore * 0.3) +
      (technical.momentum === 'bullish' ? 20 : technical.momentum === 'neutral' ? 10 : 0)
    );

    const macroScore = Math.round(
      (macro.globalSentiment === 'bullish' ? 60 : 30) +
      (macro.fearGreedIndex * 0.4) +
      (macro.dxyImpact < 0 ? 20 : 0) // Negative DXY is good for crypto
    );

    const derivativesScore = Math.round(
      (derivatives.gexExposure > 0 ? 60 : 40) +
      (derivatives.fundingRate < 0 ? 30 : 10) + // Negative funding is bullish
      (derivatives.openInterest > 200000000 ? 20 : 10)
    );

    const overallScore = Math.round((technicalScore + macroScore + derivativesScore) / 3);

    // Generate recommendation
    let recommendation = '';
    if (overallScore >= 80) {
      recommendation = 'Forte sinal de compra - Múltiplos indicadores alinhados';
    } else if (overallScore >= 60) {
      recommendation = 'Sinal de compra moderado - Condições favoráveis';
    } else if (overallScore >= 40) {
      recommendation = 'Neutro - Aguardar confirmação de tendência';
    } else {
      recommendation = 'Sinal de venda - Condições desfavoráveis';
    }

    // Log the analysis
    await tradingDB.exec`
      INSERT INTO trading_logs (level, message, data)
      VALUES ('info', 'Real-time analysis completed', ${JSON.stringify({ 
        symbol,
        overallScore,
        technicalScore,
        macroScore,
        derivativesScore
      })})
    `;

    return {
      overallScore: Math.min(100, Math.max(0, overallScore)),
      technicalScore: Math.min(100, Math.max(0, technicalScore)),
      macroScore: Math.min(100, Math.max(0, macroScore)),
      derivativesScore: Math.min(100, Math.max(0, derivativesScore)),
      recommendation,
      technical,
      macro,
      derivatives,
      lastUpdate: new Date(),
    };
  }
);

function getBasePrice(symbol: string): number {
  const prices: Record<string, number> = {
    'BTC/USDT': 43000,
    'ETH/USDT': 2600,
    'BNB/USDT': 310,
    'SOL/USDT': 98,
    'ADA/USDT': 0.48,
    'DOT/USDT': 7.2,
    'MATIC/USDT': 0.85,
    'AVAX/USDT': 36,
    'LINK/USDT': 14.5,
    'UNI/USDT': 6.8,
  };
  
  return prices[symbol] || 100;
}
