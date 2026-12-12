import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { FileDown, ImagePlus, Loader2, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useCompany } from "@/hooks/useCompany";
import { LABEL_TEMPLATE_KEY } from "@/hooks/useLabelTemplate";
import {
  LabelConfig,
  LabelElement,
  LabelElementType,
  LabelTemplateParams,
  LabelTemplateResponse,
} from "@/interfaces/label.interface";
import {
  DownloadLabelPreview,
  GetLabelTemplate,
  ResetLabelTemplate,
  SaveLabelTemplate,
} from "@/service/label.service";
import { getApiErrorMessage } from "@/utils/apiError";
import { ElementPanel } from "./ElementPanel";
import { LabelCanvas } from "./LabelCanvas";
import { LayersPanel } from "./LayersPanel";
import {
  FIELDS,
  FIELD_ORDER,
  MAX_ELEMENTS,
  createElement,
  fitElement,
  formatMm,
  paperError,
  toBackground,
} from "./labelModel";
import { readLogoFile } from "./logoFile";
import { PaperPanel } from "./PaperPanel";

export function LabelEditor({ initial }: { initial: LabelTemplateResponse }) {
  const queryClient = useQueryClient();
  const { company } = useCompany();
  const companyName = company?.trade_name || company?.name || "Nome da loja";

  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState<LabelTemplateParams>({
    config: initial.config,
    logo: initial.logo,
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busy, setBusy] = useState<"save" | "preview" | "reset" | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const { config, logo } = draft;
  const selected = config.elements.find((e) => e.id === selectedId);
  const dirty =
    logo !== saved.logo ||
    JSON.stringify(config) !== JSON.stringify(saved.config);
  const full = config.elements.length >= MAX_ELEMENTS;
  const invalid = !config.elements.length || !!paperError(config.paper);

  // Avisa antes de fechar a aba com o modelo pela metade
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const setConfig = (next: LabelConfig) =>
    setDraft((d) => ({ ...d, config: next }));

  const updateElement = (element: LabelElement) =>
    setDraft((d) => ({
      ...d,
      config: {
        ...d.config,
        elements: d.config.elements.map((e) =>
          e.id === element.id ? element : e,
        ),
      },
    }));

  const addElement = (element: LabelElement) => {
    setConfig({ ...config, elements: [...config.elements, element] });
    setSelectedId(element.id);
  };

  const removeElement = (id: string) => {
    setConfig({
      ...config,
      elements: config.elements.filter((e) => e.id !== id),
    });
    setSelectedId(null);
  };

  const handleAdd = (type: LabelElementType) => {
    if (type === "logo" && !logo) {
      fileRef.current?.click();
      return;
    }
    addElement(createElement(type, config.paper));
  };

  const handleLogoFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const nextLogo = await readLogoFile(file);
      const element = createElement("logo", config.paper);
      setDraft((d) => {
        const { elements } = d.config;
        const add =
          elements.length < MAX_ELEMENTS &&
          !elements.some((e) => e.type === "logo");
        return {
          logo: nextLogo,
          config: add
            ? { ...d.config, elements: [...elements, element] }
            : d.config,
        };
      });
      setSelectedId(
        config.elements.find((e) => e.type === "logo")?.id ?? element.id,
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao abrir a imagem.",
      );
    }
  };

  const removeLogo = () => {
    setDraft({
      logo: "",
      config: {
        ...config,
        elements: config.elements.filter((e) => e.type !== "logo"),
      },
    });
    setSelectedId(null);
  };

  const handleSave = async () => {
    setBusy("save");
    try {
      await SaveLabelTemplate(draft);
      const next = { ...draft, is_default: false };
      setSaved(next);
      queryClient.setQueryData(LABEL_TEMPLATE_KEY, next);
      toast.success("Etiqueta salva. As próximas impressões já saem assim.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Erro ao salvar a etiqueta."));
    } finally {
      setBusy(null);
    }
  };

  const handlePreview = async () => {
    setBusy("preview");
    try {
      await DownloadLabelPreview(draft);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Erro ao gerar a folha de teste."));
    } finally {
      setBusy(null);
    }
  };

  const handleReset = async () => {
    setBusy("reset");
    try {
      await ResetLabelTemplate();
      const next = await GetLabelTemplate();
      queryClient.setQueryData(LABEL_TEMPLATE_KEY, next);
      setSaved(next);
      setDraft({ config: next.config, logo: next.logo });
      setSelectedId(null);
      toast.success("Etiqueta padrão restaurada.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Erro ao restaurar a etiqueta."));
    } finally {
      setBusy(null);
    }
  };

  const discard = () => {
    setDraft({ config: saved.config, logo: saved.logo });
    setSelectedId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" onClick={handleSave} disabled={!dirty || invalid || !!busy}>
          {busy === "save" ? <Loader2 className="animate-spin" /> : <Save />}
          Salvar etiqueta
        </Button>
        <Button type="button" variant="outline" onClick={handlePreview} disabled={invalid || !!busy}>
          {busy === "preview" ? <Loader2 className="animate-spin" /> : <FileDown />}
          Baixar folha de teste
        </Button>
        {!saved.is_default && (
          <Button type="button" variant="ghost" onClick={() => setConfirmReset(true)} disabled={!!busy}>
            <RotateCcw /> Restaurar padrão
          </Button>
        )}
        {dirty && (
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            Alterações não salvas
            <Button type="button" size="sm" variant="link" onClick={discard} disabled={!!busy}>
              Descartar
            </Button>
          </span>
        )}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Card>
          <CardHeader>
            <CardTitle>Sua etiqueta</CardTitle>
            <CardDescription>
              Arraste os campos para mover e puxe os cantos para mudar o
              tamanho. Os dados são de um produto de exemplo.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-lg bg-muted p-6">
              <LabelCanvas
                config={config}
                logo={logo}
                companyName={companyName}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onChange={updateElement}
                onRemove={removeElement}
              />
            </div>
            <p className="text-center text-xs text-muted-foreground">
              {formatMm(config.paper.label_width)} ×{" "}
              {formatMm(config.paper.label_height)} mm · o tracejado não é
              impresso
            </p>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>
                {selected ? FIELDS[selected.type].label : "Campo selecionado"}
              </CardTitle>
              {!selected && (
                <CardDescription>
                  Clique em um campo da etiqueta para ajustar fonte, posição e
                  tamanho.
                </CardDescription>
              )}
            </CardHeader>
            {selected && (
              <CardContent>
                <ElementPanel
                  key={selected.id}
                  element={selected}
                  paper={config.paper}
                  canDuplicate={!full}
                  onChange={updateElement}
                  onDuplicate={() =>
                    addElement(
                      fitElement(
                        {
                          ...selected,
                          id: createElement(selected.type, config.paper).id,
                          x: selected.x + 1,
                          y: selected.y + 1,
                        },
                        config.paper,
                      ),
                    )
                  }
                  onRemove={() => removeElement(selected.id)}
                  onUseAsBackground={() =>
                    setConfig(toBackground(config, selected.id))
                  }
                />
              </CardContent>
            )}
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Camadas</CardTitle>
              <CardDescription>
                O primeiro da lista fica na frente; o último, no fundo.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LayersPanel
                elements={config.elements}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onChange={(elements) => setConfig({ ...config, elements })}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Adicionar informação</CardTitle>
              {full && (
                <CardDescription>
                  Limite de {MAX_ELEMENTS} campos atingido.
                </CardDescription>
              )}
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2">
              {FIELD_ORDER.map((type) => (
                <button
                  key={type}
                  type="button"
                  disabled={full}
                  onClick={() => handleAdd(type)}
                  className="flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-left transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>
                    <span className="block text-sm font-medium">
                      {FIELDS[type].label}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {FIELDS[type].hint}
                    </span>
                  </span>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Logo</CardTitle>
          <CardDescription>
            PNG, JPG, WebP ou SVG. Em impressora térmica, prefira um logo em
            preto e branco.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-4">
          {logo && (
            // eslint-disable-next-line @next/next/no-img-element -- data URL local, sem otimização
            <img
              src={logo}
              alt="Logo da etiqueta"
              className="h-16 max-w-40 rounded-md border bg-white object-contain p-1"
            />
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className="hidden"
            aria-label="Arquivo do logo"
            onChange={handleLogoFile}
          />
          <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>
            <ImagePlus /> {logo ? "Trocar logo" : "Enviar logo"}
          </Button>
          {logo && (
            <Button type="button" variant="ghost" onClick={removeLogo}>
              <Trash2 /> Remover logo
            </Button>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Papel e tamanho</CardTitle>
          <CardDescription>
            Escolha a folha ou o rolo que você usa. Ao trocar o tamanho, os
            campos se ajustam à nova etiqueta.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PaperPanel config={config} onChange={setConfig} />
        </CardContent>
      </Card>

      <AlertDialog open={confirmReset} onOpenChange={setConfirmReset}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restaurar a etiqueta padrão?</AlertDialogTitle>
            <AlertDialogDescription>
              O modelo e o logo que você salvou serão apagados. Não dá para
              desfazer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer">Cancelar</AlertDialogCancel>
            <AlertDialogAction className="cursor-pointer" onClick={handleReset}>
              Restaurar padrão
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
