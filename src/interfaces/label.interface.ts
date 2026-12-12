export interface GenerateLabelParams {
  product_id: string;
  /** Quantidade de etiquetas; omitido imprime uma por peça em estoque */
  quantity?: number;
}

export type LabelElementType =
  | "logo"
  | "name"
  | "description"
  | "price"
  | "color"
  | "size"
  | "barcode"
  | "barcode_number"
  | "company_name"
  | "text";

export type LabelAlign = "left" | "center" | "right";

/** Campo posicionado na etiqueta: medidas em mm, fonte em pt */
export interface LabelElement {
  id: string;
  type: LabelElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  font_size: number;
  bold: boolean;
  uppercase: boolean;
  align: LabelAlign;
  /** Só em campos do tipo "text" */
  text: string;
  /** Só no logo: de 0 a 1; ausente = opaco */
  opacity?: number;
}

/** Folha (ou rolo) e a grade de etiquetas nela, em mm */
export interface LabelPaper {
  page_width: number;
  page_height: number;
  label_width: number;
  label_height: number;
  columns: number;
  rows: number;
  margin_left: number;
  margin_top: number;
  spacing_x: number;
  spacing_y: number;
}

export interface LabelConfig {
  paper: LabelPaper;
  border: boolean;
  /** Em ordem de camada: o primeiro fica no fundo e o último na frente */
  elements: LabelElement[];
}

export interface LabelTemplateParams {
  config: LabelConfig;
  /** Data URL da imagem; vazio = sem logo */
  logo: string;
}

export interface LabelTemplateResponse extends LabelTemplateParams {
  /** true enquanto a empresa não salvou um modelo próprio */
  is_default: boolean;
}
