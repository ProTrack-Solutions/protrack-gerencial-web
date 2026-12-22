"use client";

import { Header } from "@/components/Header";
import { Contato } from "./components/Contato";
import { Endereco } from "./components/Endereco";
import { InformacoesPessoais } from "./components/InformacoesPessoais";
import { ResumoSidebar } from "./components/ResumoSidebar";
import { useState } from "react";
import { format } from "date-fns";
import {
  CreateClient,
  SetClientWhatsappOptIn,
} from "@/service/clients.service";
import { getApiErrorMessage } from "@/utils/apiError";
import { toast } from "sonner";
import { ClienteFormData, initialData } from "@/interfaces/client.interface";
import { maskField } from "@/utils/normalize";

export default function ClientRegistration() {
  const [formData, setFormData] = useState<ClienteFormData>(initialData);
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [loaging, setLoaging] = useState(false);
  // Consentimento de WhatsApp: registrado depois de criar, em rota própria
  const [whatsappOptIn, setWhatsappOptIn] = useState(false);

  const handleChange = (field: keyof ClienteFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: maskField(field, value) }));
  };

  const handleDateChange = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    setFormData((prev) => ({
      ...prev,
      birth_date: selectedDate ? format(selectedDate, "yyyy-MM-dd") : "",
    }));
  };

  const handleReset = () => {
    setFormData(initialData);
    setDate(undefined);
    setWhatsappOptIn(false);
  };

  const handleCreateClient = async () => {
    try {
      setLoaging(true);
      setTimeout(() => {}, 5000);
      const { customer_id } = await CreateClient(formData);
      if (whatsappOptIn && customer_id) {
        try {
          await SetClientWhatsappOptIn(customer_id, true);
        } catch (error) {
          toast.error(
            getApiErrorMessage(
              error,
              "Cliente cadastrado, mas não foi possível registrar o consentimento de WhatsApp.",
            ),
          );
        }
      }
      toast.success("Cliente cadastrado com sucesso");
    } catch (error) {
      toast.error("Erro ao cadastrar cliente");
      console.log(error);
    } finally {
      setFormData(initialData);
      setWhatsappOptIn(false);
      setLoaging(false);
    }
  };

  return (
    <div className="p-6 space-y-6 ">
      <Header
        title="Cadastro de clientes"
        text="Preencha os dados abaixo para cadastrar um novo cliente."
      />

      <form className="grid grid-cols-1 lg:grid-cols-3 gap-6 ">
        <div className="lg:col-span-2 space-y-6">
          <InformacoesPessoais
            formData={formData}
            date={date}
            onChange={handleChange}
            onDateChange={handleDateChange}
          />
          <Contato
            formData={formData}
            onChange={handleChange}
            whatsappOptIn={whatsappOptIn}
            onWhatsappOptInChange={setWhatsappOptIn}
          />
          <Endereco formData={formData} onChange={handleChange} />
        </div>

        <div>
          <ResumoSidebar
            formData={formData}
            onReset={handleReset}
            handleCreateClient={handleCreateClient}
            loaging={loaging}
          />
        </div>
      </form>
    </div>
  );
}
