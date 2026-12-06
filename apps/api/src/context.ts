import type { PrismaClient } from "@prisma/client";
import type { Config } from "./config";
import type { TokenService } from "./lib/auth";
import type { OtpSender } from "./lib/otp";
import type { Storage } from "./lib/storage";
import type { PaymentProvider } from "./lib/payments";
import type { Channels } from "./lib/channels";

export interface AppContext {
  cfg: Config;
  db: PrismaClient;
  tokens: TokenService;
  otp: OtpSender;
  storage: Storage;
  payments: PaymentProvider;
  channels: Channels;
  /** Set by the auth routes. */
  issueSession?: (userId: string, userAgent?: string, mfa?: boolean) => Promise<{ accessToken: string; refreshToken: string; roles: string[] }>;
}
