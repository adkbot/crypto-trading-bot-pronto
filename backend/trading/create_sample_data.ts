import { api } from "encore.dev/api";
import { tradingDB } from "./db";

interface CreateSampleDataResponse {
  success: boolean;
  message: string;
  tradesCreated: number;
  logsCreated: number;
}

// Creates sample trading data for demonstration purposes.
export const createSampleData = api<void, CreateSampleDataResponse>(
  { expose: true, method: "POST", path: "/trading/sample-data" },
  async () => {
    try {
      // Create sample trades
      const sampleTrades = [
        {
          symbol: 'BTC/USDT',
          side: 'long',
          entryPrice: 43200.50,
          currentPrice: 43450.80,
          quantity: 0.025,
          stopLoss: 42900.00,
          takeProfit: 44000.00,
          pnl: 6.26,
          pnlPercentage: 0.58,
          status: 'open',
          exchangeOrderId: 'BTC001',
          durationMinutes: 45,
        },
        {
          symbol: 'ETH/USDT',
          side: 'short',
          entryPrice: 2650.30,
          currentPrice: 2625.15,
          quantity: 0.5,
          stopLoss: 2680.00,
          takeProfit: 2600.00,
          pnl: 12.58,
          pnlPercentage: 0.95,
          status: 'open',
          exchangeOrderId: 'ETH001',
          durationMinutes: 23,
        },
        {
          symbol: 'BTC/USDT',
          side: 'long',
          entryPrice: 42800.00,
          currentPrice: 43100.00,
          quantity: 0.03,
          stopLoss: null,
          takeProfit: null,
          pnl: 9.00,
          pnlPercentage: 0.70,
          status: 'closed',
          exchangeOrderId: 'BTC002',
          durationMinutes: 120,
        },
        {
          symbol: 'SOL/USDT',
          side: 'short',
          entryPrice: 98.50,
          currentPrice: 95.20,
          quantity: 10,
          stopLoss: null,
          takeProfit: null,
          pnl: 33.00,
          pnlPercentage: 3.35,
          status: 'closed',
          exchangeOrderId: 'SOL001',
          durationMinutes: 85,
        },
      ];

      let tradesCreated = 0;
      for (const trade of sampleTrades) {
        await tradingDB.exec`
          INSERT INTO trades (
            symbol, side, entry_price, current_price, quantity, 
            stop_loss, take_profit, pnl, pnl_percentage, status,
            exchange_order_id, duration_minutes, entry_time, exit_time
          ) VALUES (
            ${trade.symbol}, ${trade.side}, ${trade.entryPrice}, ${trade.currentPrice}, 
            ${trade.quantity}, ${trade.stopLoss}, ${trade.takeProfit}, ${trade.pnl}, 
            ${trade.pnlPercentage}, ${trade.status}, ${trade.exchangeOrderId}, 
            ${trade.durationMinutes}, 
            NOW() - INTERVAL '${trade.durationMinutes} minutes',
            ${trade.status === 'closed' ? 'NOW()' : null}
          )
        `;
        tradesCreated++;
      }

      // Create sample logs
      const sampleLogs = [
        {
          level: 'info',
          message: 'Bot iniciado com sucesso',
          data: { action: 'start', timestamp: new Date() },
        },
        {
          level: 'info',
          message: 'Sinal de compra detectado para BTC/USDT',
          data: { 
            symbol: 'BTC/USDT', 
            signal: 'buy', 
            confidence: 0.85,
            wyckoff: 'accumulation',
            vwap: 'bullish'
          },
        },
        {
          level: 'warning',
          message: 'Volume baixo detectado - aguardando confirmação',
          data: { symbol: 'ETH/USDT', volume: 1250000 },
        },
        {
          level: 'info',
          message: 'Trade executado com sucesso',
          data: { 
            orderId: 'BTC001', 
            side: 'long', 
            price: 43200.50,
            quantity: 0.025
          },
        },
        {
          level: 'error',
          message: 'Falha na conexão com a exchange - tentando reconectar',
          data: { exchange: 'binance', error: 'timeout' },
        },
      ];

      let logsCreated = 0;
      for (const log of sampleLogs) {
        await tradingDB.exec`
          INSERT INTO trading_logs (level, message, data, created_at)
          VALUES (${log.level}, ${log.message}, ${JSON.stringify(log.data)}, NOW() - INTERVAL '${Math.floor(Math.random() * 60)} minutes')
        `;
        logsCreated++;
      }

      return {
        success: true,
        message: 'Dados de exemplo criados com sucesso',
        tradesCreated,
        logsCreated,
      };
    } catch (error) {
      console.error('Error creating sample data:', error);
      throw new Error('Falha ao criar dados de exemplo');
    }
  }
);
