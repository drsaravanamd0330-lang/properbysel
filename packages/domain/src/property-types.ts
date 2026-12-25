import { AMENITIES, CATEGORY_GROUP, CATEGORY_LABEL, PROPERTY_CATEGORIES, type Amenity, type CategoryGroup, type PropertyCategory } from "./enums";

/** Extra details an administrator adds to a property type. Values are stored in `Listing.attributes` under `key`. */
export const FIELD_TYPES = ["TEXT", "NUMBER", "YES_NO", "CHOICE"] as const;
export type FieldType = (typeof FIELD_TYPES)[number];
export interface PropertyField { key: string; label: string; type: FieldType; unit?: string; options?: string[]; required: boolean; isActive: boolean }

export interface PropertyTypeDef {
  code: string; label: string; group: CategoryGroup; amenities: Amenity[]; fields: PropertyField[]; isActive: boolean;
}

/** Keeps administrator fields apart from built-in attributes such as `bedrooms`. */
export const CUSTOM_FIELD_PREFIX = "c_";

/** The types the product started with. The database holds the live list; this seeds it and backs up a failed load. */
export const BUILT_IN_TYPES: PropertyTypeDef[] = PROPERTY_CATEGORIES.map((code) => ({
  code, label: CATEGORY_LABEL[code], group: CATEGORY_GROUP[code], amenities: CATEGORY_GROUP[code] === "LAND" ? [] : [...AMENITIES], fields: [], isActive: true,
}));
export const builtInType = (code: string): PropertyTypeDef | undefined => BUILT_IN_TYPES.find((t) => t.code === code);

/** Readable name for a type code when the live list is not at hand. */
export const typeLabel = (code: string | null | undefined): string =>
  !code ? "Property" : CATEGORY_LABEL[code as PropertyCategory] ?? code.toLowerCase().replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

export const typeCode = (label: string) => label.normalize("NFKD").toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40);
export const fieldKey = (label: string) => `${CUSTOM_FIELD_PREFIX}${typeCode(label).toLowerCase()}`;

/** Attributes to keep when a draft moves to another type: built-in ones if the group matches, never the old type's own fields. */
export function carryAttributes(attributes: Record<string, unknown>, from: CategoryGroup | undefined, to: CategoryGroup): Record<string, unknown> {
  return from === to ? Object.fromEntries(Object.entries(attributes).filter(([k]) => !k.startsWith(CUSTOM_FIELD_PREFIX))) : {};
}

/**
 * Extra details for display. Fields that are no longer asked for still show on listings that filled them in,
 * and anything that does not match a defined field is left out.
 */
export function customDetails(fields: readonly PropertyField[], attributes: Record<string, unknown>): { key: string; label: string; value: string }[] {
  const out: { key: string; label: string; value: string }[] = [];
  for (const f of fields) {
    const v = attributes[f.key];
    let value: string | null = null;
    if (f.type === "YES_NO") value = v === true ? "Yes" : v === false ? "No" : null;
    else if (f.type === "NUMBER") value = typeof v === "number" && Number.isFinite(v) ? `${v.toLocaleString("en-IN")}${f.unit ? ` ${f.unit}` : ""}` : null;
    else value = typeof v === "string" && v.trim() ? v.trim().slice(0, 200) : null;
    if (value !== null) out.push({ key: f.key, label: f.label, value });
  }
  return out;
}
