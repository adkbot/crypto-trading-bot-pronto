CREATE TABLE trades (
  id BIGSERIAL PRIMARY KEY,
  symbol VARCHAR(20) NOT NULL,
  side VARCHAR(10) NOT NULL, -- 'long' or 'short'
  entry_price DOUBLE PRECISION NOT NULL,
  current_price DOUBLE PRECISION NOT NULL,
  quantity DOUBLE PRECISION NOT NULL,
  stop_loss DOUBLE PRECISION,
  take_profit DOUBLE PRECISION,
  pnl DOUBLE PRECISION DEFAULT 0,
  pnl_percentage DOUBLE PRECISION DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'open', -- 'open', 'closed'
  exchange_order_id VARCHAR(100),
  entry_time TIMESTAMP NOT NULL DEFAULT NOW(),
  exit_time TIMESTAMP,
  duration_minutes INTEGER DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE market_data (
  id BIGSERIAL PRIMARY KEY,
  symbol VARCHAR(20) NOT NULL,
  timeframe VARCHAR(10) NOT NULL, -- '5m', '15m', '1h', '4h', '1d'
  timestamp TIMESTAMP NOT NULL,
  open_price DOUBLE PRECISION NOT NULL,
  high_price DOUBLE PRECISION NOT NULL,
  low_price DOUBLE PRECISION NOT NULL,
  close_price DOUBLE PRECISION NOT NULL,
  volume DOUBLE PRECISION NOT NULL,
  vwap DOUBLE PRECISION,
  wyckoff_phase VARCHAR(20), -- 'accumulation', 'markup', 'distribution', 'markdown'
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE bot_config (
  id BIGSERIAL PRIMARY KEY,
  exchange VARCHAR(50) NOT NULL DEFAULT 'binance',
  symbol VARCHAR(20) NOT NULL DEFAULT 'BTC/USDT',
  risk_percentage DOUBLE PRECISION NOT NULL DEFAULT 2.0,
  max_leverage INTEGER NOT NULL DEFAULT 10,
  max_daily_trades INTEGER NOT NULL DEFAULT 20,
  daily_profit_target DOUBLE PRECISION,
  is_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE trading_logs (
  id BIGSERIAL PRIMARY KEY,
  level VARCHAR(10) NOT NULL, -- 'info', 'warning', 'error'
  message TEXT NOT NULL,
  data JSONB,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Insert default config
INSERT INTO bot_config (exchange, symbol, risk_percentage, max_leverage, max_daily_trades) 
VALUES ('binance', 'BTC/USDT', 2.0, 10, 20);

-- Create indexes for better performance
CREATE INDEX idx_trades_status ON trades(status);
CREATE INDEX idx_trades_symbol ON trades(symbol);
CREATE INDEX idx_market_data_symbol_timeframe ON market_data(symbol, timeframe);
CREATE INDEX idx_market_data_timestamp ON market_data(timestamp);
CREATE INDEX idx_trading_logs_created_at ON trading_logs(created_at);
