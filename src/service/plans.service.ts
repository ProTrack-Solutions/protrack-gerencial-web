import { PlanInviteResponse, PlansResponse } from "@/interfaces/plans.interface";
import { api } from "./api";

export const GetPlans = async (): Promise<PlansResponse[]> => {
  const response = await api.get<PlansResponse[]>("/plans?active=true");
  return response.data;
};

/** Plano de um link de assinatura (rota pública). 404 = link inexistente; 410 = expirado ou já usado. */
export const GetPlanInvite = async (
  token: string,
): Promise<PlanInviteResponse> => {
  const response = await api.get<PlanInviteResponse>(
    `/plan-invites/${encodeURIComponent(token)}`,
  );
  return response.data;
};
