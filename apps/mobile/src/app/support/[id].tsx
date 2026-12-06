import { useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { ApiError } from "@pbs/api-client";
import { api } from "@/lib/api";
import { useLoad } from "@/components/useLoad";
import { Button, ErrorBox, Field, Loading, s } from "@/components/ui";
import { fmtDateTime } from "@/lib/format";
import { C } from "@/lib/theme";

export default function TicketScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: t, error, loading, reload, setData } = useLoad(() => api.support.get(id), [id]);
  const [body, setBody] = useState(""); const [busy, setBusy] = useState(false);
  if (loading && !t) return <Loading />;
  if (error || !t) return <ErrorBox message={error ?? "Not found"} retry={reload} />;
  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <Text style={s.h1}>#{t.number} {t.subject}</Text>
      <Text style={[s.muted, { marginBottom: 10 }]}>{t.status.replace(/_/g, " ").toLowerCase()} · opened {fmtDateTime(t.createdAt)}</Text>
      {t.messages.map((m) => <View key={m.id} style={[s.section, { borderLeftWidth: 3, borderLeftColor: m.fromStaff ? C.emerald600 : C.sand200 }]}><Text style={s.muted}>{m.fromStaff ? "ProperBySel support" : "You"} · {fmtDateTime(m.createdAt)}</Text><Text>{m.body}</Text></View>)}
      {t.status !== "CLOSED" ? <>
        <Field label="Reply" value={body} onChangeText={setBody} multiline maxLength={4000} />
        <Button title="Send" disabled={!body.trim()} loading={busy} onPress={async () => { setBusy(true); try { setData(await api.support.reply(id, body)); setBody(""); } catch (e) { Alert.alert(e instanceof ApiError ? e.message : "Could not send"); } finally { setBusy(false); } }} />
      </> : <Text style={s.muted}>This request is closed.</Text>}
    </ScrollView>
  );
}
