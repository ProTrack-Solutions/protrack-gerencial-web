import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { BrowseCustomersParams } from "@/interfaces/customer-profile.interface";
import {
  BrowseCustomers,
  GetCustomerOverview,
  GetCustomerPayments,
  GetCustomerProfile,
} from "@/service/customer-profile.service";

export const CUSTOMERS_KEY = "customers-screen";

export const useCustomerOverview = () =>
  useQuery({
    queryKey: [CUSTOMERS_KEY, "overview"],
    queryFn: GetCustomerOverview,
    staleTime: 30_000,
  });

export const useBrowseCustomers = (params: BrowseCustomersParams) =>
  useQuery({
    queryKey: [CUSTOMERS_KEY, "browse", params],
    queryFn: () => BrowseCustomers(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

export const useCustomerProfile = (id: string) =>
  useQuery({
    queryKey: [CUSTOMERS_KEY, "profile", id],
    queryFn: () => GetCustomerProfile(id),
    enabled: !!id,
    retry: 1,
  });

export const useCustomerPayments = (id: string, page: number, perPage: number) =>
  useQuery({
    queryKey: [CUSTOMERS_KEY, "payments", id, page, perPage],
    queryFn: () => GetCustomerPayments(id, { page, per_page: perPage }),
    placeholderData: keepPreviousData,
    enabled: !!id,
    retry: 1,
  });

/** Recarrega a tela de clientes e as listas que usam o cadastro (venda, seleção) */
export const useCustomersChanged = () => {
  const queryClient = useQueryClient();
  return useCallback(() => {
    queryClient.invalidateQueries({ queryKey: [CUSTOMERS_KEY] });
    queryClient.invalidateQueries({ queryKey: ["clients"] });
    queryClient.invalidateQueries({ queryKey: ["clients-select"] });
  }, [queryClient]);
};
