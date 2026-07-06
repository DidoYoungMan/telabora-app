import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function InputField({ label, unit, value, onChange, type = "number", step = "any", placeholder, min = 0 }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">
        {label} {unit && <span className="text-muted-foreground/60">({unit})</span>}
      </Label>
      <Input
        type={type}
        step={step}
        min={min}
        placeholder={placeholder || "0"}
        value={value || ""}
        onChange={(e) => onChange(type === "number" ? parseFloat(e.target.value) || 0 : e.target.value)}
        className="font-mono text-sm h-10"
      />
    </div>
  );
}