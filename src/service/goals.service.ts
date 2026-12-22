import {
  CreateGoalParams,
  Goal,
  GoalsUsersProgressResponse,
  ListGoalsParams,
  MyGoalsResponse,
  UpdateGoalParams,
} from "@/interfaces/goals.interface";
import { api } from "./api";

/** Metas da empresa e do próprio usuário no mês (qualquer usuário) */
export const GetMyGoals = async (month?: string): Promise<MyGoalsResponse> => {
  const response = await api.get<MyGoalsResponse>("/goals/me", {
    params: { month },
  });
  return response.data;
};

/** Metas do mês com filtros (ADMIN) */
export const ListGoals = async (params: ListGoalsParams): Promise<Goal[]> => {
  const response = await api.get<Goal[] | null>("/goals", { params });
  return response.data ?? [];
};

/** Acompanhamento da empresa e de cada usuário no mês (ADMIN) */
export const GetGoalsUsersProgress = async (
  month?: string,
): Promise<GoalsUsersProgressResponse> => {
  const response = await api.get<GoalsUsersProgressResponse>("/goals/users", {
    params: { month },
  });
  return response.data;
};

export const GetGoal = async (id: string): Promise<Goal> => {
  const response = await api.get<Goal>(`/goals/${id}`);
  return response.data;
};

export const CreateGoal = async (params: CreateGoalParams): Promise<Goal> => {
  const response = await api.post<Goal>("/goals", params);
  return response.data;
};

/** Só altera valor e observação; tipo, escopo e mês exigem excluir e criar */
export const UpdateGoal = async (
  id: string,
  params: UpdateGoalParams,
): Promise<Goal> => {
  const response = await api.put<Goal>(`/goals/${id}`, params);
  return response.data;
};

export const DeleteGoal = async (id: string): Promise<void> => {
  await api.delete(`/goals/${id}`);
};
