import { cn } from "@/lib/utils";

export default function ResultCard({ label, value, unit, highlight }) {
  return (
    <div className={cn(
      "rounded-lg border p-4 transition-all",
      highlight
        ? "bg-accent/10 border-accent/30"
        : "bg-card border-border"
    )}>
      <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-1">{label}</p>
      <div className="flex items-baseline gap-1.5">
        <span className={cn(
          "text-2xl font-bold font-mono tracking-tight",
          highlight ? "text-accent" : "text-foreground"
        )}>
          {typeof value === 'number' ? value.toLocaleString('fr-FR') : value}
        </span>
        {unit && <span className="text-sm text-muted-foreground font-medium">{unit}</span>}
      </div>
    </div>
  );
}