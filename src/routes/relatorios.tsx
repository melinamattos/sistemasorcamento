import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import SerconferApp from "@/components/serconfer/SerconferApp";

export const Route = createFileRoute("/relatorios")({
  head: () => ({ meta: [
    { title: "Relatórios — Grupo Serconfer" },
    { name: "description", content: "Orçamentos por unidade, vendedor e comissões do Grupo Serconfer." },
    { property: "og:title", content: "Relatórios — Grupo Serconfer" },
    { property: "og:description", content: "Totais de orçamentos e comissões por período do Grupo Serconfer." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <ClientOnly fallback={null}><SerconferApp initialTab="relatorios" /></ClientOnly>,
});