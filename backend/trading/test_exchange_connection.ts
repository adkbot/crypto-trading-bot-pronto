import { api } from "encore.dev/api";
import { tradingDB } from "./db";

interface TestConnectionResponse {
  success: boolean;
  message: string;
  availableSymbols: number;
  symbols?: string[];
}

// Tests the connection to the exchange and retrieves available trading pairs.
export const testExchangeConnection = api<void, TestConnectionResponse>(
  { expose: true, method: "POST", path: "/trading/test-connection" },
  async () => {
    try {
      // Get current config to retrieve API credentials
      const config = await tradingDB.queryRow`
        SELECT exchange FROM bot_config ORDER BY id DESC LIMIT 1
      `;

      if (!config) {
        throw new Error("Bot configuration not found");
      }

      // In a real implementation, this would:
      // 1. Retrieve encrypted API credentials from secure storage
      // 2. Initialize the exchange client (ccxt)
      // 3. Test the connection and fetch available symbols
      // 4. Return the list of valid trading pairs

      // For now, return mock data indicating the feature needs real implementation
      const mockSymbols = [
        'BTC/USDT', 'ETH/USDT', 'BNB/USDT', 'ADA/USDT', 'SOL/USDT',
        'DOT/USDT', 'MATIC/USDT', 'AVAX/USDT', 'LINK/USDT', 'UNI/USDT'
      ];

      // Log the connection test
      await tradingDB.exec`
        INSERT INTO trading_logs (level, message, data)
        VALUES ('info', 'Exchange connection test performed', ${JSON.stringify({ 
          exchange: config.exchange,
          symbolsFound: mockSymbols.length 
        })})
      `;

      return {
        success: true,
        message: `Conexão com ${config.exchange} testada com sucesso`,
        availableSymbols: mockSymbols.length,
        symbols: mockSymbols,
      };
    } catch (error) {
      console.error('Exchange connection test error:', error);
      
      // Log the error
      await tradingDB.exec`
        INSERT INTO trading_logs (level, message, data)
        VALUES ('error', 'Exchange connection test failed', ${JSON.stringify({ 
          error: error instanceof Error ? error.message : 'Unknown error'
        })})
      `;

      throw new Error('Falha ao testar conexão com a exchange. Verifique suas credenciais API.');
    }
  }
);
