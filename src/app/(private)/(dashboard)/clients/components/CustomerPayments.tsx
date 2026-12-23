"use client";

import { useState } from "react";
import { AlertCircle, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/DashCard";
import { DataPagination } from "@/components/DataPagination";
import { useCustomerPayments } from "@/hooks/useCustomerProfile";
import { CustomerPayment, CustomerPaymentKind } from "@/interfaces/customer-profile.interface";
import { getApiErrorMessage } from "@/utils/apiError";
import { getPageRange } from "@/utils/pagination";
import { getPaymentMethodLabel } from "@/utils/paymentMethodFormat";
import { formatDateTime, formatDay, money } from "./format";

const PER_PAGE = 20;

const KINDS: Record<CustomerPaymentKind, string> = {
  sale: "Compra à vista",
  down_payment: "Entrada de compra a prazo",
  installment: "Pagamento de crediário",
};

function methodLabel(payment: CustomerPayment) {
  if (payment.payment_method_name) return payment.payment_method_name;
  return payment.payment_method ? getPaymentMethodLabel(payment.payment_method) : "";
}

/** Tudo que o cliente já pagou: compras à vista, entradas e crediário */
export function CustomerPayments({ customerId }: { customerId: string }) {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, refetch } = useCustomerPayments(customerId, page, PER_PAGE);

  if (isLoading) return <Skeleton className="h-72 w-full" />;

  if (isError || !data) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-10 text-center">
        <AlertCircle className="h-8 w-8 text-destructive" />
        <p className="font-medium">{getApiErrorMessage(error, "Não foi possível carregar os pagamentos.")}</p>
        <Button onClick={() => refetch()} className="cursor-pointer">Tentar novamente</Button>
      </div>
    );
  }

  const totalPages = Math.max(Math.ceil(data.total / data.per_page), 1);

  return (
    <section className="dash-in rounded-2xl border border-border bg-card shadow-[var(--shadow-soft)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <h2 className="flex items-center gap-2 font-semibold text-foreground">
          <Wallet className="h-4 w-4 text-muted-foreground" />
          Histórico de pagamentos
        </h2>
        {data.total > 0 && (
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground tabular-nums">{money(data.total_paid)}</strong> em {data.total}{" "}
            {data.total === 1 ? "pagamento" : "pagamentos"} · último em {formatDay(data.last_payment_at)}
          </p>
        )}
      </div>

      {data.data.length === 0 ? (
        <p className="p-5 text-sm text-muted-foreground">Nenhum pagamento registrado.</p>
      ) : (
        <ul className="divide-y divide-border px-5">
          {data.data.map((payment) => (
            <li key={`${payment.kind}-${payment.id}`} className="flex items-center justify-between gap-3 py-3">
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-foreground">{KINDS[payment.kind]}</span>
                <span className="block text-xs text-muted-foreground">
                  {[
                    formatDateTime(payment.paid_at),
                    methodLabel(payment),
                    payment.user_name && `Recebido por ${payment.user_name}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                {payment.notes && (
                  <span className="mt-0.5 block text-xs break-words text-muted-foreground">Obs.: {payment.notes}</span>
                )}
              </span>
              <span className="font-semibold tabular-nums">{money(payment.amount)}</span>
            </li>
          ))}
        </ul>
      )}

      <DataPagination
        currentPage={page}
        totalPages={totalPages}
        pageRange={getPageRange(page, totalPages)}
        goToPage={setPage}
      />
    </section>
  );
}
