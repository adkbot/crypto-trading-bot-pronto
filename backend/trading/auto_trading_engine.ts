import { api } from "encore.dev/api";
import { tradingDB } from "./db";

interface AutoTradingStatus {
  isActive: boolean;
  lastExecution: Date;
  tradesExecuted: number;
  successRate: number;
  totalPnl: number;
}

interface AutoTradeExecution {
  symbol: string;
  action: 'buy' | 'sell';
  price: number;
  quantity: number;
  confidence: number;
  reasoning: string;
  timestamp: Date;
}

interface AutoTradingCycleResponse {
  executions: AutoTradeExecution[];
}

// Starts the automatic trading engine that executes trades based on real-time analysis.
export const startAutoTrading = api<void, AutoTradingStatus>(
  { expose: true, method: "POST", path: "/trading/auto-trading/start" },
  async () => {
    // Update bot config to enable auto trading
    await tradingDB.exec`
      UPDATE bot_config 
      SET is_active = true, updated_at = NOW()
    `;

    // Log the start of auto trading
    await tradingDB.exec`
      INSERT INTO trading_logs (level, message, data)
      VALUES ('info', 'Auto trading engine started - sistema operando automaticamente', ${JSON.stringify({ 
        timestamp: new Date(),
        mode: 'automatic',
        features: ['wyckoff_analysis', 'vwap_analysis', 'spx_correlation', 'real_time_execution']
      })})
    `;

    // Start the automatic trading loop (in a real implementation, this would be a background process)
    executeAutoTradingCycle();

    return {
      isActive: true,
      lastExecution: new Date(),
      tradesExecuted: 0,
      successRate: 0,
      totalPnl: 0,
    };
  }
);

// Stops the automatic trading engine.
export const stopAutoTrading = api<void, { success: boolean; message: string }>(
  { expose: true, method: "POST", path: "/trading/auto-trading/stop" },
  async () => {
    await tradingDB.exec`
      UPDATE bot_config 
      SET is_active = false, updated_at = NOW()
    `;

    await tradingDB.exec`
      INSERT INTO trading_logs (level, message, data)
      VALUES ('info', 'Auto trading engine stopped', ${JSON.stringify({ 
        timestamp: new Date()
      })})
    `;

    return {
      success: true,
      message: 'Sistema de trading automático parado com sucesso',
    };
  }
);

// Gets the current status of the auto trading engine.
export const getAutoTradingStatus = api<void, AutoTradingStatus>(
  { expose: true, method: "GET", path: "/trading/auto-trading/status" },
  async () => {
    const config = await tradingDB.queryRow`
      SELECT is_active FROM bot_config ORDER BY id DESC LIMIT 1
    `;

    const tradesResult = await tradingDB.queryRow`
      SELECT 
        COUNT(*) as total_trades,
        COALESCE(SUM(CASE WHEN pnl > 0 THEN 1 ELSE 0 END), 0) as winning_trades,
        COALESCE(SUM(pnl), 0) as total_pnl
      FROM trades 
      WHERE DATE(created_at) = CURRENT_DATE
    `;

    const totalTrades = Number(tradesResult?.total_trades || 0);
    const winningTrades = Number(tradesResult?.winning_trades || 0);
    const successRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;

    return {
      isActive: config?.is_active || false,
      lastExecution: new Date(),
      tradesExecuted: totalTrades,
      successRate,
      totalPnl: Number(tradesResult?.total_pnl || 0),
    };
  }
);

// Executes a single automatic trading cycle.
export const executeAutoTradingCycle = api<void, AutoTradingCycleResponse>(
  { expose: true, method: "POST", path: "/trading/auto-trading/execute" },
  async () => {
    const executions: AutoTradeExecution[] = [];

    try {
      // Get top assets for analysis
      const topAssets = ['BTC/USDT', 'ETH/USDT', 'SOL/USDT', 'BNB/USDT', 'ADA/USDT'];
      
      for (const symbol of topAssets) {
        // Perform real-time analysis for each symbol
        const analysis = await performRealTimeAnalysis(symbol);
        
        // Check if we should execute a trade
        if (analysis.confidence >= 0.75 && analysis.action !== 'hold') {
          const execution = await executeAutomaticTrade(symbol, analysis);
          if (execution) {
            executions.push(execution);
          }
        }
      }

      // Log the execution cycle
      await tradingDB.exec`
        INSERT INTO trading_logs (level, message, data)
        VALUES ('info', 'Auto trading cycle completed', ${JSON.stringify({ 
          symbolsAnalyzed: topAssets.length,
          tradesExecuted: executions.length,
          timestamp: new Date()
        })})
      `;

    } catch (error) {
      await tradingDB.exec`
        INSERT INTO trading_logs (level, message, data)
        VALUES ('error', 'Auto trading cycle failed', ${JSON.stringify({ 
          error: error instanceof Error ? error.message : 'Unknown error',
          timestamp: new Date()
        })})
      `;
    }

    return { executions };
  }
);

// Performs real-time analysis for a symbol
async function performRealTimeAnalysis(symbol: string) {
  // Mock analysis - in real implementation, this would use actual market data
  const technicalScore = Math.round(Math.random() * 100);
  const macroScore = Math.round(Math.random() * 100);
  const derivativesScore = Math.round(Math.random() * 100);
  const overallScore = Math.round((technicalScore + macroScore + derivativesScore) / 3);
  
  let action: 'buy' | 'sell' | 'hold' = 'hold';
  let confidence = 0.5;
  
  // Determine action based on scores
  if (overallScore >= 80) {
    action = 'buy';
    confidence = 0.85;
  } else if (overallScore <= 20) {
    action = 'sell';
    confidence = 0.85;
  } else if (overallScore >= 65) {
    action = 'buy';
    confidence = 0.75;
  } else if (overallScore <= 35) {
    action = 'sell';
    confidence = 0.75;
  }

  return {
    symbol,
    action,
    confidence,
    overallScore,
    technicalScore,
    macroScore,
    derivativesScore,
  };
}

// Executes an automatic trade based on analysis
async function executeAutomaticTrade(symbol: string, analysis: any): Promise<AutoTradeExecution | null> {
  try {
    // Check if we already have an open position for this symbol
    const existingTrade = await tradingDB.queryRow`
      SELECT id FROM trades WHERE symbol = ${symbol} AND status = 'open'
    `;

    if (existingTrade) {
      // Already have a position, skip
      return null;
    }

    // Get current price (mock data)
    const basePrice = getBasePrice(symbol);
    const currentPrice = basePrice * (1 + (Math.random() - 0.5) * 0.02); // ±1% variation
    
    // Calculate position size based on risk management
    const riskPercentage = 2.0; // 2% risk per trade
    const accountBalance = 10000; // Mock balance
    const stopLossDistance = currentPrice * 0.02; // 2% stop loss
    const quantity = (accountBalance * riskPercentage / 100) / stopLossDistance;

    // Calculate stop loss and take profit
    const stopLoss = analysis.action === 'buy' 
      ? currentPrice * 0.98 
      : currentPrice * 1.02;
    
    const takeProfit = analysis.action === 'buy' 
      ? currentPrice * 1.04 
      : currentPrice * 0.96;

    // Insert trade into database
    await tradingDB.exec`
      INSERT INTO trades (
        symbol, side, entry_price, current_price, quantity,
        stop_loss, take_profit, pnl, pnl_percentage,
        status, exchange_order_id, entry_time, duration_minutes
      ) VALUES (
        ${symbol}, 
        ${analysis.action === 'buy' ? 'long' : 'short'}, 
        ${currentPrice}, 
        ${currentPrice}, 
        ${quantity},
        ${stopLoss}, 
        ${takeProfit}, 
        0, 
        0,
        'open', 
        ${`AUTO_${Date.now()}`}, 
        NOW(), 
        0
      )
    `;

    // Log the trade execution
    await tradingDB.exec`
      INSERT INTO trading_logs (level, message, data)
      VALUES ('info', 'Trade automático executado', ${JSON.stringify({ 
        symbol,
        action: analysis.action,
        price: currentPrice,
        quantity,
        confidence: analysis.confidence,
        stopLoss,
        takeProfit,
        reasoning: `Score geral: ${analysis.overallScore}/100 - Técnico: ${analysis.technicalScore}, Macro: ${analysis.macroScore}, Derivativos: ${analysis.derivativesScore}`
      })})
    `;

    return {
      symbol,
      action: analysis.action,
      price: currentPrice,
      quantity,
      confidence: analysis.confidence,
      reasoning: `Análise automática - Score: ${analysis.overallScore}/100`,
      timestamp: new Date(),
    };

  } catch (error) {
    await tradingDB.exec`
      INSERT INTO trading_logs (level, message, data)
      VALUES ('error', 'Falha na execução de trade automático', ${JSON.stringify({ 
        symbol,
        error: error instanceof Error ? error.message : 'Unknown error'
      })})
    `;
    return null;
  }
}

function getBasePrice(symbol: string): number {
  const prices: Record<string, number> = {
    'BTC/USDT': 43000,
    'ETH/USDT': 2600,
    'BNB/USDT': 310,
    'SOL/USDT': 98,
    'ADA/USDT': 0.48,
  };
  return prices[symbol] || 100;
}
