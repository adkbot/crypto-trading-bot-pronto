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

    // Get account balance from exchange (placeholder - would integrate with real exchange API)
    const accountBalance = await getAccountBalance();

    // Calculate current metrics
    const totalPnl = Number(pnlResult?.total_pnl || 0);
    const capitalAtRisk = openTrades.reduce((sum, trade) => {
      return sum + (Number(trade.quantity) * Number(trade.entry_price));
    }, 0);

    return {
      isRunning: config?.is_active || false,
      isPaused: false,
      totalPnl,
      totalPnlPercentage: accountBalance > 0 ? (totalPnl / accountBalance) * 100 : 0,
      currentBalance: accountBalance,
      availableBalance: accountBalance - capitalAtRisk,
      capitalAtRisk,
      openTrades: openTrades.length,
      todayTrades: Number(todayTrades?.count || 0),
      lastUpdate: new Date(),
    };
  }
);

// Placeholder function to get account balance from exchange
// In a real implementation, this would connect to the exchange API
async function getAccountBalance(): Promise<number> {
  // This would integrate with the actual exchange API using stored credentials
  // For now, return 0 to indicate no real balance available
  return 0;
}
