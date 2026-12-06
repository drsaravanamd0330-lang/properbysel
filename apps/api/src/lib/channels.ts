import type { Config } from "../config";

export type ChannelName = "EMAIL" | "SMS" | "WHATSAPP" | "PUSH";
export interface OutgoingMessage {
  to: string | string[]; // email address, E.164 phone, or Expo push tokens
  subject: string;
  body: string;
  link?: string | null;
  providerTemplateId?: string | null;
  vars?: Record<string, string>;
}
export type SendResult =
  | { status: "SENT"; providerRef?: string }
  | { status: "SIMULATED" }
  | { status: "NOT_CONFIGURED"; error: string }
  | { status: "SKIPPED"; error: string }
  | { status: "FAILED"; error: string; retry: boolean; invalidTokens?: string[] };

export interface ChannelAdapter { channel: ChannelName; name: string; send(m: OutgoingMessage): Promise<SendResult> }

/** Development substitute: logs a redacted line and reports SIMULATED, never SENT. */
export class DevChannel implements ChannelAdapter {
  name = "dev";
  outbox: OutgoingMessage[] = [];
  constructor(public channel: ChannelName, private log: (m: string) => void = () => undefined) {}
  async send(m: OutgoingMessage): Promise<SendResult> {
    this.outbox.push(m);
    this.log(`[DEV ${this.channel}] "${m.subject}" (simulated, nothing sent)`);
    return { status: "SIMULATED" };
  }
}

class NoneChannel implements ChannelAdapter {
  name = "none";
  constructor(public channel: ChannelName, private why: string) {}
  async send(): Promise<SendResult> { return { status: "NOT_CONFIGURED", error: this.why }; }
}

const retryable = (status: number) => status === 429 || status >= 500;

/** Zoho ZeptoMail transactional email API (India data centre by default). */
export class ZeptoMailChannel implements ChannelAdapter {
  channel = "EMAIL" as const; name = "zeptomail";
  constructor(private url: string, private token: string, private from: string, private f: typeof fetch = fetch) {}
  async send(m: OutgoingMessage): Promise<SendResult> {
    const text = m.link ? `${m.body}\n\n${m.link}` : m.body;
    const r = await this.f(this.url, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json", authorization: `Zoho-enczapikey ${this.token}` },
      body: JSON.stringify({ from: { address: this.from, name: "ProperBySel" }, to: [{ email_address: { address: String(m.to) } }], subject: m.subject, textbody: text }),
    });
    if (!r.ok) return { status: "FAILED", error: `ZeptoMail HTTP ${r.status}`, retry: retryable(r.status) };
    const j = (await r.json().catch(() => ({}))) as { request_id?: string };
    return { status: "SENT", providerRef: j.request_id };
  }
}

/** MSG91 Flow API. India requires a DLT-registered template; its id goes in the template's providerTemplateId. */
export class Msg91SmsChannel implements ChannelAdapter {
  channel = "SMS" as const; name = "msg91";
  constructor(private authKey: string, private f: typeof fetch = fetch) {}
  async send(m: OutgoingMessage): Promise<SendResult> {
    if (!m.providerTemplateId) return { status: "SKIPPED", error: "No DLT template id set for this notification type" };
    const r = await this.f("https://control.msg91.com/api/v5/flow", {
      method: "POST",
      headers: { "content-type": "application/json", authkey: this.authKey, accept: "application/json" },
      body: JSON.stringify({ template_id: m.providerTemplateId, short_url: "0", recipients: [{ mobiles: String(m.to).replace(/^\+/, ""), ...(m.vars ?? {}) }] }),
    });
    if (!r.ok) return { status: "FAILED", error: `MSG91 HTTP ${r.status}`, retry: retryable(r.status) };
    return { status: "SENT" };
  }
}

/** WhatsApp Business Cloud API. Business-initiated messages must use an approved template (providerTemplateId = template name). */
export class MetaWhatsAppChannel implements ChannelAdapter {
  channel = "WHATSAPP" as const; name = "meta";
  constructor(private phoneNumberId: string, private token: string, private version: string, private f: typeof fetch = fetch) {}
  async send(m: OutgoingMessage): Promise<SendResult> {
    if (!m.providerTemplateId) return { status: "SKIPPED", error: "No approved WhatsApp template set for this notification type" };
    const params = Object.values(m.vars ?? {}).map((text) => ({ type: "text", text }));
    const r = await this.f(`https://graph.facebook.com/${this.version}/${this.phoneNumberId}/messages`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${this.token}` },
      body: JSON.stringify({
        messaging_product: "whatsapp", recipient_type: "individual", to: String(m.to).replace(/^\+/, ""), type: "template",
        template: { name: m.providerTemplateId, language: { code: "en" }, components: params.length ? [{ type: "body", parameters: params }] : [] },
      }),
    });
    if (!r.ok) return { status: "FAILED", error: `WhatsApp HTTP ${r.status}`, retry: retryable(r.status) };
    const j = (await r.json().catch(() => ({}))) as { messages?: { id: string }[] };
    return { status: "SENT", providerRef: j.messages?.[0]?.id };
  }
}

/** Expo push service (forwards to FCM and APNs). Up to 100 messages per request. */
export class ExpoPushChannel implements ChannelAdapter {
  channel = "PUSH" as const; name = "expo";
  constructor(private accessToken: string | undefined, private f: typeof fetch = fetch) {}
  async send(m: OutgoingMessage): Promise<SendResult> {
    const tokens = (Array.isArray(m.to) ? m.to : [m.to]).slice(0, 100);
    if (!tokens.length) return { status: "SKIPPED", error: "No push tokens" };
    const r = await this.f("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json", ...(this.accessToken ? { authorization: `Bearer ${this.accessToken}` } : {}) },
      body: JSON.stringify(tokens.map((to) => ({ to, title: m.subject, body: m.body, data: m.link ? { url: m.link } : {}, sound: "default" }))),
    });
    if (!r.ok) return { status: "FAILED", error: `Expo push HTTP ${r.status}`, retry: retryable(r.status) };
    const j = (await r.json()) as { data?: { status: string; id?: string; details?: { error?: string } }[] };
    const tickets = j.data ?? [];
    const invalidTokens = tickets.flatMap((t, i) => (t.details?.error === "DeviceNotRegistered" ? [tokens[i]!] : []));
    const ok = tickets.filter((t) => t.status === "ok");
    if (!ok.length) return { status: "FAILED", error: "Expo rejected every token", retry: false, invalidTokens };
    // "ok" means Expo accepted the message, not that the phone displayed it.
    return { status: "SENT", providerRef: ok.map((t) => t.id).join(",").slice(0, 190) };
  }
}

export type Channels = Record<ChannelName, ChannelAdapter>;

export function createChannels(cfg: Config, log: (m: string) => void): Channels {
  const email = cfg.EMAIL_PROVIDER === "dev" ? new DevChannel("EMAIL", log)
    : cfg.EMAIL_PROVIDER === "zeptomail" && cfg.ZEPTOMAIL_TOKEN ? new ZeptoMailChannel(cfg.ZEPTOMAIL_URL, cfg.ZEPTOMAIL_TOKEN, cfg.EMAIL_FROM)
    : new NoneChannel("EMAIL", "Email provider is not configured");
  const sms = cfg.SMS_PROVIDER === "dev" ? new DevChannel("SMS", log)
    : cfg.SMS_PROVIDER === "msg91" && cfg.MSG91_AUTH_KEY ? new Msg91SmsChannel(cfg.MSG91_AUTH_KEY)
    : new NoneChannel("SMS", "SMS provider is not configured");
  const wa = cfg.WHATSAPP_PROVIDER === "dev" ? new DevChannel("WHATSAPP", log)
    : cfg.WHATSAPP_PROVIDER === "meta" && cfg.WHATSAPP_PHONE_NUMBER_ID && cfg.WHATSAPP_ACCESS_TOKEN ? new MetaWhatsAppChannel(cfg.WHATSAPP_PHONE_NUMBER_ID, cfg.WHATSAPP_ACCESS_TOKEN, cfg.WHATSAPP_GRAPH_VERSION)
    : new NoneChannel("WHATSAPP", "WhatsApp provider is not configured");
  const push = cfg.PUSH_PROVIDER === "dev" ? new DevChannel("PUSH", log)
    : cfg.PUSH_PROVIDER === "expo" ? new ExpoPushChannel(cfg.EXPO_ACCESS_TOKEN)
    : new NoneChannel("PUSH", "Push provider is not configured");
  return { EMAIL: email, SMS: sms, WHATSAPP: wa, PUSH: push };
}
