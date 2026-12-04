import { describe, expect, it } from "vitest";
import { canViewCommissions, deliveryFields, formatDelivery, formatPaymentDays, SELLERS } from "@/components/serconfer/quoteRules";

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
    expect(formatDelivery({ fabricationDeadline: "20 dias", installationDeadline: "7 dias" })).toBe("Fabricação: 20 dias • Instalação: 7 dias");
    expect(deliveryFields({ deliveryDeadline: "Fabricação 20 dias e instalação 07/10 dias" })).toEqual({ fabricationDeadline: "20 dias", installationDeadline: "07/10 dias" });
  });
});