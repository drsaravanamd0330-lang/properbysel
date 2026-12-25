import "server-only";
import { cookies } from "next/headers";
import { createClient, ApiError, type Me } from "@pbs/api-client";
import { BUILT_IN_TYPES, type PropertyTypeDef } from "@pbs/domain";
import { API_URL } from "./config";

/** Server-side client for public, cacheable data. */
export const publicApi = createClient({ baseUrl: API_URL, fetch: (url, init) => fetch(url, { ...init, next: { revalidate: 60 } } as RequestInit) });
export const freshApi = createClient({ baseUrl: API_URL, fetch: (url, init) => fetch(url, { ...init, cache: "no-store" }) });

/** Property types on offer. Falls back to the starting list so a page still renders if the API is slow to answer. */
export async function propertyTypes(): Promise<PropertyTypeDef[]> {
  return publicApi.propertyTypes().then((r) => r.items, () => BUILT_IN_TYPES);
}

export async function getSession(): Promise<Me | null> {
  const token = (await cookies()).get("pbs_at")?.value;
  if (!token) return null;
  try {
    return await createClient({ baseUrl: API_URL, getToken: () => token, fetch: (u, i) => fetch(u, { ...i, cache: "no-store" }) }).me.get();
  } catch (e) {
    if (e instanceof ApiError) return null;
    throw e;
  }
}
