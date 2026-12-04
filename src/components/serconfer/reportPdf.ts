type Row = { name: string; count: number; value: number };
type Report = { month: string; sales: number; count: number; pending: number; pendingCount: number; companies: Row[]; sellers: Row[] };
const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export async function downloadReportPdf(report: Report) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF({ compress: true });
  doc.setFontSize(16);
  doc.text("Grupo Serconfer — Relatório de Vendas", 14, 18);
  doc.setFontSize(10);
  doc.text(`Período: ${report.month ? report.month.split("-").reverse().join("/") : "Todos"}`, 14, 26);
  doc.text(`Vendas totais: ${money(report.sales)} (${report.count} orçamentos)`, 14, 34);
  doc.text(`Em aberto: ${money(report.pending)} (${report.pendingCount} aguardando)`, 14, 41);
  const styles = { fontSize: 9, cellPadding: 2 };
  autoTable(doc, { startY: 48, head: [["Empresa / Unidade", "Orçamentos", "Vendas"]], body: report.companies.map(row => [row.name, row.count, money(row.value)]), theme: "grid", styles });
  // Read the preceding table end without depending on plugin-specific global types.
  const end = (doc as typeof doc & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 70;
  autoTable(doc, { startY: end + 10, head: [["Vendedor", "Vendas", "Valor"]], body: report.sellers.length ? report.sellers.map(row => [row.name, row.count, money(row.value)]) : [["Nenhuma venda no período", "0", money(0)]], theme: "grid", styles });
  doc.save(`serconfer-relatorio-${report.month || "todos"}.pdf`);
}