"use client";
import { useState } from "react";
import { ApiError, type Channel } from "@pbs/api-client";
import { api } from "@/lib/client-api";
import { useApi, Loading, ErrorBox } from "@/components/useApi";

const LABEL: Record<Channel, [string, string]> = {
  PUSH: ["Mobile app push", "Alerts on your phone from the ProperBySel app."],
  EMAIL: ["Email", "Enquiries, visit updates, listing reviews and saved-search matches."],
  SMS: ["SMS", "Important updates by text message. Standard SMS rules apply."],
  WHATSAPP: ["WhatsApp", "Updates from the ProperBySel business account. You can stop them at any time."],
};

export default function NotificationSettings() {
  const { data, error, loading, reload, setData } = useApi(() => api.me.notificationPrefs());
  const [msg, setMsg] = useState<string | null>(null);
  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox error={error ?? "Could not load"} retry={reload} />;
  async function toggle(c: Channel, on: boolean) {
    setMsg(null);
    try { await api.me.setNotificationPrefs({ [c]: on }); setData({ ...data!, channels: { ...data!.channels, [c]: on } }); setMsg(on ? `${LABEL[c][0]} switched on. Your consent was recorded.` : `${LABEL[c][0]} switched off.`); }
    catch (e) { setMsg(e instanceof ApiError ? e.message : "Could not save"); }
  }
  return (
    <div className="stack" style={{ maxWidth: 640 }}>
      <h1 style={{ margin: 0 }}>Notification settings</h1>
      <p className="small muted">{data.note} Email, SMS and WhatsApp are off until you switch them on.</p>
      {(["PUSH", "EMAIL", "SMS", "WHATSAPP"] as Channel[]).map((c) => (
        <div key={c} className="card card-pad row" style={{ alignItems: "flex-start" }}>
          <div style={{ flex: 1 }}>
            <b>{LABEL[c][0]}</b><div className="small muted">{LABEL[c][1]}</div>
            {data.readiness[c] !== "ok" && <div className="small" style={{ color: "#8A5A00" }}>To receive these: {data.readiness[c]}.</div>}
            {data.providers[c] === "dev" && <div className="small muted">Development mode: messages are simulated and not actually sent.</div>}
            {data.providers[c] === "none" && <div className="small muted">This channel is not connected yet; nothing will be sent until it is.</div>}
          </div>
          <label className="row small"><input type="checkbox" checked={data.channels[c]} onChange={(e) => toggle(c, e.target.checked)} aria-label={`${LABEL[c][0]} notifications`} /> On</label>
        </div>
      ))}
      {msg && <p className="small" role="status">{msg}</p>}
    </div>
  );
}
