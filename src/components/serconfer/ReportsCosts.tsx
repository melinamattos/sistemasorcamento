// @ts-nocheck
import { useMemo, useState } from "react";

const brl = (v) => (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const SOLD = ["Aprovado", "Emitido NFe", "Finalizado"];
export const DEFAULT_COST_CATEGORIES = [
  { id: "cat-produtos", name: "Produtos / Matéria-prima" },
  { id: "cat-mao-obra", name: "Mão de obra" },
  { id: "cat-combustivel", name: "Combustível / Transporte" },
  { id: "cat-aluguel", name: "Aluguel / Fixos" },
  { id: "cat-outros", name: "Outros" },
];
const card = "bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs";
const input = "w-full px-3 py-2 border border-slate-300 rounded-xl text-sm";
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

export function ReportsView({ quotes, companies, costs, calcTotal }) {
  const [month, setMonth] = useState("");
  const q = quotes.filter((x) => SOLD.includes(x.status) && (!month || monthOf(x.date) === month));
  const c = costs.filter((x) => !month || monthOf(x.date) === month);
  const sales = q.reduce((a, x) => a + calcTotal(x), 0);
  const spent = c.reduce((a, x) => a + (Number(x.amount) || 0), 0);
  const sellers = useMemo(() => {
    const m = {};
    for (const x of q) { const k = x.seller || "Sem vendedor"; m[k] = m[k] || { n: 0, v: 0 }; m[k].n++; m[k].v += calcTotal(x); }
    return Object.entries(m).sort((a, b) => b[1].v - a[1].v);
  }, [q]);
  const pending = quotes.filter((x) => x.status === "Aguardando Aprovação" && (!month || monthOf(x.date) === month));
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Relatórios</h1>
          <p className="text-sm text-slate-500 mt-0.5">Vendas = orçamentos Aprovados ou Emitido NFe.</p>
        </div>
        <PeriodFilter month={month} setMonth={setMonth} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[["Vendas totais", brl(sales), `${q.length} orçamento(s)`], ["Custos", brl(spent), `${c.length} lançamento(s)`], ["Resultado", brl(sales - spent), "vendas − custos"], ["Em aberto", brl(pending.reduce((a, x) => a + calcTotal(x), 0)), `${pending.length} aguardando`]].map(([t, v, s]) => (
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
          <thead><tr className="text-left text-xs text-slate-500 border-b"><th className="py-2">Empresa</th><th className="text-right">Orçamentos</th><th className="text-right">Vendas</th><th className="text-right">Custos</th><th className="text-right">Resultado</th></tr></thead>
          <tbody>
            {companies.map((co) => {
              const cq = q.filter((x) => x.companyId === co.id);
              const v = cq.reduce((a, x) => a + calcTotal(x), 0);
              const k = c.filter((x) => x.companyId === co.id).reduce((a, x) => a + (Number(x.amount) || 0), 0);
              return (
                <tr key={co.id} className="border-b border-slate-100">
                  <td className="py-2.5"><span className="font-bold text-[#9B2C2C]">{co.shortName}</span> <span className="text-xs text-slate-500">{co.name}</span></td>
                  <td className="text-right">{cq.length}</td>
                  <td className="text-right font-semibold">{brl(v)}</td>
                  <td className="text-right">{brl(k)}</td>
                  <td className={`text-right font-bold ${v - k < 0 ? "text-rose-600" : "text-emerald-700"}`}>{brl(v - k)}</td>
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

export function CostsView({ costs, categories, companies, products, onSaveCosts, onSaveCategories }) {
  const cats = categories.length ? categories : DEFAULT_COST_CATEGORIES;
  const today = new Date().toISOString().slice(0, 10);
  const blank = () => ({ id: "cost-" + Date.now(), date: today, description: "", categoryId: cats[0]?.id || "", companyId: companies[0]?.id || "", productId: "", amount: "" });
  const [form, setForm] = useState(null);
  const [month, setMonth] = useState("");
  const [newCat, setNewCat] = useState("");
  const list = costs.filter((x) => !month || monthOf(x.date) === month).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const catName = (id) => cats.find((x) => x.id === id)?.name || "—";
  const save = (e) => {
    e.preventDefault();
    const item = { ...form, amount: parseFloat(String(form.amount).replace(",", ".")) || 0 };
    onSaveCosts(costs.some((x) => x.id === item.id) ? costs.map((x) => (x.id === item.id ? item : x)) : [...costs, item]);
    setForm(null);
  };
  const addCat = () => {
    if (!newCat.trim()) return;
    onSaveCategories([...cats, { id: "cat-" + Date.now(), name: newCat.trim() }]);
    setNewCat("");
  };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Custos</h1>
          <p className="text-sm text-slate-500 mt-0.5">Lance custos de produtos, mão de obra e outras despesas por empresa.</p>
        </div>
        <div className="flex items-center gap-3">
          <PeriodFilter month={month} setMonth={setMonth} />
          <button onClick={() => setForm(blank())} className="bg-[#9B2C2C] hover:bg-[#822020] text-white text-sm font-semibold px-4 py-2.5 rounded-xl">+ Novo custo</button>
        </div>
      </div>
      <div className={card}>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-xs text-slate-500 border-b"><th className="py-2">Data</th><th>Descrição</th><th>Tipo</th><th>Empresa</th><th className="text-right">Valor</th><th></th></tr></thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={6} className="py-6 text-center text-slate-400">Nenhum custo lançado.</td></tr>}
            {list.map((x) => (
              <tr key={x.id} className="border-b border-slate-100">
                <td className="py-2.5 whitespace-nowrap">{x.date ? x.date.split("-").reverse().join("/") : ""}</td>
                <td>{x.description}{x.productId && <span className="text-xs text-slate-400"> • {products.find((p) => p.id === x.productId)?.name}</span>}</td>
                <td className="text-xs">{catName(x.categoryId)}</td>
                <td className="text-xs font-bold text-[#9B2C2C]">{companies.find((c) => c.id === x.companyId)?.shortName}</td>
                <td className="text-right font-semibold">{brl(x.amount)}</td>
                <td className="text-right whitespace-nowrap">
                  <button onClick={() => setForm({ ...x })} className="text-xs text-blue-600 mr-2">Editar</button>
                  <button onClick={() => confirm("Excluir este custo?") && onSaveCosts(costs.filter((c) => c.id !== x.id))} className="text-xs text-rose-600">Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-right text-sm font-bold mt-3">Total: {brl(list.reduce((a, x) => a + (Number(x.amount) || 0), 0))}</p>
      </div>
      <div className={card}>
        <h2 className="text-base font-bold text-slate-900">Tipos de custo</h2>
        <p className="text-xs text-slate-500 mb-3">Crie, renomeie ou remova os tipos usados nos lançamentos.</p>
        <div className="flex flex-wrap gap-2 mb-3">
          {cats.map((cat) => (
            <span key={cat.id} className="inline-flex items-center gap-1 bg-slate-100 rounded-full pl-3 pr-1 py-1 text-xs">
              <input defaultValue={cat.name} onBlur={(e) => e.target.value.trim() && e.target.value !== cat.name && onSaveCategories(cats.map((c) => (c.id === cat.id ? { ...c, name: e.target.value.trim() } : c)))} className="bg-transparent w-40 focus:outline-none" />
              <button onClick={() => costs.some((c) => c.categoryId === cat.id) ? alert("Há custos usando este tipo.") : onSaveCategories(cats.filter((c) => c.id !== cat.id))} className="px-1.5 text-slate-400 hover:text-rose-600">×</button>
            </span>
          ))}
        </div>
        <div className="flex gap-2 max-w-md">
          <input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="Novo tipo de custo" className={input} />
          <button onClick={addCat} className="px-4 py-2 rounded-xl bg-[#9B2C2C] text-white text-sm font-semibold">Adicionar</button>
        </div>
      </div>
      {form && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={save} className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-3">
            <h3 className="text-lg font-bold text-slate-900">Lançar custo</h3>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs font-semibold text-slate-600">Data *</label><input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={input} /></div>
              <div><label className="text-xs font-semibold text-slate-600">Valor (R$) *</label><input required inputMode="decimal" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className={input} /></div>
            </div>
            <div><label className="text-xs font-semibold text-slate-600">Descrição *</label><input required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={input} /></div>
            <div><label className="text-xs font-semibold text-slate-600">Tipo</label><select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className={input}>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
            <div><label className="text-xs font-semibold text-slate-600">Empresa</label><select value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })} className={input}>{companies.map((c) => <option key={c.id} value={c.id}>{c.shortName} — {c.name}</option>)}</select></div>
            <div><label className="text-xs font-semibold text-slate-600">Produto (opcional)</label><select value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })} className={input}><option value="">—</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setForm(null)} className="px-4 py-2 rounded-xl border border-slate-300 text-sm">Cancelar</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#9B2C2C] text-white text-sm font-semibold">Salvar</button>
            </div>
          </form>
        </div>
      )}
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
