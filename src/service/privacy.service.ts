import { api } from "./api";

/** Baixa a cópia dos dados pessoais do usuário logado (LGPD art. 18). */
export const DownloadMyData = async (): Promise<void> => {
  const response = await api.get<Blob>("/me/data-export", {
    responseType: "blob",
  });
  const url = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = `meus-dados-protrack-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
