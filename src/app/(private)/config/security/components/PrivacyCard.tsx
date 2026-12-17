"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DownloadMyData } from "@/service/privacy.service";
import { COMPANY } from "@/lib/legal";

/** Direitos do titular (LGPD): cópia dos dados e canal com o Encarregado. */
export function PrivacyCard() {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await DownloadMyData();
      toast.success("Download dos seus dados iniciado.");
    } catch {
      toast.error("Não foi possível exportar seus dados. Tente novamente.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          Privacidade e dados pessoais
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <p className="text-muted-foreground">
          Baixe uma cópia dos seus dados pessoais (usuário, empresa e aceites
          dos termos) em formato JSON.
        </p>
        <Button onClick={handleDownload} disabled={downloading} className="w-full">
          {downloading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Download className="mr-2 h-4 w-4" aria-hidden="true" />
          )}
          Baixar meus dados
        </Button>
        <p className="text-muted-foreground">
          Para corrigir, excluir dados ou encerrar a conta, fale com o
          Encarregado de Dados:{" "}
          <a
            href={`mailto:${COMPANY.dpoEmail}`}
            className="font-medium text-foreground underline underline-offset-2"
          >
            {COMPANY.dpoEmail}
          </a>
          . Veja a{" "}
          <Link
            href="/privacidade"
            target="_blank"
            className="font-medium text-foreground underline underline-offset-2"
          >
            Política de privacidade
          </Link>
          .
        </p>
      </CardContent>
    </Card>
  );
}
