import { api } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { tradingDB } from "./db";
import type { BotConfig } from "./types";

// Retrieves the current user's bot configuration.
export const getBotConfig = api<void, BotConfig>(
  { auth: true, expose: true, method: "GET", path: "/trading/config" },
  async () => {
    const auth = getAuthData()!;
    
    const row = await tradingDB.queryRow`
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
      ORDER BY id DESC 
      LIMIT 1
    `;

    if (!row) {
      // Create default config for new user
      await tradingDB.exec`
        INSERT INTO bot_config (user_id, exchange, symbol, risk_percentage, max_leverage, max_daily_trades) 
        VALUES (${auth.userID}, 'binance', 'BTC/USDT', 2.0, 10, 20)
      `;

      const newRow = await tradingDB.queryRow`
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
        ORDER BY id DESC 
        LIMIT 1
      `;

      return {
        id: Number(newRow!.id),
        exchange: newRow!.exchange,
        symbol: newRow!.symbol,
        riskPercentage: Number(newRow!.risk_percentage),
        maxLeverage: Number(newRow!.max_leverage),
        maxDailyTrades: Number(newRow!.max_daily_trades),
        dailyProfitTarget: newRow!.daily_profit_target ? Number(newRow!.daily_profit_target) : undefined,
        isActive: Boolean(newRow!.is_active),
        userId: newRow!.user_id,
      };
    }

    return {
      id: Number(row.id),
      exchange: row.exchange,
      symbol: row.symbol,
      riskPercentage: Number(row.risk_percentage),
      maxLeverage: Number(row.max_leverage),
      maxDailyTrades: Number(row.max_daily_trades),
      dailyProfitTarget: row.daily_profit_target ? Number(row.daily_profit_target) : undefined,
      isActive: Boolean(row.is_active),
      userId: row.user_id,
    };
  }
);
