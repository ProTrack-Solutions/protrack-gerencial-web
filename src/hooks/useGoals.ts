import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CreateGoalParams,
  UpdateGoalParams,
} from "@/interfaces/goals.interface";
import {
  CreateGoal,
  DeleteGoal,
  GetGoalsUsersProgress,
  GetMyGoals,
  UpdateGoal,
} from "@/service/goals.service";

export const GOALS_KEY = "goals";

/** Metas do usuário logado e da empresa (card "Minhas metas") */
export const useMyGoals = (month?: string) =>
  useQuery({
    queryKey: [GOALS_KEY, "me", month ?? "current"],
    queryFn: () => GetMyGoals(month),
    // O realizado vem das vendas: atualiza de tempos em tempos
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });

/** Acompanhamento do mês para o ADMIN */
export const useGoalsUsersProgress = (month: string) =>
  useQuery({
    queryKey: [GOALS_KEY, "users", month],
    queryFn: () => GetGoalsUsersProgress(month),
    refetchOnWindowFocus: true,
  });

/** Criar, alterar e excluir invalidam tudo de metas (admin e card) */
export const useGoalActions = () => {
  const queryClient = useQueryClient();
  const onSuccess = () =>
    queryClient.invalidateQueries({ queryKey: [GOALS_KEY] });

  const create = useMutation({
    mutationFn: (params: CreateGoalParams) => CreateGoal(params),
    onSuccess,
  });
  const update = useMutation({
    mutationFn: ({ id, params }: { id: string; params: UpdateGoalParams }) =>
      UpdateGoal(id, params),
    onSuccess,
  });
  const remove = useMutation({
    mutationFn: (id: string) => DeleteGoal(id),
    onSuccess,
  });

  return { create, update, remove };
};
