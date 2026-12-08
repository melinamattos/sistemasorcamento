type Row = { name: string; count: number; value: number };
type Report = { month: string; total: { count: number; value: number }; awaiting: { count: number; value: number }; emitted: { count: number; value: number }; companies: Row[]; sellers: (Row & { rate: number; commission: number })[] };
const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export async function downloadReportPdf(report: Report) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF({ compress: true });
  doc.setFontSize(16);
  doc.text("Grupo Serconfer — Relatório de Orçamentos", 14, 18);
  doc.setFontSize(10);
  doc.text(`Período: ${report.month ? report.month.split("-").reverse().join("/") : "Todos"}`, 14, 26);
  doc.text(`Orçamentos Totais: ${money(report.total.value)} (${report.total.count} orçamentos)`, 14, 34);
  doc.text(`Aguardando Aprovação: ${money(report.awaiting.value)} (${report.awaiting.count})`, 14, 41);
  doc.text(`Emitido (NFe): ${money(report.emitted.value)} (${report.emitted.count})`, 14, 48);
  const styles = { fontSize: 9, cellPadding: 2 };
  autoTable(doc, { startY: 55, head: [["Empresa / Unidade", "Orçamentos", "Total"]], body: report.companies.map(row => [row.name, row.count, money(row.value)]), theme: "grid", styles });
  // Read the preceding table end without depending on plugin-specific global types.
  const end = (doc as typeof doc & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 70;
  autoTable(doc, { startY: end + 10, head: [["Vendedor", "Orçamentos", "Total", "%", "Comissão"]], body: report.sellers.length ? report.sellers.map(row => [row.name, row.count, money(row.value), `${row.rate}%`, money(row.commission)]) : [["Nenhum orçamento no período", "0", money(0), "0%", money(0)]], theme: "grid", styles });
  doc.save(`serconfer-relatorio-${report.month || "todos"}.pdf`);
}