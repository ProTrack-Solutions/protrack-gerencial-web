import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LabelConfig, LabelPaper } from "@/interfaces/label.interface";
import { PAPER_PRESETS, changePaper, findPreset, paperError } from "./labelModel";
import { NumberField } from "./NumberField";

interface Props {
  config: LabelConfig;
  onChange: (config: LabelConfig) => void;
}

const CUSTOM = "custom";

const FIELDS: {
  key: keyof LabelPaper;
  label: string;
  min: number;
  max: number;
  integer?: boolean;
}[] = [
  { key: "page_width", label: "Largura do papel (mm)", min: 10, max: 420 },
  { key: "page_height", label: "Altura do papel (mm)", min: 10, max: 420 },
  { key: "label_width", label: "Largura da etiqueta (mm)", min: 10, max: 420 },
  { key: "label_height", label: "Altura da etiqueta (mm)", min: 5, max: 420 },
  { key: "columns", label: "Colunas", min: 1, max: 20, integer: true },
  { key: "rows", label: "Linhas", min: 1, max: 50, integer: true },
  { key: "margin_left", label: "Margem esquerda (mm)", min: 0, max: 200 },
  { key: "margin_top", label: "Margem superior (mm)", min: 0, max: 200 },
  { key: "spacing_x", label: "Espaço entre colunas (mm)", min: 0, max: 100 },
  { key: "spacing_y", label: "Espaço entre linhas (mm)", min: 0, max: 100 },
];

export function PaperPanel({ config, onChange }: Props) {
  const { paper, border } = config;
  const preset = findPreset(paper);
  const [customOpen, setCustomOpen] = useState(false);
  const custom = customOpen || !preset;
  const error = paperError(paper);

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_auto]">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="paper-preset">Papel</Label>
          <Select
            value={custom ? CUSTOM : preset.id}
            onValueChange={(id) => {
              const next = PAPER_PRESETS.find((p) => p.id === id);
              setCustomOpen(!next);
              if (next) onChange(changePaper(config, next.paper));
            }}
          >
            <SelectTrigger id="paper-preset" className="w-full max-w-md">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAPER_PRESETS.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.label}
                </SelectItem>
              ))}
              <SelectItem value={CUSTOM}>Medidas personalizadas</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {custom && (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {FIELDS.map(({ key, ...field }) => (
              <NumberField
                key={key}
                {...field}
                value={paper[key]}
                onCommit={(value) =>
                  onChange(changePaper(config, { ...paper, [key]: value }))
                }
              />
            ))}
          </div>
        )}

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <Label className="cursor-pointer gap-2">
          <Switch
            checked={border}
            onCheckedChange={(checked) => onChange({ ...config, border: checked })}
          />
          Imprimir uma linha em volta da etiqueta
        </Label>
      </div>

      <SheetPreview paper={paper} />
    </div>
  );
}

/** Miniatura da folha com a posição de cada etiqueta */
function SheetPreview({ paper }: { paper: LabelPaper }) {
  const total = paper.columns * paper.rows;
  return (
    <figure className="w-40 space-y-2 text-center">
      <svg
        viewBox={`0 0 ${paper.page_width} ${paper.page_height}`}
        className="mx-auto max-h-48 w-full"
        aria-hidden
      >
        <rect width={paper.page_width} height={paper.page_height} fill="#ffffff" stroke="#94a3b8" vectorEffect="non-scaling-stroke" />
        {Array.from({ length: total }, (_, i) => (
          <rect
            key={i}
            x={paper.margin_left + (i % paper.columns) * (paper.label_width + paper.spacing_x)}
            y={paper.margin_top + Math.floor(i / paper.columns) * (paper.label_height + paper.spacing_y)}
            width={paper.label_width}
            height={paper.label_height}
            fill="#dbeafe"
            stroke="#60a5fa"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <figcaption className="text-xs text-muted-foreground">
        {total} {total === 1 ? "etiqueta" : "etiquetas"} por página
      </figcaption>
    </figure>
  );
}
