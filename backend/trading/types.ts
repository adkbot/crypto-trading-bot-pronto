export interface Trade {
  id: number;
  symbol: string;
  side: 'long' | 'short';
  entryPrice: number;
  currentPrice: number;
  quantity: number;
  stopLoss?: number;
  takeProfit?: number;
  pnl: number;
  pnlPercentage: number;
  status: 'open' | 'closed';
  exchangeOrderId?: string;
  entryTime: Date;
  exitTime?: Date;
  durationMinutes: number;
}

export interface MarketData {
  id: number;
  symbol: string;
  timeframe: string;
  timestamp: Date;
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  closePrice: number;
  volume: number;
  vwap?: number;
  wyckoffPhase?: 'accumulation' | 'markup' | 'distribution' | 'markdown';
}

export interface BotConfig {
  id: number;
  exchange: string;
  symbol: string;
  riskPercentage: number;
  maxLeverage: number;
  maxDailyTrades: number;
  dailyProfitTarget?: number;
  isActive: boolean;
}

export interface TradingLog {
  id: number;
  level: 'info' | 'warning' | 'error';
  message: string;
  data?: any;
  createdAt: Date;
}

export interface WyckoffAnalysis {
  phase: 'accumulation' | 'markup' | 'distribution' | 'markdown' | 'neutral';
  confidence: number;
  volumeConfirmation: boolean;
  priceAction: string;
}

export interface VWAPAnalysis {
  value: number;
  trend: 'bullish' | 'bearish' | 'neutral';
  distance: number;
  distancePercentage: number;
}

export interface SPXAnalysis {
  price: number;
  change: number;
  changePercentage: number;
  correlation: 'positive' | 'negative' | 'neutral';
  sentiment: 'risk_on' | 'risk_off' | 'neutral';
}

export interface TradingSignal {
  action: 'buy' | 'sell' | 'hold';
  confidence: number;
  timeframe: string;
  wyckoff: WyckoffAnalysis;
  vwap: VWAPAnalysis;
  spx: SPXAnalysis;
  entryPrice?: number;
  stopLoss?: number;
  takeProfit?: number;
}

export interface BotStatus {
  isRunning: boolean;
  isPaused: boolean;
  totalPnl: number;
  totalPnlPercentage: number;
  currentBalance: number;
  availableBalance: number;
  capitalAtRisk: number;
  openTrades: number;
  todayTrades: number;
  lastUpdate: Date;
}
