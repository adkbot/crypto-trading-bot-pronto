import { api } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { tradingDB } from "./db";
import type { BotConfig } from "./types";

interface UpdateBotConfigRequest {
  exchange?: string;
  symbol?: string;
  riskPercentage?: number;
  maxLeverage?: number;
  maxDailyTrades?: number;
  dailyProfitTarget?: number;
}

// Updates the bot configuration settings for the authenticated user.
export const updateBotConfig = api<UpdateBotConfigRequest, BotConfig>(
  { auth: true, expose: true, method: "PUT", path: "/trading/config" },
  async (req) => {
    const auth = getAuthData()!;

    // Get current config
    const currentConfig = await tradingDB.queryRow`
      SELECT id FROM bot_config 
      WHERE user_id = ${auth.userID}
      ORDER BY id DESC LIMIT 1
    `;

    if (!currentConfig) {
      // Create new config if it doesn't exist
      await tradingDB.exec`
        INSERT INTO bot_config (
          user_id, exchange, symbol, risk_percentage, max_leverage, max_daily_trades, daily_profit_target
        ) VALUES (
          ${auth.userID},
          ${req.exchange || 'binance'},
          ${req.symbol || 'BTC/USDT'},
          ${req.riskPercentage || 2.0},
          ${req.maxLeverage || 10},
          ${req.maxDailyTrades || 20},
          ${req.dailyProfitTarget}
        )
      `;
    } else {
      // Update existing config
      await tradingDB.exec`
        UPDATE bot_config 
        SET 
          exchange = COALESCE(${req.exchange}, exchange),
          symbol = COALESCE(${req.symbol}, symbol),
          risk_percentage = COALESCE(${req.riskPercentage}, risk_percentage),
          max_leverage = COALESCE(${req.maxLeverage}, max_leverage),
          max_daily_trades = COALESCE(${req.maxDailyTrades}, max_daily_trades),
          daily_profit_target = COALESCE(${req.dailyProfitTarget}, daily_profit_target),
          updated_at = NOW()
        WHERE id = ${currentConfig.id}
      `;
    }

    // Log the configuration update
    await tradingDB.exec`
      INSERT INTO trading_logs (level, message, data, user_id)
      VALUES ('info', 'Bot configuration updated', ${JSON.stringify({ 
        exchange: req.exchange,
        symbol: req.symbol,
        riskPercentage: req.riskPercentage,
        maxLeverage: req.maxLeverage,
        maxDailyTrades: req.maxDailyTrades,
        dailyProfitTarget: req.dailyProfitTarget,
        timestamp: new Date()
      })}, ${auth.userID})
    `;

    // Return updated config
    const updatedRow = await tradingDB.queryRow`
      SELECT 
        id,
        exchange,
        symbol,
        risk_percentage,
        max_leverage,
        max_daily_trades,
        daily_profit_target,
        is_active,
        user_id
      FROM bot_config 
      WHERE user_id = ${auth.userID}
      ORDER BY id DESC LIMIT 1
    `;

    return {
      id: Number(updatedRow!.id),
      exchange: updatedRow!.exchange,
      symbol: updatedRow!.symbol,
      riskPercentage: Number(updatedRow!.risk_percentage),
      maxLeverage: Number(updatedRow!.max_leverage),
      maxDailyTrades: Number(updatedRow!.max_daily_trades),
      dailyProfitTarget: updatedRow!.daily_profit_target ? Number(updatedRow!.daily_profit_target) : undefined,
      isActive: Boolean(updatedRow!.is_active),
      userId: updatedRow!.user_id,
    };
  }
);
