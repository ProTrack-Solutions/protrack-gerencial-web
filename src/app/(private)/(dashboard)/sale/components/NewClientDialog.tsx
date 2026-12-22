"use client";

import { useState } from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { AlertTriangle, CalendarIcon, Loader2, UserPlus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CreateClient } from "@/service/clients.service";
import { useCustomersChanged } from "@/hooks/useCustomerProfile";
import {
  Client,
  ClienteFormData,
  initialData,
} from "@/interfaces/client.interface";
import { getApiErrorMessage } from "@/utils/apiError";
import { maskField, onlyDigits, toApiPayload } from "@/utils/normalize";

type QuickClientField = "full_name" | "cpf" | "email" | "whatsapp";

interface NewClientDialogProps {
  open: boolean;
  /** Texto buscado no select: vira CPF se for só número, senão o nome */
  initialSearch: string;
  onOpenChange: (open: boolean) => void;
  onCreated: (client: Client) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const initialFromSearch = (search: string) => {
  const text = search.trim();
  const isDocument = text !== "" && /^[\d.\-\s]+$/.test(text);
  return {
    full_name: isDocument ? "" : text,
    cpf: isDocument ? maskField("cpf", text) : "",
    email: "",
    whatsapp: "",
  };
};

/** Cadastro rápido da venda: só os dados obrigatórios do cliente + WhatsApp */
export function NewClientDialog({
  open,
  initialSearch,
  onOpenChange,
  onCreated,
}: NewClientDialogProps) {
  const customersChanged = useCustomersChanged();

  const [formData, setFormData] = useState<Record<QuickClientField, string>>(
    () => initialFromSearch(initialSearch),
  );
  const [birthDate, setBirthDate] = useState<Date | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched] = useState(false);

  const handleChange = (field: QuickClientField, value: string) => {
    setTouched(true);
    setFormData((prev) => ({ ...prev, [field]: maskField(field, value) }));
  };

  const whatsappDigits = onlyDigits(formData.whatsapp).length;

  const errors = [
    formData.full_name.trim().length < 2 && "Informe o nome completo.",
    onlyDigits(formData.cpf).length !== 11 && "Informe um CPF com 11 dígitos.",
    !birthDate && "Informe a data de nascimento.",
    !EMAIL_REGEX.test(formData.email.trim()) && "Informe um e-mail válido.",
    whatsappDigits > 0 &&
      whatsappDigits < 10 &&
      "WhatsApp incompleto: informe DDD e número.",
  ].filter(Boolean) as string[];

  const handleOpenChange = (next: boolean) => {
    if (submitting) return;
    onOpenChange(next);
  };

  const submit = async () => {
    if (errors.length || submitting || !birthDate) return;
    setSubmitting(true);
    try {
      const payload: ClienteFormData = {
        ...initialData,
        ...formData,
        birth_date: format(birthDate, "yyyy-MM-dd"),
      };
      const { customer_id } = await CreateClient(payload);
      customersChanged();
      toast.success(`Cliente "${payload.full_name.trim()}" cadastrado.`);

      // O select exibe nome e CPF: monta o cliente com o que foi gravado
      const saved = toApiPayload(payload);
      const now = new Date();
      onCreated({
        ...saved,
        id: customer_id,
        company_id: "",
        birth_date: birthDate,
        balance_due: 0,
        created_by: "",
        updated_by: "",
        created_at: now,
        updated_at: now,
      });
      onOpenChange(false);
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Não foi possível cadastrar o cliente."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-blue-700 dark:text-blue-300" />
            Cadastrar cliente novo
          </DialogTitle>
          <DialogDescription>
            Só os dados essenciais para a venda. Endereço e demais informações
            podem ser completados depois na tela de clientes.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-5"
          onSubmit={(event) => {
            // O modal é um portal dentro do form da venda: sem isso o submit subiria até ele
            event.preventDefault();
            event.stopPropagation();
            submit();
          }}
        >
          <section className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="quick-client-name">
                Nome completo <span className="text-destructive">*</span>
              </Label>
              <Input
                id="quick-client-name"
                value={formData.full_name}
                maxLength={150}
                onChange={(e) => handleChange("full_name", e.target.value)}
                placeholder="Digite o nome completo"
                autoFocus={!formData.full_name}
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="quick-client-cpf">
                CPF <span className="text-destructive">*</span>
              </Label>
              <Input
                id="quick-client-cpf"
                inputMode="numeric"
                value={formData.cpf}
                onChange={(e) => handleChange("cpf", e.target.value)}
                placeholder="000.000.000-00"
                autoFocus={!!formData.full_name}
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label>
                Data de nascimento <span className="text-destructive">*</span>
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(
                      "h-10 w-full justify-start text-left font-normal",
                      !birthDate && "text-muted-foreground",
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {birthDate ? (
                      format(birthDate, "dd/MM/yyyy", { locale: ptBR })
                    ) : (
                      <span>Selecione a data</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    captionLayout="dropdown"
                    selected={birthDate}
                    onSelect={(date) => {
                      setTouched(true);
                      setBirthDate(date);
                    }}
                    disabled={{ after: new Date() }}
                    className={cn("p-3 pointer-events-auto")}
                    locale={ptBR}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="quick-client-email">
                E-mail <span className="text-destructive">*</span>
              </Label>
              <Input
                id="quick-client-email"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="nome@email.com"
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="quick-client-whatsapp">WhatsApp</Label>
              <Input
                id="quick-client-whatsapp"
                inputMode="tel"
                value={formData.whatsapp}
                onChange={(e) => handleChange("whatsapp", e.target.value)}
                placeholder="(00) 00000-0000"
                className="h-10"
              />
            </div>
          </section>

          {errors.length > 0 && touched && (
            <ul className="space-y-1 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              {errors.map((e) => (
                <li key={e} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  {e}
                </li>
              ))}
            </ul>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={submitting}
              className="cursor-pointer"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={errors.length > 0 || submitting}
              className="cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Cadastrar e selecionar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
