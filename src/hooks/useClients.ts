import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  GetClient,
  GetClientById,
  SetClientWhatsappOptIn,
} from "@/service/clients.service";
import { Pagination } from "@/interfaces/pagination.interface";
import { ClientsPaginationParams } from "@/interfaces/client.interface";

export const useClients = (paginationParams?: ClientsPaginationParams) => {
  const pagination = paginationParams ?? { Page: 1, PerPage: 10 };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["clients", pagination.Page, pagination.PerPage],
    queryFn: () => GetClient(pagination),

    refetchInterval: 10000,
    refetchOnWindowFocus: true,
  });

  return {
    clients: data?.data || [],
    clientsCount: data?.total_rows || 0,
    totalPages: data?.total_pages || 0,
    loading: isLoading,
    error: isError
      ? "Erro ao carregar os clientes. Por favor, tente novamente."
      : null,
    refetch,
  };
};

/** Cadastro completo do cliente (GET /customers/:id), com o consentimento de WhatsApp */
export const useClientDetail = (clientId?: string) =>
  useQuery({
    queryKey: ["clients", "detail", clientId],
    queryFn: () => GetClientById(clientId as string),
    enabled: !!clientId,
    staleTime: 30_000,
  });

export const useClientWhatsappOptIn = (clientId?: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (optIn: boolean) =>
      SetClientWhatsappOptIn(clientId as string, optIn),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["clients", "detail", clientId],
      }),
  });
};
