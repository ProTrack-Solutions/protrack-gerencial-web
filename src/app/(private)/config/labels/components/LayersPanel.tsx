import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LabelElement } from "@/interfaces/label.interface";
import { FIELDS, moveLayer } from "./labelModel";

interface Props {
  elements: LabelElement[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onChange: (elements: LabelElement[]) => void;
}

/** Lista as camadas da frente para o fundo, como em editores de imagem */
export function LayersPanel({ elements, selectedId, onSelect, onChange }: Props) {
  const layers = [...elements].reverse();

  return (
    <ol className="space-y-1">
      {layers.map((element, index) => {
        const name =
          element.type === "text" && element.text
            ? `Texto: “${element.text}”`
            : FIELDS[element.type].label;
        const active = element.id === selectedId;
        return (
          <li
            key={element.id}
            className={`flex items-center gap-1 rounded-md border pr-1 ${
              active ? "border-primary bg-primary/10" : ""
            }`}
          >
            <button
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(element.id)}
              className="min-w-0 flex-1 cursor-pointer truncate rounded-md px-2 py-1.5 text-left text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {name}
            </button>
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              disabled={index === 0}
              aria-label={`Trazer ${name} para a frente`}
              title="Trazer para a frente"
              onClick={() => onChange(moveLayer(elements, element.id, 1))}
            >
              <ChevronUp />
            </Button>
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              disabled={index === layers.length - 1}
              aria-label={`Enviar ${name} para trás`}
              title="Enviar para trás"
              onClick={() => onChange(moveLayer(elements, element.id, -1))}
            >
              <ChevronDown />
            </Button>
          </li>
        );
      })}
    </ol>
  );
}
