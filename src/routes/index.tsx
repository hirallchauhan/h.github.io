import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Hiral Chauhan — Data Analyst & AI Enthusiast" },
      { name: "description", content: "Portfolio of Hiral Chauhan — Data Analyst, Power BI Developer, and AI & Machine Learning Enthusiast." },
      { property: "og:title", content: "Hiral Chauhan — Portfolio" },
      { property: "og:description", content: "Transforming Data into Insights, and Insights into Intelligent Solutions." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <iframe
      src="/portfolio/index.html"
      title="Hiral Chauhan Portfolio"
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", border: 0 }}
    />
  );
}
