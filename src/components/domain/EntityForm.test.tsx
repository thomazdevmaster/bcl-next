// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { getCrudConfig, getCrudFormStages } from "@/domains/crudConfig";
import type { CrudField } from "@/domains/crudConfig";

import {
  EntityForm,
  defaultValueForField,
  formatCrudFieldValue,
  makeFormDefaults,
  optionsForField,
  simpleFieldPresentation,
} from "./EntityForm";

describe("EntityForm creation defaults", () => {
  beforeAll(() => {
    HTMLElement.prototype.scrollTo = vi.fn();
  });

  afterEach(cleanup);

  it("formats phone values and applies field-specific formatters", () => {
    const phoneField = {
      name: "phone",
      label: "Telefone",
      type: "tel",
    } as CrudField;
    const formattedField = {
      name: "title",
      label: "Título",
      format: (value: string) => value.toUpperCase(),
    };
    expect(formatCrudFieldValue(phoneField, "35998563214", {})).toBe(
      "(35) 99856-3214",
    );
    expect(formatCrudFieldValue(formattedField, "abc", {})).toBe("ABC");
    expect(formatCrudFieldValue({} as CrudField, "abc", {})).toBe("abc");
  });

  it("maps field types and event date fields to presentation props", () => {
    expect(
      simpleFieldPresentation("media", {
        name: "publishedAt",
        label: "Data da publicação",
        type: "datetime-local",
        required: true,
      } as CrudField),
    ).toEqual({
      calendarVariant: "date-time",
      optionalMessage: undefined,
      inputMode: undefined,
      autoComplete: undefined,
      step: undefined,
    });
    expect(
      simpleFieldPresentation("songs", {
        name: "duration",
        label: "Duração",
        type: "number",
        required: false,
      } as CrudField),
    ).toEqual({
      calendarVariant: undefined,
      optionalMessage: "Opcional",
      inputMode: "decimal",
      autoComplete: undefined,
      step: "0.01",
    });
    expect(
      simpleFieldPresentation("users", {
        name: "password",
        label: "Senha",
        type: "password",
        required: true,
      } as CrudField),
    ).toMatchObject({ autoComplete: "new-password" });
  });

  it("adds resource-specific defaults while preserving existing values", () => {
    expect(makeFormDefaults("people", [], { id: 4, userId: 9 })).toEqual({
      resource: "people",
      id: 4,
      userId: 9,
      postalCode: "",
      street: "",
      addressNumber: "",
      complement: "",
      unit: "",
      neighborhood: "",
      city: "",
      state: "",
    });
    expect(
      makeFormDefaults("associates", [], {
        id: 2,
        street: "Rua Silva Pinto",
        city: "Luminárias",
        state: "MG",
      }),
    ).toMatchObject({
      street: "Rua Silva Pinto",
      city: "Luminárias",
      state: "MG",
    });
    expect(makeFormDefaults("songs", [], {})).toMatchObject({
      resource: "songs",
      scoreFileName: "",
      scoreMimeType: "",
    });
  });

  it("uses empty values matching each field control type", () => {
    expect(
      defaultValueForField({
        name: "enabled",
        label: "Ativo",
        type: "checkbox",
      }),
    ).toBe(false);
    expect(
      defaultValueForField({
        name: "roles",
        label: "Perfis",
        type: "multiselect",
      }),
    ).toEqual([]);
    expect(
      defaultValueForField({ name: "name", label: "Nome", type: "text" }),
    ).toBe("");
  });

  it("preserves an existing linked person while excluding other linked people", () => {
    const field: CrudField = {
      name: "personId",
      label: "Pessoa",
      type: "select",
      optionsSource: "people-without-user",
    };
    const options = optionsForField(
      field,
      { personId: "2" },
      {
        people: [
          { value: "1", label: "Com conta", hasUser: true },
          { value: "2", label: "Selecionada", hasUser: true },
          { value: "3", label: "Sem conta", hasUser: false },
        ],
        instruments: null,
        presentationTypes: null,
      },
    );

    expect(options.map((option) => option.value)).toEqual(["", "2", "3"]);
    expect(options[0].label).toBe("Selecione…");
  });

  it("preserves select defaults configured by the instrument domain", () => {
    const config = getCrudConfig("instruments");
    const family = config.fields.find((field) => field.name === "family");
    const defaultFamily = String(config.defaults.family);
    const defaultFamilyLabel = family?.options?.find(
      (option) => option.value === defaultFamily,
    )?.label;

    if (!family || !defaultFamilyLabel) {
      throw new Error(
        "Instrument family field or configured default is missing",
      );
    }

    render(
      <EntityForm
        resource="instruments"
        fields={config.fields}
        values={config.defaults}
        readOnly={false}
        editing={false}
        saving={false}
        error={null}
        dynamicChoices={{
          people: null,
          instruments: null,
          presentationTypes: null,
        }}
        stages={getCrudFormStages("instruments")}
        onSubmit={async () => undefined}
      />,
    );

    expect(
      screen.getByRole("combobox", {
        name: `${family.label}: ${defaultFamilyLabel}`,
      }),
    ).toBeTruthy();
  });

  it("keeps the selected person and omits the current person from choices", async () => {
    const config = getCrudConfig("patrimony");
    const personField = config.fields.find(
      (field) => field.name === "assignedPersonId",
    );
    if (!personField) throw new Error("Patrimony person field is missing");
    render(
      <EntityForm
        resource="patrimony"
        fields={[personField]}
        values={{ ...config.defaults, id: 9, assignedPersonId: "9" }}
        readOnly={false}
        editing={false}
        saving={false}
        error={null}
        dynamicChoices={{
          people: [
            { value: "9", label: "Pessoa atual", hasUser: false },
            { value: "2", label: "Outra pessoa", hasUser: true },
          ],
          instruments: null,
          presentationTypes: null,
        }}
        stages={[
          { ...getCrudFormStages("patrimony")[1], fields: [personField.name] },
        ]}
        onSubmit={async () => undefined}
      />,
    );

    fireEvent.click(
      screen.getByRole("combobox", { name: /pessoa responsável/i }),
    );

    expect(screen.queryByRole("option", { name: "Pessoa atual" })).toBeNull();
    expect(screen.getByRole("option", { name: /pessoa #9/i })).toBeTruthy();
    expect(screen.getByRole("option", { name: "Outra pessoa" })).toBeTruthy();
  });
});

describe("EntityForm validation on edit", () => {
  beforeAll(() => {
    HTMLElement.prototype.scrollTo = vi.fn();
  });
  afterEach(cleanup);

  it("shows valid fields as validated as soon as an edit form opens", async () => {
    const config = getCrudConfig("instruments");

    render(
      <EntityForm
        resource="instruments"
        fields={config.fields}
        values={{
          ...config.defaults,
          id: 9,
          name: "Trompete",
          family: "brass",
          status: "active",
        }}
        readOnly={false}
        editing
        saving={false}
        error={null}
        dynamicChoices={{
          people: null,
          instruments: null,
          presentationTypes: null,
        }}
        stages={getCrudFormStages("instruments")}
        onSubmit={vi.fn(async () => undefined)}
      />,
    );

    const titleField = screen
      .getByRole("textbox", { name: "Nome" })
      .closest('[data-slot="styled-field"]');
    await waitFor(() => {
      expect(titleField?.querySelector(".material-icons")?.textContent).toBe(
        "check_circle",
      );
    });
  });

  it("shows validation errors as soon as an edit form opens", async () => {
    const config = getCrudConfig("instruments");

    render(
      <EntityForm
        resource="instruments"
        fields={config.fields}
        values={{ ...config.defaults, id: 9, name: "", family: "" }}
        readOnly={false}
        editing
        saving={false}
        error={null}
        dynamicChoices={{
          people: null,
          instruments: null,
          presentationTypes: null,
        }}
        stages={getCrudFormStages("instruments")}
        onSubmit={vi.fn(async () => undefined)}
      />,
    );

    expect(
      await screen.findByText("Informe o nome do instrumento."),
    ).toBeTruthy();
    expect(
      await screen.findByText("Selecione a família do instrumento."),
    ).toBeTruthy();
  });

  it("does not show untouched validation errors when creating", () => {
    const config = getCrudConfig("instruments");

    render(
      <EntityForm
        resource="instruments"
        fields={config.fields}
        values={config.defaults}
        readOnly={false}
        editing={false}
        saving={false}
        error={null}
        dynamicChoices={{
          people: null,
          instruments: null,
          presentationTypes: null,
        }}
        stages={getCrudFormStages("instruments")}
        onSubmit={vi.fn(async () => undefined)}
      />,
    );

    expect(screen.queryByText("Informe o nome do instrumento.")).toBeNull();
    expect(screen.queryByText("Selecione a família do instrumento.")).toBeNull();
  });
});
