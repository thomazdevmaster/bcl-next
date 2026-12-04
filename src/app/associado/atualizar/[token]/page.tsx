"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useId, useState } from "react";
import {
  Controller,
  FormProvider,
  useForm,
  useFormContext,
  useWatch,
} from "react-hook-form";

import { AssociateRegistrationReviewPanel } from "@/components/associates/AssociateRegistrationReviewPanel";
import { FormStageBlock } from "@/components/forms/FormStageBlock";
import { FormStageField } from "@/components/forms/FormStageField";
import { FormView } from "@/components/forms/core/FormView";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { ProfilePhotoUploadField } from "@/components/forms/ProfilePhotoUploadField";
import {
  resolveFieldMessage,
  resolveFieldValidationState,
} from "@/components/forms/formStageFieldState";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { MusicLoader } from "@/components/MusicLoader";
import { IconCheckbox } from "@/components/shared/IconCheckbox";
import { IconSelect } from "@/components/shared/IconSelect";
import {
  confirmAssociateByToken,
  getAssociateFormByToken,
  updateAssociateByToken,
  uploadAssociatePhotoByToken,
} from "@/domains/associates/api";
import {
  type AssociateSelfServiceValues,
  associateSelfServiceSchema,
  isManagedAssociatePhotoUrl,
} from "@/domains/associates/schemas/self-service.schema";
import {
  MARITAL_STATUS_OPTIONS,
  associateFullName,
  type Associate,
} from "@/domains/associates/types";
import { StructuredAddressFields } from "@/components/forms/StructuredAddressFields";
import { mergeStructuredAddressFromItem } from "@/domains/people/structuredAddress";
import { formatPhoneNumber } from "@/domains/people/formatting";
import { STRUCTURED_ADDRESS_EMPTY } from "@/domains/people/structuredAddress";
import { formatCpf } from "@/domains/people/types";
import { ApiError } from "@/lib/api";
import { userFacingError } from "@/lib/userMessages";

const emptyValues: AssociateSelfServiceValues = {
  firstName: "",
  lastName: "",
  birthDate: "",
  cpf: "",
  rg: "",
  email: "",
  phone: "",
  address: "",
  ...STRUCTURED_ADDRESS_EMPTY,
  state: "" as AssociateSelfServiceValues["state"],
  maritalStatus: "" as AssociateSelfServiceValues["maritalStatus"],
  profession: "",
  photoUrl: "",
  wantsUser: false,
  username: "",
  password: "",
  confirmPassword: "",
};

function toFormValues(associate: Associate): AssociateSelfServiceValues {
  const photoUrl = associate.photoUrl ?? "";
  const merged = mergeStructuredAddressFromItem({
    firstName: associate.firstName,
    lastName: associate.lastName,
    birthDate: associate.birthDate ?? "",
    cpf: associate.cpf ?? "",
    rg: associate.rg ?? "",
    email: associate.email ?? "",
    phone: associate.phone,
    address: associate.address ?? "",
    maritalStatus: associate.maritalStatus ?? "",
    profession: associate.profession ?? "",
    photoUrl: isManagedAssociatePhotoUrl(photoUrl) ? photoUrl : "",
    wantsUser: false,
    username: "",
    password: "",
    confirmPassword: "",
    notes: "",
    ...STRUCTURED_ADDRESS_EMPTY,
  }) as AssociateSelfServiceValues;

  return {
    ...merged,
    maritalStatus: (merged.maritalStatus ??
      "") as AssociateSelfServiceValues["maritalStatus"],
    state: (merged.state ?? "") as AssociateSelfServiceValues["state"],
  };
}

export default function AssociadoAtualizarPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token ?? "";
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [createdAccess, setCreatedAccess] = useState(false);
  const [alreadyUser, setAlreadyUser] = useState(false);
  const [associateName, setAssociateName] = useState("");
  const [loadedAssociate, setLoadedAssociate] = useState<Associate | null>(
    null,
  );
  const [phase, setPhase] = useState<"review" | "edit">("review");
  const [reviewDialogOpen, setReviewDialogOpen] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const form = useForm<AssociateSelfServiceValues>({
    resolver: zodResolver(associateSelfServiceSchema),
    defaultValues: emptyValues,
    mode: "onTouched",
  });

  const loadForm = useCallback(() => {
    if (!token) return;
    setLoading(true);
    setLoadError(null);
    setExpired(false);
    getAssociateFormByToken(token)
      .then((associate) => {
        form.reset(toFormValues(associate));
        setLoadedAssociate(associate);
        setAssociateName(associateFullName(associate));
        setAlreadyUser(Boolean(associate.isUser));
        setPhase("review");
        setReviewDialogOpen(true);
        setConfirmError(null);
      })
      .catch((caught) => {
        if (caught instanceof ApiError && caught.status === 410) {
          setExpired(true);
          return;
        }
        setLoadError(
          userFacingError(
            caught,
            "Não foi possível carregar o formulário de atualização.",
          ),
        );
      })
      .finally(() => setLoading(false));
  }, [form, token]);

  useEffect(() => {
    loadForm();
  }, [loadForm]);

  const confirmRegistration = async () => {
    if (!token) return;
    setConfirming(true);
    setConfirmError(null);
    try {
      await confirmAssociateByToken(token);
      setReviewDialogOpen(false);
      setSuccess(true);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 410) {
        setExpired(true);
        return;
      }
      setConfirmError(
        userFacingError(caught, "Não foi possível confirmar seus dados."),
      );
    } finally {
      setConfirming(false);
    }
  };

  const openEditPhase = () => {
    setReviewDialogOpen(false);
    setPhase("edit");
    setConfirmError(null);
  };

  const submit = async (values: AssociateSelfServiceValues) => {
    setSaving(true);
    setSaveError(null);
    try {
      const updated = await updateAssociateByToken(token, values);
      setCreatedAccess(!alreadyUser && values.wantsUser && Boolean(updated.isUser));
      setSuccess(true);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 410) {
        setExpired(true);
        return;
      }
      setSaveError(
        userFacingError(caught, "Não foi possível salvar suas informações."),
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12">
        <MusicLoader label="Carregando formulário…" />
      </div>
    );
  }

  if (expired) {
    return (
      <StatusMessage
        title="Link expirado"
        message="Este link de atualização não está mais disponível. Solicite um novo link à diretoria."
      />
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-lg space-y-4 px-4 py-12">
        <p
          className="rounded-xl bg-[var(--destructive)]/10 p-4 text-sm text-[var(--destructive)]"
          role="alert"
        >
          {loadError}
        </p>
        <button
          type="button"
          className="btn-primary min-h-11 px-4"
          onClick={loadForm}
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  if (success) {
    return (
      <StatusMessage
        title="Cadastro atualizado"
        message={
          createdAccess
            ? "Suas informações foram salvas e o acesso ao portal foi criado. Entre com Google usando o mesmo e-mail ou com o usuário e senha que você definiu."
            : "Obrigado por manter seu cadastro em dia."
        }
      />
    );
  }

  if (phase === "review" && loadedAssociate) {
    const reviewBody = (
      <AssociateRegistrationReviewPanel
        associate={loadedAssociate}
        confirming={confirming}
        confirmError={confirmError}
        onConfirm={() => void confirmRegistration()}
        onEdit={openEditPhase}
      />
    );

    return (
      <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        <p className="text-center text-sm text-[var(--muted)]">
          {associateName
            ? `Olá, ${associateName}. Antes de alterar algo, confira seus dados.`
            : "Antes de alterar algo, confira seus dados."}
        </p>
        {reviewDialogOpen ? (
          <EntityDialog
            open
            title="Conferir seus dados"
            description="Confira as informações do seu cadastro."
            size="lg"
            placement="mobile-full"
            closeOnBackdropClick={false}
            confirmBeforeClose={false}
            onClose={() => setReviewDialogOpen(false)}
          >
            {reviewBody}
          </EntityDialog>
        ) : (
          <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-soft)]">
            <header className="border-b border-[var(--border)] px-4 py-3 sm:px-6">
              <h1 className="text-lg font-semibold">Conferir seus dados</h1>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Confira as informações do seu cadastro.
              </p>
            </header>
            {reviewBody}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
      <FormProvider {...form}>
        <FormView
          eyebrow="Associado"
          title="Atualizar cadastro"
          description={
            associateName
              ? `Olá, ${associateName}. Altere o que precisar e envie.`
              : "Altere o que precisar e envie."
          }
          onSubmit={form.handleSubmit(submit)}
          noValidate
          formClassName="space-y-5"
        >
          {saveError ? (
            <p
              className="rounded-xl bg-[var(--destructive)]/10 p-3 text-sm text-[var(--destructive)]"
              role="alert"
            >
              {saveError}
            </p>
          ) : null}

          <FormStageBlock title="Identificação" surface="plain">
            <FormStageField<AssociateSelfServiceValues>
              name="firstName"
              label="Nome"
              type="text"
              required
            />
            <FormStageField<AssociateSelfServiceValues>
              name="lastName"
              label="Sobrenome"
              type="text"
              required
            />
            <FormStageField<AssociateSelfServiceValues>
              name="birthDate"
              label="Data de nascimento"
              type="date"
              optionalMessage="Opcional."
            />
            <FormStageField<AssociateSelfServiceValues>
              name="cpf"
              label="CPF"
              type="text"
              inputMode="numeric"
              formatValue={formatCpf}
              optionalMessage="Opcional."
            />
            <FormStageField<AssociateSelfServiceValues>
              name="rg"
              label="RG"
              type="text"
              optionalMessage="Opcional."
            />
          </FormStageBlock>

          <FormStageBlock title="Contato" surface="plain">
            <FormStageField<AssociateSelfServiceValues>
              name="phone"
              label="Telefone"
              type="tel"
              required
              formatValue={formatPhoneNumber}
            />
            <EmailField />
          </FormStageBlock>

          <FormStageBlock title="Endereço" surface="plain">
            <StructuredAddressFields<AssociateSelfServiceValues>
              syncComposedAddress
              showLegacyAddressField
            />
          </FormStageBlock>

          <FormStageBlock title="Outros dados" surface="plain">
            <MaritalStatusField />
            <FormStageField<AssociateSelfServiceValues>
              name="profession"
              label="Profissão"
              type="text"
              optionalMessage="Opcional."
            />
            <ProfilePhotoUploadField<AssociateSelfServiceValues>
              name="photoUrl"
              label="Foto"
              optionalMessage="Opcional. Envie do aparelho; links externos não são aceitos."
              disabled={saving}
              uploadFile={(file) => uploadAssociatePhotoByToken(token, file)}
            />
          </FormStageBlock>

          {!alreadyUser ? (
            <FormStageBlock title="Acesso ao portal" surface="plain">
              <WantsUserField disabled={saving} />
              <AccessCredentialsFields disabled={saving} />
            </FormStageBlock>
          ) : null}

          <div className="flex justify-end">
            <button
              type="submit"
              className="btn-primary min-h-12 w-full px-5 sm:w-auto"
              disabled={saving}
            >
              {saving ? "Salvando…" : "Salvar dados"}
            </button>
          </div>
        </FormView>
      </FormProvider>
    </div>
  );
}

function EmailField() {
  const wantsUser = useWatch<AssociateSelfServiceValues, "wantsUser">({
    name: "wantsUser",
  });
  return (
    <FormStageField<AssociateSelfServiceValues>
      name="email"
      label="E-mail"
      type="email"
      required={wantsUser}
      optionalMessage={
        wantsUser
          ? undefined
          : "Opcional. Necessário se quiser criar acesso ao portal."
      }
      infoMessage={
        wantsUser
          ? "Usado para entrar com Google ou recuperar a senha."
          : undefined
      }
    />
  );
}

function WantsUserField({ disabled }: { disabled: boolean }) {
  const { control, setValue, trigger } =
    useFormContext<AssociateSelfServiceValues>();
  return (
    <Controller
      name="wantsUser"
      control={control}
      render={({ field, fieldState }) => {
        const state = resolveFieldValidationState({
          hasError: Boolean(fieldState.error),
          untouchedGeneratedValue: false,
          emptyOptionalField: !field.value,
          hasOptionalMessage: true,
          hasBeenValidated: fieldState.isDirty || fieldState.isTouched,
          hasValue: field.value,
        });
        const message = resolveFieldMessage({
          errorMessage: fieldState.error?.message,
          state,
          optionalMessage:
            "Cria conta com perfis sócio e amigos. Depois você entra com Google (mesmo e-mail) ou com usuário e senha.",
        });
        return (
          <FormFieldValidationShell
            label="Quero acesso ao portal"
            state={state}
            message={message}
            renderControl={({ describedBy, invalid, className }) => (
              <div className={className}>
                <IconCheckbox
                  name={field.name}
                  label="Quero ser usuário do portal"
                  icon="person_add"
                  checked={field.value}
                  disabled={disabled}
                  aria-describedby={describedBy}
                  aria-invalid={invalid || undefined}
                  onChange={(checked) => {
                    field.onChange(checked);
                    if (!checked) {
                      setValue("username", "", { shouldDirty: true });
                      setValue("password", "", { shouldDirty: true });
                      setValue("confirmPassword", "", { shouldDirty: true });
                    }
                    void trigger(["email", "username", "password", "confirmPassword"]);
                  }}
                />
              </div>
            )}
          />
        );
      }}
    />
  );
}

function AccessCredentialsFields({ disabled }: { disabled: boolean }) {
  const wantsUser = useWatch<AssociateSelfServiceValues, "wantsUser">({
    name: "wantsUser",
  });
  if (!wantsUser) return null;
  return (
    <>
      <p className="text-sm text-[var(--muted)]">
        Opcional: defina usuário e senha agora. Se preferir, deixe em branco e
        entre depois com Google usando o e-mail informado.
      </p>
      <FormStageField<AssociateSelfServiceValues>
        name="username"
        label="Nome de usuário"
        type="text"
        autoComplete="username"
        disabled={disabled}
        optionalMessage="Opcional. Em branco, a API gera a partir do nome."
      />
      <FormStageField<AssociateSelfServiceValues>
        name="password"
        label="Senha"
        type="password"
        autoComplete="new-password"
        disabled={disabled}
        optionalMessage="Opcional se for entrar só com Google."
      />
      <FormStageField<AssociateSelfServiceValues>
        name="confirmPassword"
        label="Confirmar senha"
        type="password"
        autoComplete="new-password"
        disabled={disabled}
        optionalMessage="Obrigatória só se informar senha."
      />
    </>
  );
}

function MaritalStatusField() {
  const { control } = useFormContext<AssociateSelfServiceValues>();
  const id = useId();
  return (
    <Controller
      name="maritalStatus"
      control={control}
      render={({ field, fieldState }) => {
        const hasValue = String(field.value ?? "").length > 0;
        const state = resolveFieldValidationState({
          hasError: Boolean(fieldState.error),
          untouchedGeneratedValue: false,
          emptyOptionalField: !hasValue,
          hasOptionalMessage: true,
          hasBeenValidated: fieldState.isDirty || fieldState.isTouched,
          hasValue,
        });
        const message = resolveFieldMessage({
          errorMessage: fieldState.error?.message,
          state,
          optionalMessage: "Opcional.",
        });
        return (
          <FormFieldValidationShell
            label="Estado civil"
            state={state}
            message={message}
            renderControl={({ describedBy, invalid, className }) => (
              <IconSelect
                id={id}
                label="Estado civil"
                options={MARITAL_STATUS_OPTIONS}
                value={field.value}
                invalid={invalid}
                describedBy={describedBy}
                triggerClassName={className}
                onBlur={field.onBlur}
                onChange={field.onChange}
              />
            )}
          />
        );
      }}
    />
  );
}

function StatusMessage({ title, message }: { title: string; message: string }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-12 text-center">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-4 text-[var(--muted)]">{message}</p>
    </div>
  );
}
