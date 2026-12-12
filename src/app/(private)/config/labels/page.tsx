"use client";

import { HeaderConfig } from "@/components/HeaderConfig";
import { Loading } from "@/components/Loading";
import { Button } from "@/components/ui/button";
import { useLabelTemplate } from "@/hooks/useLabelTemplate";
import { LabelEditor } from "./components/LabelEditor";

export default function LabelsConfigPage() {
  const { data, isError, refetch } = useLabelTemplate();

  return (
    <div className="space-y-6">
      <HeaderConfig
        title="Etiquetas"
        description="Monte a etiqueta dos seus produtos com o logo e as informações que quiser"
      />
      {data ? (
        <LabelEditor initial={data} />
      ) : isError ? (
        <div className="space-y-3 rounded-lg border p-6 text-center">
          <p className="text-sm text-destructive">
            Erro ao carregar a etiqueta. Por favor, tente novamente.
          </p>
          <Button type="button" variant="outline" onClick={() => refetch()}>
            Tentar novamente
          </Button>
        </div>
      ) : (
        <Loading />
      )}
    </div>
  );
}
