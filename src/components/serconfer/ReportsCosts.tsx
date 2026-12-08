import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadReportPdf } from "./reportPdf";
import { currentMonth, periodQuotes, quoteTotals, sellerSummary, summary, type Commission, type Quote } from "./quoteRules";

type Company = { id: string; shortName: string; name: string };
const brl = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const card = "bg-card rounded-lg border border-border p-6";
export function ReportsView({ quotes, companies, commissions }: { quotes: Quote[]; companies: Company[]; commissions: Commission[] }) {
  const [month, setMonth] = useState(currentMonth);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const rows = useMemo(() => periodQuotes(quotes, month), [quotes, month]);
  const totals = summary(rows);
  const cards = [{ label: "Orçamentos Totais", data: totals.total }, { label: "Aguardando Aprovação", data: totals.awaiting }, { label: "Emitido (NFe)", data: totals.emitted }];
  const sellers = sellerSummary(rows, commissions);
  const units = companies.map(co => {
    const qs = rows.filter(q => q.companyId === co.id && q.status !== "Cancelado");
    return { name: `${co.shortName} — ${co.name}`, count: qs.length, value: qs.reduce((sum, q) => sum + quoteTotals(q).total, 0) };
  });
  const exportPdf = async () => {
    setExporting(true); setError("");
    try { await downloadReportPdf({ month, total: totals.total, awaiting: totals.awaiting, emitted: totals.emitted, companies: units, sellers }); }
    catch { setError("Não foi possível gerar o PDF. Tente novamente."); }
    finally { setExporting(false); }
  };
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold">Relatórios</h1>
      <div className="flex flex-wrap items-center gap-2"><label htmlFor="report-month" className="text-xs text-muted-foreground">Mês</label><input id="report-month" type="month" value={month} onChange={e => setMonth(e.target.value)} className="border border-input rounded-lg px-3 py-1.5 text-sm" /><Button variant="ghost" size="sm" onClick={() => setMonth("")}>Todos</Button><Button variant="outline" onClick={exportPdf} disabled={exporting}><Download />{exporting ? "Gerando…" : "Gerar PDF"}</Button></div>
    </div>
    {error && <p role="alert" className="text-destructive">{error}</p>}
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">{cards.map(({ label, data }) => {
      return <div className={card} key={String(label)}><p className="text-xs font-semibold uppercase text-muted-foreground">{String(label)}</p><p className="text-xl font-extrabold mt-1">{brl(data.value)}</p><p className="text-xs text-muted-foreground mt-1">{data.count} orçamento(s)</p></div>;
    })}</div>
    <div className={card}><h2 className="text-base font-bold mb-3">Por unidade</h2><div className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-xs text-muted-foreground border-b border-border"><tr><th className="py-2">Empresa</th><th className="text-right px-3">Orçamentos</th><th className="text-right">Total</th></tr></thead><tbody>{units.map(co => <tr key={co.name} className="border-b border-border"><td className="py-3 font-medium">{co.name}</td><td className="text-right px-3">{co.count}</td><td className="text-right font-semibold whitespace-nowrap">{brl(co.value)}</td></tr>)}</tbody></table></div></div>
    <div className={card}><h2 className="text-base font-bold mb-3">Por vendedor</h2><div className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-xs text-muted-foreground border-b border-border"><tr><th className="py-2">Vendedor</th><th className="text-right px-3">Orçamentos</th><th className="text-right px-3">Total</th><th className="text-right px-3">Percentual</th><th className="text-right">Comissão</th></tr></thead><tbody>{sellers.map(row => <tr key={row.name} className="border-b border-border"><td className="py-3 font-semibold">{row.name}</td><td className="text-right px-3">{row.count}</td><td className="text-right px-3 whitespace-nowrap">{brl(row.value)}</td><td className="text-right px-3">{row.rate}%</td><td className="text-right font-semibold whitespace-nowrap">{brl(row.commission)}</td></tr>)}</tbody></table></div></div>
  </div>;
}

export function DatabaseCard() {
  return <div className={card}><h2 className="text-base font-bold">Banco de Dados</h2><p className="text-xs text-muted-foreground mb-3">Os dados ficam salvos na nuvem e são compartilhados por todos os usuários, de qualquer lugar.</p><span className="inline-flex items-center gap-2 text-sm font-semibold"><span className="w-2 h-2 rounded-full bg-chart-2" />Conectado à nuvem — nada a configurar</span></div>;
}