import { Header, Cookie, APIError, Gateway } from "encore.dev/api";
import { authHandler } from "encore.dev/auth";

interface AuthParams {
  authorization?: Header<"Authorization">;
  session?: Cookie<"session">;
}

export interface AuthData {
  userID: string;
  email: string | null;
}

const auth = authHandler<AuthParams, AuthData>(
  async (data) => {
    // Simple auth implementation for demo purposes
    // In production, integrate with your preferred auth provider
    const token = data.authorization?.replace("Bearer ", "") ?? data.session?.value;
    if (!token) {
      throw APIError.unauthenticated("missing token");
    }

    // For demo purposes, extract user ID from token
    // In production, verify the token with your auth provider
    try {
      const userId = token.split('.')[0]; // Simple token parsing for demo
      return {
        userID: userId || 'demo-user',
        email: 'demo@example.com',
      };
    } catch (err) {
      throw APIError.unauthenticated("invalid token", err);
    }
  }
);

// Configure the API gateway to use the auth handler.
export const gw = new Gateway({ authHandler: auth });
