import {
  GenerateLabelParams,
  LabelTemplateParams,
  LabelTemplateResponse,
} from "@/interfaces/label.interface";
import { api } from "./api";

// Cria o link temporário no navegador para forçar o download do arquivo PDF
const downloadPdf = (data: BlobPart, fileName: string) => {
  const blob = new Blob([data], { type: "application/pdf" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();

  // Limpeza
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const GenerateLabel = async (
  params: GenerateLabelParams[],
): Promise<void> => {
  // ⚠️ Adicione responseType: 'blob' para baixar arquivos binários como PDF
  const response = await api.post("/label/download", params, {
    responseType: "blob",
  });
  downloadPdf(response.data, "etiquetas_produtos.pdf");
};

export const GetLabelTemplate = async (): Promise<LabelTemplateResponse> => {
  const response = await api.get<LabelTemplateResponse>("/label/template");
  return response.data;
};

export const SaveLabelTemplate = async (
  params: LabelTemplateParams,
): Promise<void> => {
  await api.put("/label/template", params);
};

/** Apaga o modelo da empresa, que volta ao padrão do sistema */
export const ResetLabelTemplate = async (): Promise<void> => {
  await api.delete("/label/template");
};

/** Baixa uma folha de teste com o modelo em edição, sem salvar */
export const DownloadLabelPreview = async (
  params: LabelTemplateParams,
): Promise<void> => {
  const response = await api.post("/label/preview", params, {
    responseType: "blob",
  });
  downloadPdf(response.data, "etiqueta_teste.pdf");
};
