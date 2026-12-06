"use client";
import { useState } from "react";
import { ApiError } from "@pbs/api-client";
import { api } from "@/lib/client-api";
import { useApi, Loading, ErrorBox } from "@/components/useApi";

export default function Security() {
  const { data: me, error, loading, reload } = useApi(() => api.me.get());
  const [setup, setSetup] = useState<{ secret: string; otpauthUri: string } | null>(null);
  const [code, setCode] = useState(""); const [msg, setMsg] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  if (loading) return <Loading />;
  if (error || !me) return <ErrorBox error={error ?? "Could not load"} retry={reload} />;
  const staffLocked = (me.lockedStaffRoles ?? []).length > 0;
  async function run(fn: () => Promise<unknown>) { setMsg(null); setBusy(true); try { await fn(); } catch (e) { setMsg(e instanceof ApiError ? e.message : "Something went wrong"); } finally { setBusy(false); } }
  return (
    <div className="stack" style={{ maxWidth: 600 }}>
      <h1 style={{ margin: 0 }}>Security</h1>
      <div className="card card-pad">
        <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>Two-step verification</h2>
        <p className="small muted">After the SMS code, you also enter a code from an authenticator app (Google Authenticator, Microsoft Authenticator or similar). Required for moderator, support and admin accounts.</p>
        {staffLocked && <div className="alert alert-error small" role="alert">Your staff tools ({me.lockedStaffRoles!.join(", ").toLowerCase()}) are locked until you turn this on and sign in again.</div>}
        {me.mfa?.enabled ? (
          <>
            <p><b>On.</b> {me.mfa.thisSession ? "This session used it." : "Sign in again to use it in this session."}</p>
            <details><summary className="small">Turn off</summary>
              <div className="row" style={{ marginTop: 8 }}><input className="input" style={{ maxWidth: 140 }} inputMode="numeric" maxLength={6} placeholder="6-digit code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} aria-label="Authenticator code" />
                <button className="btn btn-ghost btn-sm" disabled={busy || code.length !== 6} onClick={() => run(async () => { await api.me.mfaDisable(code); setCode(""); reload(); })}>Turn off</button></div></details>
          </>
        ) : !setup ? (
          <button className="btn btn-primary" disabled={busy} onClick={() => run(async () => setSetup(await api.me.mfaSetup()))}>Set up authenticator app</button>
        ) : (
          <div className="stack">
            <ol className="small" style={{ paddingLeft: 18 }}>
              <li>In your authenticator app, add an account and choose “Enter a setup key”. On a phone, you can instead <a href={setup.otpauthUri}>open this link</a>.</li>
              <li>Enter this key (time-based):<div className="qr-secret" data-testid="mfa-secret">{setup.secret.replace(/(.{4})/g, "$1 ").trim()}</div></li>
              <li>Type the 6-digit code the app shows.</li>
            </ol>
            <div className="row"><input className="input" style={{ maxWidth: 140 }} inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} aria-label="Authenticator code" />
              <button className="btn btn-primary" disabled={busy || code.length !== 6} onClick={() => run(async () => { await api.me.mfaEnable(code); await fetch("/api/auth/logout", { method: "POST" }); window.location.href = "/login?next=/dashboard/security&mfa=1"; })}>Turn on</button></div>
            <p className="small muted">Turning it on signs you out everywhere. Sign in again with both codes.</p>
          </div>
        )}
        {msg && <p className="field-error" role="alert">{msg}</p>}
      </div>
    </div>
  );
}
