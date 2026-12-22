"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";

import { FormStageProgress, type FormStageStatus } from "@/components/forms/FormStageProgress";
import { FormView } from "@/components/forms/core/FormView";
import { useAuth } from "@/contexts/AuthContext";
import { hasRole } from "@/core/auth/roles";
import { listAssociateCategories } from "@/domains/associates/api";
import {
  createAssociateRegistrationDraft,
  submitAssociateRegistration,
  updateAssociateRegistrationDraft,
} from "@/domains/associates/registrationApi";
import {
  associateRegistrationStepsFor,
  type AssociateRegistrationPayload,
} from "@/domains/associates/steps";
import type { AssociateCategory } from "@/domains/associates/types";
import { mergeEnrollmentPayload, impliedEnrollmentRoles } from "@/domains/enrollments/defaults";
import { listEnrollmentRequiredDocuments } from "@/domains/enrollments/api";
import {
  associateRegistrationStepStatuses,
  issuesForAssociateRegistrationStep,
} from "@/domains/associates/validation";
import { defaultSelectedDocumentIds } from "@/domains/enrollments/validation";
import type { EnrollmentRequiredDocument } from "@/domains/enrollments/types";
import type { CatalogInstrument } from "@/domains/instruments/types";
import type { Person } from "@/domains/people/types";
import { apiFetch } from "@/lib/api";
import { userFacingError } from "@/lib/userMessages";

import { AssociateRegistrationExtras } from "./AssociateRegistrationExtras";
import { EnrollmentActionBar } from "../enrollments/EnrollmentActionBar";
import { EnrollmentGuardianStep } from "../enrollments/EnrollmentGuardianStep";
import { EnrollmentMusicianStep } from "../enrollments/EnrollmentMusicianStep";
import { EnrollmentPersonalStep } from "../enrollments/EnrollmentPersonalStep";
import { EnrollmentStudentStep } from "../enrollments/EnrollmentStudentStep";
import { EnrollmentUserStep } from "../enrollments/EnrollmentUserStep";

const draftSchema = z.record(z.string(), z.unknown());

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function defaultRegistrationPayload(
  forceEnrollment: boolean,
): AssociateRegistrationPayload {
  return {
    ...mergeEnrollmentPayload(null),
    categoryId: "",
    registeredAt: todayIso(),
    deferEnrollment: !forceEnrollment,
  };
}

type Props = {
  draftId?: number;
};

export function AssociateRegistrationWizard({ draftId }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const forceEnrollment =
    searchParams.get("etapa") === "matricula" ||
    searchParams.get("origem") === "matriculas";
  const { roles } = useAuth();
  const form = useForm<AssociateRegistrationPayload>({
    defaultValues: defaultRegistrationPayload(forceEnrollment),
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
  const [requiredDocuments, setRequiredDocuments] = useState<
    EnrollmentRequiredDocument[]
  >([]);
  const [showStepStatus, setShowStepStatus] = useState(Boolean(draftId));
  const [completeSummary, setCompleteSummary] = useState<string | null>(null);
  const lastSaved = useRef(defaultRegistrationPayload(forceEnrollment));

  const values = form.watch();
  const steps = useMemo(
    () =>
      associateRegistrationStepsFor({
        ...values,
        deferEnrollment: forceEnrollment ? false : values.deferEnrollment,
      }),
    [forceEnrollment, values],
  );
  const current = steps[Math.min(stepIndex, steps.length - 1)] ?? steps[0];
  const stageStatuses = useMemo<Record<string, FormStageStatus>>(
    () =>
      showStepStatus
        ? {
            ...associateRegistrationStepStatuses(values, requiredDocuments, {
              forceEnrollment,
            }),
            personal:
              values.categoryId.trim().length > 0 ? "valid" : "invalid",
          }
        : {},
    [requiredDocuments, showStepStatus, values],
  );

  const completeReadiness = useMemo(() => {
    if (values.deferEnrollment && !forceEnrollment) {
      return { ready: true, reason: null };
    }
    return { ready: true, reason: null };
  }, [forceEnrollment, values.deferEnrollment]);

  useEffect(() => {
    if (stepIndex > steps.length - 1) {
      setStepIndex(steps.length - 1);
    }
  }, [stepIndex, steps.length]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [peopleRows, instrumentRows, documentRows, categoryRows] =
          await Promise.all([
            apiFetch<Person[]>("/people"),
            apiFetch<CatalogInstrument[]>("/instruments"),
            listEnrollmentRequiredDocuments(),
            listAssociateCategories(),
          ]);
        if (cancelled) return;
        setPeople(peopleRows);
        setInstruments(instrumentRows);
        setRequiredDocuments(documentRows);
        setCategories(categoryRows.filter((item) => item.active));
        const payload = form.getValues();
        if (payload.selectedDocumentIds.length === 0) {
          form.setValue(
            "selectedDocumentIds",
            defaultSelectedDocumentIds(documentRows, payload.birthDate),
          );
        }
        if (!payload.categoryId && categoryRows[0]) {
          form.setValue("categoryId", String(categoryRows[0].id));
        }
      } catch (caught) {
        if (!cancelled) {
          setError(userFacingError(caught, "Não foi possível carregar o assistente."));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [form]);

  useEffect(() => {
    if (!values.createUser) return;
    const currentRoles = form.getValues("roles");
    if (currentRoles.length > 0) return;
    form.setValue("roles", impliedEnrollmentRoles(values), { shouldDirty: true });
  }, [form, values.createUser, values.isMusician, values.isStudent, values]);

  const persist = useCallback(
    async (stepId: string) => {
      const payload = form.getValues();
      if (forceEnrollment) {
        payload.deferEnrollment = false;
      }
      const body = { currentStep: stepId, payload };
      const saved =
        savedId == null
          ? await createAssociateRegistrationDraft(body)
          : await updateAssociateRegistrationDraft(savedId, body);
      setSavedId(saved.id);
      setEnrollmentNumber(saved.enrollmentNumber);
      lastSaved.current = {
        ...defaultRegistrationPayload(forceEnrollment),
        ...saved.payload,
      };
      if (savedId == null) {
        router.replace(`/gestao/associados/rascunhos/${saved.id}`);
      }
      return saved.id;
    },
    [forceEnrollment, form, router, savedId],
  );

  async function validateCurrent(): Promise<boolean> {
    const issues = issuesForAssociateRegistrationStep(
      current.id,
      form.getValues(),
      requiredDocuments,
      { forceEnrollment },
    );
  if (current.id === "personal" && !form.getValues("categoryId").trim()) {
      issues.push({
        path: "categoryId",
        message: "Selecione a categoria do associado.",
      });
    }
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

  async function handleAdvance() {
    setError(null);
    const valid = await validateCurrent();
    if (!valid) return;
    setBusy(true);
    try {
      await persist(steps[stepIndex + 1]?.id ?? current.id);
      const next = Math.min(stepIndex + 1, steps.length - 1);
      setStepIndex(next);
      setMaxReachable((value) => Math.max(value, next));
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível salvar o rascunho."));
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveDraft() {
    setError(null);
    setBusy(true);
    try {
      await persist(current.id);
      router.push("/gestao/associados");
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível salvar o rascunho."));
    } finally {
      setBusy(false);
    }
  }

  function handleCancel() {
    form.reset(lastSaved.current);
    router.push("/gestao/associados");
  }

  async function handleCreate() {
    setError(null);
    const valid = await validateCurrent();
    if (!valid) return;
    if (!completeReadiness.ready) {
      setError(completeReadiness.reason);
      return;
    }
    setBusy(true);
    try {
      const id = await persist(current.id);
      const result = await submitAssociateRegistration(id);
      const passwordNote = result.temporaryPassword
        ? ` Senha temporária: ${result.temporaryPassword}.`
        : "";
      setCompleteSummary(
        `Associado cadastrado. Inscrição ${result.enrollmentNumber}.${passwordNote}`,
      );
      if (result.enrollmentId) {
        router.push(`/gestao/secretaria/matriculas/${result.enrollmentId}`);
        return;
      }
      router.push(`/gestao/associados`);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível concluir o cadastro."));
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
            ? `Número reservado: ${enrollmentNumber}. Revise os dados e conclua com Criar.`
            : "Cadastro único de pessoa e sócio. Matrícula e documentos podem ser feitos agora ou depois."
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
          onSelect={setStepIndex}
          statuses={showStepStatus ? stageStatuses : {}}
        />
        {current.id === "personal" ? (
          <>
            <EnrollmentPersonalStep
              people={people}
              hideExistingPersonLink
            />
            <AssociateRegistrationExtras
              categories={categories}
              forceEnrollment={forceEnrollment}
            />
          </>
        ) : null}
        {current.id === "guardian" ? (
          <EnrollmentGuardianStep people={people} />
        ) : null}
        {current.id === "musician" ? (
          <EnrollmentMusicianStep instruments={instruments} />
        ) : null}
        {current.id === "student" ? <EnrollmentStudentStep /> : null}
        {current.id === "user" ? (
          <EnrollmentUserStep allowExtraRoles={hasRole(roles, "admin")} />
        ) : null}
        {current.id === "documents" ? (
          <p className="text-sm text-[var(--muted)]">
            Os documentos selecionados serão gerados ao concluir o cadastro. Você
            poderá assinar e efetivar a matrícula na tela seguinte.
          </p>
        ) : null}
        <EnrollmentActionBar
          isFirst={stepIndex === 0}
          isLast={stepIndex === steps.length - 1}
          busy={busy}
          completeDisabled={!completeReadiness.ready}
          completeHint={completeReadiness.reason}
          onCancel={handleCancel}
          onBack={() => setStepIndex((value) => Math.max(0, value - 1))}
          onSaveDraft={() => void handleSaveDraft()}
          onAdvance={() => void handleAdvance()}
          onComplete={() => void handleCreate()}
        />
      </FormView>
    </FormProvider>
  );
}