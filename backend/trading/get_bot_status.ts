import { api } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { tradingDB } from "./db";
import type { BotStatus } from "./types";

// Retrieves the current user's bot status and performance metrics.
export const getBotStatus = api<void, BotStatus>(
  { auth: true, expose: true, method: "GET", path: "/trading/status" },
  async () => {
    const auth = getAuthData()!;

    // Get bot configuration
    const config = await tradingDB.queryRow`
      SELECT is_active FROM bot_config 
      WHERE user_id = ${auth.userID}
      ORDER BY id DESC LIMIT 1
    `;

    // Check if user has credentials
    const credentials = await tradingDB.queryRow`
      SELECT is_active FROM user_credentials 
      WHERE user_id = ${auth.userID}
    `;

    // Get open trades
    const openTrades = await tradingDB.queryAll`
      SELECT * FROM trades 
      WHERE status = 'open' AND user_id = ${auth.userID}
    `;

    // Calculate total PnL
    const pnlResult = await tradingDB.queryRow`
      SELECT 
        COALESCE(SUM(pnl), 0) as total_pnl,
        COUNT(*) as total_trades
      FROM trades 
      WHERE status = 'closed' AND user_id = ${auth.userID}
    `;

    // Get today's trades count
    const todayTrades = await tradingDB.queryRow`
      SELECT COUNT(*) as count 
      FROM trades 
      WHERE DATE(created_at) = CURRENT_DATE AND user_id = ${auth.userID}
    `;

    // Get account balance from exchange (placeholder - would integrate with real exchange API)
    const accountBalance = await getUserAccountBalance(auth.userID);

    // Calculate current metrics
    const totalPnl = Number(pnlResult?.total_pnl || 0);
    const capitalAtRisk = openTrades.reduce((sum, trade) => {
      return sum + (Number(trade.quantity) * Number(trade.entry_price));
    }, 0);

    const hasCredentials = credentials?.is_active || false;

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
      hasCredentials,
    };
  }
);

// Placeholder function to get account balance from exchange
// In a real implementation, this would connect to the exchange API using user's credentials
async function getUserAccountBalance(userId: string): Promise<number> {
  // Check if user has active credentials
  const credentials = await tradingDB.queryRow`
    SELECT is_active FROM user_credentials 
    WHERE user_id = ${userId} AND is_active = true
  `;

  if (!credentials) {
    return 0; // No credentials configured
  }

  // This would integrate with the actual exchange API using stored credentials
  // For now, return 0 to indicate no real balance available
  return 0;
}
