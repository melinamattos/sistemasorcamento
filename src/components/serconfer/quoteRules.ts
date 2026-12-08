// Match the immutable account IDs also enforced by the database read policy.
const COMMISSION_VIEWERS = new Set([
  "fd15c4d8-b2e1-42c3-a5ee-5d08e8a0e06a",
  "64db4088-fb36-4218-937a-9c752283efba",
]);

export const canViewCommissions = (userId: string) => COMMISSION_VIEWERS.has(userId);
export const SELLERS = ["Valmir", "Fabricio", "Eduardo"];
export const formatPaymentDays = (days: string) => days.trim() ? `${days.trim()} dias` : "";

type Delivery = { fabricationDeadline?: string; installationDeadline?: string; deliveryDeadline?: string };
export function deliveryFields(quote: Delivery) {
  if (quote.fabricationDeadline !== undefined || quote.installationDeadline !== undefined) {
    return { fabricationDeadline: quote.fabricationDeadline || "", installationDeadline: quote.installationDeadline || "" };
  }
  const legacy = quote.deliveryDeadline || "";
  const match = legacy.match(/^Fabricação\s+(.+?)\s+e\s+instalação\s+(.+)$/i);
  return { fabricationDeadline: match?.[1] || legacy, installationDeadline: match?.[2] || "" };
}
export function formatDelivery(quote: Delivery) {
  const fields = deliveryFields(quote);
  return [fields.fabricationDeadline && `Prazo de fabricação: ${withDays(fields.fabricationDeadline)}`, fields.installationDeadline && `Prazo de instalação: ${withDays(fields.installationDeadline)}`].filter(Boolean).join(" • ");
}

export const withDays = (value: string) => /^\d+$/.test(value.trim()) ? `${value.trim()} dias` : value;
export const numericDays = (value: string) => value.match(/^\d+/)?.[0] || "";

export type QuoteItem = { qty?: number | string; unitPrice?: number | string; laborPrice?: number | string };
export type Revision = { number: number; date: string; previousTotal: number; total: number };
export type Quote = { id: string; number?: string; date?: string; companyId?: string; seller?: string; status?: string; items?: QuoteItem[]; negotiatedTotal?: number | string; revisions?: Revision[] };
export function quoteTotals(quote: Pick<Quote, "items" | "negotiatedTotal">) {
  const material = (quote.items || []).reduce((sum, item) => sum + (Number(item.qty) || 0) * (Number(item.unitPrice) || 0), 0);
  const labor = (quote.items || []).reduce((sum, item) => sum + (Number(item.laborPrice) || 0), 0);
  const entered = quote.negotiatedTotal;
  const negotiated = entered !== undefined && entered !== "" && Number.isFinite(Number(entered)) ? Number(entered) : material + labor;
  return { material, labor, total: negotiated };
}
export function revisedQuote<T extends Quote>(previous: T, next: T, exists: boolean, now = new Date().toISOString()): T & { revisions: Revision[] } {
  const from = quoteTotals(previous).total;
  const to = quoteTotals(next).total;
  const revisions = previous.revisions || [];
  if (!exists || Math.abs(from - to) < 0.005) return { ...next, revisions };
  return { ...next, revisions: [...revisions, { number: revisions.length + 1, date: now, previousTotal: from, total: to }] };
}
export const quoteLabel = (quote: Quote) => `${quote.number || ""}${quote.revisions?.length ? ` — Revisão ${quote.revisions.length}` : ""}`;
export const monthOf = (date = "") => date.slice(0, 7);
export const currentMonth = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
export function periodQuotes(quotes: Quote[], month: string) {
  return quotes.filter(q => !month || monthOf(q.date) === month);
}
export function summary(quotes: Quote[]) {
  const group = (status?: string) => {
    const rows = quotes.filter(q => status ? q.status === status : q.status !== "Cancelado");
    return { count: rows.length, value: rows.reduce((sum, q) => sum + quoteTotals(q).total, 0) };
  };
  return { total: group(), awaiting: group("Aguardando Aprovação"), approved: group("Aprovado"), emitted: group("Emitido NFe") };
}
export type Commission = { seller: string; rate: number | string };
export function sellerSummary(quotes: Quote[], commissions: Commission[]) {
  const names = new Set([...quotes.filter(q => q.status !== "Cancelado").map(q => q.seller || "Sem vendedor"), ...commissions.map(c => c.seller)]);
  return [...names].map(name => {
    const rows = quotes.filter(q => q.status !== "Cancelado" && (q.seller || "Sem vendedor") === name);
    const total = rows.reduce((sum, q) => sum + quoteTotals(q).total, 0);
    const base = rows.filter(q => ["Aprovado", "Emitido NFe", "Finalizado"].includes(q.status || "")).reduce((sum, q) => sum + quoteTotals(q).total, 0);
    const rate = Number(commissions.find(c => c.seller.toLowerCase() === name.toLowerCase())?.rate) || 0;
    return { name, count: rows.length, value: total, rate, commission: base * rate / 100 };
  }).sort((a, b) => b.value - a.value);
}
export type Event = { id: string; status?: string; date?: string; time?: string; completedAt?: string; title?: string; quoteNumber?: string };
export function completedEvents<T extends Event>(events: T[], limit?: number) {
  const rows = events.filter(e => e.status === "Concluído").sort((a, b) => (b.completedAt || `${b.date || ""}T${b.time || ""}`).localeCompare(a.completedAt || `${a.date || ""}T${a.time || ""}`));
  return limit === undefined ? rows : rows.slice(0, limit);
}
export const serviceReference = (title = "") => title.replace(/\s*[—–-]\s*Proposta\s+.*$/i, "").replace(/^Obra\s+/i, "");