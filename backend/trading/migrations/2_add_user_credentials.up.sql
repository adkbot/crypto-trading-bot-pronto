-- Add user-specific credentials table
CREATE TABLE user_credentials (
  id BIGSERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL UNIQUE,
  exchange VARCHAR(50) NOT NULL DEFAULT 'binance',
  api_key_encrypted TEXT,
  api_secret_encrypted TEXT,
  passphrase_encrypted TEXT, -- For exchanges that require passphrase like OKX
  is_testnet BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Add user_id to bot_config table
ALTER TABLE bot_config ADD COLUMN user_id VARCHAR(255);

-- Add user_id to trades table
ALTER TABLE trades ADD COLUMN user_id VARCHAR(255);

-- Add user_id to trading_logs table
ALTER TABLE trading_logs ADD COLUMN user_id VARCHAR(255);

-- Add user_id to market_data table (optional, for user-specific data)
ALTER TABLE market_data ADD COLUMN user_id VARCHAR(255);

-- Create indexes for better performance
CREATE INDEX idx_user_credentials_user_id ON user_credentials(user_id);
CREATE INDEX idx_bot_config_user_id ON bot_config(user_id);
CREATE INDEX idx_trades_user_id ON trades(user_id);
CREATE INDEX idx_trading_logs_user_id ON trading_logs(user_id);
CREATE INDEX idx_market_data_user_id ON market_data(user_id);

-- Update existing records to have a default user_id (for migration purposes)
-- In production, you might want to handle this differently
UPDATE bot_config SET user_id = 'system' WHERE user_id IS NULL;
UPDATE trades SET user_id = 'system' WHERE user_id IS NULL;
UPDATE trading_logs SET user_id = 'system' WHERE user_id IS NULL;
