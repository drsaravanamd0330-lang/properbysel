import { NextResponse, type NextRequest } from "next/server";
import { API_URL } from "@/lib/config";
import { csrfReject } from "@/lib/csrf";

export async function POST(req: NextRequest) {
  const blocked = csrfReject(req);
  if (blocked) return blocked;
  const r = await fetch(`${API_URL}/v1/auth/otp/request`, { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": req.headers.get("x-forwarded-for") ?? "" }, body: await req.text() });
  return new NextResponse(await r.text(), { status: r.status, headers: { "content-type": "application/json" } });
}
