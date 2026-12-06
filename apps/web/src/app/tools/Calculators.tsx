"use client";
import { useMemo, useState } from "react";
import { AREA_UNITS, AREA_UNIT_LABEL, convertArea, type AreaUnit } from "@pbs/domain";
import { useT } from "@/components/I18n";

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

/** Standard reducing-balance EMI: P·r·(1+r)^n / ((1+r)^n − 1), r = monthly rate. */
export function emi(principal: number, annualRatePct: number, years: number) {
  const n = Math.round(years * 12), r = annualRatePct / 12 / 100;
  if (principal <= 0 || n <= 0) return { emi: 0, total: 0, interest: 0 };
  const m = r === 0 ? principal / n : (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1);
  return { emi: m, total: m * n, interest: m * n - principal };
}

export function Calculators() {
  const t = useT();
  const [p, setP] = useState("5000000"); const [rate, setRate] = useState("8.5"); const [yrs, setYrs] = useState("20");
  const e = useMemo(() => emi(Number(p) || 0, Number(rate) || 0, Number(yrs) || 0), [p, rate, yrs]);
  const [val, setVal] = useState("1"); const [unit, setUnit] = useState<AreaUnit>("GROUND");
  const [income, setIncome] = useState("60000");
  const bad = (s: string, max: number) => s !== "" && (Number.isNaN(Number(s)) || Number(s) < 0 || Number(s) > max);
  return (
    <div className="calc-grid">
      <section className="card card-pad" aria-labelledby="emi-h">
        <h2 id="emi-h" style={{ marginTop: 0 }}>{t("tools.emi")}</h2>
        <div className="field"><label htmlFor="emi-p">{t("tools.loanAmount")}</label><input id="emi-p" className="input" inputMode="numeric" value={p} onChange={(x) => setP(x.target.value.replace(/[^\d]/g, ""))} aria-invalid={bad(p, 1e11)} /></div>
        <div className="field"><label htmlFor="emi-r">{t("tools.rate")}</label><input id="emi-r" className="input" inputMode="decimal" value={rate} onChange={(x) => setRate(x.target.value)} aria-invalid={bad(rate, 30)} />{bad(rate, 30) && <p className="field-error">0–30%</p>}</div>
        <div className="field"><label htmlFor="emi-y">{t("tools.tenure")}</label><input id="emi-y" className="input" inputMode="numeric" value={yrs} onChange={(x) => setYrs(x.target.value)} aria-invalid={bad(yrs, 40)} />{bad(yrs, 40) && <p className="field-error">1–40</p>}</div>
        <div aria-live="polite">
          <div className="small muted">{t("tools.monthlyEmi")}</div><div className="result-big" data-testid="emi">{inr(e.emi)}</div>
          <div className="small">{t("tools.totalInterest")}: <b>{inr(e.interest)}</b> · {t("tools.totalPayment")}: <b>{inr(e.total)}</b></div>
        </div>
        <p className="small muted">{t("tools.emiNote")}</p>
      </section>
      <section className="card card-pad" aria-labelledby="area-h">
        <h2 id="area-h" style={{ marginTop: 0 }}>{t("tools.area")}</h2>
        <div className="row" style={{ flexWrap: "nowrap" }}>
          <div className="field" style={{ flex: 1 }}><label htmlFor="ar-v">{t("tools.value")}</label><input id="ar-v" className="input" inputMode="decimal" value={val} onChange={(x) => setVal(x.target.value)} /></div>
          <div className="field"><label htmlFor="ar-u">{t("tools.from")}</label><select id="ar-u" className="input" value={unit} onChange={(x) => setUnit(x.target.value as AreaUnit)}>{AREA_UNITS.map((u) => <option key={u} value={u}>{AREA_UNIT_LABEL[u]}</option>)}</select></div>
        </div>
        <table className="table small" aria-live="polite"><tbody>
          {AREA_UNITS.filter((u) => u !== unit).map((u) => <tr key={u}><td>{AREA_UNIT_LABEL[u]}</td><td style={{ textAlign: "right" }}><b>{(Number(val) > 0 ? convertArea(Number(val), unit, u) : 0).toLocaleString("en-IN", { maximumFractionDigits: 4 })}</b></td></tr>)}
        </tbody></table>
        <p className="small muted">{t("tools.areaNote")}</p>
      </section>
      <section className="card card-pad" aria-labelledby="rent-h">
        <h2 id="rent-h" style={{ marginTop: 0 }}>{t("tools.rentAfford")}</h2>
        <div className="field"><label htmlFor="inc">{t("tools.monthlyIncome")}</label><input id="inc" className="input" inputMode="numeric" value={income} onChange={(x) => setIncome(x.target.value.replace(/[^\d]/g, ""))} /></div>
        <p aria-live="polite">{t("tools.rentGuide", { amount: inr((Number(income) || 0) * 0.3) })}</p>
        <a className="btn btn-primary btn-sm" href={`/search?transaction=RENT&city=chennai&maxPrice=${Math.round((Number(income) || 0) * 0.3)}`}>{t("search.submit")}</a>
      </section>
    </div>
  );
}
