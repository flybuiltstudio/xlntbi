import { createFileRoute } from "@tanstack/react-router";
import { DashboardGenerator } from "@/components/dashboard/DashboardGenerator";
import { buildHead } from "@/lib/i18n/head";
export const Route = createFileRoute("/kalkulatorok/dashboard-generator")({
  head: () =>
    buildHead({
      huPath: "/kalkulatorok/dashboard-generator",
      lang: "hu",
      title: "Dashboard generátor – Excelből interaktív riport | XLNT BI",
      description:
        "Excel- és CSV-adatokból készülő interaktív riport, helyi feldolgozással és önálló HTML-exporttal.",
    }),
  component: () => <DashboardGenerator lang="hu" />,
});
