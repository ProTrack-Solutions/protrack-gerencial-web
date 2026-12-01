"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowUp, Database, RotateCcw, Square } from "lucide-react";
import { ChatEntry } from "@/interfaces/assistant.interface";
import { MAX_MESSAGE_LENGTH, useBiaChat } from "./BiaChatProvider";
import { BiaAvatar, BiaWalking } from "./BiaSnail";
import { Markdown } from "./Markdown";
import { toolLabel, toolPeriod } from "./toolLabels";

const SUGGESTIONS = [
  "Como está meu negócio hoje?",
  "Qual a projeção de vendas para este mês?",
  "O que eu preciso repor no estoque?",
  "Quem está me devendo? Quem cobro primeiro?",
  "O que tenho para pagar nos próximos 7 dias?",
  "Compare este mês com o mês passado.",
];

/**
 * Mensagens + campo de pergunta da Bia. compact=true é a versão da janelinha
 * flutuante (menos espaçamento, menos sugestões).
 */
export function BiaConversation({ compact = false }: { compact?: boolean }) {
  const { entries, pending, ask, retry, cancel } = useBiaChat();
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [entries, pending]);

  useEffect(() => {
    if (!pending) inputRef.current?.focus();
  }, [pending]);

  const submit = (text: string) => {
    if (!text.trim() || pending) return;
    ask(text);
    setInput("");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter envia; Shift+Enter quebra linha
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit(input);
    }
  };

  const empty = entries.length === 0 && !pending;
  const pad = compact ? "px-4" : "px-6";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className={`min-h-0 flex-1 overflow-y-auto ${pad}`}>
        <div
          className={`mx-auto flex flex-col pb-4 ${compact ? "gap-4 pt-4" : "max-w-3xl gap-5 pb-6"}`}
        >
          {empty && (
            <EmptyState
              compact={compact}
              onPick={(q) => submit(q)}
            />
          )}

          {entries.map((entry) =>
            entry.role === "user" ? (
              <UserBubble
                key={entry.id}
                entry={entry}
                onRetry={retry}
                disabled={pending}
              />
            ) : (
              <AssistantBubble key={entry.id} entry={entry} />
            ),
          )}

          {pending && <Thinking />}
          <div ref={bottomRef} />
        </div>
      </div>

      <div
        className={`border-t border-border/70 bg-background/80 backdrop-blur ${compact ? "px-3 py-3" : "px-6 py-4"}`}
      >
        <form
          className={compact ? "" : "mx-auto max-w-3xl"}
          onSubmit={(e) => {
            e.preventDefault();
            submit(input);
          }}
        >
          <div className="flex items-end gap-2 rounded-2xl border border-border bg-card p-2 shadow-[var(--shadow-soft)] focus-within:border-primary/50">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              maxLength={MAX_MESSAGE_LENGTH}
              rows={1}
              placeholder="Pergunte algo para a Bia…"
              aria-label="Pergunta para a Bia"
              className="max-h-40 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none [field-sizing:content] placeholder:text-muted-foreground"
            />
            {pending ? (
              <button
                type="button"
                onClick={cancel}
                aria-label="Cancelar pergunta"
                className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl bg-muted text-foreground transition-colors hover:bg-muted/70"
              >
                <Square className="h-4 w-4 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Enviar pergunta"
                className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-40"
              >
                <ArrowUp className="h-5 w-5" />
              </button>
            )}
          </div>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            A Bia é uma IA e pode errar. Confira valores importantes em
            Relatórios.
          </p>
        </form>
      </div>
    </div>
  );
}

function EmptyState({
  compact,
  onPick,
}: {
  compact: boolean;
  onPick: (question: string) => void;
}) {
  const suggestions = compact ? SUGGESTIONS.slice(0, 4) : SUGGESTIONS;
  return (
    <div
      className={`dash-in flex flex-col items-center text-center ${compact ? "gap-4 pt-2" : "gap-6 pt-10"}`}
    >
      <BiaAvatar size="xl" interactive />
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          Oi, eu sou a Bia!
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Como posso ajudar hoje? Experimente:
        </p>
      </div>
      <div className={`grid w-full gap-2 ${compact ? "" : "sm:grid-cols-2"}`}>
        {suggestions.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => onPick(q)}
            className="cursor-pointer rounded-xl border border-border/70 bg-card px-4 py-2.5 text-left text-sm text-foreground shadow-[var(--shadow-soft)] transition-colors hover:border-primary/40 hover:bg-primary/5"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}

function UserBubble({
  entry,
  onRetry,
  disabled,
}: {
  entry: ChatEntry;
  onRetry: (entry: ChatEntry) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm whitespace-pre-wrap text-primary-foreground">
        {entry.content}
      </div>
      {entry.error && (
        <div className="flex flex-wrap items-center justify-end gap-2 text-xs text-destructive">
          <AlertCircle className="h-3.5 w-3.5" />
          {entry.error}
          <button
            type="button"
            onClick={() => onRetry(entry)}
            disabled={disabled}
            className="inline-flex cursor-pointer items-center gap-1 font-semibold underline-offset-2 hover:underline disabled:cursor-default disabled:opacity-50"
          >
            <RotateCcw className="h-3 w-3" />
            Tentar de novo
          </button>
        </div>
      )}
    </div>
  );
}

function AssistantBubble({ entry }: { entry: ChatEntry }) {
  const tools = entry.tools ?? [];
  return (
    <div className="flex gap-3">
      <BiaAvatar />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="rounded-2xl rounded-tl-md border border-border/70 bg-card px-4 py-3 shadow-[var(--shadow-soft)]">
          <Markdown>{entry.content}</Markdown>
        </div>
        {tools.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <Database className="h-3.5 w-3.5" />
            Consultou:
            {tools.map((tool, i) => {
              const period = toolPeriod(tool);
              return (
                <span
                  key={`${tool.name}-${i}`}
                  title={tool.error ? `Falhou: ${tool.error}` : undefined}
                  className={`rounded-full px-2 py-0.5 ${
                    tool.error
                      ? "bg-destructive/10 text-destructive line-through"
                      : "bg-muted text-foreground/80"
                  }`}
                >
                  {toolLabel(tool)}
                  {period && ` · ${period}`}
                </span>
              );
            })}
            {entry.durationMs !== undefined && (
              <span className="ml-1">
                · {(entry.durationMs / 1000).toFixed(1)}s
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/** Loading: a Bia atravessando a pista enquanto pensa (mais rápida no hover) */
function Thinking() {
  // O componente é montado a cada pergunta, então o cronômetro começa do zero
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const started = Date.now();
    const timer = setInterval(
      () => setElapsed(Math.floor((Date.now() - started) / 1000)),
      1000,
    );
    return () => clearInterval(timer);
  }, []);

  const status =
    elapsed < 8
      ? "A Bia está consultando os dados…"
      : elapsed < 25
        ? "A Bia está analisando os números…"
        : "Quase lá! A primeira pergunta pode levar até 1 minuto.";

  return (
    <div className="flex gap-3" aria-live="polite">
      <BiaAvatar />
      <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md border border-border/70 bg-card px-4 pt-2 pb-3 shadow-[var(--shadow-soft)]">
        <BiaWalking />
        <p className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
          <span>{status}</span>
          <span className="tabular-nums">{elapsed}s</span>
        </p>
      </div>
    </div>
  );
}
