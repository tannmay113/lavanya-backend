import { OAuth2Client } from "google-auth-library";
import { env } from "../config/env";
import { badRequest } from "../utils/errors";

const client = env.GOOGLE_CLIENT_ID ? new OAuth2Client(env.GOOGLE_CLIENT_ID) : null;

export type GoogleProfile = {
  googleId: string;
  email?: string;
  name?: string;
  avatarUrl?: string;
};

export async function verifyGoogleIdToken(idToken: string): Promise<GoogleProfile> {
  if (!client || !env.GOOGLE_CLIENT_ID) {
    throw badRequest("Google login not configured on server");
  }

  const ticket = await client.verifyIdToken({
    idToken,
    audience: env.GOOGLE_CLIENT_ID
  });

  const payload = ticket.getPayload();
  if (!payload?.sub) throw badRequest("Invalid Google token");

  return {
    googleId: payload.sub,
    email: payload.email ?? undefined,
    name: payload.name ?? undefined,
    avatarUrl: payload.picture ?? undefined
  };
}

