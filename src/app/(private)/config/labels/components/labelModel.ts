import {
  LabelConfig,
  LabelElement,
  LabelElementType,
  LabelPaper,
} from "@/interfaces/label.interface";

/** Limites iguais aos da API (label/domain/label_template.go) */
export const MAX_ELEMENTS = 30;
export const MAX_TEXT_LENGTH = 120;
export const MIN_FONT = 3;
export const MAX_FONT = 72;
export const MIN_SIZE = 1;

export const round = (value: number) => Math.round(value * 100) / 100;
export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max));

interface FieldInfo {
  label: string;
  hint: string;
  /** Tamanho inicial ao adicionar o campo */
  width: number;
  height: number;
  font_size: number;
}

export const FIELDS: Record<LabelElementType, FieldInfo> = {
  logo: { label: "Logo", hint: "Imagem da sua loja", width: 14, height: 7, font_size: 0 },
  name: { label: "Nome do produto", hint: "Nome ou modelo", width: 34, height: 2.8, font_size: 7 },
  price: { label: "Preço", hint: "Preço de venda", width: 20, height: 3.6, font_size: 9 },
  color: { label: "Cor", hint: "Cor da variação", width: 14, height: 2.5, font_size: 6 },
  size: { label: "Tamanho", hint: "Tamanho da peça", width: 8, height: 3.6, font_size: 9 },
  description: { label: "Descrição", hint: "Descrição do cadastro", width: 34, height: 2.5, font_size: 5 },
  barcode: { label: "Código de barras", hint: "Barras para o leitor", width: 34, height: 6.5, font_size: 0 },
  barcode_number: { label: "Número do código", hint: "Código em números", width: 34, height: 2.4, font_size: 5.5 },
  company_name: { label: "Nome da loja", hint: "Nome fantasia", width: 34, height: 2.8, font_size: 6.5 },
  text: { label: "Texto livre", hint: "O que você quiser", width: 20, height: 2.5, font_size: 5.5 },
};

export const FIELD_ORDER = Object.keys(FIELDS) as LabelElementType[];

export const isTextField = (type: LabelElementType) =>
  type !== "logo" && type !== "barcode";

export interface PaperPreset {
  id: string;
  label: string;
  paper: LabelPaper;
}

const sheet = (
  page: [number, number],
  label: [number, number],
  grid: [number, number],
  margin: [number, number],
  spacing: [number, number],
): LabelPaper => ({
  page_width: page[0],
  page_height: page[1],
  label_width: label[0],
  label_height: label[1],
  columns: grid[0],
  rows: grid[1],
  margin_left: margin[0],
  margin_top: margin[1],
  spacing_x: spacing[0],
  spacing_y: spacing[1],
});

const A4: [number, number] = [210, 297];

export const PAPER_PRESETS: PaperPreset[] = [
  { id: "a4-65", label: "A4 · 65 etiquetas de 38,1 × 21,2 mm", paper: sheet(A4, [38.1, 21.2], [5, 13], [4.75, 10.7], [2.5, 0]) },
  { id: "a4-33", label: "A4 · 33 etiquetas de 63,5 × 25,4 mm", paper: sheet(A4, [63.5, 25.4], [3, 11], [7.2, 8.8], [2.54, 0]) },
  { id: "a4-21", label: "A4 · 21 etiquetas de 63,5 × 38,1 mm", paper: sheet(A4, [63.5, 38.1], [3, 7], [7.2, 15.15], [2.54, 0]) },
  { id: "letter-30", label: "Carta · 30 etiquetas de 66,7 × 25,4 mm", paper: sheet([215.9, 279.4], [66.7, 25.4], [3, 10], [4.8, 12.7], [3.1, 0]) },
  { id: "roll-60x40", label: "Rolo térmico · 60 × 40 mm", paper: sheet([60, 40], [60, 40], [1, 1], [0, 0], [0, 0]) },
  { id: "roll-50x30", label: "Rolo térmico · 50 × 30 mm", paper: sheet([50, 30], [50, 30], [1, 1], [0, 0], [0, 0]) },
  { id: "roll-100x50", label: "Rolo térmico · 100 × 50 mm", paper: sheet([100, 50], [100, 50], [1, 1], [0, 0], [0, 0]) },
  { id: "roll-40x25-2", label: "Rolo térmico · 2 colunas de 40 × 25 mm", paper: sheet([84, 25], [40, 25], [2, 1], [1, 0], [2, 0]) },
  { id: "roll-33x22-3", label: "Rolo térmico · 3 colunas de 33 × 22 mm", paper: sheet([105, 22], [33, 22], [3, 1], [1, 0], [2, 0]) },
];

export const findPreset = (paper: LabelPaper) =>
  PAPER_PRESETS.find((preset) =>
    (Object.keys(preset.paper) as (keyof LabelPaper)[]).every(
      (key) => preset.paper[key] === paper[key],
    ),
  );

/** Mantém o campo inteiro dentro da etiqueta */
export const fitElement = (
  element: LabelElement,
  paper: LabelPaper,
): LabelElement => {
  const width = round(clamp(element.width, MIN_SIZE, paper.label_width));
  const height = round(clamp(element.height, MIN_SIZE, paper.label_height));
  return {
    ...element,
    width,
    height,
    x: round(clamp(element.x, 0, paper.label_width - width)),
    y: round(clamp(element.y, 0, paper.label_height - height)),
  };
};

/** Troca o papel redimensionando os campos junto com a etiqueta */
export const changePaper = (
  config: LabelConfig,
  paper: LabelPaper,
): LabelConfig => {
  const scaleX = paper.label_width / config.paper.label_width;
  const scaleY = paper.label_height / config.paper.label_height;
  if (scaleX === 1 && scaleY === 1) return { ...config, paper };

  const fontScale = Math.min(scaleX, scaleY);
  return {
    ...config,
    paper,
    elements: config.elements.map((element) =>
      fitElement(
        {
          ...element,
          x: element.x * scaleX,
          y: element.y * scaleY,
          width: element.width * scaleX,
          height: element.height * scaleY,
          font_size: isTextField(element.type)
            ? clamp(Math.round(element.font_size * fontScale * 2) / 2, MIN_FONT, MAX_FONT)
            : element.font_size,
        },
        paper,
      ),
    ),
  };
};

/** Motivo de o papel não ser aceito; null quando está tudo certo */
export const paperError = (paper: LabelPaper): string | null => {
  const usedWidth =
    paper.margin_left +
    paper.columns * paper.label_width +
    (paper.columns - 1) * paper.spacing_x;
  const usedHeight =
    paper.margin_top +
    paper.rows * paper.label_height +
    (paper.rows - 1) * paper.spacing_y;

  if (usedWidth > paper.page_width + 0.05) {
    return `As colunas ocupam ${formatMm(usedWidth)} mm, mais que a largura do papel (${formatMm(paper.page_width)} mm).`;
  }
  if (usedHeight > paper.page_height + 0.05) {
    return `As linhas ocupam ${formatMm(usedHeight)} mm, mais que a altura do papel (${formatMm(paper.page_height)} mm).`;
  }
  return null;
};

export const formatMm = (value: number) =>
  value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });

/** Opacidade inicial do logo de fundo: aparece sem atrapalhar a leitura */
const BACKGROUND_OPACITY = 0.2;

/** Move o campo uma ou mais camadas; positivo leva para a frente */
export const moveLayer = (
  elements: LabelElement[],
  id: string,
  offset: number,
): LabelElement[] => {
  const from = elements.findIndex((e) => e.id === id);
  const to = clamp(from + offset, 0, elements.length - 1);
  if (from < 0 || from === to) return elements;
  const next = elements.filter((e) => e.id !== id);
  next.splice(to, 0, elements[from]);
  return next;
};

/** Logo ocupando a etiqueta inteira, translúcido e atrás de todos os campos */
export const toBackground = (
  config: LabelConfig,
  id: string,
): LabelConfig => ({
  ...config,
  elements: moveLayer(config.elements, id, -config.elements.length).map((e) =>
    e.id === id
      ? {
          ...e,
          x: 0,
          y: 0,
          width: config.paper.label_width,
          height: config.paper.label_height,
          align: "center",
          opacity: BACKGROUND_OPACITY,
        }
      : e,
  ),
});

export const createElement = (
  type: LabelElementType,
  paper: LabelPaper,
): LabelElement => {
  const field = FIELDS[type];
  return fitElement(
    {
      id: `${type}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      type,
      x: (paper.label_width - Math.min(field.width, paper.label_width)) / 2,
      y: (paper.label_height - field.height) / 2,
      width: field.width,
      height: field.height,
      font_size: field.font_size,
      bold: type === "price" || type === "name",
      uppercase: false,
      align: "center",
      text: type === "text" ? "Seu texto" : "",
    },
    paper,
  );
};
