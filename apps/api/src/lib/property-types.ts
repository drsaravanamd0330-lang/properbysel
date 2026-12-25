import type { Prisma, PrismaClient, PropertyType } from "@prisma/client";
import { BUILT_IN_TYPES, type Amenity, type PropertyField, type PropertyTypeDef } from "@pbs/domain";

export function typeDef(t: PropertyType): PropertyTypeDef;
export function typeDef(t: PropertyType | null): PropertyTypeDef | null;
export function typeDef(t: PropertyType | null): PropertyTypeDef | null {
  return t && { code: t.code, label: t.label, group: t.group, amenities: t.amenities as Amenity[], fields: t.fields as unknown as PropertyField[], isActive: t.isActive };
}

/** Adds the starting property types to an emptied database. The migration does this for a new one. */
export async function addBuiltInTypes(db: PrismaClient) {
  await db.propertyType.createMany({ data: BUILT_IN_TYPES.map((t, i) => ({ ...t, fields: t.fields as unknown as Prisma.InputJsonValue, position: (i + 1) * 10 })), skipDuplicates: true });
}
