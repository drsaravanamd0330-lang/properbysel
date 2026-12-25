import { z } from "zod";
import {
  TRANSACTION_TYPES, ADVERTISER_TYPES, FURNISHING, AMENITIES, AREA_UNITS,
  LEAD_STAGES, RADIUS_KM, FIELD_TYPES, CUSTOM_FIELD_PREFIX, builtInType, type CategoryGroup, type PropertyTypeDef,
} from "@pbs/domain";

// ---------- Auth ----------
/** Indian mobile number, normalized to +91XXXXXXXXXX. */
export const phoneSchema = z
  .string()
  .trim()
  .transform((s) => s.replace(/[\s-]/g, ""))
  .transform((s) => (s.startsWith("+91") ? s : s.startsWith("91") && s.length === 12 ? `+${s}` : `+91${s.replace(/^0/, "")}`))
  .refine((s) => /^\+91[6-9]\d{9}$/.test(s), "Enter a valid 10-digit Indian mobile number");

export const otpRequestSchema = z.object({ phone: phoneSchema });
export const otpVerifySchema = z.object({
  phone: phoneSchema,
  code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
  name: z.string().trim().min(2).max(80).optional(),
  // Authenticator code, or a one-time recovery code such as ABCDE-FGHJK
  mfaCode: z.string().trim().regex(/^(\d{6}|[A-Za-z0-9]{5}-?[A-Za-z0-9]{5})$/, "Enter the 6-digit code from your authenticator app, or a recovery code").optional(),
});
export const mfaCodeSchema = z.object({ code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code from your authenticator app") });
export const refreshSchema = z.object({ refreshToken: z.string().min(20) });
export const LOCALES = ["en", "ta", "hi"] as const;
export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().optional().or(z.literal("")),
  locale: z.enum(LOCALES).optional(),
});

// ---------- Listing ----------
/** RERA registration numbers vary by state (e.g. TN/01/Building/0001/2024, TN/Agent/0123/2023). Format check only; never treated as verified. */
export const reraSchema = z.string().trim().toUpperCase().regex(/^[A-Z0-9][A-Z0-9/\-. ]{4,58}[A-Z0-9]$/, "Enter the registration number exactly as issued by the RERA authority");
/** Builders selling homes or plots must state the project's RERA number (default policy; see docs/LEGAL_MATRIX.md). */
export const reraRequired = (d: { advertiserType?: string; transaction?: string; category?: string }, group: CategoryGroup | undefined = d.category ? builtInType(d.category)?.group : undefined) =>
  d.advertiserType === "BUILDER" && d.transaction === "SALE" && !!group && group !== "COMMERCIAL";
/** A property type code. Whether it exists and is on offer is checked against the database. */
export const typeCodeSchema = z.string().regex(/^[A-Z0-9][A-Z0-9_]{1,39}$/, "Choose a property type from the list");
const money = z.coerce.number().int().nonnegative().max(1_000_000_000_000_00); // paise, up to ₹1 lakh crore
const area = z.coerce.number().positive().max(1e9);

export const residentialAttrs = z.object({
  bedrooms: z.coerce.number().int().min(0).max(20),
  bathrooms: z.coerce.number().int().min(0).max(20),
  balconies: z.coerce.number().int().min(0).max(20).optional(),
  floor: z.coerce.number().int().min(-2).max(200).optional(),
  totalFloors: z.coerce.number().int().min(1).max(200).optional(),
  furnishing: z.enum(FURNISHING),
  parking: z.enum(["NONE", "BIKE", "CAR", "BOTH"]).optional(),
  ageYears: z.coerce.number().int().min(0).max(150).optional(),
  carpetAreaSqft: area.optional(),
  builtUpAreaSqft: area.optional(),
  superBuiltUpAreaSqft: area.optional(),
}).refine((a) => a.carpetAreaSqft || a.builtUpAreaSqft || a.superBuiltUpAreaSqft, { message: "Enter at least one area (carpet, built-up or super built-up)", path: ["carpetAreaSqft"] })
  .refine((a) => a.floor === undefined || a.totalFloors === undefined || a.floor <= a.totalFloors, { message: "Floor cannot exceed total floors", path: ["floor"] });

export const landAttrs = z.object({
  plotArea: area,
  plotAreaUnit: z.enum(AREA_UNITS),
  frontageFt: z.coerce.number().positive().max(10000).optional(),
  roadAccess: z.enum(["NONE", "MUD", "TAR", "CONCRETE"]).optional(),
  roadWidthFt: z.coerce.number().positive().max(500).optional(),
  permittedUseClaim: z.string().trim().max(200).optional(),
  water: z.string().trim().max(120).optional(),
  electricity: z.string().trim().max(120).optional(),
});

export const commercialAttrs = z.object({
  suitableFor: z.string().trim().max(200).optional(),
  builtUpAreaSqft: area,
  floor: z.coerce.number().int().min(-2).max(200).optional(),
  powerKva: z.coerce.number().positive().max(100000).optional(),
  loadingAccess: z.boolean().optional(),
  ceilingHeightFt: z.coerce.number().positive().max(200).optional(),
  parkingSlots: z.coerce.number().int().min(0).max(10000).optional(),
  washrooms: z.coerce.number().int().min(0).max(1000).optional(),
});

export function attrsSchemaFor(g: CategoryGroup) {
  return g === "RESIDENTIAL" ? residentialAttrs : g === "LAND" ? landAttrs : commercialAttrs;
}

/** Draft save: everything optional so the wizard can autosave partial progress. */
export const listingDraftSchema = z.object({
  advertiserType: z.enum(ADVERTISER_TYPES).optional(),
  transaction: z.enum(TRANSACTION_TYPES).optional(),
  category: typeCodeSchema.optional(),
  title: z.string().trim().max(120).optional(),
  description: z.string().trim().max(5000).optional(),
  cityId: z.string().optional(),
  localityId: z.string().optional(),
  address: z.string().trim().max(300).optional(),
  postcode: z.string().regex(/^\d{6}$/, "Enter a 6-digit PIN code").optional().or(z.literal("")),
  landmark: z.string().trim().max(120).optional(),
  lat: z.coerce.number().min(6).max(38).optional(),
  lng: z.coerce.number().min(68).max(98).optional(),
  attributes: z.record(z.string(), z.unknown()).optional(),
  amenities: z.array(z.enum(AMENITIES)).max(AMENITIES.length).optional(),
  pricePaise: money.optional(),
  rentPaise: money.optional(),
  leasePaise: money.optional(),
  depositPaise: money.optional(),
  maintenancePaise: money.optional(),
  negotiable: z.boolean().optional(),
  brokerageDisclosure: z.string().trim().max(200).optional(),
  reraNumber: reraSchema.optional().or(z.literal("")),
  agentReraNumber: reraSchema.optional().or(z.literal("")),
  availableFrom: z.coerce.date().optional(),
  showPhone: z.boolean().optional(),
  contactConsent: z.boolean().optional(),
  investmentSuitable: z.boolean().optional(),
  wizardStep: z.coerce.number().int().min(1).max(8).optional(),
});
export type ListingDraftInput = z.infer<typeof listingDraftSchema>;

export interface SubmitIssue { path: string; message: string }

/** Checks the extra details an administrator defined for a property type. Fields no longer asked for are ignored. */
export function customFieldIssues(fields: PropertyTypeDef["fields"], attributes: Record<string, unknown>): SubmitIssue[] {
  const issues: SubmitIssue[] = [];
  for (const f of fields) {
    if (!f.isActive) continue;
    const v = attributes[f.key], path = `attributes.${f.key}`;
    if (v === undefined || v === null || (typeof v === "string" && !v.trim())) {
      if (f.required) issues.push({ path, message: `${f.type === "CHOICE" || f.type === "YES_NO" ? "Choose" : "Enter"}: ${f.label}` });
      continue;
    }
    if (f.type === "NUMBER" && !(typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= 1e12)) issues.push({ path, message: `${f.label} must be a number` });
    if (f.type === "YES_NO" && typeof v !== "boolean") issues.push({ path, message: `Choose yes or no: ${f.label}` });
    if (f.type === "TEXT" && !(typeof v === "string" && v.length <= 200)) issues.push({ path, message: `${f.label} must be 200 characters or fewer` });
    if (f.type === "CHOICE" && !(f.options ?? []).includes(v as string)) issues.push({ path, message: `Choose from the list: ${f.label}` });
  }
  return issues;
}

/** Full validation run on submit; returns field issues instead of throwing. `type` is the live definition of the property type. */
export function validateForSubmit(d: ListingDraftInput & { mediaCount?: number }, type: PropertyTypeDef | null | undefined = d.category ? builtInType(d.category) : null): SubmitIssue[] {
  const issues: SubmitIssue[] = [];
  const need = (cond: unknown, path: string, message: string) => { if (!cond) issues.push({ path, message }); };
  need(d.advertiserType, "advertiserType", "Choose who is posting");
  need(d.transaction, "transaction", "Choose sale, rent or lease");
  need(d.category && type, "category", "Choose a property type");
  need(d.title && d.title.length >= 10, "title", "Title must be at least 10 characters");
  need(d.description && d.description.length >= 30, "description", "Description must be at least 30 characters");
  need(d.cityId, "cityId", "Choose a city");
  need(d.localityId, "localityId", "Choose a locality");
  need(d.contactConsent === true, "contactConsent", "Confirm you agree to be contacted about this listing");
  if (d.transaction === "SALE") need(d.pricePaise && d.pricePaise > 0, "pricePaise", "Enter the sale price");
  if (d.transaction === "RENT") need(d.rentPaise && d.rentPaise > 0, "rentPaise", "Enter the monthly rent");
  if (d.transaction === "LEASE") need(d.leasePaise && d.leasePaise > 0, "leasePaise", "Enter the lease amount");
  if (d.advertiserType === "AGENT") need(d.brokerageDisclosure, "brokerageDisclosure", "Agents must state the brokerage terms");
  if (reraRequired(d, type?.group)) need(d.reraNumber, "reraNumber", "Builders must give the project's RERA registration number");
  if (d.category && type) {
    const r = attrsSchemaFor(type.group).safeParse(d.attributes ?? {});
    if (!r.success) for (const i of r.error.issues) issues.push({ path: `attributes.${i.path.join(".")}`, message: i.message });
    issues.push(...customFieldIssues(type.fields, d.attributes ?? {}));
  }
  return issues;
}

// ---------- Property types (administrators) ----------
const fieldLabel = z.string().trim().min(2, "Give the detail a name").max(60);
export const propertyFieldSchema = z.object({
  key: z.string().startsWith(CUSTOM_FIELD_PREFIX).max(50).optional(), // absent for a new field
  label: fieldLabel,
  type: z.enum(FIELD_TYPES),
  unit: z.string().trim().max(12).optional(),
  options: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
  required: z.boolean().default(false),
  isActive: z.boolean().default(true),
}).refine((f) => f.type !== "CHOICE" || (new Set(f.options ?? []).size >= 2 && new Set(f.options).size === f.options!.length), { message: "Give at least two different choices", path: ["options"] });
export type PropertyFieldInput = z.input<typeof propertyFieldSchema>;
const typeParts = {
  label: z.string().trim().min(2).max(60),
  amenities: z.array(z.enum(AMENITIES)).max(AMENITIES.length),
  fields: z.array(propertyFieldSchema).max(30, "A property type can have up to 30 extra details"),
};
export const propertyTypeCreateSchema = z.object({ label: typeParts.label, group: z.enum(["RESIDENTIAL", "LAND", "COMMERCIAL"]), amenities: typeParts.amenities.default([]), fields: typeParts.fields.default([]) });
export const propertyTypeUpdateSchema = z.object({
  version: z.number().int(), // the version being edited; refused if someone else saved first
  label: typeParts.label.optional(), amenities: typeParts.amenities.optional(), fields: typeParts.fields.optional(),
  isActive: z.boolean().optional(), position: z.number().int().min(0).max(9999).optional(),
});

// ---------- Photos and verification ----------
export const mediaOrderSchema = z.object({ mediaIds: z.array(z.string().max(40)).min(1).max(100) });
export const REQUESTABLE_CHECKS = ["PROPERTY_VISITED", "DOCUMENTS_REVIEWED"] as const;
export const verificationRequestSchema = z.object({ kind: z.enum(REQUESTABLE_CHECKS), message: z.string().trim().max(500).optional() });
export const verificationReplySchema = z.object({ message: z.string().trim().min(5, "Write a short reply").max(500) });
export const verificationDecisionSchema = z.object({ decision: z.enum(["APPROVE", "NEEDS_INFO", "DECLINE"]), note: z.string().trim().min(5, "Write a note of at least 5 characters").max(500) });

// ---------- Search ----------
export const searchQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  city: z.string().optional(),
  locality: z.string().optional(),
  postcode: z.string().regex(/^\d{6}$/).optional(),
  transaction: z.enum(TRANSACTION_TYPES).optional(),
  category: z.union([typeCodeSchema, z.array(typeCodeSchema).max(30)]).optional(),
  minPrice: z.coerce.number().int().nonnegative().optional(), // rupees
  maxPrice: z.coerce.number().int().nonnegative().optional(),
  minArea: z.coerce.number().nonnegative().optional(), // sq ft
  maxArea: z.coerce.number().nonnegative().optional(),
  bedrooms: z.union([z.coerce.number().int(), z.array(z.coerce.number().int())]).optional(),
  furnishing: z.enum(FURNISHING).optional(),
  advertiserType: z.enum(ADVERTISER_TYPES).optional(),
  amenities: z.union([z.enum(AMENITIES), z.array(z.enum(AMENITIES))]).optional(),
  bbox: z.string().regex(/^-?\d{1,3}(\.\d+)?(,-?\d{1,3}(\.\d+)?){3}$/).optional(), // minLng,minLat,maxLng,maxLat
  near: z.string().regex(/^-?\d{1,2}(\.\d+)?,-?\d{1,3}(\.\d+)?$/).optional(), // lat,lng
  radiusKm: z.coerce.number().int().refine((n) => (RADIUS_KM as readonly number[]).includes(n), "Choose 2, 5, 10 or 25 km").default(5),
  sort: z.enum(["relevance", "newest", "price_asc", "price_desc"]).default("relevance"),
  page: z.coerce.number().int().min(1).max(500).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});
export type SearchQuery = z.infer<typeof searchQuerySchema>;

// ---------- Moderation ----------
/** `submittedAt` is the submission the moderator looked at; the decision is refused if there has been a newer one. */
const submittedAt = z.coerce.date().optional();
export const moderationDecisionSchema = z.discriminatedUnion("decision", [
  z.object({ decision: z.literal("APPROVE"), note: z.string().max(1000).optional(), submittedAt }),
  z.object({ decision: z.literal("REQUEST_CHANGES"), note: z.string().trim().min(5).max(1000), submittedAt }),
  z.object({ decision: z.literal("REJECT"), note: z.string().trim().min(5).max(1000), submittedAt }),
]);

// ---------- Enquiries & messages ----------
export const enquirySchema = z.object({
  message: z.string().trim().min(5, "Write a short message").max(1000),
  shareMyPhone: z.boolean().default(false),
});
export const messageSchema = z.object({ body: z.string().trim().min(1).max(2000) });
export const leadUpdateSchema = z.object({
  stage: z.enum(LEAD_STAGES).optional(),
  note: z.string().trim().max(1000).optional(),
});
export const visitRequestSchema = z.object({
  proposedAt: z.coerce.date().refine((d) => d.getTime() > Date.now(), "Choose a future time"),
  note: z.string().trim().max(500).optional(),
});
export const visitActionSchema = z.object({
  action: z.enum(["ACCEPT", "DECLINE", "RESCHEDULE", "CANCEL", "COMPLETE"]),
  proposedAt: z.coerce.date().optional(),
});
export const reportSchema = z.object({
  reason: z.enum(["FRAUD", "WRONG_INFO", "ALREADY_SOLD", "DUPLICATE", "OFFENSIVE", "OTHER"]),
  details: z.string().trim().max(1000).optional(),
});
