import { api } from "encore.dev/api";
import { tradingDB } from "./db";

interface BotControlRequest {
  action: 'start' | 'pause' | 'stop';
}

interface BotControlResponse {
  success: boolean;
  message: string;
  isActive: boolean;
}

// Controls the bot execution (start, pause, stop).
export const controlBot = api<BotControlRequest, BotControlResponse>(
  { expose: true, method: "POST", path: "/trading/control" },
  async (req) => {
    const { action } = req;

    let isActive = false;
    let message = "";

    switch (action) {
      case 'start':
        await tradingDB.exec`
          UPDATE bot_config 
          SET is_active = true, updated_at = NOW()
        `;
        isActive = true;
        message = "Bot iniciado com sucesso";
        
        // Log the action
        await tradingDB.exec`
          INSERT INTO trading_logs (level, message, data)
          VALUES ('info', 'Bot started by user', ${JSON.stringify({ action })})
        `;
        break;

      case 'pause':
        await tradingDB.exec`
          UPDATE bot_config 
          SET is_active = false, updated_at = NOW()
        `;
        isActive = false;
        message = "Bot pausado - posições abertas mantidas";
        
        await tradingDB.exec`
          INSERT INTO trading_logs (level, message, data)
          VALUES ('info', 'Bot paused by user', ${JSON.stringify({ action })})
        `;
        break;

      case 'stop':
        await tradingDB.exec`
          UPDATE bot_config 
          SET is_active = false, updated_at = NOW()
        `;
        
        // Close all open positions (in a real implementation, this would interact with the exchange)
        await tradingDB.exec`
          UPDATE trades 
          SET 
            status = 'closed',
            exit_time = NOW(),
            duration_minutes = EXTRACT(EPOCH FROM (NOW() - entry_time)) / 60
          WHERE status = 'open'
        `;
        
        isActive = false;
        message = "Bot parado - todas as posições foram fechadas";
        
        await tradingDB.exec`
          INSERT INTO trading_logs (level, message, data)
          VALUES ('info', 'Bot stopped by user - all positions closed', ${JSON.stringify({ action })})
        `;
        break;

      default:
        throw new Error("Invalid action");
    }

    return {
      success: true,
      message,
      isActive,
    };
  }
);
