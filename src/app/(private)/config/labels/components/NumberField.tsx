import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { clamp, round } from "./labelModel";

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  integer?: boolean;
  onCommit: (value: number) => void;
}

/** Só aplica o valor ao sair do campo ou com Enter: digitar "60" passa por "6" */
export function NumberField({
  label,
  value,
  min,
  max,
  step = 0.5,
  integer = false,
  onCommit,
}: Props) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    if (draft === null) return;
    const parsed = Number(draft);
    setDraft(null);
    if (draft === "" || !Number.isFinite(parsed)) return;
    const next = clamp(integer ? Math.round(parsed) : round(parsed), min, max);
    if (next !== value) onCommit(next);
  };

  return (
    <div className="space-y-1">
      <Label htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </Label>
      <Input
        id={id}
        type="number"
        min={min}
        max={max}
        step={integer ? 1 : step}
        value={draft ?? String(value)}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
        }}
      />
    </div>
  );
}
