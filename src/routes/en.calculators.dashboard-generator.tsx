import { createFileRoute } from "@tanstack/react-router";
import { DashboardGenerator } from "@/components/dashboard/DashboardGenerator";
import { buildHead } from "@/lib/i18n/head";
export const Route = createFileRoute("/en/calculators/dashboard-generator")({
  head: () =>
    buildHead({
      huPath: "/kalkulatorok/dashboard-generator",
      lang: "en",
      title: "Dashboard generator – Excel to interactive reports | XLNT BI",
      description:
        "Create interactive reports, balance sheets, income statements and cash-flow reconciliations from Excel, CSV and AuditXML, with monthly views, local processing and standalone HTML export.",
    }),
  component: () => <DashboardGenerator lang="en" />,
});
