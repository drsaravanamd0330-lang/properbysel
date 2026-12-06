import { buildApp } from "./app";
import { prisma } from "./db";
import { loadConfig } from "./config";
import { expireListings, sendSavedSearchAlerts } from "./jobs";
import { deliverPending } from "./lib/notify";

const cfg = loadConfig(); // throws on unsafe production settings
const { app, ctx } = await buildApp({ cfg, db: prisma });

const timer = setInterval(() => { expireListings(prisma).catch((e) => app.log.error(e)); sendSavedSearchAlerts(prisma).catch((e) => app.log.error(e)); }, 15 * 60_000);
// Notification deliveries: every minute, with exponential back-off per failed delivery.
const deliveryTimer = setInterval(() => { deliverPending(prisma, ctx.channels, { webOrigin: cfg.WEB_ORIGIN.split(",")[0]! }).catch((e) => app.log.error(e)); }, 60_000);
const close = async () => { clearInterval(timer); clearInterval(deliveryTimer); await app.close(); await prisma.$disconnect(); process.exit(0); };
process.on("SIGINT", close);
process.on("SIGTERM", close);

await app.listen({ port: cfg.API_PORT, host: "0.0.0.0" });
