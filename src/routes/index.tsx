import { createFileRoute } from "@tanstack/react-router";
import { ClientOnly } from "@tanstack/react-router";
import SerconferApp from "@/components/serconfer/SerconferApp";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { tab?: string } => typeof search['tab'] === "string" ? { tab: search['tab'] } : {},
  head: () => ({
    meta: [
      { title: "Grupo Serconfer — Gestão de Propostas" },
      { name: "description", content: "Sistema de orçamentos, agenda, clientes e produtos do Grupo Serconfer." },
      { property: "og:title", content: "Grupo Serconfer — Gestão de Propostas" },
      { property: "og:description", content: "Sistema de orçamentos, agenda, clientes e produtos do Grupo Serconfer." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: IndexPage,
});

function IndexPage() {
  const { tab } = Route.useSearch();
  return <ClientOnly fallback={null}><SerconferApp initialTab={tab || "dashboard"} /></ClientOnly>;
}
