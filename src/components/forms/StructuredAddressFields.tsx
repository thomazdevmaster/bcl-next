"use client";

import { useEffect, useRef, useState } from "react";
import {
  Controller,
  type FieldValues,
  type Path,
  type UseFormSetValue,
  useFormContext,
  useWatch,
} from "react-hook-form";

import { FormStageField } from "@/components/forms/FormStageField";
import { FIELD_STATUS, type ValidationState } from "@/components/forms/core";
import { FormFieldValidationShell } from "@/components/forms/validations/FormFieldValidationShell";
import { MusicLoader } from "@/components/MusicLoader";
import { IconSelect } from "@/components/shared/IconSelect";
import {
  type CepAddress,
  formatPostalCode,
  lookupCep,
} from "@/domains/people/cep";
import { composeAddress, hasStructuredAddress } from "@/domains/people/composeAddress";
import {
  BRAZILIAN_STATES,
  type StructuredAddressFormKey,
  STRUCTURED_ADDRESS_FORM_KEYS,
} from "@/domains/people/structuredAddress";
import { getUfFlagSrc } from "@/domains/people/ufFlags";
import { userFacingError } from "@/lib/userMessages";

type AddressAutoFillKey =
  | "street"
  | "complement"
  | "unit"
  | "neighborhood"
  | "city"
  | "state";

type StructuredAddressSlice = Record<StructuredAddressFormKey, string> & {
  address?: string;
};

/** Tipagem estável para inputs de endereço (evita conflito com união de CRUD). */
type StructuredAddressFormValues = FieldValues & StructuredAddressSlice;

export interface StructuredAddressFieldsProps<
  T extends FieldValues & StructuredAddressSlice,
> {
  readOnly?: boolean;
  /** Quando true, todos os campos são tratados como opcionais (gestão de usuário / CRUD). */
  allOptional?: boolean;
  /** Mantém o campo `address` (linha única) sincronizado para a API. */
  syncComposedAddress?: boolean;
  /** Mostra o campo legado de linha única enquanto não houver campos estruturados. */
  showLegacyAddressField?: boolean;
  /** Disparado após alterações nos campos (inclui sincronização do endereço composto). */
  onFieldsChange?: () => void;
  className?: string;
}

function applyCepAddress<T extends FieldValues & StructuredAddressSlice>(
  address: CepAddress,
  setValue: UseFormSetValue<T>,
) {
  setValue("postalCode" as Path<T>, address.postalCode as never, {
    shouldDirty: true,
    shouldValidate: true,
  });
  setValue("street" as Path<T>, address.street as never, {
    shouldDirty: true,
    shouldValidate: true,
  });
  setValue("complement" as Path<T>, address.complement as never, {
    shouldDirty: true,
    shouldValidate: true,
  });
  setValue("unit" as Path<T>, address.unit as never, {
    shouldDirty: true,
    shouldValidate: true,
  });
  setValue("neighborhood" as Path<T>, address.neighborhood as never, {
    shouldDirty: true,
    shouldValidate: true,
  });
  setValue("city" as Path<T>, address.city as never, {
    shouldDirty: true,
    shouldValidate: true,
  });
  setValue(
    "state" as Path<T>,
    address.state as never,
    {
      shouldDirty: true,
      shouldValidate: true,
    },
  );
}

function UfSelectField<T extends FieldValues & StructuredAddressSlice>({
  readOnly,
  optional,
  disabled,
  onValueChange,
}: {
  readOnly?: boolean;
  optional: boolean;
  disabled?: boolean;
  onValueChange: () => void;
}) {
  const { control } = useFormContext<T>();
  return (
    <Controller
      name={"state" as Path<T>}
      control={control}
      render={({ field, fieldState }) => {
        const empty = field.value === "";
        const state: ValidationState =
          fieldState.error && !empty
            ? "invalid"
            : optional && empty
              ? "info"
              : empty
                ? "warning"
                : "valid";
        const status = FIELD_STATUS[state];
        return (
          <FormFieldValidationShell
            label="UF"
            state={state}
            message={
              fieldState.error?.message ??
              (optional ? "Opcional." : undefined)
            }
            renderControl={({ describedBy, invalid, className }) => (
              <IconSelect
                id={field.name}
                label="UF"
                options={[
                  { value: "", label: "Selecione…", icon: "more_horiz" },
                  ...BRAZILIAN_STATES.map((uf) => ({
                    value: uf,
                    label: uf,
                    imageSrc: getUfFlagSrc(uf),
                    icon: "location_on" as const,
                  })),
                ]}
                value={String(field.value ?? "")}
                disabled={readOnly || disabled}
                invalid={invalid}
                describedBy={describedBy}
                triggerClassName={`${status.border} pr-3 ${className ?? ""}`}
                onBlur={field.onBlur}
                onChange={(value) => {
                  field.onChange(value);
                  onValueChange();
                }}
              />
            )}
          />
        );
      }}
    />
  );
}

export function StructuredAddressFields<
  T extends FieldValues & StructuredAddressSlice,
>({
  readOnly = false,
  allOptional = true,
  syncComposedAddress = false,
  showLegacyAddressField = false,
  onFieldsChange,
  className = "",
}: StructuredAddressFieldsProps<T>) {
  const { control, setValue, getValues, trigger } = useFormContext<T>();
  const watched = useWatch({ control }) as Partial<T>;
  const legacyAddress = watched.address;
  const structuredReady = hasStructuredAddress(watched);

  const [cepLookupState, setCepLookupState] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [cepLookupMessage, setCepLookupMessage] = useState("");
  const lastRequestedCep = useRef("");
  const cepRequest = useRef<AbortController | null>(null);
  const [autoFilledFields, setAutoFilledFields] = useState<
    Set<AddressAutoFillKey>
  >(() => new Set());

  const syncComposed = () => {
    if (!syncComposedAddress) return;
    const current = getValues();
    const composed = composeAddress({
      street: String(current.street ?? ""),
      addressNumber: String(current.addressNumber ?? ""),
      complement: String(current.complement ?? ""),
      unit: String(current.unit ?? ""),
      neighborhood: String(current.neighborhood ?? ""),
      city: String(current.city ?? ""),
      state: String(current.state ?? ""),
      postalCode: String(current.postalCode ?? ""),
    });
    setValue("address" as Path<T>, composed as never, {
      shouldDirty: true,
      shouldValidate: false,
    });
    onFieldsChange?.();
  };

  const syncCep = () => {
    void trigger("postalCode" as Path<T>);
    syncComposed();
    const digits = String(getValues("postalCode" as Path<T>) ?? "").replace(
      /\D/g,
      "",
    );
    if (digits.length !== 8) {
      cepRequest.current?.abort();
      lastRequestedCep.current = "";
      setCepLookupState("idle");
      setCepLookupMessage("");
      return;
    }
    if (lastRequestedCep.current === digits) return;

    cepRequest.current?.abort();
    const request = new AbortController();
    cepRequest.current = request;
    lastRequestedCep.current = digits;
    setCepLookupState("loading");
    setCepLookupMessage("");

    void lookupCep(digits, request.signal)
      .then((address) => {
        if (cepRequest.current !== request) return;
        applyCepAddress(address, setValue);
        const filled = new Set<AddressAutoFillKey>(
          (
            ["street", "complement", "unit", "neighborhood", "city", "state"] as const
          ).filter((name) => {
            const value =
              name === "state" ? address.state : address[name as keyof CepAddress];
            return Boolean(String(value ?? "").trim());
          }),
        );
        setAutoFilledFields(filled);
        setCepLookupState("success");
        setCepLookupMessage("Endereço preenchido pelo CEP.");
        syncComposed();
        void trigger([
          "street",
          "neighborhood",
          "city",
          "state",
        ] as Path<T>[]);
      })
      .catch((caught: unknown) => {
        if (request.signal.aborted) return;
        lastRequestedCep.current = "";
        setCepLookupState("error");
        setCepLookupMessage(userFacingError(caught));
      })
      .finally(() => {
        if (cepRequest.current === request) cepRequest.current = null;
      });
  };

  useEffect(() => {
    if (!syncComposedAddress) return;
    syncComposed();
  });

  const optionalMessage = allOptional ? "Opcional." : undefined;
  const cepOptional = allOptional
    ? "Opcional. Ao informar 8 números, o endereço será consultado."
    : "Informe o CEP com 8 dígitos para buscar o endereço.";

  return (
    <div className={`grid gap-4 sm:grid-cols-2 ${className}`}>
      {showLegacyAddressField &&
      String(legacyAddress ?? "").trim() &&
      !structuredReady ? (
        <FormStageField<StructuredAddressFormValues>
          name="address"
          label="Endereço"
          autoComplete="street-address"
          className="sm:col-span-2"
          disabled={readOnly}
          optionalMessage={optionalMessage}
        />
      ) : null}
      {cepLookupState === "loading" ? (
        <div className="flex min-h-64 items-center justify-center sm:col-span-2">
          <MusicLoader label="Consultando CEP…" />
        </div>
      ) : (
        <>
          <div className="sm:col-span-2">
            <FormStageField<StructuredAddressFormValues>
              name="postalCode"
              label="CEP"
              autoComplete="postal-code"
              inputMode="numeric"
              placeholder="00000-000"
              formatValue={formatPostalCode}
              disabled={readOnly}
              required={!allOptional}
              optionalMessage={cepOptional}
              validateOnChange="postalCode"
              onEdit={syncCep}
            />
            {cepLookupState === "error" || cepLookupState === "success" ? (
              <p
                role={cepLookupState === "error" ? "alert" : undefined}
                aria-live="polite"
                className={`mt-1.5 text-xs ${cepLookupState === "error" ? "text-[var(--destructive)]" : "text-[var(--success)]"}`}
              >
                {cepLookupMessage}
              </p>
            ) : null}
          </div>
          <FormStageField<StructuredAddressFormValues>
            name="street"
            label="Logradouro"
            autoComplete="address-line1"
            className="sm:col-span-2"
            disabled={readOnly || autoFilledFields.has("street")}
            required={!allOptional}
            optionalMessage={optionalMessage}
            onEdit={syncComposed}
          />
          <FormStageField<StructuredAddressFormValues>
            name="addressNumber"
            label="Número"
            placeholder="Número ou S/N"
            disabled={readOnly}
            required={!allOptional}
            optionalMessage={optionalMessage}
            onEdit={syncComposed}
          />
          <FormStageField<StructuredAddressFormValues>
            name="complement"
            label="Complemento"
            autoComplete="address-line2"
            disabled={readOnly || autoFilledFields.has("complement")}
            optionalMessage={optionalMessage}
            onEdit={syncComposed}
          />
          <FormStageField<StructuredAddressFormValues>
            name="neighborhood"
            label="Bairro / Distrito"
            className="sm:col-span-2"
            disabled={readOnly || autoFilledFields.has("neighborhood")}
            required={!allOptional}
            optionalMessage={optionalMessage}
            onEdit={syncComposed}
          />
          <FormStageField<StructuredAddressFormValues>
            name="city"
            label="Cidade (Município)"
            autoComplete="address-level2"
            disabled={readOnly || autoFilledFields.has("city")}
            required={!allOptional}
            optionalMessage={optionalMessage}
            onEdit={syncComposed}
          />
          <UfSelectField<T>
            readOnly={readOnly}
            optional={allOptional}
            disabled={autoFilledFields.has("state")}
            onValueChange={syncComposed}
          />
        </>
      )}
    </div>
  );
}