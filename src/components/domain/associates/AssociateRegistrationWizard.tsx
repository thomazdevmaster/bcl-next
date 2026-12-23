"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";

import { FormStageProgress, type FormStageStatus } from "@/components/forms/FormStageProgress";
import { FormView } from "@/components/forms/core/FormView";
import { useAuth } from "@/contexts/AuthContext";
import { hasRole } from "@/core/auth/roles";
import { listAssociateCategories } from "@/domains/associates/api";
import {
  commitAssociateRegistrationPersonal,
  commitAssociateRegistrationProfiles,
  createAssociateRegistrationDraft,
  getAssociateRegistrationDraft,
  submitAssociateRegistration,
  updateAssociateRegistrationDraft,
} from "@/domains/associates/registrationApi";
import {
  applyEmAdmissaoCategoryId,
  associateRegistrationPayloadForApi,
  defaultAssociateRegistrationPayload,
  mergeAssociateRegistrationPayload,
  syncAssociateUserRoles,
} from "@/domains/associates/registrationPayload";
import {
  associateSecretaryStepsFor,
  normalizeAssociateSecretaryStepId,
  shouldCommitPersonalAfterStep,
  type AssociateRegistrationPayload,
} from "@/domains/associates/steps";
import {
  associateSecretaryStepStatuses,
  issuesForAssociateSecretaryStep,
} from "@/domains/associates/secretaryValidation";
import type { AssociateCategory } from "@/domains/associates/types";
import { sealPassword } from "@/lib/passwordCipher";
import type { CatalogInstrument } from "@/domains/instruments/types";
import type { Person } from "@/domains/people/types";
import { apiFetch } from "@/lib/api";
import { userFacingError } from "@/lib/userMessages";

import { AssociateRegistrationExtras } from "./AssociateRegistrationExtras";
import { AssociateRegistrationProfilesStep } from "./AssociateRegistrationProfilesStep";
import { AssociateRegistrationSummaryStep } from "./AssociateRegistrationSummaryStep";
import { EnrollmentActionBar } from "../enrollments/EnrollmentActionBar";
import { EnrollmentPersonalStep } from "../enrollments/EnrollmentPersonalStep";

const draftSchema = z.record(z.string(), z.unknown());

type Props = {
  draftId?: number;
};

export function AssociateRegistrationWizard({ draftId }: Props) {
  const router = useRouter();
  const { roles } = useAuth();
  const form = useForm<AssociateRegistrationPayload>({
    defaultValues: defaultAssociateRegistrationPayload(),
    resolver: zodResolver(draftSchema as never),
    mode: draftId ? "onChange" : "onTouched",
  });
  const [savedId, setSavedId] = useState<number | null>(draftId ?? null);
  const [enrollmentNumber, setEnrollmentNumber] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [maxReachable, setMaxReachable] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [people, setPeople] = useState<Person[]>([]);
  const [categories, setCategories] = useState<AssociateCategory[]>([]);
  const [instruments, setInstruments] = useState<CatalogInstrument[]>([]);
  const [showStepStatus, setShowStepStatus] = useState(Boolean(draftId));
  const [completeSummary, setCompleteSummary] = useState<string | null>(null);
  const lastSaved = useRef(defaultAssociateRegistrationPayload());

  const values = form.watch();
  const steps = useMemo(
    () => associateSecretaryStepsFor(values),
    [values.birthDate],
  );
  const current = steps[Math.min(stepIndex, steps.length - 1)] ?? steps[0];
  const stageStatuses = useMemo<Record<string, FormStageStatus>>(() => {
    if (!showStepStatus) return {};
    return associateSecretaryStepStatuses(values);
  }, [showStepStatus, values]);

  const categoryName = useMemo(() => {
    const id = applyEmAdmissaoCategoryId(categories);
    const row = categories.find((item) => String(item.id) === id);
    return row?.name ?? "Em admissão";
  }, [categories]);

  useEffect(() => {
    if (stepIndex > steps.length - 1) {
      setStepIndex(steps.length - 1);
    }
  }, [stepIndex, steps.length]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [peopleRows, instrumentRows, categoryRows] = await Promise.all([
          apiFetch<Person[]>("/people"),
          apiFetch<CatalogInstrument[]>("/instruments"),
          listAssociateCategories(),
        ]);
        if (cancelled) return;
        setPeople(peopleRows);
        setInstruments(instrumentRows);
        const activeCategories = categoryRows.filter((item) => item.active);
        setCategories(activeCategories);
        const emAdmissaoId = applyEmAdmissaoCategoryId(activeCategories);

        if (draftId) {
          const detail = await getAssociateRegistrationDraft(draftId);
          if (cancelled) return;
          const payload = mergeAssociateRegistrationPayload(detail.payload);
          if (emAdmissaoId) payload.categoryId = emAdmissaoId;
          form.reset(payload);
          lastSaved.current = payload;
          setSavedId(detail.id);
          setEnrollmentNumber(detail.enrollmentNumber);
          const loadedSteps = associateSecretaryStepsFor(payload);
          const normalizedStep = normalizeAssociateSecretaryStepId(
            detail.currentStep,
          );
          const savedIndex = Math.max(
            0,
            loadedSteps.findIndex((step) => step.id === normalizedStep),
          );
          setStepIndex(savedIndex);
          setMaxReachable(savedIndex);
          setShowStepStatus(true);
          form.clearErrors();
          return;
        }

        const payload = form.getValues();
        if (emAdmissaoId) {
          form.setValue("categoryId", emAdmissaoId);
        }
        form.setValue("registeredAt", payload.registeredAt || new Date().toISOString().slice(0, 10));
      } catch (caught) {
        if (!cancelled) {
          setError(userFacingError(caught, "Não foi possível carregar o assistente."));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [draftId, form]);

  useEffect(() => {
    if (!values.createUser) return;
    form.setValue(
      "roles",
      syncAssociateUserRoles(values.isMusician, values.isStudent),
      { shouldDirty: true },
    );
  }, [form, values.createUser, values.isMusician, values.isStudent]);

  const saveDraftJson = useCallback(
    async (stepId: string, options?: { deferUrlReplace?: boolean }) => {
      const payload = associateRegistrationPayloadForApi(
        form.getValues(),
        undefined,
        lastSaved.current,
      );
      const body = { currentStep: stepId, payload };
      const isCreate = savedId == null;
      const saved =
        isCreate
          ? await createAssociateRegistrationDraft(body)
          : await updateAssociateRegistrationDraft(savedId, body);
      setSavedId(saved.id);
      setEnrollmentNumber(saved.enrollmentNumber);
      const merged = mergeAssociateRegistrationPayload(saved.payload);
      lastSaved.current = merged;
      form.reset(merged, { keepDefaultValues: false });
      if (isCreate && !options?.deferUrlReplace) {
        router.replace(`/gestao/associados/rascunhos/${saved.id}`);
      }
      return saved.id;
    },
    [form, router, savedId],
  );

  async function validateCurrent(): Promise<boolean> {
    const issues = issuesForAssociateSecretaryStep(current.id, form.getValues());
    setShowStepStatus(true);
    if (issues.length === 0) {
      form.clearErrors();
      return true;
    }
    form.clearErrors();
    for (const issue of issues) {
      form.setError(issue.path as never, {
        type: "custom",
        message: issue.message,
      });
    }
    return false;
  }

  async function commitProfilesFromForm(draftId: number) {
    const raw = form.getValues();
    const sealed =
      raw.password.trim().length > 0
        ? await sealPassword(raw.password)
        : undefined;
    const committed = await commitAssociateRegistrationProfiles(
      draftId,
      associateRegistrationPayloadForApi(raw, sealed, lastSaved.current),
    );
    const merged = mergeAssociateRegistrationPayload(committed.payload);
    lastSaved.current = merged;
    form.reset(merged);
    if (committed.temporaryPassword) {
      setCompleteSummary(
        `Usuário criado. Senha temporária: ${committed.temporaryPassword}`,
      );
    }
  }

  async function handleAdvance() {
    setError(null);
    const valid = await validateCurrent();
    if (!valid) return;
    const nextIndex = Math.min(stepIndex + 1, steps.length - 1);
    const nextStep = steps[nextIndex];
    setBusy(true);
    const draftWasNew = savedId == null;
    try {
      const persistStep =
        current.id === "profiles" ? current.id : (nextStep?.id ?? current.id);
      let id = await saveDraftJson(persistStep, {
        deferUrlReplace: draftWasNew,
      });
      if (shouldCommitPersonalAfterStep(current.id, nextStep?.id)) {
        const committed = await commitAssociateRegistrationPersonal(
          id,
          associateRegistrationPayloadForApi(
            form.getValues(),
            undefined,
            lastSaved.current,
          ),
        );
        const merged = mergeAssociateRegistrationPayload(committed.payload);
        lastSaved.current = merged;
        form.reset(merged);
        setEnrollmentNumber(committed.enrollmentNumber);
      }
      if (current.id === "profiles") {
        await commitProfilesFromForm(id);
        id = await saveDraftJson(nextStep?.id ?? current.id, {
          deferUrlReplace: draftWasNew,
        });
      }
      setStepIndex(nextIndex);
      setMaxReachable((value) => Math.max(value, nextIndex));
      if (draftWasNew) {
        router.replace(`/gestao/associados/rascunhos/${id}`);
      }
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível avançar."));
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveDraft() {
    setError(null);
    setBusy(true);
    try {
      await saveDraftJson(current.id);
      router.push("/gestao/associados");
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível salvar o rascunho."));
    } finally {
      setBusy(false);
    }
  }

  function handleCancel() {
    form.reset(lastSaved.current);
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/gestao/associados");
  }

  async function handleBack() {
    setError(null);
    setBusy(true);
    try {
      const prevIndex = Math.max(0, stepIndex - 1);
      const prevStep = steps[prevIndex];
      await saveDraftJson(prevStep?.id ?? current.id);
      setStepIndex(prevIndex);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível salvar o rascunho."));
    } finally {
      setBusy(false);
    }
  }

  async function handleCreate() {
    setError(null);
    const valid = await validateCurrent();
    if (!valid) return;
    const raw = form.getValues();
    const profilesIndex = steps.findIndex((step) => step.id === "profiles");
    if (
      raw.createUser &&
      !lastSaved.current.userAccountCreated &&
      !raw.userAccountCreated
    ) {
      if (profilesIndex >= 0) {
        setStepIndex(profilesIndex);
        setMaxReachable((value) => Math.max(value, profilesIndex));
      }
      setError(
        "O usuário ainda não foi gravado. Em Perfis e acesso, informe nome de usuário e senha e clique em Avançar nessa etapa antes de confirmar.",
      );
      return;
    }
    setBusy(true);
    try {
      const id = await saveDraftJson("summary");
      const result = await submitAssociateRegistration(id);
      const passwordNote = result.temporaryPassword
        ? ` Senha temporária: ${result.temporaryPassword}.`
        : "";
      setCompleteSummary(
        `Associado confirmado. Inscrição ${result.enrollmentNumber}.${passwordNote}`,
      );
      router.push("/gestao/associados");
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível confirmar o cadastro."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <FormProvider {...form}>
      <FormView
        eyebrow="Associados"
        title={savedId ? "Novo associado (rascunho)" : "Novo associado"}
        description={
          enrollmentNumber
            ? `Nº ${enrollmentNumber}. Salve o rascunho a qualquer momento ou confirme na etapa Resumo.`
            : "Cadastro de pessoa e associado na secretaria. A matrícula com documentos é feita depois."
        }
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (stepIndex === steps.length - 1) {
            void handleCreate();
          } else {
            void handleAdvance();
          }
        }}
      >
        {error ? (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        ) : null}
        {completeSummary ? (
          <p role="status" className="text-sm text-[var(--foreground)]">
            {completeSummary}
          </p>
        ) : null}
        <FormStageProgress
          stages={steps}
          active={stepIndex}
          maxReachable={maxReachable}
          onSelect={(index) => {
            if (index <= maxReachable) setStepIndex(index);
          }}
          statuses={showStepStatus ? stageStatuses : {}}
        />
        {current.id === "personal" ? (
          <>
            <EnrollmentPersonalStep
              people={people}
              hideExistingPersonLink
              hideRoleFlags
              showMinorGuardianPendingHint
            />
            <AssociateRegistrationExtras enrollmentNumber={enrollmentNumber} />
          </>
        ) : null}
        {current.id === "profiles" ? (
          <AssociateRegistrationProfilesStep
            instruments={instruments}
            allowExtraRoles={hasRole(roles, "admin")}
          />
        ) : null}
        {current.id === "summary" ? (
          <AssociateRegistrationSummaryStep
            enrollmentNumber={enrollmentNumber}
            categoryName={categoryName}
          />
        ) : null}
        <EnrollmentActionBar
          isFirst={stepIndex === 0}
          isLast={stepIndex === steps.length - 1}
          busy={busy}
          completeLabel="Confirmar e salvar"
          completeBusyLabel="Confirmando…"
          onCancel={handleCancel}
          onBack={() => void handleBack()}
          onSaveDraft={() => void handleSaveDraft()}
          onAdvance={() => void handleAdvance()}
          onComplete={() => void handleCreate()}
        />
      </FormView>
    </FormProvider>
  );
}