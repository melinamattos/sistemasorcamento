import { describe, expect, it } from "vitest";
import { canViewCommissions, deliveryFields, formatDelivery, formatPaymentDays, SELLERS, currentMonth, periodQuotes, summary, quoteTotals, revisedQuote, quoteLabel, sellerSummary, completedEvents, serviceReference, withDays } from "@/components/serconfer/quoteRules";

describe("regras de orçamento", () => {
  it("somente Valmir e Carol visualizam comissões", () => {
    expect(canViewCommissions("fd15c4d8-b2e1-42c3-a5ee-5d08e8a0e06a")).toBe(true);
    expect(canViewCommissions("64db4088-fb36-4218-937a-9c752283efba")).toBe(true);
    expect(canViewCommissions("9d828ebe-04c2-4fab-9792-2c1f86eb6374")).toBe(false);
    expect(canViewCommissions("cd46a952-8f17-4e9d-96e8-992afe26c37f")).toBe(false);
    expect(canViewCommissions("outro-admin")).toBe(false);
  });
  it("Carol não é opção de vendedor", () => {
    expect(SELLERS).toEqual(["Valmir", "Fabricio", "Eduardo"]);
  });
  it("pagamento recebe dias automaticamente", () => {
    expect(formatPaymentDays("21")).toBe("21 dias");
    expect(formatPaymentDays("0")).toBe("0 dias");
    expect(formatPaymentDays("")).toBe("");
  });
  it("fabricação e instalação mantêm valores separados", () => {
    expect(formatDelivery({ fabricationDeadline: "20", installationDeadline: "7" })).toBe("Prazo de fabricação: 20 dias • Prazo de instalação: 7 dias");
    expect(deliveryFields({ deliveryDeadline: "Fabricação 20 dias e instalação 07/10 dias" })).toEqual({ fabricationDeadline: "20 dias", installationDeadline: "07/10 dias" });
  });
  it("painel usa somente o mês atual", () => {
    const month = currentMonth(new Date(2026, 11, 8));
    expect(month).toBe("2026-12");
    const rows = periodQuotes([{ id: "dez", date: "2026-12-01", status: "Aprovado", negotiatedTotal: 100 }, { id: "nov", date: "2026-11-30", status: "Aprovado", negotiatedTotal: 200 }], month);
    expect(summary(rows).total).toEqual({ count: 1, value: 100 });
  });
  it("cards mostram quantidade e valor por status, NFe somente Emitido NFe", () => {
    expect(summary([
      { id: "a", status: "Aguardando Aprovação", negotiatedTotal: 10 },
      { id: "b", status: "Aprovado", negotiatedTotal: 20 },
      { id: "c", status: "Emitido NFe", negotiatedTotal: 30 },
      { id: "d", status: "Cancelado", negotiatedTotal: 40 },
    ])).toEqual({ total: { count: 3, value: 60 }, awaiting: { count: 1, value: 10 }, approved: { count: 1, value: 20 }, emitted: { count: 1, value: 30 } });
  });
  it("validade numérica recebe dias no documento", () => { expect(withDays("15")).toBe("15 dias"); });
  it("revisões de valor incrementam apenas quando muda o valor de orçamento existente", () => {
    const original = { id: "q", number: "001", negotiatedTotal: 100 };
    const revision = revisedQuote(original, { ...original, negotiatedTotal: 80 }, true, "2026-12-08");
    expect(revision.revisions).toEqual([{ number: 1, date: "2026-12-08", previousTotal: 100, total: 80 }]);
    expect(quoteLabel(revision)).toBe("001 — Revisão 1");
    const second = revisedQuote(revision, { ...revision, negotiatedTotal: 70 }, true, "2026-12-09");
    expect(second.revisions?.length).toBe(2);
    expect(quoteTotals(second).total).toBe(70);
    expect(revisedQuote(second, second, true).revisions?.length).toBe(2);
    expect(revisedQuote(original, { ...original, negotiatedTotal: 80 }, false).revisions).toEqual([]);
  });
  it("comissões preservam porcentagens existentes e base de aprovados/NFe", () => {
    const rows = sellerSummary([{ id: "a", seller: "Eduardo", status: "Aprovado", negotiatedTotal: 100 }, { id: "b", seller: "Eduardo", status: "Aguardando Aprovação", negotiatedTotal: 50 }, { id: "c", seller: "Eduardo", status: "Cancelado", negotiatedTotal: 200 }], [{ seller: "Eduardo", rate: 10 }]);
    expect(rows[0]).toEqual({ name: "Eduardo", count: 2, value: 150, rate: 10, commission: 10 });
  });
  it("serviços finalizados usam os três concluídos mais recentes da agenda", () => {
    expect(completedEvents([{ id: "1", status: "Concluído", date: "2026-12-01" }, { id: "2", status: "Concluído", date: "2026-12-02" }, { id: "3", status: "Concluído", date: "2026-12-03" }, { id: "4", status: "Concluído", date: "2026-12-04" }, { id: "5", status: "Agendado", date: "2026-12-05" }], 3).map(e => e.id)).toEqual(["4", "3", "2"]);
    expect(serviceReference("Obra SAUPE — Proposta 001")).toBe("SAUPE");
  });
});