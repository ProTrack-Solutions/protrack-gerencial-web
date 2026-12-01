"use client";

import { MessageSquarePlus } from "lucide-react";
import { useBiaChat } from "@/components/Bia/BiaChatProvider";
import { BiaConversation } from "@/components/Bia/BiaConversation";
import { BiaAvatar } from "@/components/Bia/BiaSnail";

// A conversa vem do BiaChatProvider (layout): é a mesma da janelinha flutuante
export default function AssistantPage() {
  const { entries, newConversation } = useBiaChat();

  return (
    <div className="flex h-full flex-col">
      <header className="dash-in flex flex-wrap items-start justify-between gap-4 px-6 pt-6 pb-4">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold tracking-tight text-foreground">
            <BiaAvatar size="lg" interactive />
            Bia
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
              Beta
            </span>
          </h1>
          <p className="mt-1 text-muted-foreground">
            Sua assistente de IA. Pergunte sobre vendas, estoque e financeiro:
            a Bia consulta os relatórios da sua empresa para responder.
          </p>
        </div>
        {entries.length > 0 && (
          <button
            type="button"
            onClick={newConversation}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <MessageSquarePlus className="h-4 w-4" />
            Nova conversa
          </button>
        )}
      </header>

      <BiaConversation />
    </div>
  );
}
