import { api } from "encore.dev/api";
import { tradingDB } from "./db";
import type { BotStatus } from "./types";

// Retrieves the current bot status and performance metrics.
export const getBotStatus = api<void, BotStatus>(
  { expose: true, method: "GET", path: "/trading/status" },
  async () => {
    // Get bot configuration
    const config = await tradingDB.queryRow`
      SELECT is_active FROM bot_config ORDER BY id DESC LIMIT 1
    `;

    // Get open trades
    const openTrades = await tradingDB.queryAll`
      SELECT * FROM trades WHERE status = 'open'
    `;

    // Calculate total PnL
    const pnlResult = await tradingDB.queryRow`
      SELECT 
        COALESCE(SUM(pnl), 0) as total_pnl,
        COUNT(*) as total_trades
      FROM trades WHERE status = 'closed'
    `;

    // Get today's trades count
    const todayTrades = await tradingDB.queryRow`
      SELECT COUNT(*) as count 
      FROM trades 
      WHERE DATE(created_at) = CURRENT_DATE
    `;

    // Calculate current metrics
    const totalPnl = Number(pnlResult?.total_pnl || 0);
    const currentBalance = 10000 + totalPnl; // Starting with 10k base
    const capitalAtRisk = openTrades.reduce((sum, trade) => {
      return sum + (Number(trade.quantity) * Number(trade.entry_price));
    }, 0);

    return {
      isRunning: config?.is_active || false,
      isPaused: false,
      totalPnl,
      totalPnlPercentage: (totalPnl / 10000) * 100,
      currentBalance,
      availableBalance: currentBalance - capitalAtRisk,
      capitalAtRisk,
      openTrades: openTrades.length,
      todayTrades: Number(todayTrades?.count || 0),
      lastUpdate: new Date(),
    };
  }
);
