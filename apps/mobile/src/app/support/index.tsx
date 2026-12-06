import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { ApiError, type TicketCategory } from "@pbs/api-client";
import { api } from "@/lib/api";
import { useLoad } from "@/components/useLoad";
import { Button, Chip, Field, s } from "@/components/ui";
import { fmtDateTime } from "@/lib/format";

const CATS: [TicketCategory, string][] = [["GENERAL", "General"], ["ACCOUNT", "Account"], ["LISTING", "A listing"], ["PAYMENT", "Payment"], ["SAFETY", "Safety or fraud"], ["GRIEVANCE", "Formal grievance"]];
const STATUS: Record<string, string> = { OPEN: "Open", IN_PROGRESS: "In progress", WAITING_ON_USER: "Waiting for you", RESOLVED: "Resolved", CLOSED: "Closed" };

export default function Support() {
  const list = useLoad(() => api.me.tickets(), []);
  useFocusEffect(useCallback(() => { list.reload(); }, [list.reload])); // eslint-disable-line react-hooks/exhaustive-deps
  const [category, setCategory] = useState<TicketCategory>("GENERAL");
  const [subject, setSubject] = useState(""); const [message, setMessage] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false);
  async function send() {
    setErrs({}); setBusy(true);
    try { const t = await api.support.create({ category, subject, message }); setSubject(""); setMessage(""); router.push(`/support/${t.id}`); }
    catch (e) { if (e instanceof ApiError) { setErrs(e.fieldErrors); if (!Object.keys(e.fieldErrors).length) Alert.alert(e.message); } else Alert.alert("Could not send. Check your connection."); }
    finally { setBusy(false); }
  }
  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
      <View style={s.section}>
        <Text style={s.h2}>New request</Text>
        <View style={[s.row, { marginBottom: 10 }]}>{CATS.map(([k, l]) => <Chip key={k} label={l} selected={category === k} onPress={() => setCategory(k)} />)}</View>
        {category === "GRIEVANCE" && <Text style={[s.muted, { marginBottom: 8 }]}>Grievances are acknowledged within 24 hours and resolved within 15 days.</Text>}
        <Field label="Subject" value={subject} onChangeText={setSubject} maxLength={150} error={errs.subject} />
        <Field label="Describe the problem" value={message} onChangeText={setMessage} multiline maxLength={4000} error={errs.message} hint="Never share OTPs, passwords, Aadhaar or bank details." />
        <Button title="Send request" onPress={send} loading={busy} />
      </View>
      <Text style={s.h2}>Your requests</Text>
      {list.error && <Text style={s.error}>{list.error}</Text>}
      {(list.data?.items ?? []).map((t) => (
        <Pressable key={t.id} accessibilityRole="button" onPress={() => router.push(`/support/${t.id}`)} style={s.section}>
          <Text style={{ fontWeight: "700" }}>#{t.number} {t.subject}</Text><Text style={s.muted}>{STATUS[t.status]} · {fmtDateTime(t.updatedAt)}</Text>
        </Pressable>
      ))}
      {list.data?.items.length === 0 && <Text style={s.muted}>No requests yet.</Text>}
    </ScrollView>
  );
}
