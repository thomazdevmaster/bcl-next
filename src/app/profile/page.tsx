"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { hasOpenSignupPendency } from "@/domains/users/signupResubmit";

import { MusicLoader } from "@/components/MusicLoader";
import { ActiveRolesSelector } from "@/components/auth/ActiveRolesSelector";
import { SignupPendencyResubmitCard } from "@/components/auth/SignupPendencyResubmitCard";
import { UserAvatar } from "@/components/auth/UserAvatar";
import { EntityDialog } from "@/components/shared/EntityDialog";
import {
  type ResponsiveTabOption,
  ResponsiveTabs,
} from "@/components/shared/ResponsiveTabs";
import { type SessionUser, useAuth } from "@/contexts/AuthContext";
import { normalizeActiveRoles } from "@/core/auth/activeRoles";
import type { AccessRoles } from "@/core/auth/roles";
import type { AppUser } from "@/domains/users/types";
import { apiFetch } from "@/lib/api";
import { formatPhoneNumber, phoneDigits } from "@/lib/formatPhone";
import { sealPassword } from "@/lib/passwordCipher";
import { applyStructuredAddressToPayload } from "@/domains/people/structuredAddress";
import {
  structuredAddressFromRecord,
  STRUCTURED_ADDRESS_EMPTY,
  type StructuredAddressFormKey,
} from "@/domains/people/structuredAddress";
import { formatPostalCode } from "@/domains/people/cep";
import { userFacingError } from "@/lib/userMessages";
import { formatCpf, formatRg } from "@/domains/people/types";
import {
  appendAwaitingApprovalFieldsToPayload,
  showSignupCorrectionProfileFields,
  validateAwaitingApprovalProfileFields,
  type ProfileSelfEditFields,
} from "@/domains/users/profileSelfEdit";
import {
  buildProfileFormFromSession,
  fetchProfileCorrectionPerson,
  personToSessionUserPatch,
  profileCorrectionLoadKey,
} from "@/domains/users/profileSessionForm";

type ProfileForm = {
  name: string;
  email: string;
  phone: string;
  pictureUrl: string;
  birthDate: string;
  cpf: string;
  rg: string;
} & Record<StructuredAddressFormKey, string>;

type ProfileTab = "profile" | "security" | "account";
type ProfileFieldErrors = Partial<
  Record<"name" | "email" | "phone", string>
> &
  Partial<Record<keyof ProfileSelfEditFields, string>>;

const profileTabs: ResponsiveTabOption<ProfileTab>[] = [
  {
    value: "profile",
    label: "Perfil",
    icon: "person",
    tabId: "profile-tab",
    panelId: "profile-panel",
  },
  {
    value: "security",
    label: "Segurança",
    icon: "lock",
    tabId: "security-tab",
    panelId: "security-panel",
  },
  {
    value: "account",
    label: "Conta",
    icon: "manage_accounts",
    tabId: "account-tab",
    panelId: "account-panel",
  },
];

const inputClass =
  "min-h-12 w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 text-base text-[var(--foreground)] outline-none transition focus-visible:ring-2 focus-visible:ring-[var(--ring)]";

function roleSelectionKey(roles: AccessRoles): string {
  return [...roles].sort().join("|");
}

function toForm(user: SessionUser): ProfileForm {
  return buildProfileFormFromSession(user);
}

export default function ProfilePage() {
  const auth = useAuth();
  const router = useRouter();
  const [form, setForm] = useState<ProfileForm | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ProfileFieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<ProfileTab>("profile");
  const [isPhotoPreviewOpen, setIsPhotoPreviewOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordUpdated, setPasswordUpdated] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletePhrase, setDeletePhrase] = useState("");
  const [accountDeletionSimulated, setAccountDeletionSimulated] =
    useState(false);
  const [draftActiveRoles, setDraftActiveRoles] = useState<AccessRoles>(
    auth.activeRoles,
  );
  const [applyingActiveRoles, setApplyingActiveRoles] = useState(false);
  const [resubmitUnlocked, setResubmitUnlocked] = useState(false);
  const profileCorrectionFetchedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    setDraftActiveRoles(auth.activeRoles);
  }, [auth.activeRoles]);

  const userId = auth.user?.id;
  const approvalStatus = auth.user?.approvalStatus;
  const signupPendencyMessage = auth.user?.signupPendencyMessage ?? null;

  useEffect(() => {
    if (!auth.isHydrated) return;
    if (!auth.isLoggedIn) {
      router.push("/login");
      return;
    }
    const user = auth.user;
    if (!user) return;

    const needsPersonDetails = showSignupCorrectionProfileFields(
      user.approvalStatus,
      hasOpenSignupPendency(user),
    );
    if (!needsPersonDetails) {
      profileCorrectionFetchedKeyRef.current = null;
      setForm(toForm(user));
      return;
    }

    setForm((current) => current ?? toForm(user));

    const loadKey = profileCorrectionLoadKey(user);
    if (profileCorrectionFetchedKeyRef.current === loadKey) {
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        const [me, person] = await Promise.all([
          apiFetch<SessionUser>("/auth/me"),
          fetchProfileCorrectionPerson(),
        ]);
        if (cancelled) return;
        profileCorrectionFetchedKeyRef.current = loadKey;
        auth.updateProfile({ ...me, ...personToSessionUserPatch(person) });
        setForm(buildProfileFormFromSession(me, person));
      } catch {
        if (!cancelled) {
          setForm(toForm(user));
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    auth.isHydrated,
    auth.isLoggedIn,
    auth.updateProfile,
    userId,
    approvalStatus,
    signupPendencyMessage,
    router,
  ]);

  const onPhotoFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (result) updateField("pictureUrl", result);
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const onSave = async () => {
    if (!form || !auth.user) return;
    setError(null);
    setSaved(false);
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const digits = phoneDigits(form.phone);
    const nextFieldErrors: ProfileFieldErrors = {};
    if (!name) {
      nextFieldErrors.name = "Informe seu nome completo.";
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextFieldErrors.email = "Informe um e-mail válido.";
    }
    if (digits.length > 0 && (digits.length < 10 || digits.length > 11)) {
      nextFieldErrors.phone =
        "Informe um telefone com DDD, com 10 ou 11 dígitos.";
    }
    const showCorrectionFields = showSignupCorrectionProfileFields(
      auth.user.approvalStatus,
      hasOpenSignupPendency(auth.user),
    );
    if (showCorrectionFields) {
      const extendedErrors = validateAwaitingApprovalProfileFields({
        birthDate: form.birthDate,
        cpf: form.cpf,
        rg: form.rg,
      });
      Object.assign(nextFieldErrors, extendedErrors);
    }
    setFieldErrors(nextFieldErrors);
    if (Object.keys(nextFieldErrors).length > 0) {
      return;
    }

    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        name,
        email: email || "",
        phone: form.phone.trim(),
        pictureUrl: form.pictureUrl.trim(),
      };
      applyStructuredAddressToPayload(payload, form);
      if (showCorrectionFields) {
        appendAwaitingApprovalFieldsToPayload(payload, {
          birthDate: form.birthDate,
          cpf: form.cpf,
          rg: form.rg,
        });
      }
      const updated = await apiFetch<SessionUser>('/auth/me', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      auth.updateProfile(updated);
      if (showCorrectionFields) {
        try {
          const person = await fetchProfileCorrectionPerson();
          auth.updateProfile(personToSessionUserPatch(person));
          setForm(buildProfileFormFromSession(updated, person));
        } catch {
          setForm(buildProfileFormFromSession(updated));
        }
      } else {
        setForm(toForm(updated));
      }
      setSaved(true);
      if (hasOpenSignupPendency(updated)) {
        setResubmitUnlocked(true);
      }
    } catch (caught) {
      setError(userFacingError(caught));
    } finally {
      setSaving(false);
    }
  };

  const onPasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError(null);
    if (!currentPassword) {
      setPasswordError("Informe sua senha atual.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("A senha precisa ter pelo menos 8 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("A confirmação não confere com a nova senha.");
      return;
    }

    setPasswordSaving(true);
    try {
      const [sealedCurrent, sealedNext] = await Promise.all([
        sealPassword(currentPassword),
        sealPassword(newPassword),
      ]);
      const updated = await apiFetch<AppUser>("/auth/password", {
        method: "POST",
        body: JSON.stringify({
          currentPassword: sealedCurrent,
          newPassword: sealedNext,
        }),
      });
      auth.updateProfile({
        mustChangePassword: updated.mustChangePassword ?? false,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordUpdated(true);
    } catch (caught) {
      setPasswordError(userFacingError(caught));
    } finally {
      setPasswordSaving(false);
    }
  };

  const updateField = (field: keyof ProfileForm, value: string) => {
    setForm((current) => (current ? { ...current, [field]: value } : current));
    if (
      field === "name" ||
      field === "email" ||
      field === "phone" ||
      field === "birthDate" ||
      field === "cpf" ||
      field === "rg"
    ) {
      setFieldErrors((current) => ({ ...current, [field]: undefined }));
    }
    setError(null);
    setSaved(false);
  };

  const closePasswordDialog = () => {
    setPasswordDialogOpen(false);
    setPasswordError(null);
    setPasswordUpdated(false);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const confirmLogout = async () => {
    setLogoutError(null);
    setLoggingOut(true);
    try {
      await auth.logout();
      setLogoutDialogOpen(false);
      router.push("/");
    } catch (caught) {
      setLogoutError(userFacingError(caught));
    } finally {
      setLoggingOut(false);
    }
  };

  const closeDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setDeletePhrase("");
  };

  const originalForm = useMemo(
    () => (auth.user && form ? toForm(auth.user) : null),
    [auth.user, form],
  );
  const hasChanges = useMemo(() => {
    if (!form || !originalForm) return false;
    return (
      form.name.trim() !== originalForm.name.trim() ||
      form.email.trim().toLowerCase() !==
        originalForm.email.trim().toLowerCase() ||
      phoneDigits(form.phone) !== phoneDigits(originalForm.phone) ||
      (Object.keys(STRUCTURED_ADDRESS_EMPTY) as StructuredAddressFormKey[]).some(
        (key) => form[key].trim() !== originalForm[key].trim(),
      ) ||
      form.pictureUrl.trim() !== originalForm.pictureUrl.trim() ||
      form.birthDate.trim() !== originalForm.birthDate.trim() ||
      form.cpf.replace(/\D/g, "") !== originalForm.cpf.replace(/\D/g, "") ||
      form.rg.replace(/[^A-Za-z0-9]/g, "") !==
        originalForm.rg.replace(/[^A-Za-z0-9]/g, "")
    );
  }, [form, originalForm]);

  useEffect(() => {
    if (hasChanges) {
      setResubmitUnlocked(false);
    }
  }, [hasChanges]);

  if (!auth.isHydrated || !auth.isLoggedIn || !auth.user || !form) return null;

  const displayedPhoto = form.pictureUrl || auth.user.pictureUrl || "";

  const forcedPasswordChange = Boolean(auth.user.mustChangePassword);
  const normalizedDraft = normalizeActiveRoles(
    draftActiveRoles,
    auth.accountRoles,
  );
  const activeRolesPending =
    roleSelectionKey(normalizedDraft) !== roleSelectionKey(auth.activeRoles);
  const canPickMultipleRoles = auth.accountRoles.length > 1;
  const showCorrectionFields = showSignupCorrectionProfileFields(
    auth.user.approvalStatus,
    hasOpenSignupPendency(auth.user),
  );

  const applyActiveRoles = () => {
    if (!activeRolesPending || applyingActiveRoles) return;
    setApplyingActiveRoles(true);
    auth.setActiveRoles(normalizedDraft);
    window.location.assign("/");
  };

  return (
    <main className="mx-auto min-h-[70vh] w-full max-w-6xl p-1">
      <header className="mb-6 sm:mb-8">
        <h1 className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
          Seu perfil
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)] sm:text-base">
          Atualize suas informações, preferências de acesso e segurança da
          conta.
        </p>
      </header>

      <ResponsiveTabs
        label="Configurações da conta"
        options={profileTabs}
        value={activeTab}
        onChange={setActiveTab}
        actions={
          <button
            type="button"
            aria-label="Sair da conta"
            onClick={() => {
              setLogoutError(null);
              setLogoutDialogOpen(true);
            }}
            className="btn-danger ml-auto inline-flex min-h-11 shrink-0 items-center justify-center px-4 text-sm"
          >
            Sair
          </button>
        }
      >
        {activeTab === "profile" ? (
          <div
            role="tabpanel"
            id="profile-panel"
            aria-labelledby="profile-tab"
            className="min-w-0"
          >
            <div className="grid min-w-0 gap-4 bg-[var(--card-secondary)] p-4 sm:p-6 md:grid-cols-[minmax(0,1.15fr)_minmax(20rem,0.85fr)] md:items-stretch">
              <div className="flex min-w-0 items-center gap-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:gap-6 sm:p-6">
                <div className="group relative size-28 shrink-0 overflow-hidden rounded-full bg-[var(--accent)]">
                  {displayedPhoto ? (
                    <UserAvatar
                      url={displayedPhoto}
                      name={form.name || auth.user.name}
                      className="size-full rounded-full object-cover"
                    />
                  ) : (
                    <Image
                      src="/imgs/avatar-default.svg"
                      alt=""
                      width={112}
                      height={112}
                      sizes="112px"
                      unoptimized
                      className="rounded-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center gap-1 bg-black/25 opacity-100 transition-opacity duration-150 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 motion-reduce:transition-none">
                    <label className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full bg-[var(--card)] text-[var(--foreground)] shadow-sm focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--ring)]">
                      <span
                        className="material-icons text-lg"
                        aria-hidden="true"
                      >
                        photo_camera
                      </span>
                      <span className="sr-only">Alterar foto</span>
                      <input
                        type="file"
                        accept="image/*"
                        aria-label="Selecionar nova foto de perfil"
                        className="sr-only"
                        onChange={onPhotoFile}
                      />
                    </label>
                    {displayedPhoto ? (
                      <button
                        type="button"
                        aria-label="Ver foto do perfil"
                        title="Ver foto"
                        onClick={() => setIsPhotoPreviewOpen(true)}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-[var(--card)] text-[var(--foreground)] shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
                      >
                        <span
                          className="material-icons text-lg"
                          aria-hidden="true"
                        >
                          visibility
                        </span>
                      </button>
                    ) : null}
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="break-words text-xl font-bold">
                    {form.name || "Seu perfil"}
                  </h2>
                  <p className="mt-1 break-all text-sm text-[var(--muted)]">
                    {form.email || "E-mail não informado"}
                  </p>
                  <p className="mt-2 break-all text-xs text-[var(--muted)]">
                    Usuário:{" "}
                    <strong className="text-[var(--foreground)]">
                      {auth.user.username}
                    </strong>
                  </p>
                </div>
              </div>
              <section className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6">
                <h3 className="text-lg font-bold">Acesso ao sistema</h3>
                <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                  Marque os perfis que deseja usar e recarregue a sessão. A
                  alteração só vale após confirmar — você pode ajustar a seleção
                  sem recarregar a cada clique.
                </p>
                <div className="mt-5 flex flex-col gap-4">
                  <ActiveRolesSelector
                    accountRoles={auth.accountRoles}
                    activeRoles={draftActiveRoles}
                    disabled={applyingActiveRoles}
                    onChange={setDraftActiveRoles}
                  />
                  {canPickMultipleRoles || activeRolesPending ? (
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-[var(--muted)]" role="status">
                        {activeRolesPending
                          ? "Há alterações nos perfis ativos ainda não aplicadas."
                          : "Perfis ativos iguais à sessão atual."}
                      </p>
                      <button
                        type="button"
                        className="btn-primary min-h-11 w-full shrink-0 sm:w-auto"
                        disabled={!activeRolesPending || applyingActiveRoles}
                        onClick={applyActiveRoles}
                      >
                        {applyingActiveRoles ? (
                          <MusicLoader compact label="Recarregando…" />
                        ) : (
                          "Recarregar com perfis selecionados"
                        )}
                      </button>
                    </div>
                  ) : null}
                </div>
              </section>
            </div>

            <div className="p-4 sm:p-7">
              <form
                noValidate
                className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6"
                onSubmit={(event) => {
                  event.preventDefault();
                  void onSave();
                }}
              >
                <div className="border-b border-[var(--border)] pb-4">
                  <h3 className="text-lg font-bold">Informações pessoais</h3>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {showCorrectionFields
                      ? "Corrija seus dados conforme a pendência informada pela secretaria e salve antes de reenviar para análise."
                      : "Mantenha seus dados de contato atualizados."}
                  </p>
                </div>
                <div className="mt-5 grid min-w-0 gap-4 sm:grid-cols-2">
                  <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold">
                    Nome completo
                    <input
                      className={inputClass}
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={
                        fieldErrors.name ? "profile-name-error" : undefined
                      }
                      value={form.name}
                      onChange={(event) =>
                        updateField("name", event.target.value)
                      }
                      autoComplete="name"
                    />
                    {fieldErrors.name ? (
                      <span
                        id="profile-name-error"
                        className="text-sm text-[var(--destructive)]"
                      >
                        {fieldErrors.name}
                      </span>
                    ) : null}
                  </label>
                  <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold">
                    E-mail
                    <input
                      className={inputClass}
                      type="email"
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={
                        fieldErrors.email ? "profile-email-error" : undefined
                      }
                      value={form.email}
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
                      autoComplete="email"
                      inputMode="email"
                      placeholder="seu@email.com"
                    />
                    {fieldErrors.email ? (
                      <span
                        id="profile-email-error"
                        className="text-sm text-[var(--destructive)]"
                      >
                        {fieldErrors.email}
                      </span>
                    ) : null}
                  </label>
                  {showCorrectionFields ? (
                    <>
                      <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold">
                        Data de nascimento
                        <input
                          className={inputClass}
                          type="date"
                          aria-invalid={Boolean(fieldErrors.birthDate)}
                          aria-describedby={
                            fieldErrors.birthDate
                              ? "profile-birthDate-error"
                              : undefined
                          }
                          value={form.birthDate}
                          onChange={(event) =>
                            updateField("birthDate", event.target.value)
                          }
                          autoComplete="bday"
                        />
                        {fieldErrors.birthDate ? (
                          <span
                            id="profile-birthDate-error"
                            className="text-sm text-[var(--destructive)]"
                          >
                            {fieldErrors.birthDate}
                          </span>
                        ) : null}
                      </label>
                      <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold">
                        CPF
                        <input
                          className={inputClass}
                          aria-invalid={Boolean(fieldErrors.cpf)}
                          aria-describedby={
                            fieldErrors.cpf ? "profile-cpf-error" : undefined
                          }
                          value={form.cpf}
                          onChange={(event) =>
                            updateField("cpf", formatCpf(event.target.value))
                          }
                          autoComplete="off"
                          inputMode="numeric"
                          placeholder="000.000.000-00"
                        />
                        {fieldErrors.cpf ? (
                          <span
                            id="profile-cpf-error"
                            className="text-sm text-[var(--destructive)]"
                          >
                            {fieldErrors.cpf}
                          </span>
                        ) : null}
                      </label>
                      <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold sm:col-span-2">
                        RG
                        <input
                          className={inputClass}
                          aria-invalid={Boolean(fieldErrors.rg)}
                          aria-describedby={
                            fieldErrors.rg ? "profile-rg-error" : undefined
                          }
                          value={form.rg}
                          onChange={(event) =>
                            updateField("rg", formatRg(event.target.value))
                          }
                          autoComplete="off"
                          placeholder="Documento de identidade"
                        />
                        {fieldErrors.rg ? (
                          <span
                            id="profile-rg-error"
                            className="text-sm text-[var(--destructive)]"
                          >
                            {fieldErrors.rg}
                          </span>
                        ) : null}
                      </label>
                    </>
                  ) : null}
                  <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold">
                    Telefone
                    <input
                      className={inputClass}
                      type="tel"
                      aria-invalid={Boolean(fieldErrors.phone)}
                      aria-describedby={
                        fieldErrors.phone ? "profile-phone-error" : undefined
                      }
                      value={form.phone}
                      onChange={(event) =>
                        updateField(
                          "phone",
                          formatPhoneNumber(event.target.value),
                        )
                      }
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder="(35) 99999-9999"
                    />
                    {fieldErrors.phone ? (
                      <span
                        id="profile-phone-error"
                        className="text-sm text-[var(--destructive)]"
                      >
                        {fieldErrors.phone}
                      </span>
                    ) : null}
                  </label>
                  <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold">
                    CEP
                    <input
                      className={inputClass}
                      value={form.postalCode}
                      onChange={(event) =>
                        updateField(
                          "postalCode",
                          formatPostalCode(event.target.value),
                        )
                      }
                      autoComplete="postal-code"
                      inputMode="numeric"
                      placeholder="00000-000"
                    />
                  </label>
                  <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold sm:col-span-2">
                    Logradouro
                    <input
                      className={inputClass}
                      value={form.street}
                      onChange={(event) =>
                        updateField("street", event.target.value)
                      }
                      autoComplete="address-line1"
                    />
                  </label>
                  <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold">
                    Número
                    <input
                      className={inputClass}
                      value={form.addressNumber}
                      onChange={(event) =>
                        updateField("addressNumber", event.target.value)
                      }
                      placeholder="S/N"
                    />
                  </label>
                  {showCorrectionFields ? (
                    <>
                      <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold">
                        Complemento
                        <input
                          className={inputClass}
                          value={form.complement}
                          onChange={(event) =>
                            updateField("complement", event.target.value)
                          }
                          autoComplete="address-line2"
                          placeholder="Apto, bloco…"
                        />
                      </label>
                      <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold">
                        Unidade
                        <input
                          className={inputClass}
                          value={form.unit}
                          onChange={(event) =>
                            updateField("unit", event.target.value)
                          }
                          placeholder="Opcional"
                        />
                      </label>
                    </>
                  ) : null}
                  <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold">
                    Bairro
                    <input
                      className={inputClass}
                      value={form.neighborhood}
                      onChange={(event) =>
                        updateField("neighborhood", event.target.value)
                      }
                    />
                  </label>
                  <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold">
                    Cidade
                    <input
                      className={inputClass}
                      value={form.city}
                      onChange={(event) =>
                        updateField("city", event.target.value)
                      }
                    />
                  </label>
                  <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold">
                    UF
                    <input
                      className={inputClass}
                      value={form.state}
                      onChange={(event) =>
                        updateField("state", event.target.value.toUpperCase().slice(0, 2))
                      }
                      maxLength={2}
                    />
                  </label>
                  <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold sm:col-span-2">
                    URL da foto (opcional)
                    <input
                      className={inputClass}
                      type="url"
                      value={
                        form.pictureUrl.startsWith("data:")
                          ? ""
                          : form.pictureUrl
                      }
                      onChange={(event) =>
                        updateField("pictureUrl", event.target.value)
                      }
                      placeholder="https://…"
                    />
                    <span className="text-xs font-normal text-[var(--muted)]">
                      Envie uma imagem acima ou cole um link público.
                    </span>
                  </label>
                </div>

                {error ? (
                  <p
                    className="mt-4 text-sm font-medium text-[var(--destructive)]"
                    role="alert"
                  >
                    {error}
                  </p>
                ) : null}
                {saved && !error ? (
                  <p
                    className="mt-4 text-sm text-[var(--color-brand-strong)]"
                    role="status"
                  >
                    Perfil atualizado.
                  </p>
                ) : null}

                <div className="mt-6 flex justify-end border-t border-[var(--border)] pt-5">
                  <button
                    type="submit"
                    className="btn-primary min-h-11 w-full sm:w-auto"
                    disabled={saving || !hasChanges}
                  >
                    {saving ? (
                      <MusicLoader compact label="Salvando…" />
                    ) : (
                      "Salvar mudanças"
                    )}
                  </button>
                </div>
                {auth.user ? (
                  <SignupPendencyResubmitCard
                    user={auth.user}
                    resubmitEnabled={resubmitUnlocked}
                    onSessionUpdated={(updated) => {
                      auth.updateProfile(updated);
                      setResubmitUnlocked(false);
                    }}
                  />
                ) : null}
              </form>
            </div>
          </div>
        ) : activeTab === "security" ? (
          <div
            role="tabpanel"
            id="security-panel"
            aria-labelledby="security-tab"
            className="p-4 sm:p-7"
          >
            <div className="mb-5 border-b border-[var(--border)] pb-5">
              <h2 className="text-xl font-bold">Acesso e segurança</h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--muted)]">
                Gerencie a senha usada para acessar sua conta.
              </p>
            </div>
            <div className="grid gap-4">
              <section className="flex min-w-0 flex-col justify-between gap-5 rounded-2xl border border-[var(--border)] bg-[var(--card-secondary)] p-5 sm:p-6">
                <div>
                  <h3 className="font-semibold">Senha</h3>
                  <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                    {forcedPasswordChange
                      ? "Sua senha inicial precisa ser alterada para manter a conta protegida."
                      : "Altere sua senha para manter a conta protegida."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPasswordError(null);
                    setPasswordUpdated(false);
                    setPasswordDialogOpen(true);
                  }}
                  className="btn-outline-primary min-h-11 w-full sm:w-auto"
                >
                  Alterar senha
                </button>
              </section>
            </div>
          </div>
        ) : (
          <div
            role="tabpanel"
            id="account-panel"
            aria-labelledby="account-tab"
            className="p-4 sm:p-7"
          >
            <div className="mb-5 border-b border-[var(--border)] pb-5">
              <h2 className="text-xl font-bold">Conta</h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--muted)]">
                Ações que afetam sua conta e seus dados.
              </p>
            </div>
            <section className="flex min-w-0 flex-col justify-between gap-5 rounded-2xl border border-[var(--destructive)]/50 bg-[var(--card-secondary)] p-5 sm:flex-row sm:items-center sm:p-6">
              <div className="min-w-0">
                <h3 className="font-semibold">Excluir conta</h3>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--muted)]">
                  A exclusão ainda é uma simulação. Nenhum dado será removido.
                  Para confirmar, digite{" "}
                  <strong className="text-[var(--foreground)]">
                    excluir conta
                  </strong>
                  .
                </p>
                {accountDeletionSimulated ? (
                  <p
                    className="mt-3 text-sm text-[var(--color-brand-strong)]"
                    role="status"
                  >
                    Simulação concluída com sucesso.
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => {
                  setDeletePhrase("");
                  setDeleteDialogOpen(true);
                }}
                className="btn-danger min-h-11 w-full shrink-0 sm:w-auto"
              >
                Excluir conta
              </button>
            </section>
          </div>
        )}
      </ResponsiveTabs>
      <EntityDialog
        open={isPhotoPreviewOpen && Boolean(displayedPhoto)}
        title="Foto do perfil"
        size="xl"
        placement="center"
        closeOnBackdropClick
        confirmBeforeClose={false}
        onClose={() => setIsPhotoPreviewOpen(false)}
      >
        {displayedPhoto ? (
          <div className="flex min-h-0 items-center justify-center p-3 sm:p-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={displayedPhoto}
              alt={`Foto de ${form.name}`}
              className="max-h-[min(76dvh,720px)] max-w-full object-contain"
            />
          </div>
        ) : null}
      </EntityDialog>

      <EntityDialog
        open={passwordDialogOpen}
        title="Alterar senha"
        description={
          forcedPasswordChange
            ? "Sua senha inicial precisa ser substituída por uma nova senha."
            : "Informe a senha atual e escolha uma nova senha."
        }
        placement="center"
        onClose={closePasswordDialog}
      >
        {passwordUpdated ? (
          <div className="flex flex-col gap-5 p-4 sm:p-6">
            <p
              className="text-sm text-[var(--color-brand-strong)]"
              role="status"
            >
              Senha atualizada com sucesso.
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                className="btn-primary min-h-11 w-full sm:w-auto"
                onClick={closePasswordDialog}
              >
                Concluir
              </button>
            </div>
          </div>
        ) : (
          <form
            noValidate
            className="flex flex-col gap-4 p-4 sm:p-6"
            onSubmit={onPasswordSubmit}
          >
            <label className="flex flex-col gap-2 text-sm font-medium">
              {forcedPasswordChange ? "Senha inicial" : "Senha atual"}
              <input
                className={inputClass}
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                type="password"
                placeholder={
                  forcedPasswordChange
                    ? "Senha que você recebeu"
                    : "Sua senha atual"
                }
                autoComplete="current-password"
                required
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium">
              Nova senha
              <input
                className={inputClass}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                type="password"
                placeholder="Mínimo de 8 caracteres"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium">
              Confirmar nova senha
              <input
                className={inputClass}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                type="password"
                placeholder="Repita a nova senha"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>
            {passwordError ? (
              <p className="text-sm text-[var(--destructive)]" role="alert">
                {passwordError}
              </p>
            ) : null}
            <div className="sticky bottom-0 flex flex-col-reverse gap-2 border-t border-[var(--border)] bg-[var(--card)] pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="btn-outline-primary min-h-11 w-full sm:w-auto"
                onClick={closePasswordDialog}
                disabled={passwordSaving}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn-primary min-h-11 w-full sm:w-auto"
                disabled={passwordSaving}
              >
                {passwordSaving ? (
                  <MusicLoader compact label="Salvando…" />
                ) : (
                  "Salvar nova senha"
                )}
              </button>
            </div>
          </form>
        )}
      </EntityDialog>

      <EntityDialog
        open={logoutDialogOpen}
        title="Sair da conta?"
        description="Você precisará entrar novamente para acessar sua área de gestão."
        closeOnBackdropClick
        onClose={() => setLogoutDialogOpen(false)}
      >
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          {logoutError ? (
            <p className="text-sm text-[var(--destructive)]" role="alert">
              {logoutError}
            </p>
          ) : null}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              className="btn-outline-primary min-h-11 w-full sm:w-auto"
              onClick={() => setLogoutDialogOpen(false)}
              disabled={loggingOut}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn-danger min-h-11 w-full sm:w-auto"
              onClick={() => void confirmLogout()}
              disabled={loggingOut}
            >
              {loggingOut ? (
                <MusicLoader compact label="Saindo…" />
              ) : (
                "Sair da conta"
              )}
            </button>
          </div>
        </div>
      </EntityDialog>

      <EntityDialog
        open={deleteDialogOpen}
        title={
          accountDeletionSimulated
            ? "Simulação concluída"
            : "Confirmar exclusão da conta"
        }
        description={
          accountDeletionSimulated
            ? "A simulação foi concluída. Nenhum dado foi removido."
            : "Esta ação é apenas uma simulação e não exclui sua conta nem seus dados."
        }
        closeOnBackdropClick
        onClose={closeDeleteDialog}
      >
        {accountDeletionSimulated ? (
          <div className="flex flex-col gap-5 p-4 sm:p-6">
            <p
              className="text-sm text-[var(--color-brand-strong)]"
              role="status"
            >
              Conta excluída com sucesso (simulação).
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                className="btn-primary min-h-11 w-full sm:w-auto"
                onClick={closeDeleteDialog}
              >
                Fechar
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4 p-4 sm:p-6">
            <label className="flex flex-col gap-2 text-sm font-medium">
              Digite <strong>excluir conta</strong> para habilitar a confirmação
              <input
                className={inputClass}
                value={deletePhrase}
                onChange={(event) => setDeletePhrase(event.target.value)}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-label="Digite excluir conta para confirmar"
                placeholder="excluir conta"
              />
            </label>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="btn-outline-primary min-h-11 w-full sm:w-auto"
                onClick={closeDeleteDialog}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn-danger min-h-11 w-full sm:w-auto"
                disabled={deletePhrase !== "excluir conta"}
                onClick={() => setAccountDeletionSimulated(true)}
              >
                Excluir conta
              </button>
            </div>
          </div>
        )}
      </EntityDialog>
    </main>
  );
}
