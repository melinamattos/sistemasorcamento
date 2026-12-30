import { describe, expect, it } from "vitest";
import { quotePdfData } from "@/components/serconfer/quotePdf";

// O separador entre "R$" e o número vem como espaço não separável do locale pt-BR.
const sp = (value: string) => value.replace(/\u00a0/g, " ");

const quote = {
  id: "q1",
  number: "001",
  date: "2026-12-05",
  status: "Aprovado",
  obra: "Galpão",
  seller: "Valmir",
  clientName: "ACME",
  clientCnpj: "12.345.678/0001-90",
  paymentCondition: "21 dias",
  validity: "15",
  fabricationDeadline: "20",
  installationDeadline: "7",
  introText: "Seguimos a proposta.",
  commercialDescription: "Pagamento após a instalação.",
  finalNotes: "Prazos sujeitos a alteração.",
  items: [{ id: "i1", description: "Portão", dimensions: "3x2", qty: 2, unit: "PÇ", unitPrice: 100, laborPrice: 50 }],
  negotiatedTotal: 300,
};

const company = { name: "Serconfer", cnpj: "99.999.999/0001-00", phone: "(11) 9999-9999", address: "Rua A, 100" };
const responsibilities = [{ code: "01", description: "Mão de obra", contratada: true, contratante: false }];

describe("PDF do orçamento", () => {
  it("monta a proposta com os dados do orçamento, sem marca da plataforma", () => {
    const data = quotePdfData(quote, company, responsibilities);

    expect(data.title).toBe("Proposta nº 001");
    expect(data.obra).toBe("OBRA: GALPÃO");
    expect(data.meta).toEqual([
      { label: "Emissão", value: "05/12/2026" },
      { label: "Validade da proposta", value: "15 dias" },
      { label: "Status", value: "Aprovado" },
    ]);
    expect(data.client).toEqual(["ACME", "CNPJ/CPF: 12.345.678/0001-90"]);
    expect(data.issue).toEqual([
      "Vendedor: Valmir",
      "Prazo de fabricação: 20 dias • Prazo de instalação: 7 dias",
      "Pagamento: 21 dias",
    ]);
    expect(data.items.map((row) => row.map(sp))).toEqual([
      ["Portão", "3x2", "2 PÇ", "R$ 100,00", "R$ 50,00", "R$ 250,00"],
    ]);
    expect(data.totals.map((row) => ({ label: row.label, value: sp(row.value) }))).toEqual([
      { label: "Subtotal Materiais", value: "R$ 200,00" },
      { label: "Subtotal Mão de Obra", value: "R$ 50,00" },
      { label: "Ajuste de negociação", value: "R$ 50,00" },
    ]);
    expect(sp(data.total)).toBe("R$ 300,00");
    expect(data.responsibilities).toEqual([["01", "Mão de obra", "X", ""]]);
    expect(JSON.stringify(data)).not.toContain("Lovable");
  });

  it("mantém a proposta sem ajuste quando o negociado bate com a soma dos itens", () => {
    const data = quotePdfData({ ...quote, negotiatedTotal: 250 }, company, responsibilities);
    expect(data.totals.map((row) => row.label)).toEqual(["Subtotal Materiais", "Subtotal Mão de Obra"]);
    expect(sp(data.total)).toBe("R$ 250,00");
  });
});
