import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Commerce Pro — Plataforma de Aulas" },
      { name: "description", content: "Commerce Pro: 10 módulos e 38 aulas, com progresso, tarefas e jornada do aluno." },
      { property: "og:title", content: "Commerce Pro — Plataforma de Aulas" },
      { property: "og:description", content: "Commerce Pro: 10 módulos e 38 aulas, com progresso, tarefas e jornada do aluno." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <iframe
      src="/commerce-pro.html"
      title="Commerce Pro"
      className="fixed inset-0 h-full w-full border-0"
      allow="autoplay; fullscreen; encrypted-media"
    />
  );
}
