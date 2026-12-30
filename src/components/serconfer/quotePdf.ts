import { formatDelivery, quoteLabel, quoteTotals, withDays, type Revision } from "./quoteRules";

export type QuotePdfCompany = { name?: string; cnpj?: string; phone?: string; address?: string };
export type QuotePdfResponsibility = { code: string; description: string; contratada?: boolean; contratante?: boolean };

type QuotePdfItem = {
  id?: string;
  description?: string;
  dimensions?: string;
  qty?: number | string;
  unit?: string;
  unitPrice?: number | string;
  laborPrice?: number | string;
};

export type QuotePdfQuote = {
  id: string;
  number?: string;
  date?: string;
  status?: string;
  obra?: string;
  seller?: string;
  clientName?: string;
  clientCnpj?: string;
  clientAddress?: string;
  contactName?: string;
  contactPhone?: string;
  paymentCondition?: string;
  introText?: string;
  commercialDescription?: string;
  finalNotes?: string;
  validity?: string;
  items?: QuotePdfItem[];
  negotiatedTotal?: number | string;
  revisions?: Revision[];
  fabricationDeadline?: string;
  installationDeadline?: string;
  deliveryDeadline?: string;
};

export type QuotePdfData = {
  company: { name: string; cnpj: string; phone: string; address: string };
  title: string;
  obra: string;
  meta: { label: string; value: string }[];
  client: string[];
  issue: string[];
  intro: string;
  commercial: string;
  items: string[][];
  totals: { label: string; value: string }[];
  total: string;
  responsibilities: string[][];
  finalNotes: string;
};

const money = (value: number) => (Number(value) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const dateOnly = (iso = "") => {
  if (!iso) return "-";
  const parts = iso.split("T")[0]?.split("-") ?? [];
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

export function quotePdfData(
  quote: QuotePdfQuote,
  company: QuotePdfCompany,
  responsibilities: QuotePdfResponsibility[],
): QuotePdfData {
  const totals = quoteTotals(quote);
  const delivery = formatDelivery(quote);

  const client = [
    quote.clientName || "-",
    quote.clientCnpj && `CNPJ/CPF: ${quote.clientCnpj}`,
    quote.clientAddress && `Endereço: ${quote.clientAddress}`,
    quote.contactName && `Contato: ${quote.contactName}`,
  ].filter(Boolean) as string[];

  const issue = [
    `Vendedor: ${quote.seller || "-"}`,
    delivery,
    `Pagamento: ${quote.paymentCondition || "-"}`,
    quote.contactPhone && `Telefone: ${quote.contactPhone}`,
  ].filter(Boolean) as string[];

  const items = (quote.items || []).map((item) => [
    item.description || "-",
    item.dimensions || "-",
    `${item.qty ?? 0} ${item.unit || "PÇ"}`,
    money(Number(item.unitPrice) || 0),
    money(Number(item.laborPrice) || 0),
    money((Number(item.qty) || 0) * (Number(item.unitPrice) || 0) + (Number(item.laborPrice) || 0)),
  ]);

  const totalsRows = [
    { label: "Subtotal Materiais", value: money(totals.material) },
    { label: "Subtotal Mão de Obra", value: money(totals.labor) },
  ];
  const adjustment = totals.total - totals.material - totals.labor;
  if (Math.abs(adjustment) >= 0.005) totalsRows.push({ label: "Ajuste de negociação", value: money(adjustment) });

  return {
    company: {
      name: company.name || "Grupo Serconfer",
      cnpj: company.cnpj || "",
      phone: company.phone || "",
      address: company.address || "",
    },
    title: `Proposta nº ${quoteLabel(quote)}`,
    obra: quote.obra ? `OBRA: ${quote.obra.toUpperCase()}` : "",
    meta: [
      { label: "Emissão", value: dateOnly(quote.date) },
      { label: "Validade da proposta", value: withDays(quote.validity || "") },
      { label: "Status", value: quote.status || "-" },
    ],
    client,
    issue,
    intro: quote.introText || "",
    commercial: quote.commercialDescription || "",
    items,
    totals: totalsRows,
    total: money(totals.total),
    responsibilities: (responsibilities || []).map((r) => [
      r.code,
      r.description,
      r.contratada ? "X" : "",
      r.contratante ? "X" : "",
    ]),
    finalNotes: quote.finalNotes || "",
  };
}

const MARGIN = 12;
const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

export async function downloadQuotePdf(
  quote: QuotePdfQuote,
  company: QuotePdfCompany,
  responsibilities: QuotePdfResponsibility[],
) {
  const data = quotePdfData(quote, company, responsibilities);
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF({ compress: true });

  const tableEnd = () =>
    (doc as typeof doc & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? MARGIN;
  const keep = (y: number, needed: number) => (y + needed > PAGE_HEIGHT - MARGIN ? (doc.addPage(), MARGIN) : y);
  const paragraph = (
    text: string,
    y: number,
    options: { size?: number; style?: "normal" | "bold" | "italic"; indent?: number } = {},
  ) => {
    const size = options.size ?? 9;
    const step = size * 0.45;
    doc.setFont("helvetica", options.style ?? "normal");
    doc.setFontSize(size);
    doc.setTextColor(51, 65, 85);
    const indent = options.indent ?? 0;
    const lines = doc.splitTextToSize(text, CONTENT_WIDTH - indent) as string[];
    let cursor = y;
    for (const line of lines) {
      cursor = keep(cursor, step);
      doc.text(line, MARGIN + indent, cursor);
      cursor += step;
    }
    return cursor;
  };

  // Cabeçalho da empresa
  doc.setFillColor(155, 44, 44);
  doc.rect(MARGIN, MARGIN, CONTENT_WIDTH, 26, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text("GRUPO SERCONFER", MARGIN + 5, MARGIN + 8);
  doc.setFontSize(14);
  doc.text(data.company.name, MARGIN + 5, MARGIN + 16);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("Serralheria & Metalurgia", MARGIN + 5, MARGIN + 22);
  const companyLines = [
    `CNPJ: ${data.company.cnpj || "-"}`,
    `Tel: ${data.company.phone || "-"}`,
    ...(doc.splitTextToSize(data.company.address || "-", 68) as string[]),
  ];
  doc.text(companyLines, PAGE_WIDTH - MARGIN - 5, MARGIN + 8, { align: "right", lineHeightFactor: 1.45 });

  let y = MARGIN + 26 + 8;

  // Número da proposta, obra e dados de emissão
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(data.title, MARGIN, y);
  if (data.obra) {
    doc.setFontSize(9);
    doc.setTextColor(155, 44, 44);
    doc.text(data.obra, MARGIN, y + 5);
  }
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(data.meta.map((m) => `${m.label}: ${m.value}`), PAGE_WIDTH - MARGIN, y - 1, {
    align: "right",
    lineHeightFactor: 1.5,
  });
  y += data.obra ? 12 : 8;

  // Cliente e emissão
  autoTable(doc, {
    startY: y,
    head: [["CLIENTE", "EMISSÃO"]],
    body: [[data.client.join("\n"), data.issue.join("\n")]],
    theme: "grid",
    styles: { fontSize: 8.5, cellPadding: 3, valign: "top", textColor: [30, 41, 59] },
    headStyles: { fillColor: [241, 245, 249], textColor: [71, 85, 105], fontStyle: "bold", fontSize: 8 },
    columnStyles: { 0: { cellWidth: 93 }, 1: { cellWidth: 93 } },
  });
  y = tableEnd() + 6;

  // Apresentação e condições comerciais
  if (data.intro) y = paragraph(`"${data.intro}"`, y, { style: "italic", size: 9 }) + 4;
  if (data.commercial) {
    y = paragraph("CONDIÇÕES COMERCIAIS", y, { style: "bold", size: 8.5 }) + 3;
    y = paragraph(data.commercial, y, { size: 8.5 }) + 4;
  }

  // Itens
  autoTable(doc, {
    startY: y,
    head: [["Descrição / Especificações", "Medida", "Qtd", "Vl. Unit.", "M. Obra", "Total"]],
    body: data.items.length ? data.items : [["Nenhum item na proposta", "", "", "", "", ""]],
    theme: "grid",
    styles: { fontSize: 8.5, cellPadding: 2.5, textColor: [30, 41, 59] },
    headStyles: { fillColor: [241, 245, 249], textColor: [71, 85, 105], fontStyle: "bold", fontSize: 8 },
    columnStyles: {
      0: { cellWidth: 66 },
      1: { cellWidth: 24 },
      2: { cellWidth: 18, halign: "center" },
      3: { cellWidth: 26, halign: "right" },
      4: { cellWidth: 26, halign: "right" },
      5: { cellWidth: 26, halign: "right" },
    },
  });
  y = tableEnd() + 6;

  // Totais
  const boxWidth = 72;
  const boxX = PAGE_WIDTH - MARGIN - boxWidth;
  for (const row of data.totals) {
    y = keep(y, 6);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(row.label, boxX + 4, y);
    doc.text(row.value, PAGE_WIDTH - MARGIN - 4, y, { align: "right" });
    y += 5;
  }
  y = keep(y, 12);
  doc.setFillColor(155, 44, 44);
  doc.rect(boxX, y - 4, boxWidth, 11, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("TOTAL", boxX + 4, y + 3);
  doc.text(data.total, PAGE_WIDTH - MARGIN - 4, y + 3, { align: "right" });
  y += 14;

  // Responsabilidades
  autoTable(doc, {
    startY: y,
    head: [["Item", "Descrição — Especificação Completa", "Contratada", "Contratante"]],
    body: data.responsibilities,
    theme: "grid",
    styles: { fontSize: 8, cellPadding: 2, textColor: [30, 41, 59] },
    headStyles: { fillColor: [241, 245, 249], textColor: [71, 85, 105], fontStyle: "bold", fontSize: 8 },
    columnStyles: {
      0: { cellWidth: 14, halign: "center" },
      1: { cellWidth: 130 },
      2: { cellWidth: 21, halign: "center" },
      3: { cellWidth: 21, halign: "center" },
    },
  });
  y = tableEnd() + 6;

  // Considerações finais
  if (data.finalNotes) {
    y = keep(y, 12);
    y = paragraph("CONSIDERAÇÕES FINAIS", y, { style: "bold", size: 8.5 }) + 3;
    paragraph(data.finalNotes, y, { size: 8.5 });
  }

  doc.save(`proposta-${quote.number || quote.id}.pdf`);
}
