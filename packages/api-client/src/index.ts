import type { ListingStatus, PropertyTypeDef, PropertyField, CategoryGroup, TransactionType, AdvertiserType, LeadStage, AreaUnit } from "@pbs/domain";
import type { ListingDraftInput, PropertyFieldInput } from "@pbs/validation";

export interface ApiErrorBody { code: string; message: string; details?: unknown }
export class ApiError extends Error {
  constructor(public status: number, public body: ApiErrorBody) { super(body.message); }
  get fieldErrors(): Record<string, string> {
    const out: Record<string, string> = {};
    if (Array.isArray(this.body.details)) for (const d of this.body.details as { path: string; message: string }[]) out[d.path] = d.message;
    return out;
  }
}

export interface PublicListing {
  id: string; path: string; title: string | null; description: string | null; status: ListingStatus;
  advertiserType: AdvertiserType | null; advertiserName: string | null; transaction: TransactionType | null; category: string | null; categoryLabel: string; categoryGroup: CategoryGroup | null;
  city: { name: string; slug: string } | null; locality: { name: string; slug: string } | null; postcode: string | null; landmark: string | null;
  approxLat: number | null; approxLng: number | null; attributes: Record<string, unknown>; extraDetails: { key: string; label: string; value: string }[]; amenities: string[];
  bedrooms: number | null; furnishing: string | null; areaSqft: number | null; areaValue: number | null; areaUnit: AreaUnit | null;
  pricePaise: number | null; rentPaise: number | null; leasePaise: number | null; depositPaise: number | null; maintenancePaise: number | null;
  negotiable: boolean; brokerageDisclosure: string | null; reraNumber: string | null; agentReraNumber: string | null; availableFrom: string | null; investmentSuitable: boolean; canShowPhone: boolean;
  isSponsored: boolean; isDemo: boolean; verifications: string[]; media: { id: string; url: string; kind: string; width: number | null; height: number | null }[];
  publishedAt: string | null; updatedAt: string;
}
export interface OwnerListing extends PublicListing {
  propertyType: PropertyTypeDef | null;
  address: string | null; lat: number | null; lng: number | null; cityId: string | null; localityId: string | null;
  showPhone: boolean; contactConsent: boolean; wizardStep: number; submittedAt: string | null; expiresAt: string | null; ownerId: string; createdAt: string;
  enquiryCount?: number; lastReview?: { decision: string; note: string | null; at: string } | null; notice?: string;
}
export type { PropertyTypeDef, PropertyField };
export interface AdminPropertyType extends PropertyTypeDef { position: number; version: number; listingCount: number }
export type RequestableCheck = "PROPERTY_VISITED" | "DOCUMENTS_REVIEWED";
export type VerificationRequestStatus = "PENDING" | "NEEDS_INFO" | "APPROVED" | "DECLINED" | "CANCELLED";
export interface VerificationRequestView { id: string; kind: RequestableCheck; status: VerificationRequestStatus; message: string | null; staffNote: string | null; createdAt: string; reviewedAt: string | null }
export interface ListingVerification { title: string | null; status: ListingStatus; checks: { kind: string; createdAt: string }[]; requests: VerificationRequestView[]; documents: { id: string; label: string; createdAt: string }[] }
export interface AdminVerificationRequest extends VerificationRequestView { requester: { id: string; name: string | null }; listing: { id: string; title: string | null; status: ListingStatus; locality: string | null; documentCount: number } }
export interface Plan { code: string; name: string; description: string; kind: "FEATURED_LISTING" | "ADVERTISER_SUBSCRIPTION" | "MANUAL_SERVICE"; pricePaise: number; taxPaise: number; totalPaise: number; gstRateBps: number; durationDays: number; listingQuota: number | null }
export type OrderStatus = "CREATED" | "PENDING" | "PAID" | "FAILED" | "REFUNDED" | "CANCELLED";
export interface Order {
  id: string; status: OrderStatus; amountPaise: number; taxPaise: number; totalPaise: number; invoiceNumber: string | null; listingId: string | null; createdAt: string;
  plan: { code: string; name: string; kind: Plan["kind"] }; entitlement: { startsAt: string; endsAt: string; revoked: boolean } | null;
}
export interface SavedSearch { id: string; name: string; query: Record<string, unknown>; alerts: boolean; createdAt: string; lastAlertedAt: string | null }
export interface AdminReport { id: string; reason: string; details: string | null; status: string; resolution: string | null; createdAt: string; reporter: { id: string; name: string | null }; listing: { id: string; title: string | null; status: ListingStatus; reportCount: number } | null }
export interface AdminUser { id: string; name: string | null; phone: string; roles: string[]; createdAt: string; blocked: boolean; isDemo: boolean; listingCount: number; reportsMade: number }
export interface AuditEntry { id: string; action: string; entityType: string; entityId: string; meta: Record<string, unknown>; createdAt: string; actor: { id: string; name: string | null } | null }
export interface Metrics {
  generatedAt: string; excludesDemoData: boolean; users: { total: number; new7d: number };
  listings: { live: number; byStatus: Record<string, number>; activeAdvertisers30d: number };
  moderation: { pending: number; oldestPendingHours: number | null; medianReviewHours30d: number | null; openReports: number };
  demand: { enquiries7d: number; enquiries30d: number; enquiriesPerLiveListing30d: number | null };
  revenue: { paidOrders30d: number; grossPaise30d: number; netOfGstPaise30d: number };
}
export interface SearchResult { items: PublicListing[]; total: number; page: number; pageSize: number; totalPages: number }
export interface InboxItem {
  id: string; stage: LeadStage; leadNotes: string | null; createdAt: string; conversationId: string;
  listing: { id: string; title: string | null; status: ListingStatus }; buyer: { name: string; phone: string | null };
  lastMessage: { body: string; at: string; fromMe: boolean } | null; unread: boolean;
}
export interface Visit { id: string; status: string; proposedAt: string; requestedBy: string; note: string | null }
export interface ConversationView {
  id: string; listing: { id: string; title: string | null; status: ListingStatus } | null; enquiryId: string | null; myRole: "ADVERTISER" | "BUYER";
  participants: { id: string; name: string; isMe: boolean }[]; blocked: boolean; visits: Visit[];
  messages: { id: string; body: string; at: string; fromMe: boolean }[];
}
export interface Me {
  id: string; name: string | null; phone: string; email: string | null; roles: string[]; locale?: string; lockedStaffRoles?: string[];
  mfa?: { enabled: boolean; thisSession: boolean; requiredForStaff: boolean; recoveryCodesLeft?: number };
}
export interface DeviceSession { id: string; userAgent: string | null; createdAt: string; lastUsedAt: string; current: boolean }
export type Channel = "EMAIL" | "SMS" | "WHATSAPP" | "PUSH";
export interface NotificationPrefs { channels: Record<Channel, boolean>; readiness: Record<Channel, string>; providers: Record<Channel, string>; note: string }
export type TicketCategory = "GENERAL" | "ACCOUNT" | "LISTING" | "PAYMENT" | "SAFETY" | "GRIEVANCE";
export type TicketStatus = "OPEN" | "IN_PROGRESS" | "WAITING_ON_USER" | "RESOLVED" | "CLOSED";
export interface TicketSummary { id: string; number: number; category: TicketCategory; subject: string; status: TicketStatus; updatedAt: string; resolveDueAt: string | null }
export interface Ticket extends TicketSummary {
  priority: number; listingId: string | null; orderId: string | null; createdAt: string; ackDueAt: string | null; acknowledgedAt: string | null; resolvedAt: string | null;
  requester: { id: string; name: string | null }; assignee: { id: string; name: string | null } | null;
  messages: { id: string; body: string; internal: boolean; createdAt: string; author: { id: string; name: string | null }; fromStaff: boolean }[];
}
export interface AdminTicket { id: string; number: number; category: TicketCategory; subject: string; status: TicketStatus; priority: number; createdAt: string; requester: { id: string; name: string | null }; assignee: { id: string; name: string | null } | null; ackDueAt: string | null; resolveDueAt: string | null; ackOverdue: boolean; resolveOverdue: boolean }
export interface AdminCity { id: string; name: string; slug: string; state: string; isActive: boolean; listingCount: number; localities: { id: string; name: string; slug: string; postcodes: string[] }[] }
export interface AdminPlan { id: string; code: string; name: string; description: string; kind: Plan["kind"]; pricePaise: number; durationDays: number; listingQuota: number | null; isActive: boolean; featureFlag: string | null }
export interface NotificationTemplate { id: string; type: string; channel: Channel; subject: string | null; body: string; providerTemplateId: string | null; isActive: boolean; updatedAt: string }
export interface Delivery { id: string; channel: Channel; type: string; title: string; status: string; attempts: number; lastError: string | null; createdAt: string; sentAt: string | null }
export interface Allowance { limit: number; used: number; remaining: number; source: "free" | "subscription" }
export interface City { id: string; name: string; slug: string; state: string }
export interface Locality { id: string; name: string; slug: string; postcodes: string[] }
export interface Notification { id: string; type: string; title: string; body: string; link: string | null; readAt: string | null; createdAt: string }

export interface ClientOptions {
  baseUrl: string;
  getToken?: () => string | null | Promise<string | null>;
  onUnauthorized?: () => Promise<boolean>; // return true if the request should be retried (token refreshed)
  fetch?: typeof fetch;
}

export function createClient(opts: ClientOptions) {
  const f = opts.fetch ?? fetch;
  async function req<T>(method: string, path: string, body?: unknown, extra: { headers?: Record<string, string>; retry?: boolean } = {}): Promise<T> {
    const token = opts.getToken ? await opts.getToken() : null;
    const isForm = typeof FormData !== "undefined" && body instanceof FormData;
    const headers: Record<string, string> = { ...(extra.headers ?? {}) };
    if (token) headers.authorization = `Bearer ${token}`;
    if (body !== undefined && !isForm) headers["content-type"] = "application/json";
    let res: Response;
    try {
      res = await f(`${opts.baseUrl}${path}`, { method, headers, body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body) });
    } catch {
      throw new ApiError(0, { code: "NETWORK", message: "You appear to be offline. Check your connection and try again." });
    }
    if (res.status === 401 && extra.retry !== false && opts.onUnauthorized && (await opts.onUnauthorized())) {
      return req<T>(method, path, body, { ...extra, retry: false });
    }
    const text = await res.text();
    const json = text ? JSON.parse(text) : {};
    if (!res.ok) throw new ApiError(res.status, json.error ?? { code: "HTTP_" + res.status, message: "Something went wrong" });
    return json as T;
  }
  const qs = (o: Record<string, unknown>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(o)) {
      if (v === undefined || v === null || v === "") continue;
      if (Array.isArray(v)) v.forEach((x) => p.append(k, String(x))); else p.set(k, String(v));
    }
    const s = p.toString();
    return s ? `?${s}` : "";
  };

  return {
    raw: req,
    auth: {
      requestOtp: (phone: string) => req<{ sent: boolean; provider: string; expiresInSeconds: number }>("POST", "/v1/auth/otp/request", { phone }),
      verifyOtp: (phone: string, code: string, name?: string, mfaCode?: string) => req<{ accessToken: string; refreshToken: string; roles: string[]; user: { id: string; name: string | null; phone: string }; isNew: boolean }>("POST", "/v1/auth/otp/verify", { phone, code, name, mfaCode }),
      refresh: (refreshToken: string) => req<{ accessToken: string; refreshToken: string; roles: string[] }>("POST", "/v1/auth/refresh", { refreshToken }, { retry: false }),
      logout: (refreshToken: string) => req<{ ok: true }>("POST", "/v1/auth/logout", { refreshToken }),
    },
    me: {
      get: () => req<Me>("GET", "/v1/me"),
      update: (b: { name: string; email?: string; locale?: string }) => req<Me>("PATCH", "/v1/me", b),
      mfaSetup: () => req<{ secret: string; otpauthUri: string }>("POST", "/v1/me/mfa/setup"),
      mfaEnable: (code: string) => req<{ enabled: true; reLoginRequired: boolean; recoveryCodes: string[] }>("POST", "/v1/me/mfa/enable", { code }),
      renewRecoveryCodes: (code: string) => req<{ recoveryCodes: string[] }>("POST", "/v1/me/mfa/recovery-codes", { code }),
      sessions: () => req<{ items: DeviceSession[] }>("GET", "/v1/me/sessions"),
      revokeSession: (id: string) => req<{ ok: true }>("DELETE", `/v1/me/sessions/${id}`),
      revokeOtherSessions: () => req<{ revoked: number }>("POST", "/v1/me/sessions/revoke-others"),
      exportData: () => req<Record<string, unknown>>("GET", "/v1/me/export"),
      mfaDisable: (code: string) => req<{ enabled: false }>("POST", "/v1/me/mfa/disable", { code }),
      notificationPrefs: () => req<NotificationPrefs>("GET", "/v1/me/notification-preferences"),
      setNotificationPrefs: (channels: Partial<Record<Channel, boolean>>) => req<{ ok: true }>("PUT", "/v1/me/notification-preferences", { channels }),
      allowance: () => req<Allowance>("GET", "/v1/me/listing-allowance"),
      tickets: () => req<{ items: TicketSummary[] }>("GET", "/v1/me/tickets"),
      deleteAccount: () => req<{ deleted: true }>("DELETE", "/v1/me", { confirm: "DELETE" }),
      listings: (status?: string) => req<{ items: OwnerListing[] }>("GET", `/v1/me/listings${qs({ status })}`),
      inbox: () => req<{ items: InboxItem[] }>("GET", "/v1/me/inbox"),
      enquiries: () => req<{ items: { id: string; conversationId: string; createdAt: string; listing: PublicListing; visits: Visit[] }[] }>("GET", "/v1/me/enquiries"),
      favourites: () => req<{ items: (PublicListing & { available: boolean })[] }>("GET", "/v1/me/favourites"),
      addFavourite: (id: string) => req<{ saved: boolean }>("PUT", `/v1/me/favourites/${id}`),
      removeFavourite: (id: string) => req<{ saved: boolean }>("DELETE", `/v1/me/favourites/${id}`),
      notifications: () => req<{ items: Notification[]; unread: number }>("GET", "/v1/me/notifications"),
      markNotificationsRead: () => req<{ ok: true }>("POST", "/v1/me/notifications/read"),
    },
    geo: {
      cities: () => req<{ items: City[] }>("GET", "/v1/cities"),
      localities: (citySlug: string) => req<{ city: City; items: Locality[] }>("GET", `/v1/cities/${citySlug}/localities`),
    },
    propertyTypes: () => req<{ items: PropertyTypeDef[] }>("GET", "/v1/categories"),
    search: (q: Record<string, unknown>) => req<SearchResult>("GET", `/v1/search${qs(q)}`),
    property: {
      get: (id: string) => req<PublicListing>("GET", `/v1/properties/${id}`),
      similar: (id: string) => req<{ items: PublicListing[] }>("GET", `/v1/properties/${id}/similar`),
      contact: (id: string) => req<{ available: boolean; reason?: string; name?: string; phone?: string }>("GET", `/v1/properties/${id}/contact`),
      enquire: (id: string, message: string, shareMyPhone: boolean, idempotencyKey: string) =>
        req<{ id: string; conversationId: string; duplicate: boolean }>("POST", `/v1/properties/${id}/enquiries`, { message, shareMyPhone }, { headers: { "idempotency-key": idempotencyKey } }),
      report: (id: string, reason: string, details?: string) => req<{ id: string }>("POST", `/v1/properties/${id}/report`, { reason, details }),
    },
    listings: {
      create: (b: ListingDraftInput = {}) => req<OwnerListing>("POST", "/v1/listings", b),
      get: (id: string) => req<OwnerListing>("GET", `/v1/listings/${id}`),
      save: (id: string, b: ListingDraftInput) => req<OwnerListing>("PATCH", `/v1/listings/${id}`, b),
      submit: (id: string) => req<OwnerListing>("POST", `/v1/listings/${id}/submit`),
      action: (id: string, action: "PAUSE" | "RESUME" | "MARK_SOLD" | "MARK_RENTED" | "ARCHIVE" | "RENEW") => req<OwnerListing>("POST", `/v1/listings/${id}/actions`, { action }),
      remove: (id: string) => req<{ ok: true }>("DELETE", `/v1/listings/${id}`),
      uploadPhoto: (id: string, form: FormData) => req<{ id: string; url: string }>("POST", `/v1/listings/${id}/media`, form),
      deletePhoto: (id: string, mediaId: string) => req<{ ok: true }>("DELETE", `/v1/listings/${id}/media/${mediaId}`),
      orderPhotos: (id: string, mediaIds: string[]) => req<{ ok: true }>("PUT", `/v1/listings/${id}/media/order`, { mediaIds }),
      verification: (id: string) => req<ListingVerification>("GET", `/v1/listings/${id}/verification`),
      requestCheck: (id: string, kind: RequestableCheck, message?: string) => req<VerificationRequestView>("POST", `/v1/listings/${id}/verification-requests`, { kind, message }),
      replyToCheck: (requestId: string, message: string) => req<VerificationRequestView>("POST", `/v1/verification-requests/${requestId}/reply`, { message }),
      cancelCheck: (requestId: string) => req<{ ok: true }>("DELETE", `/v1/verification-requests/${requestId}`),
      uploadDocument: (id: string, form: FormData) => req<{ id: string; label: string }>("POST", `/v1/listings/${id}/documents`, form),
    },
    leads: {
      update: (id: string, b: { stage?: LeadStage; note?: string }) => req<{ id: string; stage: LeadStage }>("PATCH", `/v1/leads/${id}`, b),
      requestVisit: (id: string, proposedAt: string, note?: string) => req<Visit>("POST", `/v1/leads/${id}/visits`, { proposedAt, note }),
      visitAction: (visitId: string, action: string, proposedAt?: string) => req<Visit>("POST", `/v1/visits/${visitId}/action`, { action, proposedAt }),
    },
    conversations: {
      get: (id: string) => req<ConversationView>("GET", `/v1/conversations/${id}`),
      send: (id: string, body: string) => req<{ id: string; body: string; at: string; fromMe: boolean }>("POST", `/v1/conversations/${id}/messages`, { body }),
      block: (id: string) => req<{ blocked: true }>("POST", `/v1/conversations/${id}/block`),
    },
    saved: {
      list: () => req<{ items: SavedSearch[] }>("GET", "/v1/me/saved-searches"),
      create: (name: string, query: Record<string, unknown>, alerts = true) => req<SavedSearch>("POST", "/v1/me/saved-searches", { name, query, alerts }),
      update: (id: string, b: { alerts?: boolean; name?: string }) => req<SavedSearch>("PATCH", `/v1/me/saved-searches/${id}`, b),
      remove: (id: string) => req<{ ok: true }>("DELETE", `/v1/me/saved-searches/${id}`),
    },
    support: {
      create: (b: { category: TicketCategory; subject: string; message: string; listingId?: string; orderId?: string }) => req<Ticket>("POST", "/v1/support/tickets", b),
      get: (id: string) => req<Ticket>("GET", `/v1/tickets/${id}`),
      reply: (id: string, body: string, internal = false) => req<Ticket>("POST", `/v1/tickets/${id}/messages`, { body, internal }),
    },
    compare: (ids: string[]) => req<{ items: PublicListing[]; unavailable: string[] }>("GET", `/v1/compare?ids=${ids.map(encodeURIComponent).join(",")}`),
    billing: {
      plans: () => req<{ items: Plan[] }>("GET", "/v1/plans"),
      createOrder: (planCode: string, listingId?: string) => req<{ order: Order; checkoutUrl: string; clientParams: Record<string, unknown> | null; provider: string }>("POST", "/v1/orders", { planCode, listingId }),
      orders: () => req<{ items: Order[] }>("GET", "/v1/orders"),
      order: (id: string) => req<Order>("GET", `/v1/orders/${id}`),
      entitlements: () => req<{ items: { kind: string; plan: string; listingId: string | null; startsAt: string; endsAt: string; listingQuota: number | null }[] }>("GET", "/v1/me/entitlements"),
    },
    admin: {
      reports: (status?: string) => req<{ items: AdminReport[] }>("GET", `/v1/admin/reports${qs({ status })}`),
      reportAction: (id: string, action: "START_REVIEW" | "DISMISS" | "TAKE_DOWN", note?: string) => req<{ id: string; status: string }>("POST", `/v1/admin/reports/${id}/action`, { action, note }),
      users: (q?: string, role?: string) => req<{ items: AdminUser[] }>("GET", `/v1/admin/users${qs({ q, role })}`),
      setRoles: (id: string, roles: string[]) => req<{ id: string; roles: string[] }>("PUT", `/v1/admin/users/${id}/roles`, { roles }),
      block: (id: string, blocked: boolean, reason: string) => req<{ id: string; blocked: boolean }>("POST", `/v1/admin/users/${id}/block`, { blocked, reason }),
      audit: (f: { entityType?: string; entityId?: string; actorId?: string; action?: string; before?: string } = {}) => req<{ items: AuditEntry[]; nextBefore: string | null }>("GET", `/v1/admin/audit${qs(f)}`),
      metrics: () => req<Metrics>("GET", "/v1/admin/metrics"),
      orders: (status?: OrderStatus) => req<{ items: (Order & { user: { id: string; name: string | null }; provider: string })[] }>("GET", `/v1/admin/orders${qs({ status })}`),
      refund: (id: string) => req<{ status: string }>("POST", `/v1/admin/orders/${id}/refund`),
      flags: () => req<{ items: { key: string; enabled: boolean }[] }>("GET", "/v1/admin/flags"),
      setFlag: (key: string, enabled: boolean) => req<{ key: string; enabled: boolean }>("PUT", `/v1/admin/flags/${key}`, { enabled }),
      queue: (status = "PENDING_REVIEW", page = 1) => req<{ items: (OwnerListing & { ownerPhone: string })[]; total: number; page: number }>("GET", `/v1/admin/listings${qs({ status, page })}`),
      listing: (id: string) => req<OwnerListing & { verificationRequests: VerificationRequestView[]; verificationRecords: { id: string; kind: string; note: string | null; createdAt: string }[]; owner: { id: string; name: string | null; phone: string; memberSince: string; listingCount: number }; documents: { id: string; label: string; mimeType: string; bytes: number }[]; checks: { path: string; message: string }[]; reviews: { id: string; decision: string; note: string | null; createdAt: string; moderator: { name: string | null } }[]; reports: { id: string; reason: string; details: string | null; status: string; createdAt: string }[] }>("GET", `/v1/admin/listings/${id}`),
      decide: (id: string, decision: "APPROVE" | "REQUEST_CHANGES" | "REJECT", note?: string, submittedAt?: string | null) => req<{ status: ListingStatus }>("POST", `/v1/admin/listings/${id}/decision`, { decision, note, submittedAt: submittedAt ?? undefined }),
      tickets: (f: { status?: string; category?: string; overdue?: string } = {}) => req<{ items: AdminTicket[] }>("GET", `/v1/admin/tickets${qs(f)}`),
      updateTicket: (id: string, b: { status?: TicketStatus; priority?: number; assigneeId?: string | null }) => req<{ id: string }>("PATCH", `/v1/admin/tickets/${id}`, b),
      cities: () => req<{ items: AdminCity[] }>("GET", "/v1/admin/cities"),
      createCity: (b: { name: string; state: string; isActive?: boolean }) => req<AdminCity>("POST", "/v1/admin/cities", b),
      updateCity: (id: string, b: { name?: string; state?: string; isActive?: boolean }) => req<AdminCity>("PATCH", `/v1/admin/cities/${id}`, b),
      createLocality: (cityId: string, b: { name: string; postcodes?: string[] }) => req<{ id: string }>("POST", `/v1/admin/cities/${cityId}/localities`, b),
      plans: () => req<{ items: AdminPlan[] }>("GET", "/v1/admin/plans"),
      updatePlan: (id: string, b: Partial<Pick<AdminPlan, "name" | "description" | "pricePaise" | "durationDays" | "listingQuota" | "isActive">>) => req<AdminPlan>("PATCH", `/v1/admin/plans/${id}`, b),
      templates: () => req<{ items: NotificationTemplate[]; providers: Record<Channel, string>; variables: string[] }>("GET", "/v1/admin/notification-templates"),
      setTemplate: (b: { type: string; channel: Channel; subject?: string | null; body: string; providerTemplateId?: string | null; isActive: boolean }) => req<NotificationTemplate>("PUT", "/v1/admin/notification-templates", b),
      deliveries: (f: { status?: string; channel?: string } = {}) => req<{ items: Delivery[]; last7d: { channel: Channel; status: string; count: number }[]; providers: Record<Channel, string> }>("GET", `/v1/admin/deliveries${qs(f)}`),
      propertyTypes: () => req<{ items: AdminPropertyType[] }>("GET", "/v1/admin/categories"),
      createPropertyType: (b: { label: string; group: CategoryGroup; amenities?: string[]; fields?: PropertyFieldInput[] }) => req<AdminPropertyType>("POST", "/v1/admin/categories", b),
      updatePropertyType: (code: string, b: { version: number; label?: string; amenities?: string[]; fields?: PropertyFieldInput[]; isActive?: boolean; position?: number }) => req<AdminPropertyType>("PATCH", `/v1/admin/categories/${code}`, b),
      verificationRequests: (status?: VerificationRequestStatus) => req<{ items: AdminVerificationRequest[] }>("GET", `/v1/admin/verification-requests${qs({ status })}`),
      decideVerification: (id: string, decision: "APPROVE" | "NEEDS_INFO" | "DECLINE", note: string) => req<VerificationRequestView>("POST", `/v1/admin/verification-requests/${id}/decision`, { decision, note }),
      addVerification: (b: { kind: "IDENTITY_REVIEWED" | "PROPERTY_VISITED" | "DOCUMENTS_REVIEWED"; userId?: string; listingId?: string; note: string }) => req<{ id: string }>("POST", "/v1/admin/verifications", b),
      removeVerification: (id: string) => req<{ ok: true }>("DELETE", `/v1/admin/verifications/${id}`),
      documentUrl: (docId: string) => req<{ url: string; expiresInSeconds: number }>("GET", `/v1/documents/${docId}/url`),
    },
  };
}
export type ApiClient = ReturnType<typeof createClient>;
