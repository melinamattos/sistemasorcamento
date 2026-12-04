// @ts-nocheck
import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadReportPdf } from "./reportPdf";

const brl = (v) => (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const SOLD = ["Aprovado", "Emitido NFe", "Finalizado"];
const card = "bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs";
const monthOf = (d) => (d || "").slice(0, 7);

function PeriodFilter({ month, setMonth }) {
  return (
    <div className="flex items-center gap-2">
      <label className="text-xs font-semibold text-slate-500">Mês</label>
      <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="px-3 py-1.5 border border-slate-300 rounded-xl text-sm" />
      {month && <button onClick={() => setMonth("")} className="text-xs text-slate-500 underline">Todos</button>}
    </div>
  );
}

export function ReportsView({ quotes, companies, calcTotal }) {
  const [month, setMonth] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const q = quotes.filter((x) => SOLD.includes(x.status) && (!month || monthOf(x.date) === month));
  const sales = q.reduce((a, x) => a + calcTotal(x), 0);
  const sellers = useMemo(() => {
    const m = {};
    for (const x of q) {
      const k = x.seller || "Sem vendedor";
      m[k] = m[k] || { n: 0, v: 0 };
      m[k].n++;
      m[k].v += calcTotal(x);
    }
    return Object.entries(m).sort((a, b) => b[1].v - a[1].v);
  }, [q]);
  const pending = quotes.filter((x) => x.status === "Aguardando Aprovação" && (!month || monthOf(x.date) === month));
  const exportPdf = async () => {
    setExporting(true);
    setExportError("");
    try {
      await downloadReportPdf({ month, sales, count: q.length,
        pending: pending.reduce((a, x) => a + calcTotal(x), 0), pendingCount: pending.length,
        companies: companies.map(co => {
          const rows = q.filter(x => x.companyId === co.id);
          return { name: `${co.shortName} — ${co.name}`, count: rows.length, value: rows.reduce((a, x) => a + calcTotal(x), 0) };
        }),
        sellers: sellers.map(([name, d]) => ({ name, count: d.n, value: d.v })),
      });
    } catch {
      setExportError("Não foi possível gerar o PDF. Tente novamente.");
    } finally { setExporting(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Relatórios</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <PeriodFilter month={month} setMonth={setMonth} />
          <Button variant="outline" onClick={exportPdf} disabled={exporting}><Download />{exporting ? "Gerando…" : "Gerar PDF"}</Button>
        </div>
      </div>
      {exportError && <p role="alert" className="text-destructive text-sm">{exportError}</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          ["Vendas totais", brl(sales), `${q.length} orçamento(s)`],
          ["Em aberto", brl(pending.reduce((a, x) => a + calcTotal(x), 0)), `${pending.length} aguardando`],
        ].map(([t, v, s]) => (
          <div key={t} className={card}>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t}</p>
            <p className="text-xl font-extrabold text-slate-900 mt-1">{v}</p>
            <p className="text-xs text-slate-400 mt-0.5">{s}</p>
          </div>
        ))}
      </div>
      <div className={card}>
        <h2 className="text-base font-bold text-slate-900 mb-3">Por unidade</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 border-b">
              <th className="py-2">Empresa</th>
              <th className="text-right">Orçamentos</th>
              <th className="text-right">Vendas</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((co) => {
              const cq = q.filter((x) => x.companyId === co.id);
              const v = cq.reduce((a, x) => a + calcTotal(x), 0);
              return (
                <tr key={co.id} className="border-b border-slate-100">
                  <td className="py-2.5"><span className="font-bold text-[#9B2C2C]">{co.shortName}</span> <span className="text-xs text-slate-500">{co.name}</span></td>
                  <td className="text-right">{cq.length}</td>
                  <td className="text-right font-semibold">{brl(v)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className={card}>
        <h2 className="text-base font-bold text-slate-900 mb-3">Por vendedor</h2>
        {sellers.length === 0 ? <p className="text-sm text-slate-400">Nenhuma venda no período.</p> : (
          <table className="w-full text-sm"><tbody>
            {sellers.map(([s, d]) => (
              <tr key={s} className="border-b border-slate-100"><td className="py-2.5 font-semibold">{s}</td><td className="text-right">{d.n} venda(s)</td><td className="text-right font-bold">{brl(d.v)}</td></tr>
            ))}
          </tbody></table>
        )}
      </div>
    </div>
  );
}

export function DatabaseCard() {
  return (
    <div className={card}>
      <h2 className="text-base font-bold text-slate-900">Banco de Dados</h2>
      <p className="text-xs text-slate-500 mb-3">Os dados ficam salvos na nuvem e são compartilhados em tempo real por todos os usuários, de qualquer lugar.</p>
      <span className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Conectado à nuvem — nada a configurar
      </span>
    </div>
  );
}
