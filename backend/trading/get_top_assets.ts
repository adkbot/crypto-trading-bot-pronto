import { api } from "encore.dev/api";
import { tradingDB } from "./db";

interface Asset {
  symbol: string;
  price: number;
  change24h: number;
  volume24h: number;
  score: number;
  rank: number;
}

interface TopAssetsResponse {
  assets: Asset[];
  lastUpdate: Date;
}

// Retrieves the top 30 cryptocurrency assets based on trading analysis.
export const getTopAssets = api<void, TopAssetsResponse>(
  { expose: true, method: "GET", path: "/trading/top-assets" },
  async () => {
    // In a real implementation, this would:
    // 1. Fetch data from multiple exchanges using ccxt
    // 2. Calculate technical indicators for each asset
    // 3. Apply scoring algorithm based on volume, volatility, momentum
    // 4. Return top 30 assets sorted by score

    // Mock data for demonstration
    const baseAssets = [
      'BTC/USDT', 'ETH/USDT', 'BNB/USDT', 'SOL/USDT', 'ADA/USDT',
      'DOT/USDT', 'MATIC/USDT', 'AVAX/USDT', 'LINK/USDT', 'UNI/USDT',
      'ATOM/USDT', 'FTM/USDT', 'NEAR/USDT', 'ALGO/USDT', 'VET/USDT',
      'ICP/USDT', 'FLOW/USDT', 'SAND/USDT', 'MANA/USDT', 'AXS/USDT',
      'LTC/USDT', 'BCH/USDT', 'XRP/USDT', 'DOGE/USDT', 'SHIB/USDT',
      'TRX/USDT', 'ETC/USDT', 'XLM/USDT', 'FIL/USDT', 'THETA/USDT'
    ];

    const assets: Asset[] = baseAssets.map((symbol, index) => {
      const basePrice = getBasePrice(symbol);
      const change24h = (Math.random() - 0.5) * 20; // -10% to +10%
      const volume24h = Math.random() * 500000000 + 10000000; // 10M to 510M
      
      // Calculate score based on multiple factors
      const volumeScore = Math.min(100, (volume24h / 1000000) * 0.2); // Volume factor
      const momentumScore = Math.max(0, 50 + change24h * 2); // Momentum factor
      const volatilityScore = Math.random() * 30 + 20; // Volatility factor
      
      const score = Math.round((volumeScore + momentumScore + volatilityScore) / 3);
      
      return {
        symbol,
        price: basePrice * (1 + change24h / 100),
        change24h,
        volume24h,
        score: Math.min(100, Math.max(0, score)),
        rank: index + 1,
      };
    });

    // Sort by score (highest first)
    assets.sort((a, b) => b.score - a.score);

    // Update ranks after sorting
    assets.forEach((asset, index) => {
      asset.rank = index + 1;
    });

    // Log the analysis
    await tradingDB.exec`
      INSERT INTO trading_logs (level, message, data)
      VALUES ('info', 'Top assets analysis completed', ${JSON.stringify({ 
        assetsAnalyzed: assets.length,
        topScore: assets[0]?.score,
        topAsset: assets[0]?.symbol
      })})
    `;

    return {
      assets,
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
    'ATOM/USDT': 10.2,
    'FTM/USDT': 0.42,
    'NEAR/USDT': 3.1,
    'ALGO/USDT': 0.18,
    'VET/USDT': 0.032,
    'ICP/USDT': 12.8,
    'FLOW/USDT': 0.78,
    'SAND/USDT': 0.52,
    'MANA/USDT': 0.48,
    'AXS/USDT': 8.2,
    'LTC/USDT': 72,
    'BCH/USDT': 245,
    'XRP/USDT': 0.58,
    'DOGE/USDT': 0.082,
    'SHIB/USDT': 0.0000098,
    'TRX/USDT': 0.105,
    'ETC/USDT': 20.5,
    'XLM/USDT': 0.125,
    'FIL/USDT': 5.8,
    'THETA/USDT': 1.2,
  };
  
  return prices[symbol] || 1.0;
}
