import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Copy,
  ImageDown,
  MoveHorizontal,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { LabelElement, LabelPaper } from "@/interfaces/label.interface";
import {
  FIELDS,
  MAX_FONT,
  MAX_TEXT_LENGTH,
  MIN_FONT,
  MIN_SIZE,
  fitElement,
  isTextField,
} from "./labelModel";
import { MIN_BARCODE_WIDTH } from "./labelRender";
import { NumberField } from "./NumberField";

interface Props {
  element: LabelElement;
  paper: LabelPaper;
  canDuplicate: boolean;
  onChange: (element: LabelElement) => void;
  onDuplicate: () => void;
  onRemove: () => void;
  /** Só para o logo: ocupa a etiqueta toda, atrás dos campos */
  onUseAsBackground: () => void;
}

const ALIGNS = [
  { value: "left", label: "Alinhar à esquerda", icon: AlignLeft },
  { value: "center", label: "Centralizar", icon: AlignCenter },
  { value: "right", label: "Alinhar à direita", icon: AlignRight },
] as const;

export function ElementPanel({
  element,
  paper,
  canDuplicate,
  onChange,
  onDuplicate,
  onRemove,
  onUseAsBackground,
}: Props) {
  const set = (changes: Partial<LabelElement>) =>
    onChange(fitElement({ ...element, ...changes }, paper));
  const hasText = isTextField(element.type);

  return (
    <div className="space-y-4">
      {element.type === "text" && (
        <div className="space-y-1">
          <Label htmlFor="label-text" className="text-xs text-muted-foreground">
            Texto
          </Label>
          <Input
            id="label-text"
            value={element.text}
            maxLength={MAX_TEXT_LENGTH}
            placeholder="Ex: Troca em até 30 dias"
            onChange={(e) => set({ text: e.target.value })}
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Esquerda (mm)" value={element.x} min={0} max={paper.label_width - element.width} onCommit={(x) => set({ x })} />
        <NumberField label="Topo (mm)" value={element.y} min={0} max={paper.label_height - element.height} onCommit={(y) => set({ y })} />
        <NumberField label="Largura (mm)" value={element.width} min={MIN_SIZE} max={paper.label_width} onCommit={(width) => set({ width })} />
        <NumberField label="Altura (mm)" value={element.height} min={MIN_SIZE} max={paper.label_height} onCommit={(height) => set({ height })} />
        {hasText && (
          <NumberField label="Fonte (pt)" value={element.font_size} min={MIN_FONT} max={MAX_FONT} onCommit={(font_size) => set({ font_size })} />
        )}
        {element.type !== "barcode" && (
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground">Alinhamento</span>
            <div className="flex gap-1">
              {ALIGNS.map(({ value, label, icon: Icon }) => (
                <Button
                  key={value}
                  type="button"
                  size="icon-sm"
                  variant={element.align === value ? "default" : "outline"}
                  aria-label={label}
                  aria-pressed={element.align === value}
                  title={label}
                  onClick={() => set({ align: value })}
                >
                  <Icon />
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>

      {element.type === "logo" && (
        <div className="space-y-3">
          <NumberField
            label="Opacidade (%)"
            value={Math.round((element.opacity || 1) * 100)}
            min={5}
            max={100}
            integer
            onCommit={(percent) => set({ opacity: percent / 100 })}
          />
          <Button type="button" size="sm" variant="outline" onClick={onUseAsBackground}>
            <ImageDown /> Usar como fundo da etiqueta
          </Button>
          <p className="text-xs text-muted-foreground">
            Atrás do código de barras, deixe o logo bem claro e teste com o
            leitor. Impressoras térmicas não imprimem tons claros com fidelidade.
          </p>
        </div>
      )}

      {hasText && (
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Label className="cursor-pointer gap-2">
            <Switch checked={element.bold} onCheckedChange={(bold) => set({ bold })} />
            Negrito
          </Label>
          <Label className="cursor-pointer gap-2">
            <Switch checked={element.uppercase} onCheckedChange={(uppercase) => set({ uppercase })} />
            Maiúsculas
          </Label>
        </div>
      )}

      {element.type === "barcode" && element.width < MIN_BARCODE_WIDTH && (
        <p className="text-xs text-amber-700 dark:text-amber-400">
          Com menos de {MIN_BARCODE_WIDTH} mm de largura, um código de 13
          dígitos pode não ser lido pelo leitor.
        </p>
      )}

      <div className="flex flex-wrap gap-2 border-t pt-4">
        <Button type="button" size="sm" variant="outline" onClick={() => set({ x: 0, width: paper.label_width })}>
          <MoveHorizontal /> Largura total
        </Button>
        <Button type="button" size="sm" variant="outline" disabled={!canDuplicate} onClick={onDuplicate}>
          <Copy /> Duplicar
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="text-destructive hover:text-destructive"
          aria-label={`Remover ${FIELDS[element.type].label}`}
          onClick={onRemove}
        >
          <Trash2 /> Remover
        </Button>
      </div>
    </div>
  );
}
