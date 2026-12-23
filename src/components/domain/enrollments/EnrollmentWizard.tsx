"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";

import { FormStageProgress, type FormStageStatus } from "@/components/forms/FormStageProgress";
import { FormView } from "@/components/forms/core/FormView";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import { hasRole } from "@/core/auth/roles";
import { apiFetch } from "@/lib/api";
import {
  completeEnrollment,
  createEnrollment,
  getEnrollment,
  listEnrollmentRequiredDocuments,
  updateEnrollment,
} from "@/domains/enrollments/api";
import {
  impliedEnrollmentRoles,
  mergeEnrollmentPayload,
} from "@/domains/enrollments/defaults";
import { enrollmentPayloadFromPerson } from "@/domains/enrollments/payloadFromPerson";
import { enrollmentLinkStepsFor, enrollmentStepsFor } from "@/domains/enrollments/steps";
import {
  defaultSelectedDocumentIds,
  enrollmentStepStatuses,
  issuesForEnrollmentStep,
} from "@/domains/enrollments/validation";
import type {
  EnrollmentDraftPayload,
  EnrollmentGeneratedDocument,
  EnrollmentRequiredDocument,
  EnrollmentStatus,
} from "@/domains/enrollments/types";
import { isEnrollmentCycleStatus } from "@/domains/enrollments/types";
import type { CatalogInstrument } from "@/domains/instruments/types";
import type { Associate } from "@/domains/associates/types";
import type { Person } from "@/domains/people/types";
import { userFacingError } from "@/lib/userMessages";

import { EnrollmentActionBar } from "./EnrollmentActionBar";
import {
  EnrollmentDocumentsStep,
  enrollmentDocumentsReadyToComplete,
} from "./EnrollmentDocumentsStep";
import { EnrollmentAssociateStep } from "./EnrollmentAssociateStep";
import { EnrollmentGuardianStep } from "./EnrollmentGuardianStep";
import { EnrollmentMusicianStep } from "./EnrollmentMusicianStep";
import { EnrollmentPersonalStep } from "./EnrollmentPersonalStep";
import { EnrollmentStudentStep } from "./EnrollmentStudentStep";
import { EnrollmentUserStep } from "./EnrollmentUserStep";

const draftSchema = z.record(z.string(), z.unknown());

type Props = {
  enrollmentId?: number;
};

export function EnrollmentWizard({ enrollmentId }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedAssociateId = searchParams.get("associado");
  const { roles, permissions } = useAuth();
  const canUpdate = can(roles, "enrollments", "update", permissions);
  const form = useForm<EnrollmentDraftPayload>({
    defaultValues: mergeEnrollmentPayload(null),
    resolver: zodResolver(draftSchema as never),
    mode: enrollmentId ? "onChange" : "onTouched",
  });
  const [savedId, setSavedId] = useState<number | null>(enrollmentId ?? null);
  const [stepIndex, setStepIndex] = useState(0);
  const [maxReachable, setMaxReachable] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [people, setPeople] = useState<Person[]>([]);
  const [associates, setAssociates] = useState<Associate[]>([]);
  const [instruments, setInstruments] = useState<CatalogInstrument[]>([]);
  const [requiredDocuments, setRequiredDocuments] = useState<
    EnrollmentRequiredDocument[]
  >([]);
  const [generated, setGenerated] = useState<EnrollmentGeneratedDocument[]>([]);
  const [readOnly, setReadOnly] = useState(Boolean(enrollmentId) && !canUpdate);
  const [status, setStatus] = useState<EnrollmentStatus>("draft");
  const [completeSummary, setCompleteSummary] = useState<string | null>(null);
  const [showStepStatus, setShowStepStatus] = useState(Boolean(enrollmentId));
  const lastSaved = useRef<EnrollmentDraftPayload>(mergeEnrollmentPayload(null));
  const boundPerson = useRef("");

  const values = form.watch();
  const steps = useMemo(
    () => (enrollmentId ? enrollmentStepsFor(values) : enrollmentLinkStepsFor()),
    [enrollmentId, values],
  );
  const current = steps[Math.min(stepIndex, steps.length - 1)] ?? steps[0];
  const stageStatuses = useMemo<Record<string, FormStageStatus>>(
    () =>
      showStepStatus ? enrollmentStepStatuses(values, requiredDocuments) : {},
    [requiredDocuments, showStepStatus, values],
  );
  const completeReadiness = useMemo(
    () =>
      enrollmentDocumentsReadyToComplete(
        requiredDocuments,
        generated,
        values.selectedDocumentIds,
        values.birthDate,
      ),
    [
      generated,
      requiredDocuments,
      values.birthDate,
      values.selectedDocumentIds,
    ],
  );

  useEffect(() => {
    if (stepIndex > steps.length - 1) {
      setStepIndex(steps.length - 1);
    }
  }, [stepIndex, steps.length]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [peopleRows, associateRows, instrumentRows, documentRows] =
          await Promise.all([
            apiFetch<Person[]>("/people"),
            apiFetch<Associate[]>("/associates"),
            apiFetch<CatalogInstrument[]>("/instruments"),
            listEnrollmentRequiredDocuments(),
          ]);
        if (cancelled) return;
        setPeople(peopleRows);
        setAssociates(associateRows);
        setInstruments(instrumentRows);
        setRequiredDocuments(documentRows);
        if (enrollmentId) {
          const detail = await getEnrollment(enrollmentId);
          if (cancelled) return;
          const payload = mergeEnrollmentPayload(detail.payload);
          if (payload.selectedDocumentIds.length === 0) {
            payload.selectedDocumentIds = defaultSelectedDocumentIds(
              documentRows,
              payload.birthDate,
            );
          }
          form.reset(payload);
          lastSaved.current = payload;
          setSavedId(detail.id);
          setGenerated(detail.documents ?? []);
          setStatus(detail.status);
          const locked = isEnrollmentCycleStatus(detail.status);
          setReadOnly(locked || !canUpdate);
          const loadedSteps = enrollmentStepsFor(payload);
          const index = Math.max(
            0,
            loadedSteps.findIndex((step) => step.id === detail.currentStep),
          );
          setStepIndex(index);
          setMaxReachable(locked ? loadedSteps.length - 1 : index);
          form.clearErrors();
          for (const step of loadedSteps) {
            for (const issue of issuesForEnrollmentStep(
              step.id,
              payload,
              documentRows,
            )) {
              form.setError(issue.path as never, {
                type: "custom",
                message: issue.message,
              });
            }
          }
          setShowStepStatus(true);
        } else {
          const payload = mergeEnrollmentPayload(form.getValues());
          if (payload.selectedDocumentIds.length === 0) {
            form.setValue(
              "selectedDocumentIds",
              defaultSelectedDocumentIds(documentRows, payload.birthDate),
            );
          }
          if (preselectedAssociateId?.trim()) {
            form.setValue("associateId", preselectedAssociateId.trim());
          }
        }
      } catch (caught) {
        if (!cancelled) {
          setError(userFacingError(caught, "Não foi possível carregar a matrícula."));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [canUpdate, enrollmentId, form, preselectedAssociateId]);

  useEffect(() => {
    const next = defaultSelectedDocumentIds(requiredDocuments, values.birthDate);
    const currentIds = form.getValues("selectedDocumentIds");
    if (currentIds.length === 0 && next.length > 0) {
      form.setValue("selectedDocumentIds", next);
    }
  }, [form, requiredDocuments, values.birthDate]);

  useEffect(() => {
    const personId = values.existingPersonId == null ? "" : String(values.existingPersonId);
    if (!personId || personId === boundPerson.current) return;
    const person = people.find((item) => String(item.id) === personId);
    if (!person) return;
    boundPerson.current = personId;
    const payload = enrollmentPayloadFromPerson(person);
    form.reset({
      ...form.getValues(),
      ...payload,
      selectedDocumentIds: form.getValues("selectedDocumentIds"),
      documentBodyHtml: form.getValues("documentBodyHtml"),
    });
  }, [form, people, values.existingPersonId]);

  useEffect(() => {
    if (!values.createUser) return;
    const currentRoles = form.getValues("roles");
    if (currentRoles.length > 0) return;
    form.setValue("roles", impliedEnrollmentRoles(values), { shouldDirty: true });
  }, [form, values.createUser, values.isMusician, values.isStudent, values]);

  const persist = useCallback(
    async (stepId: string) => {
      const payload = form.getValues();
      const associateNumeric = Number(payload.associateId);
      const body = {
        currentStep: stepId,
        payload,
        ...(Number.isFinite(associateNumeric) && associateNumeric > 0
          ? { associateId: associateNumeric }
          : {}),
      };
      const saved =
        savedId == null
          ? await createEnrollment(body)
          : await updateEnrollment(savedId, body);
      setSavedId(saved.id);
      setStatus(saved.status);
      lastSaved.current = mergeEnrollmentPayload(saved.payload);
      if (savedId == null) {
        router.replace(`/gestao/secretaria/matriculas/${saved.id}`);
      }
      return saved.id;
    },
    [form, router, savedId],
  );

  async function validateCurrent(): Promise<boolean> {
    const issues = issuesForEnrollmentStep(
      current.id,
      form.getValues(),
      requiredDocuments,
    );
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

  async function validateAllSteps(): Promise<boolean> {
    const payload = form.getValues();
    const issues = enrollmentStepsFor(payload).flatMap((step) =>
      issuesForEnrollmentStep(step.id, payload, requiredDocuments),
    );
    setShowStepStatus(true);
    form.clearErrors();
    if (issues.length === 0) return true;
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
      router.push("/gestao/secretaria/matriculas");
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível salvar o rascunho."));
    } finally {
      setBusy(false);
    }
  }

  function handleCancel() {
    form.reset(lastSaved.current);
    router.push("/gestao/secretaria/matriculas");
  }

  async function handleComplete() {
    setError(null);
    const valid = await validateAllSteps();
    if (!valid) return;
    const ready = enrollmentDocumentsReadyToComplete(
      requiredDocuments,
      generated,
      form.getValues("selectedDocumentIds"),
      form.getValues("birthDate"),
    );
    if (!ready.ready) {
      setError(ready.reason);
      return;
    }
    setBusy(true);
    try {
      const id = await persist("documents");
      const result = await completeEnrollment(id);
      setReadOnly(true);
      setStatus("completed");
      setGenerated(result.generatedDocuments ?? result.documents ?? []);
      const passwordNote = result.temporaryPassword
        ? ` Senha temporária: ${result.temporaryPassword}.`
        : "";
      const inscription = result.enrollmentNumber
        ? ` Inscrição ${result.enrollmentNumber}.`
        : "";
      setCompleteSummary(
        `Matrícula efetivada.${inscription}${passwordNote} Os documentos gerados estão em Documentos.`,
      );
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível efetivar a matrícula."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <FormProvider {...form}>
      <FormView
        eyebrow="Secretaria"
        title={savedId ? "Matrícula" : "Nova matrícula"}
        description={
          status === "awaiting_signature"
            ? "Documentos gerados. Envie as vias assinadas obrigatórias e efetive a matrícula."
            : "Vincule um associado cadastrado, gere os documentos e efetive a matrícula."
        }
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (current.id === "documents") {
            void handleComplete();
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
        {current.id === "associate" ? (
          <EnrollmentAssociateStep associates={associates} readOnly={readOnly} />
        ) : null}
        {current.id === "personal" ? (
          <EnrollmentPersonalStep people={people} readOnly={readOnly} />
        ) : null}
        {current.id === "guardian" ? (
          <EnrollmentGuardianStep people={people} readOnly={readOnly} />
        ) : null}
        {current.id === "musician" ? (
          <EnrollmentMusicianStep instruments={instruments} readOnly={readOnly} />
        ) : null}
        {current.id === "student" ? (
          <EnrollmentStudentStep readOnly={readOnly} />
        ) : null}
        {current.id === "user" ? (
          <EnrollmentUserStep
            readOnly={readOnly}
            allowExtraRoles={hasRole(roles, "admin")}
          />
        ) : null}
        {current.id === "documents" ? (
          <EnrollmentDocumentsStep
            enrollmentId={savedId}
            documents={requiredDocuments}
            generated={generated}
            readOnly={readOnly}
            onGenerated={(document) => {
              if (document.enrollmentStatus) {
                setStatus(document.enrollmentStatus);
              }
              setGenerated((currentGenerated) => [
                ...currentGenerated.filter(
                  (item) => item.requiredDocumentId !== document.requiredDocumentId,
                ),
                document,
              ]);
            }}
            onEnsureSaved={async () => persist(current.id)}
          />
        ) : null}
        <EnrollmentActionBar
          isFirst={stepIndex === 0}
          isLast={stepIndex === steps.length - 1}
          busy={busy}
          readOnly={readOnly}
          completeDisabled={!completeReadiness.ready}
          completeHint={completeReadiness.reason}
          onCancel={handleCancel}
          onBack={() => setStepIndex((value) => Math.max(0, value - 1))}
          onSaveDraft={() => void handleSaveDraft()}
          onAdvance={() => void handleAdvance()}
          onComplete={() => void handleComplete()}
        />
      </FormView>
    </FormProvider>
  );
}
