import {
  ForgotPasswordParams,
  RegisterParams,
  RegisterResponse,
  ResetPasswordParams,
} from "@/interfaces/auth.interface";
import { api } from "./api";
import { toApiPayload } from "@/utils/normalize";

export const Register = async (
  params: RegisterParams,
): Promise<RegisterResponse> => {
  const { data } = await api.post<RegisterResponse>(
    "/auth/register",
    toApiPayload(params),
  );
  return data;
};

export const ForgotPassword = async (
  params: ForgotPasswordParams,
): Promise<void> => {
  await api.post("/auth/forgot-password", toApiPayload(params));
};

export const ResetPassword = async (
  params: ResetPasswordParams,
): Promise<void> => {
  await api.post("/auth/reset-password", params);
};
