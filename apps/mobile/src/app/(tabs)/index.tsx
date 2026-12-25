import { useCallback, useEffect, useState } from "react";
import { Alert, FlatList, RefreshControl, ScrollView, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { BUILT_IN_TYPES, typeLabel } from "@pbs/domain";
import { ApiError, type City, type PublicListing } from "@pbs/api-client";
import { api } from "@/lib/api";
import { BRAND, C } from "@/lib/theme";
import { Button, Chip, Empty, ErrorBox, ListingCard, Loading, s } from "@/components/ui";

const SORTS = [["relevance", "Relevance"], ["newest", "Newest"], ["price_asc", "Price ↑"], ["price_desc", "Price ↓"]] as const;

export default function Search() {
  // Saved searches open this tab with their filters as route params.
  const params = useLocalSearchParams<{ city?: string; transaction?: string; category?: string; q?: string }>();
  const { me } = useAuth();
  const t = useT();
  const [cities, setCities] = useState<City[]>([]);
  const [types, setTypes] = useState<{ code: string; label: string }[]>(BUILT_IN_TYPES);
  const [city, setCity] = useState(params.city ?? "chennai");
  const [tx, setTx] = useState<"RENT" | "SALE" | "">(params.transaction === "SALE" ? "SALE" : params.transaction === "" ? "" : "RENT");
  const [category, setCategory] = useState<string>(params.category ?? "");
  const [q, setQ] = useState(params.q ?? "");
  useEffect(() => {
    if (params.city) setCity(params.city);
    if (params.transaction !== undefined) setTx(params.transaction === "SALE" ? "SALE" : params.transaction === "RENT" ? "RENT" : "");
    if (params.category !== undefined) setCategory(params.category);
    if (params.q !== undefined) setQ(params.q);
  }, [params.city, params.transaction, params.category, params.q]);
  async function saveSearch() {
    if (!me) { router.push("/login"); return; }
    const query: Record<string, unknown> = { city };
    if (tx) query.transaction = tx; if (category) query.category = category; if (q.trim()) query.q = q.trim();
    const name = [tx === "SALE" ? "Buy" : tx === "RENT" ? "Rent" : "All", category ? types.find((c) => c.code === category)?.label ?? typeLabel(category) : "", q.trim(), cities.find((c) => c.slug === city)?.name ?? city].filter(Boolean).join(" · ");
    try { await api.saved.create(name.slice(0, 80), query, true); Alert.alert(t("search.saved")); } catch (e) { Alert.alert(e instanceof ApiError ? e.message : "Could not save"); }
  }
  const [sort, setSort] = useState<string>("relevance");
  const [items, setItems] = useState<PublicListing[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { api.propertyTypes().then((r) => setTypes(r.items)).catch(() => undefined); }, []);
  useEffect(() => { api.geo.cities().then((r) => setCities(r.items)).catch(() => undefined); }, []);
  const load = useCallback(async (p = 1) => {
    setLoading(true); setError(null);
    try {
      const r = await api.search({ city, transaction: tx || undefined, category: category || undefined, q: q.trim() || undefined, sort, page: p, pageSize: 10 });
      setItems((prev) => (p === 1 ? r.items : [...prev, ...r.items])); setPage(p); setTotalPages(r.totalPages); setTotal(r.total);
    } catch (e) { setError(e instanceof ApiError ? e.message : "Search failed"); } finally { setLoading(false); }
  }, [city, tx, category, q, sort]);
  useEffect(() => { load(1); }, [city, tx, category, sort]); // eslint-disable-line react-hooks/exhaustive-deps

  const header = (
    <View style={{ gap: 10, paddingBottom: 8 }}>
      <Text style={{ color: C.emerald600, fontWeight: "700", letterSpacing: 2, fontSize: 12 }}>{BRAND.secondary}</Text>
      <View style={s.row}>{([["RENT", "Rent"], ["SALE", "Buy"], ["", "All"]] as const).map(([v, l]) => <Chip key={l} label={l} selected={tx === v} onPress={() => setTx(v)} />)}</View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>{cities.map((c) => <Chip key={c.slug} label={c.name} selected={city === c.slug} onPress={() => setCity(c.slug)} />)}</ScrollView>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <TextInput accessibilityLabel="Locality, landmark or PIN code" placeholder="Locality, landmark or PIN" placeholderTextColor={C.sand400} value={q} onChangeText={setQ} onSubmitEditing={() => load(1)} returnKeyType="search" style={[s.input, { flex: 1 }]} />
        <Button title="Search" onPress={() => load(1)} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        <Chip label="All types" selected={!category} onPress={() => setCategory("")} />
        {types.map((c) => <Chip key={c.code} label={c.label} selected={category === c.code} onPress={() => setCategory(c.code)} />)}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>{SORTS.map(([v, l]) => <Chip key={v} label={l} selected={sort === v} onPress={() => setSort(v)} />)}</ScrollView>
      <View style={[s.row, { justifyContent: "space-between" }]}>
        <Text style={s.muted} accessibilityLiveRegion="polite">{loading && page === 1 ? "Searching…" : `${total} properties`}</Text>
        <Button title={t("search.save")} variant="ghost" onPress={saveSearch} style={{ minHeight: 38 }} />
      </View>
      {error && <ErrorBox message={error} retry={() => load(1)} />}
    </View>
  );

  return (
    <FlatList style={s.screen} contentContainerStyle={s.pad} data={items} keyExtractor={(l) => l.id} renderItem={({ item }) => <ListingCard l={item} />}
      ListHeaderComponent={header}
      ListEmptyComponent={loading ? <Loading /> : !error ? <Empty title="No properties found" body="Try another locality or remove a filter." /> : undefined}
      ListFooterComponent={page < totalPages ? <Button title="Load more" variant="ghost" loading={loading && page > 0} onPress={() => load(page + 1)} /> : undefined}
      refreshControl={<RefreshControl refreshing={loading && page === 1 && items.length > 0} onRefresh={() => load(1)} />} />
  );
}
