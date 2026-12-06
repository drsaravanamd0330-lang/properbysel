import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { AREA_UNITS, AREA_UNIT_LABEL, convertArea, emiBreakdown, type AreaUnit } from "@pbs/domain";
import { useT } from "@/lib/i18n";
import { Chip, Field, s } from "@/components/ui";
import { C } from "@/lib/theme";

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export default function Tools() {
  const t = useT();
  const [p, setP] = useState("5000000"); const [r, setR] = useState("8.5"); const [y, setY] = useState("20");
  const e = emiBreakdown(Number(p) || 0, Number(r) || 0, Number(y) || 0);
  const [v, setV] = useState("1"); const [u, setU] = useState<AreaUnit>("GROUND");
  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
      <View style={s.section}>
        <Text style={s.h2}>{t("tools.emi")}</Text>
        <Field label={t("tools.loanAmount")} keyboardType="number-pad" value={p} onChangeText={(x) => setP(x.replace(/\D/g, ""))} />
        <Field label={t("tools.rate")} keyboardType="decimal-pad" value={r} onChangeText={setR} />
        <Field label={t("tools.tenure")} keyboardType="number-pad" value={y} onChangeText={setY} />
        <Text style={s.muted}>{t("tools.monthlyEmi")}</Text>
        <Text style={{ fontSize: 26, fontWeight: "800", color: C.navy900 }} accessibilityLiveRegion="polite">{inr(e.emi)}</Text>
        <Text>{t("tools.totalInterest")}: {inr(e.interest)} · {t("tools.totalPayment")}: {inr(e.total)}</Text>
        <Text style={[s.muted, { marginTop: 6 }]}>{t("tools.emiNote")}</Text>
      </View>
      <View style={s.section}>
        <Text style={s.h2}>{t("tools.area")}</Text>
        <Field label={t("tools.value")} keyboardType="decimal-pad" value={v} onChangeText={setV} />
        <View style={[s.row, { marginBottom: 8 }]}>{AREA_UNITS.map((x) => <Chip key={x} label={AREA_UNIT_LABEL[x]} selected={u === x} onPress={() => setU(x)} />)}</View>
        {AREA_UNITS.filter((x) => x !== u).map((x) => <View key={x} style={[s.row, { justifyContent: "space-between" }]}><Text>{AREA_UNIT_LABEL[x]}</Text><Text style={{ fontWeight: "700" }}>{(Number(v) > 0 ? convertArea(Number(v), u, x) : 0).toLocaleString("en-IN", { maximumFractionDigits: 4 })}</Text></View>)}
        <Text style={[s.muted, { marginTop: 6 }]}>{t("tools.areaNote")}</Text>
      </View>
    </ScrollView>
  );
}
