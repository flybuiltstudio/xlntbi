import { Link } from "@tanstack/react-router";
import { ArrowRight, ChartNoAxesCombined } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DashboardPromo({ lang }: { lang: "hu" | "en" }) {
  const en = lang === "en";
  return (
    <section className="border-y border-border bg-accent/50">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5 px-4 py-7">
        <div className="flex min-w-0 items-center gap-4">
          <ChartNoAxesCombined className="h-10 w-10 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <h2 className="text-xl font-bold text-foreground">
              {en ? "Dashboard generator" : "Dashboard generátor"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {en ? "Excel → interactive report" : "Excel → interaktív riport"}
            </p>
          </div>
        </div>
        <Button asChild>
          <Link
            to={en ? "/en/calculators/dashboard-generator" : "/kalkulatorok/dashboard-generator"}
          >
            {en ? "Open generator" : "Generátor megnyitása"}
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}
