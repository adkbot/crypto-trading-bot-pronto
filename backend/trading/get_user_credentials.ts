import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { tradingDB } from "./db";
import type { UserCredentials } from "./types";

// Retrieves the current user's exchange credentials status.
export const getUserCredentials = api<void, UserCredentials>(
  { auth: true, expose: true, method: "GET", path: "/trading/user/credentials" },
  async () => {
    const auth = getAuthData()!;
    
    const row = await tradingDB.queryRow`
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

    if (!row) {
      // Return default credentials structure instead of null
      return {
        id: 0,
        userId: auth.userID,
        exchange: 'binance',
        hasApiKey: false,
        hasApiSecret: false,
        hasPassphrase: false,
        isTestnet: true,
        isActive: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }

    return {
      id: Number(row.id),
      userId: row.user_id,
      exchange: row.exchange,
      hasApiKey: Boolean(row.has_api_key),
      hasApiSecret: Boolean(row.has_api_secret),
      hasPassphrase: Boolean(row.has_passphrase),
      isTestnet: Boolean(row.is_testnet),
      isActive: Boolean(row.is_active),
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
);
