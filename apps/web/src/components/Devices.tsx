"use client";
import { useState } from "react";
import { ApiError } from "@pbs/api-client";
import { api } from "@/lib/client-api";
import { useApi, Loading, ErrorBox } from "./useApi";

function deviceName(ua: string | null) {
  if (!ua) return "Unknown device";
  const os = /iPhone|iPad/.exec(ua)?.[0] ?? (/Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : null);
  const app = /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : /okhttp|Expo|CFNetwork/i.test(ua) ? "ProperBySel app" : null;
  return [app, os].filter(Boolean).join(" on ") || "Unknown device";
}

/** Signed-in devices, with sign-out for one or all of the others. */
export function Devices() {
  const { data, error, loading, reload } = useApi(() => api.me.sessions());
  const [msg, setMsg] = useState<string | null>(null), [busy, setBusy] = useState(false);
  async function run(fn: () => Promise<unknown>, done: string) {
    setMsg(null); setBusy(true);
    try { await fn(); setMsg(done); reload(); } catch (e) { setMsg(e instanceof ApiError ? e.message : "Something went wrong"); } finally { setBusy(false); }
  }
  const others = data?.items.filter((s) => !s.current).length ?? 0;
  return (
    <div className="card card-pad">
      <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>Signed-in devices</h2>
      {loading ? <Loading /> : error || !data ? <ErrorBox error={error ?? "Could not load"} retry={reload} /> : <>
        {data.items.map((s) => (
          <div key={s.id} className="device" data-testid="device">
            <div style={{ flex: 1 }}><b>{deviceName(s.userAgent)}</b>{s.current && <> <span className="badge badge-ok">This device</span></>}<div className="small muted">Last active {new Date(s.lastUsedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</div></div>
            {!s.current && <button className="btn btn-ghost btn-sm" disabled={busy} aria-label={`Sign out ${deviceName(s.userAgent)}`} onClick={() => run(() => api.me.revokeSession(s.id), "Signed out that device.")}>Sign out</button>}
          </div>
        ))}
        {others > 0 && <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => run(() => api.me.revokeOtherSessions(), "Signed out all other devices.")}>Sign out all other devices</button>}
      </>}
      {msg && <p className="small" role="status">{msg}</p>}
    </div>
  );
}
