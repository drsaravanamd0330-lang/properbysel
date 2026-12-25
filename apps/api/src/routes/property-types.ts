import type { FastifyInstance } from "fastify";
import { Prisma, type PropertyType } from "@prisma/client";
import type { z } from "zod";
import { fieldKey, typeCode, type PropertyField } from "@pbs/domain";
import { propertyFieldSchema, propertyTypeCreateSchema, propertyTypeUpdateSchema } from "@pbs/validation";
import type { AppContext } from "../context";
import { requireRole } from "../lib/auth";
import { HttpError, conflict, notFound } from "../lib/errors";
import { audit } from "../lib/audit";
import { typeDef } from "../lib/property-types";

const invalid = (path: string, message: string) => new HttpError(400, "VALIDATION", message, [{ path, message }]);

/**
 * Applies an edited field list. A saved field keeps its key and kind of answer and can be switched off but not removed,
 * so listings that already filled it in stay readable.
 */
export function mergeFields(before: PropertyField[], edited: z.output<typeof propertyFieldSchema>[]): PropertyField[] {
  const known = new Map(before.map((f) => [f.key, f]));
  const seen = new Set<string>(), labels = new Set<string>();
  const out = edited.map((f, i): PropertyField => {
    const old = f.key ? known.get(f.key) : undefined;
    if (f.key && !old) throw invalid(`fields.${i}.key`, "Unknown detail");
    if (old && old.type !== f.type) throw invalid(`fields.${i}.type`, `"${old.label}" is already in use, so its kind of answer cannot change. Switch it off and add a new one.`);
    let key = old?.key ?? fieldKey(f.label).slice(0, 44);
    if (!old) { const base = /^c_[a-z0-9]/.test(key) ? key : "c_detail"; key = base; for (let n = 2; known.has(key) || seen.has(key); n++) key = `${base}_${n}`; }
    if (seen.has(key)) throw invalid(`fields.${i}.key`, "The same detail is listed twice");
    seen.add(key);
    if (f.isActive) {
      const l = f.label.toLowerCase();
      if (labels.has(l)) throw invalid(`fields.${i}.label`, `Two details are called "${f.label}"`);
      labels.add(l);
    }
    return { key, label: f.label, type: f.type, required: f.required, isActive: f.isActive, ...(f.type === "NUMBER" && f.unit ? { unit: f.unit } : {}), ...(f.type === "CHOICE" ? { options: f.options } : {}) };
  });
  const lost = before.find((f) => !seen.has(f.key));
  if (lost) throw invalid("fields", `"${lost.label}" cannot be removed because listings may use it. Switch it off instead.`);
  return out;
}

export async function propertyTypeRoutes(app: FastifyInstance, ctx: AppContext) {
  const { db } = ctx;
  const order = [{ position: "asc" }, { label: "asc" }] satisfies Prisma.PropertyTypeOrderByWithRelationInput[];

  app.get("/v1/categories", async () => {
    const rows = await db.propertyType.findMany({ where: { isActive: true }, orderBy: order });
    return { items: rows.map((r) => { const t = typeDef(r); return { ...t, fields: t.fields.filter((f) => f.isActive) }; }) };
  });

  const adminView = (r: PropertyType, listingCount: number) => ({ ...typeDef(r), position: r.position, version: r.version, listingCount });

  app.get("/v1/admin/categories", async (req) => {
    requireRole(req, "ADMIN");
    const rows = await db.propertyType.findMany({ orderBy: order, include: { _count: { select: { listings: true } } } });
    return { items: rows.map((r) => adminView(r, r._count.listings)) };
  });

  async function assertLabelFree(label: string, except?: string) {
    if (await db.propertyType.findFirst({ where: { label: { equals: label, mode: "insensitive" }, ...(except ? { code: { not: except } } : {}) } })) throw conflict(`There is already a property type called "${label}"`);
  }

  /** New types start hidden so they can be checked before anyone sees them. */
  app.post("/v1/admin/categories", async (req, reply) => {
    const u = requireRole(req, "ADMIN");
    const b = propertyTypeCreateSchema.parse(req.body);
    const code = typeCode(b.label);
    if (code.length < 2) throw invalid("label", "Use English letters in the name, for example Row house");
    await assertLabelFree(b.label);
    const fields = mergeFields([], b.fields);
    const last = await db.propertyType.aggregate({ _max: { position: true } });
    let r: PropertyType;
    try {
      r = await db.propertyType.create({ data: { code, label: b.label, group: b.group, amenities: [...new Set(b.amenities)], fields: fields as unknown as Prisma.InputJsonValue, position: (last._max.position ?? 0) + 10 } });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") throw conflict("A property type with a very similar name already exists");
      throw e;
    }
    await audit(db, u.id, "PROPERTY_TYPE_CREATE", "PropertyType", code, { label: r.label, group: r.group, fields });
    reply.code(201);
    return adminView(r, 0);
  });

  app.patch<{ Params: { code: string } }>("/v1/admin/categories/:code", async (req) => {
    const u = requireRole(req, "ADMIN");
    const { version, fields, amenities, ...rest } = propertyTypeUpdateSchema.parse(req.body);
    const before = await db.propertyType.findUnique({ where: { code: req.params.code } });
    if (!before) throw notFound("Property type");
    if (rest.label) await assertLabelFree(rest.label, before.code);
    const data = {
      ...rest,
      ...(amenities ? { amenities: [...new Set(amenities)] } : {}),
      ...(fields ? { fields: mergeFields(typeDef(before).fields, fields) as unknown as Prisma.InputJsonValue } : {}),
    };
    const r = await db.propertyType.updateMany({ where: { code: before.code, version }, data: { ...data, version: { increment: 1 } } });
    if (!r.count) throw conflict("Someone else changed this property type. Reload and try again.");
    const after = await db.propertyType.findUniqueOrThrow({ where: { code: before.code }, include: { _count: { select: { listings: true } } } });
    await audit(db, u.id, "PROPERTY_TYPE_UPDATE", "PropertyType", before.code, { version: after.version, before: { ...typeDef(before) }, after: { ...typeDef(after) } });
    return adminView(after, after._count.listings);
  });
}
