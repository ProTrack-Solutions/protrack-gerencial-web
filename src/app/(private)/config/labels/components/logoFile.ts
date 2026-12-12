// Lados máximos tentados: 600 px dá uma impressão nítida numa etiqueta, e 400 px
// garante que até uma foto fique abaixo de 1 MB, o limite da API.
const MAX_SIDES = [600, 400];
const MAX_DATA_URL = 1_300_000;

const loadImage = (url: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Não foi possível abrir a imagem."));
    image.src = url;
  });

/** Reduz a imagem escolhida e devolve um PNG em data URL */
export const readLogoFile = async (file: File): Promise<string> => {
  if (!file.type.startsWith("image/")) {
    throw new Error("Escolha um arquivo de imagem.");
  }
  const url = URL.createObjectURL(file);
  try {
    const image = await loadImage(url);
    if (!image.naturalWidth || !image.naturalHeight) {
      throw new Error("Não foi possível abrir a imagem.");
    }
    for (const side of MAX_SIDES) {
      const scale = Math.min(
        1,
        side / Math.max(image.naturalWidth, image.naturalHeight),
      );
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      canvas
        .getContext("2d")
        ?.drawImage(image, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/png");
      if (dataUrl.length <= MAX_DATA_URL) return dataUrl;
    }
    throw new Error("A imagem é muito pesada. Tente uma menor.");
  } finally {
    URL.revokeObjectURL(url);
  }
};
