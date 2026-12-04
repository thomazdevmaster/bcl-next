"use client";

import { useRef, useState } from "react";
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

type StructuredAddressSlice = Record<StructuredAddressFormKey, string>;

type StructuredAddressFormValues = FieldValues & StructuredAddressSlice;

export interface StructuredAddressFieldsProps<
  T extends FieldValues & StructuredAddressSlice,
> {
  readOnly?: boolean;
  allOptional?: boolean;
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
  allOptional,
  disabledByCep,
}: {
  readOnly: boolean;
  allOptional: boolean;
  disabledByCep: boolean;
}) {
  const { control } = useFormContext<T>();
  return (
    <Controller
      name={"state" as Path<T>}
      control={control}
      render={({ field, fieldState }) => {
        const empty = !String(field.value ?? "").trim();
        const state: ValidationState = fieldState.error
          ? "invalid"
          : empty && !allOptional
            ? "info"
            : "valid";
        const status = FIELD_STATUS[state];
        const options = [
          { value: "", label: "Selecione a UF", icon: "public" },
          ...BRAZILIAN_STATES.map((uf) => ({
            value: uf,
            label: uf,
            icon: getUfFlagSrc(uf) ? undefined : "location_on",
            imageSrc: getUfFlagSrc(uf),
          })),
        ];
        return (
          <FormFieldValidationShell
            label="UF"
            name={field.name}
            state={state}
            message={fieldState.error?.message}
            renderControl={({ id, describedBy, invalid }) => (
              <IconSelect
                id={id}
                label="UF"
                options={options}
                value={String(field.value ?? "")}
                disabled={readOnly || disabledByCep}
                invalid={invalid}
                describedBy={describedBy}
                onTriggerRef={field.ref}
                onBlur={field.onBlur}
                triggerClassName={`${status.border} pr-3`}
                onChange={(value) => {
                  field.onChange(value);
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
  onFieldsChange,
  className = "",
}: StructuredAddressFieldsProps<T>) {
  const { setValue, getValues, trigger } = useFormContext<T>();

  const [cepLookupState, setCepLookupState] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [cepLookupMessage, setCepLookupMessage] = useState("");
  const lastRequestedCep = useRef("");
  const cepRequest = useRef<AbortController | null>(null);
  const [autoFilledFields, setAutoFilledFields] = useState<
    Set<AddressAutoFillKey>
  >(() => new Set());

  const notifyChange = () => {
    onFieldsChange?.();
  };

  const syncCep = () => {
    void trigger("postalCode" as Path<T>);
    notifyChange();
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
        notifyChange();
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

  const optionalMessage = allOptional ? "Opcional." : undefined;
  const cepOptional = allOptional
    ? "Opcional. Ao informar 8 números, o endereço será consultado."
    : "Informe o CEP com 8 dígitos para buscar o endereço.";

  return (
    <div className={`grid gap-4 sm:grid-cols-2 ${className}`}>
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
              infoMessage={
                cepLookupState === "success"
                  ? cepLookupMessage
                  : cepLookupState === "error"
                    ? cepLookupMessage
                    : undefined
              }
              validateOnChange="postalCode"
              syncParentOn="blur"
              onEdit={syncCep}
            />
          </div>
          <FormStageField<StructuredAddressFormValues>
            name="street"
            label="Logradouro"
            autoComplete="address-line1"
            className="sm:col-span-2"
            disabled={readOnly || autoFilledFields.has("street")}
            required={!allOptional}
            optionalMessage={optionalMessage}
            onEdit={notifyChange}
          />
          <FormStageField<StructuredAddressFormValues>
            name="addressNumber"
            label="Número"
            autoComplete="off"
            placeholder="Ex.: 123 ou S/N"
            disabled={readOnly}
            required={!allOptional}
            optionalMessage={optionalMessage}
            onEdit={notifyChange}
          />
          <FormStageField<StructuredAddressFormValues>
            name="complement"
            label="Complemento"
            autoComplete="address-line2"
            disabled={readOnly || autoFilledFields.has("complement")}
            optionalMessage={optionalMessage}
            onEdit={notifyChange}
          />
          <FormStageField<StructuredAddressFormValues>
            name="unit"
            label="Bloco / unidade"
            autoComplete="off"
            disabled={readOnly || autoFilledFields.has("unit")}
            optionalMessage={optionalMessage}
            onEdit={notifyChange}
          />
          <FormStageField<StructuredAddressFormValues>
            name="neighborhood"
            label="Bairro"
            autoComplete="address-level2"
            disabled={readOnly || autoFilledFields.has("neighborhood")}
            required={!allOptional}
            optionalMessage={optionalMessage}
            onEdit={notifyChange}
          />
          <FormStageField<StructuredAddressFormValues>
            name="city"
            label="Cidade"
            autoComplete="address-level1"
            disabled={readOnly || autoFilledFields.has("city")}
            required={!allOptional}
            optionalMessage={optionalMessage}
            onEdit={notifyChange}
          />
          <UfSelectField
            readOnly={readOnly}
            allOptional={allOptional}
            disabledByCep={autoFilledFields.has("state")}
          />
        </>
      )}
    </div>
  );
}

export { STRUCTURED_ADDRESS_FORM_KEYS };