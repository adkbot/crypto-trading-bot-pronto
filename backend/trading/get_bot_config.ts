import { api } from "encore.dev/api";
import { tradingDB } from "./db";
import type { BotConfig } from "./types";

// Retrieves the current bot configuration.
export const getBotConfig = api<void, BotConfig>(
  { expose: true, method: "GET", path: "/trading/config" },
  async () => {
    const row = await tradingDB.queryRow`
      SELECT 
        id,
        exchange,
        symbol,
        risk_percentage,
        max_leverage,
        max_daily_trades,
        daily_profit_target,
        is_active
      FROM bot_config 
      ORDER BY id DESC 
      LIMIT 1
    `;

    if (!row) {
      throw new Error("Bot configuration not found");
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
    };
  }
);
