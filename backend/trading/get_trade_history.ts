import { api } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { tradingDB } from "./db";
import type { Trade } from "./types";

interface TradeHistoryParams {
  limit?: number;
  offset?: number;
}

interface TradeHistoryResponse {
  trades: Trade[];
  total: number;
}

// Retrieves the trading history for the authenticated user with pagination.
export const getTradeHistory = api<TradeHistoryParams, TradeHistoryResponse>(
  { auth: true, expose: true, method: "GET", path: "/trading/trades/history" },
  async (params) => {
    const auth = getAuthData()!;
    const limit = params.limit || 50;
    const offset = params.offset || 0;

    // Get total count
    const countResult = await tradingDB.queryRow`
      SELECT COUNT(*) as total FROM trades 
      WHERE status = 'closed' AND user_id = ${auth.userID}
    `;

    // Get trades with pagination
    const rows = await tradingDB.queryAll`
      SELECT 
        id,
        symbol,
        side,
        entry_price,
        current_price,
        quantity,
        stop_loss,
        take_profit,
        pnl,
        pnl_percentage,
        status,
        exchange_order_id,
        entry_time,
        exit_time,
        duration_minutes,
        user_id
      FROM trades 
      WHERE status = 'closed' AND user_id = ${auth.userID}
      ORDER BY exit_time DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const trades: Trade[] = rows.map(row => ({
      id: Number(row.id),
      symbol: row.symbol,
      side: row.side as 'long' | 'short',
      entryPrice: Number(row.entry_price),
      currentPrice: Number(row.current_price),
      quantity: Number(row.quantity),
      stopLoss: row.stop_loss ? Number(row.stop_loss) : undefined,
      takeProfit: row.take_profit ? Number(row.take_profit) : undefined,
      pnl: Number(row.pnl),
      pnlPercentage: Number(row.pnl_percentage),
      status: row.status as 'open' | 'closed',
      exchangeOrderId: row.exchange_order_id,
      entryTime: new Date(row.entry_time),
      exitTime: row.exit_time ? new Date(row.exit_time) : undefined,
      durationMinutes: Number(row.duration_minutes),
      userId: row.user_id,
    }));

    return {
      trades,
      total: Number(countResult?.total || 0),
    };
  }
);
