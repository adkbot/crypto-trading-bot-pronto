import { api } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { tradingDB } from "./db";
import type { UserCredentials } from "./types";
import * as crypto from 'crypto';

interface UpdateUserCredentialsRequest {
  exchange?: string;
  apiKey?: string;
  apiSecret?: string;
  passphrase?: string;
  isTestnet?: boolean;
}

// Updates the current user's exchange credentials.
export const updateUserCredentials = api<UpdateUserCredentialsRequest, UserCredentials>(
  { auth: true, expose: true, method: "PUT", path: "/trading/user/credentials" },
  async (req) => {
    const auth = getAuthData()!;
    
    // Simple encryption for demo purposes - in production, use proper encryption
    const encrypt = (text: string): string => {
      const cipher = crypto.createCipher('aes-256-cbc', 'your-secret-key');
      let encrypted = cipher.update(text, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      return encrypted;
    };

    // Check if credentials already exist
    const existing = await tradingDB.queryRow`
      SELECT id FROM user_credentials WHERE user_id = ${auth.userID}
    `;

    if (existing) {
      // Update existing credentials
      await tradingDB.exec`
        UPDATE user_credentials 
        SET 
          exchange = COALESCE(${req.exchange}, exchange),
          api_key_encrypted = CASE WHEN ${req.apiKey} IS NOT NULL THEN ${req.apiKey ? encrypt(req.apiKey) : null} ELSE api_key_encrypted END,
          api_secret_encrypted = CASE WHEN ${req.apiSecret} IS NOT NULL THEN ${req.apiSecret ? encrypt(req.apiSecret) : null} ELSE api_secret_encrypted END,
          passphrase_encrypted = CASE WHEN ${req.passphrase} IS NOT NULL THEN ${req.passphrase ? encrypt(req.passphrase) : null} ELSE passphrase_encrypted END,
          is_testnet = COALESCE(${req.isTestnet}, is_testnet),
          is_active = CASE WHEN ${req.apiKey} IS NOT NULL AND ${req.apiSecret} IS NOT NULL THEN true ELSE is_active END,
          updated_at = NOW()
        WHERE user_id = ${auth.userID}
      `;
    } else {
      // Create new credentials
      await tradingDB.exec`
        INSERT INTO user_credentials (
          user_id, 
          exchange, 
          api_key_encrypted, 
          api_secret_encrypted, 
          passphrase_encrypted,
          is_testnet,
          is_active
        ) VALUES (
          ${auth.userID},
          ${req.exchange || 'binance'},
          ${req.apiKey ? encrypt(req.apiKey) : null},
          ${req.apiSecret ? encrypt(req.apiSecret) : null},
          ${req.passphrase ? encrypt(req.passphrase) : null},
          ${req.isTestnet ?? true},
          ${req.apiKey && req.apiSecret ? true : false}
        )
      `;
    }

    // Log the credential update (without storing actual credentials)
    await tradingDB.exec`
      INSERT INTO trading_logs (level, message, data, user_id)
      VALUES ('info', 'User credentials updated', ${JSON.stringify({ 
        exchange: req.exchange,
        hasApiKey: !!req.apiKey,
        hasApiSecret: !!req.apiSecret,
        hasPassphrase: !!req.passphrase,
        isTestnet: req.isTestnet,
        timestamp: new Date()
      })}, ${auth.userID})
    `;

    // Return updated credentials status
    const updated = await tradingDB.queryRow`
      SELECT 
        id,
        user_id,
        exchange,
        CASE WHEN api_key_encrypted IS NOT NULL THEN true ELSE false END as has_api_key,
        CASE WHEN api_secret_encrypted IS NOT NULL THEN true ELSE false END as has_api_secret,
        CASE WHEN passphrase_encrypted IS NOT NULL THEN true ELSE false END as has_passphrase,
        is_testnet,
        is_active,
        created_at,
        updated_at
      FROM user_credentials 
      WHERE user_id = ${auth.userID}
    `;

    return {
      id: Number(updated!.id),
      userId: updated!.user_id,
      exchange: updated!.exchange,
      hasApiKey: Boolean(updated!.has_api_key),
      hasApiSecret: Boolean(updated!.has_api_secret),
      hasPassphrase: Boolean(updated!.has_passphrase),
      isTestnet: Boolean(updated!.is_testnet),
      isActive: Boolean(updated!.is_active),
      createdAt: new Date(updated!.created_at),
      updatedAt: new Date(updated!.updated_at),
    };
  }
);
