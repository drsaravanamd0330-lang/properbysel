import { ScrollView, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import type { PublicListing } from "@pbs/api-client";
import { api } from "@/lib/api";
import { headlinePrice, categoryLabel, advertiserLabel, areaLabel } from "@/lib/format";
import { useLoad } from "@/components/useLoad";
import { Button, ErrorBox, Loading, s } from "@/components/ui";
import { C } from "@/lib/theme";

const ROWS: [string, (l: PublicListing) => string][] = [
  ["Price", (l) => headlinePrice(l)],
  ["Type", (l) => categoryLabel(l.category)],
  ["Bedrooms", (l) => (l.bedrooms !== null ? String(l.bedrooms) : "—")],
  ["Area", (l) => areaLabel(l) ?? "—"],
  ["Furnishing", (l) => (l.furnishing ? l.furnishing.toLowerCase().replace("_", " ") : "—")],
  ["Locality", (l) => [l.locality?.name, l.city?.name].filter(Boolean).join(", ")],
  ["Posted by", (l) => advertiserLabel(l.advertiserType)],
  ["Brokerage", (l) => l.brokerageDisclosure ?? (l.advertiserType === "OWNER" ? "None stated" : "Ask")],
  ["Deposit", (l) => (l.depositPaise ? `₹${(l.depositPaise / 100).toLocaleString("en-IN")}` : "—")],
  ["Amenities", (l) => String(l.amenities.length)],
  ["Checks", (l) => l.verifications.join(", ") || "—"],
];

/** Side-by-side comparison of 2–4 properties (same data as the website's compare page). */
export default function Compare() {
  const { ids } = useLocalSearchParams<{ ids?: string }>();
  const list = (ids ?? "").split(",").filter(Boolean).slice(0, 4);
  const { data, error, loading, reload } = useLoad(() => api.compare(list), [ids]);
  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error ?? "Could not load"} retry={reload} />;
  const W = 150;
  return (
    <ScrollView style={s.screen}>
      {data.unavailable.length > 0 && <Text style={[s.muted, { padding: 12 }]}>{data.unavailable.length} saved {data.unavailable.length === 1 ? "property is" : "properties are"} no longer available.</Text>}
      <ScrollView horizontal contentContainerStyle={{ padding: 12 }}>
        <View>
          <View style={{ flexDirection: "row" }}><View style={{ width: 96 }} />{data.items.map((l) => <View key={l.id} style={{ width: W, padding: 6 }}><Text style={{ fontWeight: "700", color: C.navy900 }} numberOfLines={3}>{l.title}</Text><Button title="View" variant="ghost" onPress={() => router.push(`/property/${l.id}`)} style={{ minHeight: 34, marginTop: 4 }} /></View>)}</View>
          {ROWS.map(([label, fn], i) => (
            <View key={label} style={{ flexDirection: "row", backgroundColor: i % 2 ? C.white : C.sand100 }}>
              <Text style={{ width: 96, padding: 8, fontWeight: "600", color: C.navy900 }}>{label}</Text>
              {data.items.map((l) => <Text key={l.id} style={{ width: W, padding: 8 }}>{fn(l)}</Text>)}
            </View>
          ))}
        </View>
      </ScrollView>
    </ScrollView>
  );
}
