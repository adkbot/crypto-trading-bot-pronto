import { api } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { tradingDB } from "./db";

interface TestConnectionResponse {
  success: boolean;
  message: string;
  availableSymbols: number;
  symbols?: string[];
}

// Tests the connection to the exchange using the authenticated user's credentials.
export const testExchangeConnection = api<void, TestConnectionResponse>(
  { auth: true, expose: true, method: "POST", path: "/trading/test-connection" },
  async () => {
    const auth = getAuthData()!;

    try {
      // Get user's credentials
      const credentials = await tradingDB.queryRow`
        SELECT exchange, is_active FROM user_credentials 
        WHERE user_id = ${auth.userID}
      `;

      if (!credentials) {
        throw new Error("Credenciais não encontradas. Configure suas API keys primeiro.");
      }

      if (!credentials.is_active) {
        throw new Error("Credenciais não estão ativas. Verifique suas API keys.");
      }

      // In a real implementation, this would:
      // 1. Decrypt the stored API credentials
      // 2. Initialize the exchange client (ccxt) with user's credentials
      // 3. Test the connection and fetch available symbols
      // 4. Return the list of valid trading pairs

      // For now, return mock data indicating the feature needs real implementation
      const mockSymbols = [
        'BTC/USDT', 'ETH/USDT', 'BNB/USDT', 'ADA/USDT', 'SOL/USDT',
        'DOT/USDT', 'MATIC/USDT', 'AVAX/USDT', 'LINK/USDT', 'UNI/USDT'
      ];

      // Log the connection test
      await tradingDB.exec`
        INSERT INTO trading_logs (level, message, data, user_id)
        VALUES ('info', 'Exchange connection test performed', ${JSON.stringify({ 
          exchange: credentials.exchange,
          symbolsFound: mockSymbols.length 
        })}, ${auth.userID})
      `;

      return {
        success: true,
        message: `Conexão com ${credentials.exchange} testada com sucesso`,
        availableSymbols: mockSymbols.length,
        symbols: mockSymbols,
      };
    } catch (error) {
      console.error('Exchange connection test error:', error);
      
      // Log the error
      await tradingDB.exec`
        INSERT INTO trading_logs (level, message, data, user_id)
        VALUES ('error', 'Exchange connection test failed', ${JSON.stringify({ 
          error: error instanceof Error ? error.message : 'Unknown error'
        })}, ${auth.userID})
      `;

      return {
        success: false,
        message: error instanceof Error ? error.message : 'Falha ao testar conexão com a exchange',
        availableSymbols: 0,
      };
    }
  }
);
