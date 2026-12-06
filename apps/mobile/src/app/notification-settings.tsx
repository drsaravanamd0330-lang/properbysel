import { Alert, ScrollView, Switch, Text, View } from "react-native";
import type { Channel } from "@pbs/api-client";
import { api } from "@/lib/api";
import { registerForPush } from "@/lib/push";
import { useLoad } from "@/components/useLoad";
import { Button, ErrorBox, Loading, s } from "@/components/ui";
import { C } from "@/lib/theme";

const LABEL: Record<Channel, [string, string]> = {
  PUSH: ["Push on this phone", "Enquiries, messages, visit updates and listing reviews."],
  EMAIL: ["Email", "Needs an email address on your profile."],
  SMS: ["SMS", "Important updates by text message."],
  WHATSAPP: ["WhatsApp", "Updates from the ProperBySel business account."],
};

export default function NotificationSettings() {
  const { data, error, loading, reload, setData } = useLoad(() => api.me.notificationPrefs(), []);
  if (loading && !data) return <Loading />;
  if (error || !data) return <ErrorBox message={error ?? "Could not load"} retry={reload} />;
  async function toggle(c: Channel, on: boolean) {
    try { await api.me.setNotificationPrefs({ [c]: on }); setData({ ...data!, channels: { ...data!.channels, [c]: on } }); }
    catch { Alert.alert("Could not save. Check your connection."); }
  }
  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <Text style={[s.muted, { marginBottom: 12 }]}>{data.note} Email, SMS and WhatsApp stay off until you switch them on; your choice is recorded as consent.</Text>
      {(["PUSH", "EMAIL", "SMS", "WHATSAPP"] as Channel[]).map((c) => (
        <View key={c} style={[s.section, s.row, { flexWrap: "nowrap" }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: "700" }}>{LABEL[c][0]}</Text><Text style={s.muted}>{LABEL[c][1]}</Text>
            {data.readiness[c] !== "ok" && <Text style={{ color: C.warn, fontSize: 13 }}>To receive these: {data.readiness[c]}.</Text>}
            {data.providers[c] === "dev" && <Text style={s.muted}>Development mode: simulated, not sent.</Text>}
          </View>
          <Switch value={data.channels[c]} onValueChange={(v) => toggle(c, v)} accessibilityLabel={`${LABEL[c][0]} notifications`} trackColor={{ true: C.emerald500 }} />
        </View>
      ))}
      {data.readiness.PUSH !== "ok" && <Button title="Allow notifications on this phone" variant="ghost" onPress={async () => { Alert.alert("Notifications", await registerForPush()); reload(); }} />}
    </ScrollView>
  );
}
