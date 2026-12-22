import { useMemo, useState } from "react";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import {
  AlertTriangle,
  BellRing,
  Cake,
  Clock,
  Info,
  Receipt,
  RefreshCw,
  Save,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/DashCard";
import {
  WhatsappTemplate,
  WhatsappTrigger,
  WhatsappTriggerOption,
  WhatsappVariableInfo,
} from "@/interfaces/whatsapp-automations.interface";
import {
  useBirthdayPreview,
  useWhatsappAutomationMutations,
  useWhatsappTriggers,
} from "@/hooks/useWhatsappAutomations";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatCurrency } from "@/utils/currencyFormat";

const CUSTOM_TEXT_KEY = "custom_text";
const CUSTOM_TEXT_MAX = 200;
const DEFAULT_SEND_HOUR = 9;
const PLACEHOLDER_RE = /\{\{\s*(\d+)\s*\}\}/g;

const MONTHS = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const TRIGGER_ICONS: Record<WhatsappTrigger, typeof Cake> = {
  birthday: Cake,
  sale_overdue: Receipt,
  due_reminder: BellRing,
};

const TRIGGER_DESCRIPTIONS: Record<WhatsappTrigger, string> = {
  birthday:
    "Envia uma mensagem no dia do aniversário do cliente, no horário escolhido.",
  sale_overdue:
    "Cobra automaticamente o cliente quando uma parcela vence. Por enquanto, configure na aba WhatsApp.",
  due_reminder:
    "Avisa o cliente dias antes do vencimento da parcela. Por enquanto, configure na aba WhatsApp.",
};

/** 422 da conta própria (WABA da empresa sem templates cadastrados) */
const isOwnAccountError = (error: unknown) =>
  isAxiosError<{ error?: string }>(error) &&
  error.response?.status === 422 &&
  (error.response.data?.error ?? "").toLowerCase().includes("conta própria");

const templateUsesCustomText = (tpl?: WhatsappTemplate) =>
  !!tpl &&
  (tpl.variables.includes(CUSTOM_TEXT_KEY) ||
    tpl.header_variable === CUSTOM_TEXT_KEY);

/** Troca cada {{n}} pelo exemplo da chave correspondente */
function fillPlaceholders(
  text: string,
  keyFor: (n: number) => string | null | undefined,
  valueFor: (key: string) => string | undefined,
) {
  return text.replace(PLACEHOLDER_RE, (match, n: string) => {
    const key = keyFor(Number(n));
    if (!key) return match;
    return valueFor(key) ?? match;
  });
}

function buildPreview(
  tpl: WhatsappTemplate,
  variables: WhatsappVariableInfo[],
  customText: string,
) {
  const valueFor = (key: string) => {
    if (key === CUSTOM_TEXT_KEY && customText.trim()) return customText.trim();
    return variables.find((v) => v.key === key)?.example;
  };

  return {
    header: tpl.header_text
      ? fillPlaceholders(tpl.header_text, () => tpl.header_variable, valueFor)
      : null,
    body: fillPlaceholders(
      tpl.body_text,
      (n) => tpl.variables[n - 1],
      valueFor,
    ),
    footer: tpl.footer_text,
  };
}

function formatHour(hour: number) {
  return `${String(hour).padStart(2, "0")}:00`;
}

function EmptyTemplates({ ownAccount }: { ownAccount: boolean }) {
  return (
    <div className="flex gap-3 rounded-lg border border-dashed p-4 text-sm">
      <Info className="h-4 w-4 shrink-0 mt-0.5 text-muted-foreground" />
      {ownAccount ? (
        <p className="text-muted-foreground">
          Sua empresa envia pela <strong>conta própria</strong> do WhatsApp
          (Meta). Para usar este disparo, cadastre e aprove na sua conta um
          template compatível com aniversário.
        </p>
      ) : (
        <p className="text-muted-foreground">
          Ainda não há templates aprovados para este disparo. A ProTrack ainda
          não publicou um modelo de aniversário; assim que ele for aprovado
          pela Meta, ele aparece aqui. Se sua empresa usa conta própria do
          WhatsApp, cadastre o template na sua conta.
        </p>
      )}
    </div>
  );
}

function MessagePreview({
  tpl,
  variables,
  customText,
}: {
  tpl: WhatsappTemplate;
  variables: WhatsappVariableInfo[];
  customText: string;
}) {
  const preview = buildPreview(tpl, variables, customText);
  return (
    <div className="rounded-lg border bg-muted/40 p-4">
      <div className="max-w-md rounded-2xl rounded-tl-sm bg-emerald-500/10 border border-emerald-500/20 p-3 text-sm space-y-2">
        {preview.header && (
          <p className="font-semibold whitespace-pre-line">{preview.header}</p>
        )}
        <p className="whitespace-pre-line">{preview.body}</p>
        {preview.footer && (
          <p className="text-xs text-muted-foreground whitespace-pre-line">
            {preview.footer}
          </p>
        )}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Pré-visualização com dados de exemplo.
      </p>
    </div>
  );
}

function BirthdayMonthPreview() {
  const [month, setMonth] = useState(() => new Date().getMonth() + 1);
  const { data, isLoading, isError, refetch } = useBirthdayPreview(month);

  return (
    <div className="space-y-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label className="flex items-center gap-1.5">
          <Users className="h-4 w-4 text-muted-foreground" />
          Prévia do mês
        </Label>
        <Select value={String(month)} onValueChange={(v) => setMonth(Number(v))}>
          <SelectTrigger className="w-40 h-8" aria-label="Mês da prévia">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MONTHS.map((name, i) => (
              <SelectItem key={name} value={String(i + 1)}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      ) : isError || !data ? (
        <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
          <span>Não foi possível carregar a prévia do mês.</span>
          <Button
            variant="ghost"
            size="sm"
            className="cursor-pointer gap-1"
            onClick={() => refetch()}
          >
            <RefreshCw className="h-3.5 w-3.5" /> Tentar de novo
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-md bg-muted/50 p-3">
            <p className="text-xs text-muted-foreground">Aniversariantes</p>
            <p className="text-xl font-semibold">{data.total_birthdays}</p>
          </div>
          <div className="rounded-md bg-muted/50 p-3">
            <p className="text-xs text-muted-foreground">Vão receber</p>
            <p className="text-xl font-semibold">{data.eligible_birthdays}</p>
          </div>
          <div className="rounded-md bg-muted/50 p-3">
            <p className="text-xs text-muted-foreground">Custo estimado</p>
            <p className="text-xl font-semibold">
              R$ {formatCurrency(data.estimated_cost_cents / 100)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function BirthdayAutomationCard({ option }: { option: WhatsappTriggerOption }) {
  const { automation, templates, variables } = option;
  const { upsert, setActive } = useWhatsappAutomationMutations();

  const [templateId, setTemplateId] = useState(
    () => automation?.template_id ?? templates[0]?.id ?? "",
  );
  const [customText, setCustomText] = useState(
    () => automation?.static_values?.[CUSTOM_TEXT_KEY] ?? "",
  );
  const [sendHour, setSendHour] = useState(
    () => automation?.send_hour ?? DEFAULT_SEND_HOUR,
  );
  // Sem automação salva, o switch só marca o estado que vai no "Salvar"
  const [draftActive, setDraftActive] = useState(true);
  const [ownAccount, setOwnAccount] = useState(() =>
    templates.some((t) => t.company_id !== null),
  );

  const isActive = automation ? automation.is_active : draftActive;
  const selected = templates.find((t) => t.id === templateId);
  const savedTemplateMissing =
    !!automation && !templates.some((t) => t.id === automation.template_id);
  const usesCustomText = templateUsesCustomText(selected);
  const busy = upsert.isPending || setActive.isPending;

  const handleError = (error: unknown, fallback: string) => {
    if (isOwnAccountError(error)) setOwnAccount(true);
    toast.error(getApiErrorMessage(error, fallback));
  };

  const handleToggle = (active: boolean) => {
    if (!automation) {
      setDraftActive(active);
      return;
    }
    setActive.mutate(
      { trigger: option.trigger, active },
      {
        onSuccess: () =>
          toast.success(
            active
              ? "Mensagem de aniversário ativada."
              : "Mensagem de aniversário desativada.",
          ),
        onError: (error) =>
          handleError(error, "Erro ao alterar o disparo de aniversário."),
      },
    );
  };

  const handleSave = () => {
    if (!selected) {
      toast.error("Escolha um template.");
      return;
    }
    if (usesCustomText && !customText.trim()) {
      toast.error("Preencha o texto personalizado usado pelo template.");
      return;
    }
    upsert.mutate(
      {
        trigger: option.trigger,
        params: {
          template_id: selected.id,
          static_values: usesCustomText
            ? { custom_text: customText.trim() }
            : {},
          send_hour: sendHour,
          days_offset: automation?.days_offset ?? 0,
          is_active: isActive,
        },
      },
      {
        onSuccess: () => toast.success("Disparo de aniversário salvo."),
        onError: (error) =>
          handleError(error, "Erro ao salvar o disparo de aniversário."),
      },
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-pink-500/10">
              <Cake className="h-5 w-5 text-pink-600" />
            </div>
            <div>
              <CardTitle>{option.label}</CardTitle>
              <CardDescription>{TRIGGER_DESCRIPTIONS.birthday}</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="birthday-active" className="text-sm">
              {isActive ? "Ativo" : "Inativo"}
            </Label>
            <Switch
              id="birthday-active"
              className="cursor-pointer"
              checked={isActive}
              disabled={busy || (!automation && !templates.length)}
              onCheckedChange={handleToggle}
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex gap-2 rounded-lg border border-blue-500/20 bg-blue-500/5 p-3 text-sm">
          <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-blue-600" />
          <p className="text-muted-foreground">
            Só recebe quem tem <strong>WhatsApp</strong> e{" "}
            <strong>consentimento registrado</strong> no cadastro do cliente
            (&quot;Aceita receber mensagens de WhatsApp&quot;). Isso segue a
            política da Meta e a LGPD.
          </p>
        </div>

        {!templates.length ? (
          <EmptyTemplates ownAccount={ownAccount} />
        ) : (
          <>
            {savedTemplateMissing && (
              <div className="flex gap-2 text-sm text-amber-600">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <p>
                  O template salvo não está mais disponível. Escolha outro e
                  salve para continuar enviando.
                </p>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-[1fr_180px]">
              <div className="space-y-2">
                <Label htmlFor="birthday-template">Template</Label>
                <Select value={templateId} onValueChange={setTemplateId}>
                  <SelectTrigger id="birthday-template" className="w-full">
                    <SelectValue placeholder="Escolha um template" />
                  </SelectTrigger>
                  <SelectContent>
                    {templates.map((tpl) => (
                      <SelectItem key={tpl.id} value={tpl.id}>
                        {tpl.display_name || tpl.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selected?.description && (
                  <p className="text-xs text-muted-foreground">
                    {selected.description}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="birthday-hour"
                  className="flex items-center gap-1.5"
                >
                  <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                  Hora de envio
                </Label>
                <Select
                  value={String(sendHour)}
                  onValueChange={(v) => setSendHour(Number(v))}
                >
                  <SelectTrigger id="birthday-hour" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 24 }, (_, h) => (
                      <SelectItem key={h} value={String(h)}>
                        {formatHour(h)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {usesCustomText && (
              <div className="space-y-2">
                <Label htmlFor="birthday-custom-text">
                  Texto personalizado <span className="text-rose-500">*</span>
                </Label>
                <Textarea
                  id="birthday-custom-text"
                  rows={2}
                  maxLength={CUSTOM_TEXT_MAX}
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Ex.: 10% de desconto em qualquer compra nesta semana"
                />
                <p className="text-xs text-muted-foreground text-right">
                  {customText.length}/{CUSTOM_TEXT_MAX}
                </p>
              </div>
            )}

            {selected && (
              <div className="space-y-2">
                <Label>Pré-visualização</Label>
                <MessagePreview
                  tpl={selected}
                  variables={variables}
                  customText={customText}
                />
              </div>
            )}

            <div className="flex justify-end">
              <Button
                onClick={handleSave}
                disabled={busy || !selected}
                className="gap-1 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                {upsert.isPending ? "Salvando..." : "Salvar"}
              </Button>
            </div>
          </>
        )}

        <Separator />

        <BirthdayMonthPreview />
      </CardContent>
    </Card>
  );
}

function ComingSoonCard({ option }: { option: WhatsappTriggerOption }) {
  const Icon = TRIGGER_ICONS[option.trigger] ?? BellRing;
  return (
    <Card className="opacity-60" aria-disabled>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-muted">
              <Icon className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <CardTitle>{option.label}</CardTitle>
              <CardDescription>
                {TRIGGER_DESCRIPTIONS[option.trigger] ??
                  "Disparo automático em desenvolvimento."}
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Em breve</Badge>
            <Switch checked={false} disabled aria-label="Em breve" />
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}

export const ConfigWhatsAppAutomations = () => {
  const { data, isLoading, isError, error, refetch } = useWhatsappTriggers();

  const options = useMemo(() => data ?? [], [data]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-72" />
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-6">
          <div className="flex gap-2 text-sm">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
            <p>
              {getApiErrorMessage(
                error,
                "Não foi possível carregar os disparos automáticos.",
              )}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="cursor-pointer gap-1"
            onClick={() => refetch()}
          >
            <RefreshCw className="h-3.5 w-3.5" /> Tentar de novo
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {options.map((option) =>
        option.supported && option.trigger === "birthday" ? (
          <BirthdayAutomationCard key={option.trigger} option={option} />
        ) : (
          <ComingSoonCard key={option.trigger} option={option} />
        ),
      )}
    </div>
  );
};
