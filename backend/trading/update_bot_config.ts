import { api } from "encore.dev/api";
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

// Updates the bot configuration settings.
export const updateBotConfig = api<UpdateBotConfigRequest, BotConfig>(
  { expose: true, method: "PUT", path: "/trading/config" },
  async (req) => {
    // Get current config
    const currentConfig = await tradingDB.queryRow`
      SELECT id FROM bot_config ORDER BY id DESC LIMIT 1
    `;

    if (!currentConfig) {
      throw new Error("Bot configuration not found");
    }

    // Update config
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
        is_active
      FROM bot_config 
      WHERE id = ${currentConfig.id}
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
    };
  }
);
