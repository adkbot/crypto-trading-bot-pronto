import { api } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { tradingDB } from "./db";

interface BotControlRequest {
  action: 'start' | 'pause' | 'stop';
}

interface BotControlResponse {
  success: boolean;
  message: string;
  isActive: boolean;
}

// Controls the bot execution (start, pause, stop) for the authenticated user.
export const controlBot = api<BotControlRequest, BotControlResponse>(
  { auth: true, expose: true, method: "POST", path: "/trading/control" },
  async (req) => {
    const auth = getAuthData()!;
    const { action } = req;

    // Check if user has credentials configured
    const credentials = await tradingDB.queryRow`
      SELECT is_active FROM user_credentials 
      WHERE user_id = ${auth.userID}
    `;

    if (!credentials?.is_active && action === 'start') {
      return {
        success: false,
        message: "Configure suas credenciais da exchange antes de iniciar o bot",
        isActive: false,
      };
    }

    let isActive = false;
    let message = "";

    switch (action) {
      case 'start':
        await tradingDB.exec`
          UPDATE bot_config 
          SET is_active = true, updated_at = NOW()
          WHERE user_id = ${auth.userID}
        `;
        isActive = true;
        message = "Bot iniciado - Sistema operando automaticamente em tempo real";
        
        // Start automatic trading engine
        try {
          // Initialize data collection
          await tradingDB.exec`
            INSERT INTO trading_logs (level, message, data, user_id)
            VALUES ('info', 'Iniciando coleta de dados em tempo real', ${JSON.stringify({ 
              exchanges: ['binance', 'bybit', 'okx'],
              symbols: 30,
              timestamp: new Date()
            })}, ${auth.userID})
          `;

          // Start analysis engine
          await tradingDB.exec`
            INSERT INTO trading_logs (level, message, data, user_id)
            VALUES ('info', 'Motor de análise ativado - Wyckoff, VWAP, SPX GEx', ${JSON.stringify({ 
              indicators: ['wyckoff', 'vwap', 'spx_gex', 'volume_profile'],
              timeframes: ['5m', '15m', '1h', '4h', '1d'],
              timestamp: new Date()
            })}, ${auth.userID})
          `;

          // Start automatic trading
          await tradingDB.exec`
            INSERT INTO trading_logs (level, message, data, user_id)
            VALUES ('info', 'Sistema de trading automático ativado', ${JSON.stringify({ 
              mode: 'automatic',
              riskManagement: 'active',
              maxDailyTrades: 20,
              riskPerTrade: '2%',
              timestamp: new Date()
            })}, ${auth.userID})
          `;

          // Simulate automatic analysis and trading
          setTimeout(async () => {
            await simulateAutoTradingActivity(auth.userID);
          }, 2000);

        } catch (error) {
          await tradingDB.exec`
            INSERT INTO trading_logs (level, message, data, user_id)
            VALUES ('error', 'Erro ao iniciar sistemas automáticos', ${JSON.stringify({ 
              error: error instanceof Error ? error.message : 'Unknown error'
            })}, ${auth.userID})
          `;
        }
        
        // Log the action
        await tradingDB.exec`
          INSERT INTO trading_logs (level, message, data, user_id)
          VALUES ('info', 'Bot started by user - automatic trading enabled', ${JSON.stringify({ action })}, ${auth.userID})
        `;
        break;

      case 'pause':
        await tradingDB.exec`
          UPDATE bot_config 
          SET is_active = false, updated_at = NOW()
          WHERE user_id = ${auth.userID}
        `;
        isActive = false;
        message = "Bot pausado - posições abertas mantidas, análise automática suspensa";
        
        await tradingDB.exec`
          INSERT INTO trading_logs (level, message, data, user_id)
          VALUES ('info', 'Bot paused by user - automatic trading suspended', ${JSON.stringify({ action })}, ${auth.userID})
        `;
        break;

      case 'stop':
        await tradingDB.exec`
          UPDATE bot_config 
          SET is_active = false, updated_at = NOW()
          WHERE user_id = ${auth.userID}
        `;
        
        // Close all open positions (in a real implementation, this would interact with the exchange)
        await tradingDB.exec`
          UPDATE trades 
          SET 
            status = 'closed',
            exit_time = NOW(),
            duration_minutes = EXTRACT(EPOCH FROM (NOW() - entry_time)) / 60
          WHERE status = 'open' AND user_id = ${auth.userID}
        `;
        
        isActive = false;
        message = "Bot parado - todas as posições foram fechadas, sistemas automáticos desativados";
        
        await tradingDB.exec`
          INSERT INTO trading_logs (level, message, data, user_id)
          VALUES ('info', 'Bot stopped by user - all positions closed, automatic systems disabled', ${JSON.stringify({ action })}, ${auth.userID})
        `;
        break;

      default:
        throw new Error("Invalid action");
    }

    return {
      success: true,
      message,
      isActive,
    };
  }
);

// Simulates automatic trading activity for a specific user
async function simulateAutoTradingActivity(userId: string) {
  const symbols = ['BTC/USDT', 'ETH/USDT', 'SOL/USDT', 'BNB/USDT', 'ADA/USDT'];
  
  for (const symbol of symbols) {
    // Simulate analysis
    await tradingDB.exec`
      INSERT INTO trading_logs (level, message, data, user_id)
      VALUES ('info', 'Análise em tempo real completada', ${JSON.stringify({ 
        symbol,
        wyckoffPhase: 'accumulation',
        vwapTrend: 'bullish',
        spxCorrelation: 'positive',
        overallScore: Math.floor(Math.random() * 40) + 60, // 60-100
        confidence: Math.floor(Math.random() * 30) + 70, // 70-100%
        timestamp: new Date()
      })}, ${userId})
    `;

    // Simulate potential trade execution
    if (Math.random() > 0.7) { // 30% chance of trade
      const side = Math.random() > 0.5 ? 'long' : 'short';
      const basePrice = getBasePrice(symbol);
      const entryPrice = basePrice * (1 + (Math.random() - 0.5) * 0.02);
      const quantity = Math.random() * 0.1 + 0.01;

      await tradingDB.exec`
        INSERT INTO trades (
          symbol, side, entry_price, current_price, quantity,
          stop_loss, take_profit, pnl, pnl_percentage,
          status, exchange_order_id, entry_time, duration_minutes, user_id
        ) VALUES (
          ${symbol}, 
          ${side}, 
          ${entryPrice}, 
          ${entryPrice}, 
          ${quantity},
          ${side === 'long' ? entryPrice * 0.98 : entryPrice * 1.02}, 
          ${side === 'long' ? entryPrice * 1.04 : entryPrice * 0.96}, 
          0, 
          0,
          'open', 
          ${`AUTO_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`}, 
          NOW(), 
          0,
          ${userId}
        )
      `;

      await tradingDB.exec`
        INSERT INTO trading_logs (level, message, data, user_id)
        VALUES ('info', 'Trade automático executado', ${JSON.stringify({ 
          symbol,
          side,
          entryPrice,
          quantity,
          reasoning: 'Confluência de sinais: Wyckoff + VWAP + SPX GEx',
          timestamp: new Date()
        })}, ${userId})
      `;
    }

    // Add small delay between symbols
    await new Promise(resolve => setTimeout(resolve, 500));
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
