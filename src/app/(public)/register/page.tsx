"use client";

import { Suspense, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Loader2, TriangleAlert } from "lucide-react";

import StepSidebar from "./components/StepSidebar";
import CompanyStep from "./components/CompanyStep";
import UserStep from "./components/UserStep";
import PlanStep from "./components/PlanStep";
import InvitePlanStep from "./components/InvitePlanStep";
import PaymentStep from "./components/PaymentStep";
import SuccessStep from "./components/SuccessStep";

import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";

import { onlyDigits, passwordError, steps, stepTitles } from "./constants";
import {
  authBackLinkClass,
  authLinkClass,
  authPrimaryButtonClass,
  authSecondaryButtonClass,
  authThemeClass,
} from "@/components/AuthShell";

import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import {
  CompanyData,
  UserData,
  PaymentData,
  RegisterParams,
} from "@/interfaces/auth.interface";
import { Register as register } from "@/service/auth.service";
import { PlansResponse } from "@/interfaces/plans.interface";
import { GetPlanInvite } from "@/service/plans.service";
import { getApiErrorMessage } from "@/utils/apiError";
import { LEGAL_VERSIONS } from "@/lib/legal";

/** Estado do link de assinatura (?invite=): plano customizado já aplicado. */
type InviteState =
  | { status: "none" }
  | { status: "loading" }
  | { status: "ready"; expiresAt: string | null }
  | { status: "error"; message: string };

// useSearchParams precisa de Suspense para a página poder ser pré-renderizada.
export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <Register />
    </Suspense>
  );
}

function Register() {
  const navigate = useRouter();
  const inviteToken = useSearchParams().get("invite")?.trim() ?? "";
  // Resultado da busca do convite, guardado junto com o token que o gerou.
  const [inviteResult, setInviteResult] = useState<{
    token: string;
    state: InviteState;
  } | null>(null);
  const invite: InviteState = !inviteToken
    ? { status: "none" }
    : inviteResult?.token === inviteToken
      ? inviteResult.state
      : { status: "loading" };
  const [currentStep, setCurrentStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);

  const [company, setCompany] = useState<CompanyData>({
    name: "",
    trade_name: "",
    document: "",
    email: "",
    phone: "",
    website: "",
    address_street: "",
    address_number: "",
    address_complement: "",
    address_neighborhood: "",
    address_city: "",
    address_state: "",
    address_zipcode: "",
    address_country: "BR",
    timezone: "America/Sao_Paulo",
  });

  const [user, setUser] = useState<UserData>({
    name: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [selectedPlan, setSelectedPlan] = useState<PlansResponse>({
    active: true,
    billing_cycle: "",
    created_at: new Date(),
    currency: "",
    description: "",
    external_id: "",
    features: [],
    highlight: true,
    icon: "",
    id: "",
    name: "",
    price_cents: 0,
    original_price_cents: null,
    trial_days: 0,
    updated_at: new Date(),
  });

  const [payment, setPayment] = useState<PaymentData>({
    card_brand: "",
    card_exp_month: 0,
    card_exp_year: 0,
    card_last_four: "",
    card_token: "",
    plan_id: "",
    type: "card",
    card_holder: "",
  });

  // Link de assinatura: busca o plano do convite e deixa ele escolhido.
  useEffect(() => {
    if (!inviteToken) return;
    let cancelled = false;
    GetPlanInvite(inviteToken)
      .then((res) => {
        if (cancelled) return;
        setSelectedPlan(res.plan);
        setInviteResult({
          token: inviteToken,
          state: { status: "ready", expiresAt: res.expires_at },
        });
      })
      .catch((error) => {
        if (cancelled) return;
        setInviteResult({
          token: inviteToken,
          state: {
            status: "error",
            message: getApiErrorMessage(
              error,
              "Não foi possível abrir este link de assinatura.",
            ),
          },
        });
      });
    return () => {
      cancelled = true;
    };
  }, [inviteToken]);

  const hasInvite = invite.status === "ready";

  // Etapa 1 = Empresa, Etapa 2 = Usuário, Etapa 3 = Plano, Etapa 4 = Pagamento
  const validateStep = (step: number): boolean => {
    if (step === 1) {
      const required: [string, string][] = [
        [company.name, "Razão social"],
        [company.trade_name, "Nome fantasia"],
        [company.document, "CNPJ"],
        [company.email, "E-mail da empresa"],
        [company.phone, "Telefone"],
        [company.address_street, "Rua"],
        [company.address_number, "Número"],
        [company.address_neighborhood, "Bairro"],
        [company.address_city, "Cidade"],
        [company.address_state, "Estado"],
        [company.address_zipcode, "CEP"],
      ];
      const missing = required.find(([v]) => !v);
      if (missing) {
        toast(`Informe: ${missing[1]}`);
        return false;
      }
      if (onlyDigits(company.document).length !== 14) {
        toast("CNPJ deve conter 14 dígitos");
        return false;
      }
    }
    if (step === 2) {
      if (!user.name || !user.email || !user.username || !user.password) {
        toast("Preencha todos os campos do usuário");
        return false;
      }
      const passwordProblem = passwordError(user.password);
      if (passwordProblem) {
        toast(passwordProblem);
        return false;
      }
      if (user.password !== user.confirmPassword) {
        toast("As senhas não coincidem");
        return false;
      }
    }
    if (step === 3 && !selectedPlan?.id) {
      toast("Escolha um plano para continuar");
      return false;
    }
    if (step === 4) {
      if (!payment?.card_holder) {
        toast("Informe o nome impresso no cartão");
        return false;
      }
      if (!acceptedTerms) {
        toast("Para continuar, aceite os Termos de uso e a Política de privacidade");
        return false;
      }
    }
    return true;
  };

  const stripe = useStripe();
  const elements = useElements();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [trialEnd, setTrialEnd] = useState<string | null>(null);

  const handleSubmit = async (): Promise<void> => {
    if (!validateStep(4)) return;
    if (!stripe || !elements) {
      toast("Aguarde o carregamento do formulário de pagamento.");
      return;
    }

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      return;
    }

    setIsSubmitting(true);

    try {
      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: "card",
        card: cardElement,
        billing_details: {
          name: payment?.card_holder,
          email: company.email,
        },
      });
      if (error) {
        throw new Error(error.message || "Erro ao validar dados do cartão.");
      }

      const payload: RegisterParams = {
        company: {
          name: company.name,
          trade_name: company.trade_name,
          document: company.document,
          email: company.email,
          phone: company.phone,
          website: company.website || "",
          address_street: company.address_street,
          address_number: company.address_number,
          address_complement: company.address_complement || "",
          address_neighborhood: company.address_neighborhood,
          address_city: company.address_city,
          address_state: company.address_state,
          address_zipcode: company.address_zipcode,
          address_country: company.address_country || "BR",
          timezone: company.timezone || "America/Sao_Paulo",
        },
        user: {
          name: user.name,
          email: user.email,
          username: user.username,
          password: user.password,
        },
        payment: {
          card_brand: paymentMethod.card?.brand || "",
          card_exp_month: paymentMethod.card?.exp_month || 0,
          card_exp_year: paymentMethod.card?.exp_year || 0,
          card_last_four: String(paymentMethod.card?.last4),
          card_token: paymentMethod.id,
          plan_id: selectedPlan?.id ?? "",
          // Com convite, a API usa o plano do link (o plan_id acima é o mesmo).
          ...(hasInvite ? { invite_token: inviteToken } : {}),
          type: "card",
        },
        idempotency_key: crypto.randomUUID(), // Gera um UUID para idempotência
        legal: {
          accepted_terms: acceptedTerms,
          terms_version: LEGAL_VERSIONS.terms,
          privacy_version: LEGAL_VERSIONS.privacy,
        },
      };

      const registerResponse = await register(payload);

      // Com teste grátis a primeira fatura é de R$0: o Stripe devolve um
      // SetupIntent só para validar o cartão (inclusive 3D Secure), que será
      // cobrado no fim do teste.
      if (
        registerResponse.requires_action &&
        registerResponse.client_secret &&
        registerResponse.client_secret_type === "setup_intent"
      ) {
        const { error: confirmError, setupIntent } =
          await stripe.confirmCardSetup(registerResponse.client_secret);

        if (confirmError) {
          throw new Error(
            confirmError.message ||
              "Não foi possível validar o cartão. Verifique os dados e tente novamente.",
          );
        }

        if (setupIntent?.status !== "succeeded") {
          throw new Error(
            "Cartão não validado. Tente novamente ou utilize outro cartão.",
          );
        }
      } else if (
        registerResponse.requires_action &&
        registerResponse.client_secret
      ) {
        // Se o Stripe exigir confirmação do PaymentIntent (inclusive 3D
        // Secure), precisamos confirmar aqui antes de considerar o cadastro
        // concluído — senão a assinatura fica "incomplete" e expira sozinha.
        const { error: confirmError, paymentIntent } =
          await stripe.confirmCardPayment(registerResponse.client_secret);

        if (confirmError) {
          throw new Error(
            confirmError.message ||
              "Não foi possível confirmar o pagamento. Verifique os dados do cartão e tente novamente.",
          );
        }

        if (paymentIntent?.status !== "succeeded") {
          throw new Error(
            "Pagamento não confirmado. Tente novamente ou utilize outro cartão.",
          );
        }
      }

      setTrialEnd(registerResponse.trial_end ?? null);

      if (currentStep < steps.length) setCurrentStep(currentStep + 1);
    } catch (error) {
      const fallback = "Erro ao concluir o cadastro. Tente novamente.";
      const message = isAxiosLike(error)
        ? getApiErrorMessage(error, fallback)
        : error instanceof Error
          ? error.message
          : fallback;
      toast(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = async () => {
    if (!validateStep(currentStep)) return;
    if (currentStep < steps.length) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleFinish = () => {
    toast(`Bem-vindo`);
    navigate.push("/login");
  };

  return (
    <div className={`${authThemeClass} flex min-h-screen`}>
      <StepSidebar currentStep={currentStep} />

      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden px-5 py-6 sm:px-8 lg:px-12">
        <div
          aria-hidden="true"
          className="ambient-glow pointer-events-none absolute -right-40 -top-40 h-[32rem] w-[32rem]"
        />

        <div className="relative z-10 mb-8 flex items-center justify-between">
          <Link href="/" className={authBackLinkClass}>
            <ArrowLeft className="h-4 w-4" /> Voltar ao site
          </Link>
          <div className="chip-blue rounded-full px-3 py-1 text-xs font-bold">
            Etapa {currentStep} de {steps.length}
          </div>
        </div>

        {/* progresso compacto para telas sem a barra lateral */}
        <div className="relative z-10 mb-8 flex gap-1.5 lg:hidden">
          {steps.map((s) => (
            <span
              key={s.id}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${
                s.id <= currentStep ? "bg-gradient-primary" : "bg-border"
              }`}
            />
          ))}
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-xl flex-1 flex-col justify-center">
          <div
            key={currentStep}
            className="hero-in rounded-3xl border border-border bg-card p-6 shadow-[0_24px_60px_-28px_hsl(222_35%_15%/0.35)] sm:p-10"
          >
            {invite.status === "error" ? (
              <InviteError
                message={invite.message}
                onContinue={() => navigate.replace("/register")}
              />
            ) : invite.status === "loading" ? (
              <div className="flex items-center justify-center gap-2 py-16 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
                Carregando seu plano...
              </div>
            ) : (
              <>
                <div className="mb-8">
                  <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                    {currentStep === 3 && hasInvite
                      ? "Seu plano"
                      : stepTitles[currentStep].title}
                  </h2>
                  <p className="mt-2 text-muted-foreground">
                    {currentStep === 3 && hasInvite
                      ? "Uma condição preparada especialmente para você."
                      : stepTitles[currentStep].subtitle}
                  </p>
                </div>

                {currentStep === 1 && (
                  <CompanyStep company={company} setCompany={setCompany} />
                )}

                {currentStep === 2 && (
                  <UserStep
                    user={user}
                    setUser={setUser}
                    showPassword={showPassword}
                    setShowPassword={setShowPassword}
                  />
                )}

                {currentStep === 3 &&
                  (hasInvite ? (
                    <InvitePlanStep
                      plan={selectedPlan}
                      expiresAt={invite.expiresAt}
                    />
                  ) : (
                    <PlanStep
                      selectedPlan={selectedPlan}
                      setSelectedPlan={setSelectedPlan}
                    />
                  ))}

                {currentStep === 4 && (
                  <PaymentStep
                    payment={payment || ({} as PaymentData)}
                    setPayment={setPayment}
                    plan={selectedPlan}
                    acceptedTerms={acceptedTerms}
                    setAcceptedTerms={setAcceptedTerms}
                  />
                )}

                {currentStep === 5 && (
                  <SuccessStep
                    user={user}
                    company={company}
                    payment={payment || ({} as PaymentData)}
                    plan={selectedPlan}
                    trialEnd={trialEnd}
                    onFinish={handleFinish}
                  />
                )}

                {currentStep < 5 && (
                  <div className="mt-8 flex items-center gap-3">
                    {currentStep > 1 && (
                      <button
                        type="button"
                        onClick={handleBack}
                        disabled={isSubmitting}
                        className={`${authSecondaryButtonClass} w-auto! px-6`}
                      >
                        <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={currentStep === 4 ? handleSubmit : handleNext}
                      disabled={isSubmitting}
                      className={`${authPrimaryButtonClass} flex-1`}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Confirmando pagamento...
                        </>
                      ) : (
                        <>
                          {currentStep === 4
                            ? "Finalizar cadastro"
                            : "Continuar"}
                          <ArrowRight className="ml-2 h-5 w-5" />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {currentStep < 5 && (
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Já tem uma conta?{" "}
              <Link href="/login" className={authLinkClass}>
                Entrar
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function isAxiosLike(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { isAxiosError?: boolean }).isAxiosError === true
  );
}

/** Link de assinatura inválido, expirado, revogado ou já usado. */
function InviteError({
  message,
  onContinue,
}: {
  message: string;
  onContinue: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4 py-6 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-full bg-[hsl(var(--destructive)/0.1)] text-[hsl(var(--destructive))]">
        <TriangleAlert className="h-6 w-6" />
      </div>
      <div>
        <h2 className="font-display text-2xl font-extrabold tracking-tight">
          Link de assinatura indisponível
        </h2>
        <p className="mt-2 text-muted-foreground">{message}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Fale com quem enviou o link para receber um novo, ou siga com os
          planos do site.
        </p>
      </div>
      <button
        type="button"
        onClick={onContinue}
        className={`${authSecondaryButtonClass} w-auto! px-6`}
      >
        Ver planos do site
      </button>
    </div>
  );
}
