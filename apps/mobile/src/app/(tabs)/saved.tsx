import { useFocusEffect, router } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Pressable, Switch, Text, View } from "react-native";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { C } from "@/lib/theme";
import { useLoad } from "@/components/useLoad";
import { Button, Chip, Empty, ErrorBox, ListingCard, Loading, s } from "@/components/ui";

function SavedSearches() {
  const { data, error, loading, reload } = useLoad(() => api.saved.list(), []);
  useFocusEffect(useCallback(() => { reload(); }, [reload]));
  if (loading && !data) return <Loading />;
  if (error) return <ErrorBox message={error} retry={reload} />;
  return <FlatList style={s.screen} contentContainerStyle={s.pad} data={data?.items ?? []} keyExtractor={(x) => x.id}
    ListEmptyComponent={<Empty title="No saved searches" body="On the Search tab, choose “Save this search” to get alerts about new matches." />}
    renderItem={({ item }) => (
      <View style={s.section}>
        <Text style={s.h2}>{item.name}</Text>
        <View style={[s.row, { justifyContent: "space-between" }]}>
          <View style={[s.row, { flexWrap: "nowrap" }]}><Switch value={item.alerts} onValueChange={async (v) => { await api.saved.update(item.id, { alerts: v }); reload(); }} accessibilityLabel={`Alerts for ${item.name}`} trackColor={{ true: C.emerald500 }} /><Text>Alerts</Text></View>
          <Button title="Open" variant="ghost" onPress={() => router.push({ pathname: "/", params: Object.fromEntries(Object.entries(item.query).map(([k, v]) => [k, String(Array.isArray(v) ? v[0] : v)])) })} />
          <Button title="Delete" variant="ghost" onPress={async () => { await api.saved.remove(item.id); reload(); }} />
        </View>
      </View>
    )} />;
}

function SavedProperties() {
  const t = useT();
  const { data, error, loading, reload } = useLoad(() => api.me.favourites(), []);
  const [picked, setPicked] = useState<string[]>([]);
  useFocusEffect(useCallback(() => { reload(); }, [reload]));
  if (loading && !data) return <Loading />;
  if (error) return <ErrorBox message={error} retry={reload} />;
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 4 ? p : [...p, id]));
  return <FlatList style={s.screen} contentContainerStyle={s.pad} data={data?.items ?? []} keyExtractor={(l) => l.id}
    ListHeaderComponent={(data?.items.length ?? 0) > 1 ? <View style={{ marginBottom: 10 }}>
      <Text style={s.muted}>{t("saved.selectToCompare")}</Text>
      <Button title={`${t("saved.compare")} (${picked.length})`} disabled={picked.length < 2} onPress={() => router.push({ pathname: "/compare", params: { ids: picked.join(",") } })} style={{ marginTop: 6 }} />
    </View> : undefined}
    renderItem={({ item }) => (
      <View>
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: picked.includes(item.id) }} accessibilityLabel={`Compare ${item.title}`} onPress={() => toggle(item.id)} style={[s.row, { marginBottom: 4 }]}>
          <Text style={{ fontSize: 18, color: picked.includes(item.id) ? C.emerald600 : C.muted }}>{picked.includes(item.id) ? "☑" : "☐"}</Text><Text style={s.muted}>Compare{!item.available ? " · no longer available" : ""}</Text>
        </Pressable>
        <ListingCard l={item} />
      </View>
    )}
    ListEmptyComponent={<Empty title="Nothing saved yet" body="Tap Save on any property." />} />;
}

export default function Saved() {
  const { me } = useAuth();
  const t = useT();
  const [tab, setTab] = useState<"props" | "searches">("props");
  if (!me) return <Empty title="Save properties you like" body="Log in to keep a shortlist and saved searches across web and mobile." action={{ title: "Log in", onPress: () => router.push("/login") }} />;
  return (
    <View style={s.screen}>
      <View style={[s.row, { padding: 12, paddingBottom: 0 }]}>
        <Chip label={t("saved.properties")} selected={tab === "props"} onPress={() => setTab("props")} />
        <Chip label={t("saved.searches")} selected={tab === "searches"} onPress={() => setTab("searches")} />
      </View>
      {tab === "props" ? <SavedProperties /> : <SavedSearches />}
    </View>
  );
}
