import { api } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { tradingDB } from "./db";
import type { TradingLog } from "./types";

interface TradingLogsParams {
  limit?: number;
  level?: 'info' | 'warning' | 'error';
}

interface TradingLogsResponse {
  logs: TradingLog[];
}

// Retrieves recent trading logs and system messages for the authenticated user.
export const getTradingLogs = api<TradingLogsParams, TradingLogsResponse>(
  { auth: true, expose: true, method: "GET", path: "/trading/logs" },
  async (params) => {
    const auth = getAuthData()!;
    const limit = params.limit || 100;
    const levelFilter = params.level;

    let query = `
      SELECT id, level, message, data, created_at, user_id
      FROM trading_logs
      WHERE user_id = $1
    `;

    const queryParams: any[] = [auth.userID];
    
    if (levelFilter) {
      query += ` AND level = $2`;
      queryParams.push(levelFilter);
    }

    query += ` ORDER BY created_at DESC LIMIT $${queryParams.length + 1}`;
    queryParams.push(limit);

    const rows = await tradingDB.rawQueryAll(query, ...queryParams);

    const logs: TradingLog[] = rows.map(row => ({
      id: Number(row.id),
      level: row.level as 'info' | 'warning' | 'error',
      message: row.message,
      data: row.data,
      createdAt: new Date(row.created_at),
      userId: row.user_id,
    }));

    return { logs };
  }
);
