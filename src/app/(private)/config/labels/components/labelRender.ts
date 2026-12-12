import { LabelElement } from "@/interfaces/label.interface";
import { MIN_FONT } from "./labelModel";

// Mesmas contas do gerador de PDF da API (internal/pkg/generator/pdf.go), para
// a prévia quebrar e cortar o texto no mesmo ponto que a impressão.
const MM_PER_PT = 25.4 / 72;
const LINE_HEIGHT = 1.15;
export const BARCODE_QUIET_ZONE = 10;
export const LABEL_FONT = "Arial, Helvetica, 'Liberation Sans', sans-serif";

// Code 128 de "7891234567895", o código de exemplo da folha de teste
export const SAMPLE_BARS =
  "110100111001100001010011110110110111011011101011101100010000101100110110111101011110111011011100100100111100101100011101011";

/** Abaixo disso (mm por módulo) muitos leitores não conseguem ler as barras */
const MIN_MODULE = 0.19;
export const MIN_BARCODE_WIDTH = Math.ceil(
  MIN_MODULE * (SAMPLE_BARS.length + 2 * BARCODE_QUIET_ZONE),
);

/** Mesmo produto de exemplo da folha de teste da API */
export const sampleValue = (element: LabelElement, companyName: string) => {
  const value = {
    name: "Camiseta Básica Algodão",
    description: "Malha 100% algodão, gola redonda",
    price: "R$ 89,90",
    color: "Azul",
    size: "M",
    barcode_number: "7891234567895",
    company_name: companyName,
    text: element.text,
    logo: "",
    barcode: "",
  }[element.type]
    .split(/\s+/)
    .filter(Boolean)
    .join(" ");
  return element.uppercase ? value.toUpperCase() : value;
};

let context: CanvasRenderingContext2D | null = null;

/** Largura do texto em mm */
const measureText = (text: string, fontSize: number, bold: boolean) => {
  context ??= document.createElement("canvas").getContext("2d");
  if (!context) return 0;
  context.font = `${bold ? 700 : 400} 100px ${LABEL_FONT}`;
  return (context.measureText(text).width / 100) * fontSize * MM_PER_PT;
};

type Measure = (text: string) => number;

const ellipsize = (text: string, width: number, measure: Measure) => {
  if (measure(text) <= width) return text;
  const chars = Array.from(text);
  while (chars.length) {
    chars.pop();
    const cut = `${chars.join("").trimEnd()}...`;
    if (measure(cut) <= width) return cut;
  }
  return "";
};

const wrapText = (
  text: string,
  width: number,
  maxLines: number,
  measure: Measure,
) => {
  let lines: string[] = [];
  let current = "";
  for (const word of text.split(" ")) {
    const candidate = current ? `${current} ${word}` : word;
    if (!current || measure(candidate) <= width) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  lines.push(current);
  if (lines.length > maxLines) {
    lines = [
      ...lines.slice(0, maxLines - 1),
      lines.slice(maxLines - 1).join(" "),
    ];
  }
  return lines.map((line) => ellipsize(line, width, measure));
};

/** Linhas do campo com a posição da base de cada uma (mm, dentro da etiqueta) */
export const layoutText = (element: LabelElement, value: string) => {
  let fontSize = element.font_size;
  let lines = [value];

  if (["price", "barcode_number", "size"].includes(element.type)) {
    // Preço e código nunca são cortados: a fonte diminui até caber
    const width = measureText(value, fontSize, element.bold);
    if (width > element.width) {
      fontSize = Math.max(MIN_FONT, (fontSize * element.width) / width);
    }
  } else {
    const maxLines = Math.max(
      1,
      Math.floor((element.height + 0.05) / (fontSize * MM_PER_PT * LINE_HEIGHT)),
    );
    lines = wrapText(value, element.width, maxLines, (text) =>
      measureText(text, fontSize, element.bold),
    );
  }

  const fontMm = fontSize * MM_PER_PT;
  const lineHeight = fontMm * LINE_HEIGHT;
  const top = element.y + (element.height - lineHeight * lines.length) / 2;
  return {
    fontMm,
    lines: lines.map((text, index) => ({
      text,
      baseline: top + (index + 0.5) * lineHeight + 0.3 * fontMm,
    })),
  };
};
