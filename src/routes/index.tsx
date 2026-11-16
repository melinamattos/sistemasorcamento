import { createFileRoute } from "@tanstack/react-router";
import { ClientOnly } from "@tanstack/react-router";
import SerconferApp from "@/components/serconfer/SerconferApp";

export const Route = createFileRoute("/")({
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
  component: () => (
    <ClientOnly fallback={null}>
      <SerconferApp />
    </ClientOnly>
  ),
});
