"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { LegalAcceptanceCheckboxes } from "@/components/auth/LegalAcceptanceCheckboxes";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { UserAvatar } from "@/components/auth/UserAvatar";
import { MusicLoader } from "@/components/MusicLoader";
import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField, type FormStageFieldProps } from "@/components/forms/FormStageField";
import { postLoginRoute } from "@/core/auth/postLoginRoute";
import { useAuth } from "@/contexts/AuthContext";
import { MINOR_GUARDIAN_LINK_PENDING_MESSAGE } from "@/domains/people/minorRegistration";
import { splitPersonFullName } from "@/domains/people/personName";
import { isPersonUnderage } from "@/domains/people/types";
import { loadSignupLegalPolicies } from "@/domains/privacy/legalAcceptanceFlow";
import {
  emptyLegalAcceptanceValues,
  FALLBACK_SIGNUP_LEGAL_CODES,
} from "@/domains/privacy/schemas/legalAcceptance.schema";
import type { PublicLegalAcceptancePolicy } from "@/domains/privacy/types";
import { StructuredAddressFields } from "@/components/forms/StructuredAddressFields";
import { applyStructuredAddressToPayload } from "@/domains/people/structuredAddress";
import {
  buildSignupSchema,
  signupAddressDefaults,
  type SignupFormValues,
} from "@/domains/users/schemas/signup.schema";
import type { SessionUser } from "@/contexts/AuthContext";
import { apiFetch } from "@/lib/api";
import { sealPassword } from "@/lib/passwordCipher";
import { userFacingError } from "@/lib/userMessages";

type SignupFieldConfig = Omit<FormStageFieldProps<SignupFormValues>, "onEdit">;

type SignupStage = {
  title: string;
  description: string;
  fields: SignupFieldConfig[];
};

const SIGNUP_INITIAL_VALUES = {
  fullName: "",
  email: "",
  phone: "",
  birthDate: "",
  ...signupAddressDefaults,
  username: "",
  password: "",
  confirmPassword: "",
  ...emptyLegalAcceptanceValues(FALLBACK_SIGNUP_LEGAL_CODES),
} as SignupFormValues;

function formatPhoneNumber(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits ? `(${digits}` : "";
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function normalizeUsername(value: string): string {
  return value.toLowerCase().replace(/\s+/g, ".");
}

const STAGES: SignupStage[] = [
  {
    title: "Seus dados",
    description: "Comece com seu nome completo.",
    fields: [
      {
        name: "fullName",
        label: "Nome completo",
        type: "text",
        placeholder: "Ex.: Maria José da Silva",
        autoComplete: "name",
        infoMessage: "Informe nome e sobrenome, como no documento.",
        className: "sm:col-span-2",
      },
    ],
  },
  {
    title: "Contato",
    description: "Informe como a banda pode falar com você.",
    fields: [
      {
        name: "email",
        label: "E-mail",
        type: "email",
        placeholder: "voce@exemplo.com",
        autoComplete: "email",
        inputMode: "email",
        autoCapitalize: "none",
        spellCheck: false,
        infoMessage: "Digite um endereço de e-mail válido.",
        className: "sm:col-span-2",
      },
      {
        name: "phone",
        label: "Telefone",
        type: "tel",
        placeholder: "(00) 00000-0000",
        autoComplete: "tel",
        inputMode: "tel",
        formatValue: formatPhoneNumber,
        infoMessage: "Digite seu telefone com DDD.",
      },
      {
        name: "birthDate",
        label: "Data de nascimento",
        type: "date",
        autoComplete: "bday",
        max: new Date().toISOString().slice(0, 10),
        infoMessage: "Escolha sua data de nascimento.",
      },
    ],
  },
  {
    title: "Endereço",
    description: "Informe onde você mora para contato e cadastro.",
    fields: [],
  },
  {
    title: "Acesso",
    description: "Nome de usuário opcional e senha com pelo menos 8 caracteres.",
    fields: [
      {
        name: "username",
        label: "Nome de usuário",
        type: "text",
        placeholder: "nome.sobrenome (opcional)",
        autoComplete: "username",
        autoCapitalize: "none",
        spellCheck: false,
        required: false,
        optionalMessage: "Opcional. Se deixar em branco, um nome de usuário é gerado a partir do seu nome.",
        formatValue: normalizeUsername,
        infoMessage: "Digite um nome de usuário ou deixe em branco para gerar um.",
        className: "sm:col-span-2",
      },
      {
        name: "password",
        label: "Senha",
        type: "password",
        placeholder: "Mínimo de 8 caracteres",
        autoComplete: "new-password",
        minLength: 8,
        visibilityLabel: "senha",
        infoMessage: "Digite uma senha com pelo menos 8 caracteres.",
        validateOnChange: "confirmPassword",
      },
      {
        name: "confirmPassword",
        label: "Confirmar senha",
        type: "password",
        placeholder: "Repita a senha",
        autoComplete: "new-password",
        minLength: 8,
        visibilityLabel: "confirmação da senha",
        infoMessage: "Digite novamente a senha para confirmar.",
      },
    ],
  },
];

function FormFeedback({
  error,
  notice,
  picture,
}: {
  error: string | null;
  notice: string | null;
  picture: string | null;
}) {
  return (
    <div className="space-y-2" aria-live="polite">
      {error ? (
        <p
          className="rounded-md border border-[var(--destructive)]/40 px-3 py-2 text-sm text-[var(--destructive)] starting:translate-y-1 starting:opacity-0 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none motion-reduce:starting:translate-y-0 motion-reduce:starting:opacity-100"
          role="alert"
        >
          {error}
        </p>
      ) : null}
      {notice ? (
        <div
          className="flex items-center gap-3 rounded-md border border-[var(--border)] bg-[var(--card-secondary)] px-3 py-2 text-sm starting:translate-y-1 starting:opacity-0 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none motion-reduce:starting:translate-y-0 motion-reduce:starting:opacity-100"
          role="status"
        >
          {picture ? <UserAvatar url={picture} className="h-11 w-11 shrink-0" /> : null}
          <p className="m-0">{notice}</p>
        </div>
      ) : null}
    </div>
  );
}

type CadastroEmailSignupFormProps = {
  legalCodes: readonly string[];
  signupPolicies: PublicLegalAcceptancePolicy[];
  policiesLoading: boolean;
  googlePicture: string | null;
};

function CadastroEmailSignupForm({
  legalCodes,
  signupPolicies,
  policiesLoading,
  googlePicture,
}: CadastroEmailSignupFormProps) {
  const auth = useAuth();
  const router = useRouter();
  const signupSchema = useMemo(
    () => buildSignupSchema(legalCodes),
    [legalCodes],
  );
  const form = useForm<SignupFormValues>({
    defaultValues: {
      ...SIGNUP_INITIAL_VALUES,
      ...emptyLegalAcceptanceValues(legalCodes),
    },
    resolver: zodResolver(signupSchema),
    mode: "onChange",
    shouldUnregister: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const busy = saving || form.formState.isSubmitting;
  const birthDate = form.watch("birthDate");
  const minorSignup =
    Boolean(birthDate) && isPersonUnderage(String(birthDate));

  const onSubmit = async (values: SignupFormValues) => {
    setError(null);
    setSaving(true);
    try {
      const sealed = await sealPassword(values.password);
      const { firstName, lastName } = splitPersonFullName(values.fullName);
      const body: Record<string, unknown> = {
        firstName,
        lastName,
        email: values.email,
        phone: values.phone,
        birthDate: values.birthDate,
        username: values.username,
        password: sealed,
        legalAcceptances: values.legalAcceptances,
        acceptTerms: Boolean(values.legalAcceptances?.["DOC-03"]),
        acceptPrivacy: Boolean(values.legalAcceptances?.["DOC-01"]),
      };
      applyStructuredAddressToPayload(body, values);
      const session = await apiFetch<{ token: string; user: SessionUser }>("/auth/signup", {
        method: "POST",
        body: JSON.stringify(body),
      });
      const user = auth.establishSession(session, false);
      router.push(postLoginRoute(user));
    } catch (caught) {
      setError(userFacingError(caught));
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormProvider {...form}>
      <form className="mt-6 space-y-6" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <div className="space-y-1">
          {STAGES.map((stage, index) => (
            <FormStageBlock
              key={stage.title}
              id={`form-stage-${index}`}
              number={index + 1}
              title={stage.title}
              description={stage.description}
              surface="plain"
            >
              <div className="grid grid-cols-1 gap-x-4 gap-y-6 pt-2 sm:grid-cols-2">
                {stage.title === "Endereço" ? (
                  <div className="sm:col-span-2">
                    <StructuredAddressFields />
                  </div>
                ) : null}
                {stage.fields.map((field) => (
                  <FormStageField<SignupFormValues>
                    key={field.name}
                    {...field}
                    {...(field.name === "birthDate" && minorSignup
                      ? { infoMessage: MINOR_GUARDIAN_LINK_PENDING_MESSAGE }
                      : {})}
                    onEdit={() => setError(null)}
                  />
                ))}
              </div>
            </FormStageBlock>
          ))}
        </div>
        <LegalAcceptanceCheckboxes policies={signupPolicies} loading={policiesLoading} />
        <FormFeedback error={error} notice={notice} picture={googlePicture} />
        <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="m-0 text-xs leading-5 text-[var(--muted)]">
            Os campos com * são obrigatórios. Menores podem se cadastrar; o vínculo com o responsável é feito depois pela secretaria.
          </p>
          <button
            type="submit"
            className="btn-primary min-h-11 w-full px-5 sm:w-auto"
            disabled={busy || policiesLoading}
          >
            {busy ? "Enviando…" : "Enviar cadastro"}
          </button>
        </div>
      </form>
    </FormProvider>
  );
}

export default function CadastroPage() {
  const cardRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const signupOptionsRef = useRef<HTMLDivElement>(null);
  const auth = useAuth();
  const router = useRouter();
  const [signupPolicies, setSignupPolicies] = useState<PublicLegalAcceptancePolicy[]>(
    [],
  );
  const [policiesLoading, setPoliciesLoading] = useState(true);
  const legalCodes = useMemo(
    () =>
      signupPolicies.length > 0
        ? signupPolicies.map((policy) => policy.code)
        : [...FALLBACK_SIGNUP_LEGAL_CODES],
    [signupPolicies],
  );
  const formKey = legalCodes.join("|");

  useEffect(() => {
    let active = true;
    void loadSignupLegalPolicies()
      .then((rows) => {
        if (!active) return;
        setSignupPolicies(rows);
      })
      .finally(() => {
        if (active) setPoliciesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [googlePicture] = useState<string | null>(null);
  const googleBusy = auth.googleSignInPending;
  const busy = googleBusy;

  useEffect(() => {
    if (!Element.prototype.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animations = [
      cardRef.current?.animate(
        [
          { opacity: 0, transform: "translateY(8px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 360, easing: "cubic-bezier(0.2, 0, 0, 1)", fill: "both" },
      ),
      headingRef.current?.animate(
        [
          { opacity: 0, transform: "translateY(4px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 280, delay: 60, easing: "cubic-bezier(0.2, 0, 0, 1)", fill: "both" },
      ),
      signupOptionsRef.current?.animate(
        [
          { opacity: 0, transform: "translateY(4px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 280, delay: 110, easing: "cubic-bezier(0.2, 0, 0, 1)", fill: "both" },
      ),
    ].filter((animation): animation is Animation => animation != null);

    animations.forEach((animation) => {
      animation.onfinish = () => animation.cancel();
    });

    return () => animations.forEach((animation) => animation.cancel());
  }, []);

  const onGoogleCredential = async (credential: string) => {
    setGoogleError(null);
    try {
      const session = await auth.loginWithGoogle(credential, true);
      router.push(postLoginRoute(session));
    } catch (caught) {
      setGoogleError(userFacingError(caught));
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10 lg:max-w-6xl lg:py-6">
      <div ref={cardRef} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <div ref={headingRef}>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Faça parte da nossa comunidade</p>
          <h1 className="mt-2 text-3xl font-semibold">Criar cadastro</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Com Google ou pelo formulário, você entra como Amigos e completa seus dados. A banda autoriza o cadastro de
            associado e o acesso pleno depois.
          </p>
        </div>
        <div ref={signupOptionsRef}>
              <div className="mt-8 lg:mt-6">
                {googleError ? (
                  <p className="mb-3 text-sm text-[var(--destructive)]" role="alert">
                    {googleError}
                  </p>
                ) : null}
                <GoogleSignInButton
                  text="continue_with"
                  onCredential={(credential) => void onGoogleCredential(credential)}
                  disabled={busy}
                />
              </div>
              <div
                className="my-6 flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-[var(--muted)] lg:my-4"
                aria-hidden="true"
              >
                <span className="h-px flex-1 bg-[var(--border)]" />
                ou
                <span className="h-px flex-1 bg-[var(--border)]" />
              </div>
              <CadastroEmailSignupForm
                key={formKey}
                legalCodes={legalCodes}
                signupPolicies={signupPolicies}
                policiesLoading={policiesLoading}
                googlePicture={googlePicture}
              />
              <div className="mt-4 flex justify-center">
                <Link href="/login" className="inline-flex min-h-11 items-center justify-center text-sm">
                  Já tenho conta
                </Link>
              </div>
        </div>
      </div>
    </div>
  );
}
