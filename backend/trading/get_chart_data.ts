import { api } from "encore.dev/api";
import { tradingDB } from "./db";

interface ChartDataParams {
  symbol: string;
  timeframe: string;
  limit?: number;
}

interface CandleData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface VWAPData {
  timestamp: number;
  value: number;
}

interface ChartDataResponse {
  candles: CandleData[];
  vwap: VWAPData[];
}

// Retrieves chart data including candlesticks and VWAP for the specified symbol and timeframe.
export const getChartData = api<ChartDataParams, ChartDataResponse>(
  { expose: true, method: "GET", path: "/trading/chart-data" },
  async (params) => {
    const { symbol, timeframe, limit = 100 } = params;

    // In a real implementation, this would fetch data from exchange APIs
    // For now, generate realistic mock data
    const candles: CandleData[] = [];
    const vwap: VWAPData[] = [];
    
    const basePrice = symbol.includes('BTC') ? 43000 : 
                     symbol.includes('ETH') ? 2600 : 
                     symbol.includes('SOL') ? 98 : 100;
    
    const now = Date.now();
    const timeframeMs = getTimeframeMs(timeframe);
    
    for (let i = limit - 1; i >= 0; i--) {
      const timestamp = now - (i * timeframeMs);
      const volatility = 0.02; // 2% volatility
      
      const open = basePrice * (1 + (Math.random() - 0.5) * volatility);
      const close = open * (1 + (Math.random() - 0.5) * volatility);
      const high = Math.max(open, close) * (1 + Math.random() * volatility * 0.5);
      const low = Math.min(open, close) * (1 - Math.random() * volatility * 0.5);
      const volume = Math.random() * 1000000 + 500000;
      
      candles.push({
        timestamp: Math.floor(timestamp / 1000),
        open: Number(open.toFixed(2)),
        high: Number(high.toFixed(2)),
        low: Number(low.toFixed(2)),
        close: Number(close.toFixed(2)),
        volume: Number(volume.toFixed(0)),
      });
      
      // Calculate VWAP (simplified)
      const vwapValue = (high + low + close) / 3;
      vwap.push({
        timestamp: Math.floor(timestamp / 1000),
        value: Number(vwapValue.toFixed(2)),
      });
    }

    // Log the data request
    await tradingDB.exec`
      INSERT INTO trading_logs (level, message, data)
      VALUES ('info', 'Chart data requested', ${JSON.stringify({ 
        symbol, 
        timeframe, 
        candlesCount: candles.length 
      })})
    `;

    return { candles, vwap };
  }
);

function getTimeframeMs(timeframe: string): number {
  const timeframes: Record<string, number> = {
    '1m': 60 * 1000,
    '5m': 5 * 60 * 1000,
    '15m': 15 * 60 * 1000,
    '1h': 60 * 60 * 1000,
    '4h': 4 * 60 * 60 * 1000,
    '1d': 24 * 60 * 60 * 1000,
  };
  return timeframes[timeframe] || timeframes['15m'];
}
