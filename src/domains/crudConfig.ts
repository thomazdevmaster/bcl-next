import type { CrudResource } from "@/core/auth/permissions";
import { withAudit } from "@/domains/audit";
import { BOARD_POSITION_OPTIONS } from "@/domains/board/types";
import { MARITAL_STATUS_OPTIONS } from "@/domains/associates/types";
import {
  INSTRUMENT_FAMILY_OPTIONS,
  INSTRUMENT_SIGNAL_OPTIONS,
} from "@/domains/instruments/types";
import {
  applyStructuredAddressToPayload,
  normalizeStructuredAddressFormValues,
  STRUCTURED_ADDRESS_EMPTY,
} from "@/domains/people/structuredAddress";
import { formatPhoneNumber } from "@/domains/people/formatting";
import {
  appendPersonNamePartsToPayload,
  fullNameFormValueFromItem,
} from "@/domains/people/personName";
import {
  EXPERIENCE_LABEL,
  GUARDIAN_RELATIONSHIP_LABEL,
  formatCpf,
  formatRg,
} from "@/domains/people/types";
import { isValidUsername } from "@/domains/users/username";

export type CrudFieldType =
  | "text"
  | "email"
  | "tel"
  | "password"
  | "number"
  | "date"
  | "datetime-local"
  | "textarea"
  | "select"
  | "multiselect"
  | "checkbox"
  | "xml"
  | "asset"
  | "address";

export interface CrudOption {
  value: string;
  label: string;
  icon?: string;
}

/**
 * Origem dinâmica das opções de um campo, carregada pelo workspace:
 * - `people`: todas as pessoas (sem a própria, quando houver `id`);
 * - `people-without-user`: pessoas que ainda não têm conta;
 * - `instruments`: catálogo de instrumentos (trompete, sax alto), não a peça do patrimônio.
 */
export type CrudOptionSource =
  | "people"
  | "people-without-user"
  | "instruments"
  | "presentation-types"
  | "associate-categories"
  | "songs";

export interface CrudField {
  name: string;
  label: string;
  type?: CrudFieldType;
  icon?: string;
  required?: boolean;
  options?: CrudOption[];
  optionsSource?: CrudOptionSource;
  /** Agrupa campos sob um título dentro do formulário. */
  section?: string;
  /** Ocupa a largura completa da grade do formulário. */
  wide?: boolean;
  /** Só pode ser definido na criação; na edição aparece bloqueado. */
  lockOnEdit?: boolean;
  /** Oculta o campo no formulário de criação (ex.: inscrição gerada pela API). */
  hideOnCreate?: boolean;
  placeholder?: string;
  helpText?: string;
  accept?: string;
  showWhen?: (values: Record<string, unknown>) => boolean;
  validate?: (value: unknown, values: Record<string, unknown>) => string | null;
  /** Transforma o valor digitado (máscara) antes de guardar no formulário. */
  format?: (value: string, values: Record<string, unknown>) => string;
}

export interface CrudColumn {
  path: string;
  label: string;
  format?:
    | "boolean"
    | "date"
    | "datetime"
    | "currency"
    | "count"
    | "roles"
    | "status"
    | "registrationStatus"
    | "phone"
    | "cpf"
    | "personFullName";
}

/** Quem criou o registro ou fez a última alteração. */
const actorColumn: CrudColumn = { path: "createdBy", label: "Criado por" };

export interface DomainCrudConfig {
  resource: CrudResource;
  singular: string;
  fields: CrudField[];
  columns: CrudColumn[];
  defaults: Record<string, unknown>;
  itemLabel: (item: Record<string, unknown>) => string;
  filter?: (item: Record<string, unknown>) => boolean;
  toForm?: (item: Record<string, unknown>) => Record<string, unknown>;
  toPayload?: (
    values: Record<string, unknown>,
    current?: Record<string, unknown>,
  ) => Record<string, unknown>;
}

export interface CrudFormStage {
  id: string;
  title: string;
  shortTitle: string;
  icon: string;
  fields: string[];
}

export const validateUsername = (value: unknown) => {
  const username = String(value ?? "").trim();
  if (!username) return null;
  return isValidUsername(username)
    ? null
    : "Use de 3 a 60 caracteres: letras minúsculas, números, ponto, hífen ou _.";
};

const todayIso = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
};

const toId = (value: unknown): number | null => {
  if (value === "" || value == null) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const LEVEL_OPTIONS: CrudOption[] = [1, 2, 3, 4, 5].map((level) => ({
  value: String(level),
  label: `Nível ${level}`,
  icon: "school",
}));

const VOICE_OPTIONS: CrudOption[] = [1, 2, 3, 4].map((voice) => ({
  value: String(voice),
  label: `${voice}ª voz`,
  icon: "graphic_eq",
}));

const EXPERIENCE_OPTIONS: CrudOption[] = Object.entries(EXPERIENCE_LABEL).map(
  ([value, label]) => ({
    value,
    label,
    icon: "history",
  }),
);

const RELATIONSHIP_OPTIONS: CrudOption[] = [
  { value: "", label: "Selecione…", icon: "person_search" },
  ...Object.entries(GUARDIAN_RELATIONSHIP_LABEL).map(([value, label]) => ({
    value,
    label,
    icon: "family_restroom",
  })),
];

const SECTION_OPTIONS: CrudOption[] = [
  { value: "", label: "Selecione…", icon: "music_note" },
  ...["Madeiras", "Metais", "Percussão", "Cordas", "Teclas", "Regência"].map(
    (section) => ({
      value: section,
      label: section,
      icon: "groups",
    }),
  ),
];

const commonStatus: CrudField = {
  name: "status",
  label: "Situação no arquivo",
  type: "select",
  required: true,
  options: [
    { value: "active", label: "Ativo", icon: "check_circle" },
    { value: "inactive", label: "Inativo", icon: "cancel" },
  ],
  helpText:
    "Ativo ou inativo no cadastro institucional. O status de renovação do cadastro aparece na listagem.",
};

/**
 * Usuário = conta de acesso de uma pessoa já cadastrada. Nome, e-mail e foto
 * vêm da pessoa; aqui só ficam nome de usuário, papéis, status e senha.
 */
const users: DomainCrudConfig = {
  resource: "users",
  singular: "usuário",
  defaults: {
    personId: "",
    username: "",
    roles: [],
    isActive: true,
    password: "",
  },
  fields: [
    {
      name: "personId",
      label: "Pessoa",
      type: "select",
      required: true,
      lockOnEdit: true,
      optionsSource: "people-without-user",
      section: "Pessoa",
      helpText:
        "Só aparecem pessoas sem conta. Se ainda não existe, cadastre em Pessoas antes.",
    },
    {
      name: "username",
      label: "Nome de usuário",
      section: "Acesso",
      placeholder: "nome.sobrenome",
      helpText: "Em branco, a API gera a partir do nome da pessoa.",
      validate: validateUsername,
      format: (value) => value.toLowerCase().replace(/\s+/g, "."),
    },
    {
      name: "password",
      label: "Senha",
      type: "password",
      section: "Acesso",
      helpText:
        "Opcional. Em branco, a API gera uma senha temporária para o primeiro acesso.",
      validate: (value) =>
        String(value ?? "").length > 0 && String(value).length < 8
          ? "A senha precisa ter pelo menos 8 caracteres."
          : null,
    },
    {
      name: "isActive",
      label: "Usuário ativo",
      type: "checkbox",
      section: "Acesso",
    },
    {
      name: "roles",
      label: "Perfis",
      type: "multiselect",
      section: "Perfis",
      options: [
        { value: "amigos", label: "Amigos" },
        { value: "aluno", label: "Aluno" },
        { value: "musico", label: "Músico" },
        { value: "maestro", label: "Maestro" },
        { value: "admin", label: "Administrador" },
      ],
      helpText:
        "Aluno e Músico seguem o cadastro da pessoa e são mantidos pela API. Outros papéis só o administrador vincula.",
    },
  ],
  columns: [
    { path: "username", label: "Usuário" },
    { path: "name", label: "Nome" },
    { path: "email", label: "E-mail" },
    { path: "phone", label: "Telefone", format: "phone" },
    { path: "roles", label: "Perfis", format: "roles" },
    { path: "isActive", label: "Ativo", format: "boolean" },
    {
      path: "registrationStatus",
      label: "Status",
      format: "registrationStatus",
    },
    actorColumn,
  ],
  itemLabel: (item) => String(item.name ?? item.username ?? "Usuário"),
  toForm: (item) => ({
    ...item,
    roles: Array.isArray(item.roles) ? item.roles : [],
    personId: item.personId == null ? "" : String(item.personId),
    username: item.username ?? "",
    password: "",
  }),
  toPayload: (values, current) => {
    const payload: Record<string, unknown> = {
      username: String(values.username ?? "").trim(),
      roles: Array.isArray(values.roles) ? values.roles.map(String) : [],
      isActive: Boolean(values.isActive),
    };
    if (!current) payload.personId = toId(values.personId);
    if (String(values.password ?? "").length > 0)
      payload.password = values.password;
    return payload;
  },
};

/**
 * Pessoa = raiz de aluno, músico e usuário. O formulário é dividido em seções;
 * aluno e músico são perfis opcionais e o responsável é outra pessoa.
 */
const people: DomainCrudConfig = {
  resource: "people",
  singular: "pessoa",
  defaults: {
    fullName: "",
    birthDate: "",
    cpf: "",
    rg: "",
    maritalStatus: "",
    profession: "",
    photoUrl: "",
    email: "",
    phone: "",
    ...STRUCTURED_ADDRESS_EMPTY,
    guardianId: "",
    guardianRelationship: "",
    registeredAt: "",
    status: "active",
    isStudent: false,
    isMusician: false,
    "student.enrollmentDate": "",
    "student.classGroup": "",
    "student.level": "",
    "musician.section": "",
    "musician.experience": "",
    "musician.defaultVoice": "",
    "musician.ownInstrument": false,
    "musician.joinedAt": "",
    "musician.playedInstrumentId": "",
    createUser: false,
    username: "",
    isBoardMember: false,
  },
  fields: [
    {
      name: "fullName",
      label: "Nome completo",
      required: true,
      wide: true,
      section: "Dados pessoais",
      placeholder: "Ex.: Maria José da Silva",
      helpText: "Informe nome e sobrenome, como no documento.",
    },
    {
      name: "birthDate",
      label: "Data de nascimento",
      type: "date",
      required: true,
      section: "Dados pessoais",
    },
    {
      name: "registeredAt",
      label: "Data de cadastro",
      type: "date",
      section: "Dados pessoais",
      helpText: "Em branco, usa a data de hoje.",
    },
    {
      name: "cpf",
      label: "CPF",
      section: "Dados pessoais",
      placeholder: "000.000.000-00",
      format: (value) => formatCpf(value),
      helpText: "Opcional, exceto para membros da diretoria.",
      validate: (value, values) =>
        values.isBoardMember && !String(value ?? "").replace(/\D/g, "")
          ? "Obrigatório para membros da diretoria."
          : null,
    },
    {
      name: "rg",
      label: "RG",
      section: "Dados pessoais",
      placeholder: "Número do RG",
      format: (value) => formatRg(value),
      helpText: "Opcional, exceto para membros da diretoria.",
      validate: (value, values) =>
        values.isBoardMember && !String(value ?? "").replace(/[^A-Za-z0-9]/g, "")
          ? "Obrigatório para membros da diretoria."
          : null,
    },
    {
      name: "maritalStatus",
      label: "Estado civil",
      type: "select",
      section: "Dados pessoais",
      options: MARITAL_STATUS_OPTIONS,
    },
    {
      name: "profession",
      label: "Profissão",
      section: "Dados pessoais",
      placeholder: "Ex.: Professor(a)",
    },
    {
      name: "photoUrl",
      label: "URL da foto de perfil",
      section: "Dados pessoais",
      placeholder: "https://…",
    },
    {
      name: "phone",
      label: "Telefone",
      type: "tel",
      required: true,
      section: "Contato",
      placeholder: "(00) 00000-0000",
    },
    {
      name: "email",
      label: "E-mail",
      type: "email",
      section: "Contato",
      helpText:
        "Opcional, mas necessário para entrar com e-mail em vez do nome de usuário.",
    },
    {
      name: "address",
      label: "Endereço",
      type: "address",
      section: "Endereço",
      wide: true,
    },
    {
      name: "guardianId",
      label: "Pessoa responsável",
      type: "select",
      optionsSource: "people",
      section: "Responsável",
      helpText:
        "Obrigatório para menor de idade. O responsável precisa estar cadastrado em Pessoas.",
    },
    {
      name: "guardianRelationship",
      label: "Parentesco",
      type: "select",
      required: true,
      section: "Responsável",
      options: RELATIONSHIP_OPTIONS,
      showWhen: (values) => Boolean(values.guardianId),
    },
    {
      name: "isStudent",
      label: "É aluno",
      type: "checkbox",
      section: "Perfis",
    },
    {
      name: "isMusician",
      label: "É músico",
      type: "checkbox",
      section: "Perfis",
    },
    {
      name: "student.enrollmentDate",
      label: "Data de matrícula",
      type: "date",
      section: "Aluno",
      showWhen: (values) => Boolean(values.isStudent),
    },
    {
      name: "student.classGroup",
      label: "Turma",
      section: "Aluno",
      placeholder: "Ex.: Turma A",
      showWhen: (values) => Boolean(values.isStudent),
    },
    {
      name: "student.level",
      label: "Nível",
      type: "select",
      required: true,
      section: "Aluno",
      options: LEVEL_OPTIONS,
      showWhen: (values) => Boolean(values.isStudent),
    },
    {
      name: "musician.section",
      label: "Naipe",
      type: "select",
      required: true,
      section: "Músico",
      options: SECTION_OPTIONS,
      showWhen: (values) => Boolean(values.isMusician),
    },
    {
      name: "musician.experience",
      label: "Tempo de experiência",
      type: "select",
      required: true,
      section: "Músico",
      options: EXPERIENCE_OPTIONS,
      showWhen: (values) => Boolean(values.isMusician),
    },
    {
      name: "musician.defaultVoice",
      label: "Voz padrão",
      type: "select",
      required: true,
      section: "Músico",
      options: VOICE_OPTIONS,
      showWhen: (values) => Boolean(values.isMusician),
    },
    {
      name: "musician.ownInstrument",
      label: "Tem instrumento próprio",
      type: "checkbox",
      section: "Músico",
      showWhen: (values) => Boolean(values.isMusician),
    },
    {
      name: "musician.joinedAt",
      label: "Entrada na banda",
      type: "date",
      section: "Músico",
      showWhen: (values) => Boolean(values.isMusician),
    },
    {
      name: "musician.playedInstrumentId",
      label: "Instrumento que toca",
      type: "select",
      required: true,
      optionsSource: "instruments",
      section: "Músico",
      showWhen: (values) => Boolean(values.isMusician),
      helpText: "Do catálogo de instrumentos, não do patrimônio.",
    },
    {
      name: "createUser",
      label: "Criar usuário de acesso",
      type: "checkbox",
      section: "Acesso",
      helpText:
        "Gera uma senha inicial. Aluno e músico recebem os papéis correspondentes.",
      showWhen: (values) => !values.userId,
    },
    {
      name: "username",
      label: "Nome de usuário",
      section: "Acesso",
      placeholder: "nome.sobrenome",
      helpText: "Em branco, a API gera a partir do nome.",
      showWhen: (values) => !values.userId && Boolean(values.createUser),
      format: (value) => value.toLowerCase().replace(/\s+/g, "."),
    },
  ],
  columns: [
    { path: "fullName", label: "Nome completo", format: "personFullName" },
    { path: "phone", label: "Telefone", format: "phone" },
    { path: "isStudent", label: "Aluno", format: "boolean" },
    { path: "isMusician", label: "Músico", format: "boolean" },
    { path: "user.username", label: "Usuário" },
    {
      path: "registrationStatus",
      label: "Status",
      format: "registrationStatus",
    },
    actorColumn,
  ],
  itemLabel: (item) => fullNameFormValueFromItem(item),
  toForm: (item) => {
    const flat = flattenEntity(item);
    const cpf = String(item.cpf ?? "");
    const rg = String(item.rg ?? "");
    const document = item.document as
      Record<string, unknown> | null | undefined;
    flat.cpf = formatCpf(
      cpf || (document?.type === "cpf" ? String(document.number ?? "") : ""),
    );
    flat.rg = formatRg(
      rg || (document?.type === "rg" ? String(document.number ?? "") : ""),
    );
    flat.maritalStatus = item.maritalStatus ?? "";
    flat.profession = item.profession ?? "";
    flat.guardianId = item.guardianId == null ? "" : String(item.guardianId);
    flat.guardianRelationship = item.guardianRelationship ?? "";
    flat["student.level"] = String(flat["student.level"] ?? "1");
    flat["musician.defaultVoice"] = String(
      flat["musician.defaultVoice"] ?? "1",
    );
    flat["musician.experience"] = flat["musician.experience"] ?? "less_than_1";
    flat["musician.playedInstrumentId"] =
      flat["musician.playedInstrumentId"] == null
        ? ""
        : String(flat["musician.playedInstrumentId"]);
    flat.createUser = false;
    flat.username = "";
    flat.isBoardMember = Boolean(item.isBoardMember);
    flat.phone = formatPhoneNumber(String(flat.phone ?? ""));
    flat.fullName = fullNameFormValueFromItem(flat);
    return normalizeStructuredAddressFormValues(flat);
  },
  toPayload: (values) => {
    const payload = unflattenEntity(values);
    for (const key of [
      "id",
      "age",
      "user",
      "userId",
      "guardianName",
      "createdAt",
      "updatedAt",
      "temporaryPassword",
      "document",
    ]) {
      delete payload[key];
    }
    const cpf = String(values.cpf ?? "").replace(/\D/g, "");
    const rg = String(values.rg ?? "").replace(/[^A-Za-z0-9]/g, "");
    payload.cpf = cpf || null;
    payload.rg = rg || null;
    payload.maritalStatus = String(values.maritalStatus ?? "").trim() || null;
    payload.profession = String(values.profession ?? "").trim() || null;
    payload.phone = String(values.phone ?? "").replace(/\D/g, "");
    payload.guardianId = toId(values.guardianId);
    if (!payload.guardianId) delete payload.guardianRelationship;
    payload.registeredAt = values.registeredAt || todayIso();
    if (!values.isStudent) {
      delete payload.student;
    } else {
      const student = payload.student as Record<string, unknown>;
      student.level = Number(student.level ?? 1);
    }
    if (!values.isMusician) {
      delete payload.musician;
    } else {
      const musician = payload.musician as Record<string, unknown>;
      musician.defaultVoice = Number(musician.defaultVoice ?? 1);
      musician.ownInstrument = Boolean(musician.ownInstrument);
      musician.playedInstrumentId = toId(musician.playedInstrumentId);
      delete musician.playedInstrument;
      delete musician.instrumentIds;
      delete musician.instruments;
      if (!musician.joinedAt) delete musician.joinedAt;
    }
    if (!values.createUser) {
      delete payload.createUser;
      delete payload.username;
    }
    appendPersonNamePartsToPayload(payload, values);
    applyStructuredAddressToPayload(payload, values);
    return payload;
  },
};

const songs: DomainCrudConfig = {
  resource: "songs",
  singular: "música",
  defaults: {
    title: "",
    composer: "",
    arranger: "",
    genre: "",
    key: "",
    durationSeconds: "",
    scoreFile: "",
    scoreFileName: "",
    scoreMimeType: "",
    status: "active",
    visibility: "private",
    visibleToStudents: false,
    visibleToMusicians: false,
    notifySong: false,
    notifyRoles: [],
    notifyRecipientIds: [],
    videoUrl: "",
  },
  fields: [
    {
      name: "scoreFile",
      label: "Partitura MusicXML",
      type: "xml",
      section: "Partitura",
      accept:
        ".xml,.musicxml,application/xml,text/xml,application/vnd.recordare.musicxml+xml",
      helpText:
        "Somente MusicXML (.xml ou .musicxml). Outros formatos (por exemplo .enc do Encore) não são aceitos — exporte como MusicXML antes de enviar. Título, compositor, arranjo, gênero, tonalidade e duração estimada entram sozinhos quando o arquivo permite calcular. A duração não inclui repetições desdobradas. Ao editar, deixe vazio para manter a partitura atual.",
    },
    {
      name: "visibility",
      label: "Visualização",
      type: "select",
      required: true,
      wide: true,
      section: "Partitura",
      options: [
        {
          value: "public",
          label: "Pública — quem está logado",
          icon: "public",
        },
        {
          value: "private",
          label: "Privada — escolher alunos e/ou músicos",
          icon: "lock",
        },
      ],
      helpText:
        "Pública aparece no estudo para qualquer login. Na privada, marque quem pode ver.",
    },
    {
      name: "visibleToStudents",
      label: "Visível para alunos",
      type: "checkbox",
      icon: "school",
      section: "Partitura",
      showWhen: (values) => values.visibility === "private",
    },
    {
      name: "visibleToMusicians",
      label: "Visível para músicos",
      type: "checkbox",
      icon: "music_note",
      section: "Partitura",
      showWhen: (values) => values.visibility === "private",
    },
    { name: "title", label: "Título", required: true, section: "Dados" },
    { name: "composer", label: "Compositor", required: true, section: "Dados" },
    { name: "arranger", label: "Arranjador", section: "Dados" },
    {
      name: "genre",
      label: "Gênero",
      section: "Dados",
      wide: true,
      placeholder: "Digite o gênero",
      helpText:
        "Digite para ver os gêneros já usados. Um gênero novo entra nas sugestões.",
    },
    {
      name: "key",
      label: "Tonalidade",
      placeholder: "Ex.: Bb",
      section: "Dados",
    },
    {
      name: "durationSeconds",
      label: "Duração (segundos)",
      type: "number",
      section: "Dados",
    },
    {
      name: "videoUrl",
      label: "Vídeo no YouTube",
      section: "Dados",
      placeholder: "https://www.youtube.com/watch?v=…",
      helpText: "Opcional. O vídeo abre no estudo e nos detalhes da música.",
    },
    { ...commonStatus, section: "Dados" },
    {
      name: "notifySong",
      label: "Enviar notificação",
      type: "checkbox",
      icon: "notifications",
      wide: true,
      helpText:
        "Opcional. Se marcar, escolha perfis, pessoas com conta ou os dois.",
    },
  ],
  columns: [
    { path: "title", label: "Título" },
    { path: "composer", label: "Compositor" },
    { path: "arranger", label: "Arranjador" },
    { path: "genre", label: "Gênero" },
    { path: "key", label: "Tonalidade" },
    { path: "visibility", label: "Visualização", format: "status" },
    { path: "hasScore", label: "Partitura", format: "boolean" },
    {
      path: "studyScoreStatus",
      label: "Prep. estudo",
      format: "status",
    },
    { path: "status", label: "Status", format: "status" },
    actorColumn,
  ],
  itemLabel: (item) => String(item.title ?? "Música"),
  toForm: (item) => {
    const score = Array.isArray(item.scores)
      ? (item.scores[0] as Record<string, unknown> | undefined)
      : undefined;
    const text = (value: unknown) => (value == null ? "" : String(value));
    return {
      ...item,
      title: text(item.title),
      composer: text(item.composer),
      arranger: text(item.arranger),
      genre: text(item.genre),
      key: text(item.key),
      // A API manda inteiro; o campo de texto chama .trim() ao abrir a etapa.
      durationSeconds:
        item.durationSeconds == null || item.durationSeconds === ""
          ? ""
          : String(item.durationSeconds),
      scoreFile: "",
      scoreFileName: score?.fileName ?? "",
      scoreMimeType: score?.mimeType ?? "",
      visibility: item.visibility === "public" ? "public" : "private",
      visibleToStudents: Boolean(item.visibleToStudents),
      visibleToMusicians: Boolean(item.visibleToMusicians),
      videoUrl: text(item.videoUrl),
      notifySong: false,
      notifyRoles: [],
      notifyRecipientIds: [],
    };
  },
  toPayload: (values, current) => {
    const {
      scoreFile,
      scoreFileName,
      scoreMimeType,
      durationSeconds,
      notifySong,
      notifyRoles,
      notifyRecipientIds,
      ...base
    } = values;
    const shouldNotify = notifySong === true;
    const roles = Array.isArray(notifyRoles) ? notifyRoles.map(String) : [];
    const recipientIds = Array.isArray(notifyRecipientIds)
      ? notifyRecipientIds.map(String).filter((id) => id.trim() !== "")
      : [];
    const previousScores = current?.scores;
    const scores = scoreFile
      ? [
          {
            fileName: scoreFileName || "partitura.musicxml",
            mimeType: scoreMimeType || "application/xml",
            url: scoreFile,
          },
        ]
      : Array.isArray(previousScores)
        ? previousScores
        : [];
    return withAudit(
      {
        ...base,
        durationSeconds: durationSeconds ? Number(durationSeconds) : undefined,
        scores,
        notifySong: shouldNotify,
        notifyRoles: shouldNotify ? roles : [],
        notifyRecipientIds: shouldNotify ? recipientIds : [],
      },
      current,
    );
  },
};

const patrimony: DomainCrudConfig = {
  resource: "patrimony",
  singular: "item de patrimônio",
  defaults: {
    code: "",
    name: "",
    category: "equipment",
    acquisitionDate: "",
    acquisitionValue: "",
    status: "available",
    location: "",
    notes: "",
    assignedPersonId: "",
  },
  fields: [
    { name: "code", label: "Código", required: true },
    { name: "name", label: "Nome", required: true },
    {
      name: "category",
      label: "Categoria",
      type: "select",
      required: true,
      options: [
        { value: "instrument", label: "Instrumento", icon: "music_note" },
        { value: "uniform", label: "Uniforme", icon: "checkroom" },
        { value: "equipment", label: "Equipamento", icon: "build" },
        { value: "furniture", label: "Mobiliário", icon: "chair" },
        { value: "other", label: "Outro", icon: "inventory_2" },
      ],
    },
    {
      name: "acquisitionDate",
      label: "Data de aquisição",
      type: "date",
      required: true,
    },
    { name: "acquisitionValue", label: "Valor de aquisição", type: "number" },
    {
      name: "status",
      label: "Estado",
      type: "select",
      required: true,
      options: [
        { value: "available", label: "Disponível", icon: "check_circle" },
        { value: "in_use", label: "Em uso", icon: "person" },
        { value: "maintenance", label: "Manutenção", icon: "build" },
        { value: "retired", label: "Baixado", icon: "archive" },
      ],
    },
    { name: "location", label: "Localização" },
    {
      name: "assignedPersonId",
      label: "Pessoa responsável",
      type: "select",
      optionsSource: "people",
      helpText: "Quem está com o item. Opcional.",
    },
    { name: "notes", label: "Observações", type: "textarea" },
    {
      name: "instrument.instrumentId",
      label: "Instrumento",
      type: "select",
      required: true,
      optionsSource: "instruments",
      helpText: "Qual instrumento do catálogo esta peça é.",
      showWhen: (values) => values.category === "instrument",
    },
    {
      name: "instrument.serialNumber",
      label: "Número de série",
      showWhen: (values) => values.category === "instrument",
    },
    {
      name: "instrument.manufacturer",
      label: "Fabricante",
      showWhen: (values) => values.category === "instrument",
    },
    {
      name: "instrument.model",
      label: "Modelo",
      showWhen: (values) => values.category === "instrument",
    },
  ],
  columns: [
    { path: "code", label: "Código" },
    { path: "name", label: "Nome" },
    { path: "category", label: "Categoria" },
    { path: "status", label: "Estado", format: "status" },
    { path: "location", label: "Localização" },
    { path: "acquisitionValue", label: "Valor", format: "currency" },
    actorColumn,
  ],
  itemLabel: (item) => String(item.name ?? item.code ?? "Patrimônio"),
  toForm: (item) => ({
    ...flattenEntity(item),
    assignedPersonId:
      item.assignedPersonId == null ? "" : String(item.assignedPersonId),
    "instrument.instrumentId":
      item.instrument &&
      typeof item.instrument === "object" &&
      item.instrument !== null
        ? String(
            (item.instrument as { instrumentId?: unknown }).instrumentId ?? "",
          )
        : "",
  }),
  toPayload: (values, current) => {
    const payload = unflattenEntity(values);
    payload.acquisitionValue = values.acquisitionValue
      ? Number(values.acquisitionValue)
      : undefined;
    payload.assignedPersonId = toId(values.assignedPersonId);
    if (payload.category !== "instrument") {
      delete payload.instrument;
    } else if (payload.instrument && typeof payload.instrument === "object") {
      const instrument = payload.instrument as Record<string, unknown>;
      instrument.instrumentId = toId(instrument.instrumentId);
    }
    return withAudit(payload, current);
  },
};

const instruments: DomainCrudConfig = {
  resource: "instruments",
  singular: "instrumento",
  defaults: {
    name: "",
    family: "brass",
    subclass: "",
    tuning: "",
    signalType: "acoustic",
    tessitura: "",
    tags: "",
    status: "active",
  },
  fields: [
    {
      name: "name",
      label: "Nome",
      required: true,
      placeholder: "Ex.: Saxofone Alto",
    },
    {
      name: "family",
      label: "Família",
      type: "select",
      required: true,
      options: INSTRUMENT_FAMILY_OPTIONS.map((option) => ({
        ...option,
        icon:
          option.value === "woodwind"
            ? "air"
            : option.value === "brass"
              ? "campaign"
              : option.value === "percussion"
                ? "piano"
                : option.value === "keyboard"
                  ? "piano"
                  : option.value === "electronic"
                    ? "memory"
                    : "music_note",
      })),
    },
    {
      name: "subclass",
      label: "Subclasse",
      placeholder: "Ex.: Madeiras, Palheta",
    },
    { name: "tuning", label: "Afinação", placeholder: "Ex.: Bb, Eb, F, C" },
    {
      name: "signalType",
      label: "Tipo de sinal",
      type: "select",
      required: true,
      options: INSTRUMENT_SIGNAL_OPTIONS.map((option) => ({
        ...option,
        icon:
          option.value === "acoustic" ? "music_note" : "electrical_services",
      })),
    },
    {
      name: "tessitura",
      label: "Tessitura",
      placeholder: "Ex.: Alto, Soprano, Tenor",
    },
    {
      name: "tags",
      label: "Tags",
      placeholder: "Jazz, Banda, Palheta",
      helpText: "Separadas por vírgula.",
    },
    commonStatus,
  ],
  columns: [
    { path: "name", label: "Instrumento" },
    { path: "familyLabel", label: "Família" },
    { path: "subclass", label: "Subclasse" },
    { path: "tuning", label: "Afinação" },
    { path: "tessitura", label: "Tessitura" },
    { path: "signalLabel", label: "Sinal" },
    { path: "status", label: "Status", format: "status" },
    actorColumn,
  ],
  itemLabel: (item) => String(item.name ?? "Instrumento"),
  toForm: (item) => ({
    ...item,
    tags: Array.isArray(item.tags)
      ? (item.tags as unknown[]).join(", ")
      : (item.tags ?? ""),
  }),
  toPayload: (values, current) => {
    const tags = String(values.tags ?? "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
    return withAudit({ ...values, tags }, current);
  },
};

const presentations: DomainCrudConfig = {
  resource: "presentations",
  singular: "apresentação",
  defaults: {
    eventTypeId: "",
    title: "",
    venue: "",
    startsAt: "",
    endsAt: "",
    description: "",
    repertoireIds: [],
    coverUrl: "",
    themeAudioUrl: "",
    isPublic: true,
    status: "draft",
    notifyAll: true,
  },
  fields: [
    {
      name: "eventTypeId",
      label: "Tipo do evento",
      type: "select",
      required: true,
      wide: true,
      optionsSource: "presentation-types",
      icon: "event",
    },
    { name: "title", label: "Título", required: true, wide: true },
    { name: "venue", label: "Local", required: true, wide: true },
    {
      name: "startsAt",
      label: "Início",
      type: "datetime-local",
      required: true,
    },
    { name: "endsAt", label: "Fim", type: "datetime-local" },
    { name: "description", label: "Descrição", type: "textarea" },
    {
      name: "repertoireIds",
      label: "Repertório",
      type: "multiselect",
      optionsSource: "songs",
      wide: true,
      helpText: "Busque e selecione uma ou mais músicas do repertório.",
    },
    {
      name: "coverUrl",
      label: "Capa",
      type: "asset",
      accept: "image/*",
      wide: true,
      placeholder: "https://… ou envie um arquivo",
      helpText: "Imagem de capa do evento na agenda pública.",
    },
    {
      name: "themeAudioUrl",
      label: "Áudio de abertura",
      type: "asset",
      accept:
        "audio/mpeg,audio/mp4,audio/ogg,audio/wav,audio/webm,.mp3,.m4a,.ogg,.wav",
      wide: true,
      placeholder: "https://… ou envie um MP3/OGG",
      helpText:
        "Opcional. Tocado ao abrir o evento no portal (autoplay quando o navegador permitir).",
    },
    { name: "isPublic", label: "Mostrar na agenda pública", type: "checkbox" },
    {
      name: "notifyAll",
      label: "Notificar todas as contas quando esta apresentação for publicada",
      type: "checkbox",
      section: "Publicação",
      helpText:
        "Só envia ao salvar como agendada e pública; o padrão é enviar.",
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      required: true,
      options: [
        { value: "draft", label: "Rascunho", icon: "edit_note" },
        { value: "scheduled", label: "Agendada", icon: "event" },
        { value: "done", label: "Realizada", icon: "event_available" },
        { value: "cancelled", label: "Cancelada", icon: "event_busy" },
      ],
    },
  ],
  columns: [
    { path: "eventType.name", label: "Tipo" },
    { path: "title", label: "Título" },
    { path: "venue", label: "Local" },
    { path: "startsAt", label: "Data", format: "datetime" },
    { path: "isPublic", label: "Pública", format: "boolean" },
    { path: "status", label: "Status", format: "status" },
    { path: "internalAgendaItemId", label: "Agenda interna" },
    { path: "repertoireIds", label: "Repertório", format: "count" },
    actorColumn,
  ],
  itemLabel: (item) => String(item.title ?? "Apresentação"),
  toForm: (item) => ({
    ...item,
    eventTypeId:
      item.eventType && typeof item.eventType === "object"
        ? (item.eventType as Record<string, unknown>).id == null
          ? "__snapshot__"
          : String((item.eventType as Record<string, unknown>).id)
        : "",
    startsAt: toBrasiliaLocalDateTime(item.startsAt),
    endsAt: toBrasiliaLocalDateTime(item.endsAt),
    repertoireIds: Array.isArray(item.repertoireIds)
      ? item.repertoireIds.map(String)
      : [],
  }),
  toPayload: (values, current) => {
    const payload = withAudit(
      {
        ...values,
        eventTypeId:
          values.eventTypeId === "__snapshot__" || values.eventTypeId === ""
            ? null
            : Number(values.eventTypeId),
        startsAt: toBrasiliaIsoDateTime(values.startsAt),
        endsAt: values.endsAt
          ? toBrasiliaIsoDateTime(values.endsAt)
          : undefined,
        repertoireIds: Array.isArray(values.repertoireIds)
          ? values.repertoireIds.map(String)
          : [],
      },
      current,
    );
    if (values.eventTypeId === "__snapshot__") {
      delete payload.eventTypeId;
    }
    return payload;
  },
};

const media: DomainCrudConfig = {
  resource: "media",
  singular: "mídia",
  defaults: {
    title: "",
    slug: "",
    excerpt: "",
    body: "",
    coverUrl: "",
    themeAudioUrl: "",
    videoUrl: "",
    kind: "article",
    status: "draft",
    publishedAt: "",
  },
  fields: [
    { name: "title", label: "Título", required: true },
    {
      name: "slug",
      label: "Slug",
      required: true,
      placeholder: "titulo-da-publicacao",
      validate: (value) =>
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(value ?? ""))
          ? null
          : "Use somente letras minúsculas, números e hífens.",
    },
    {
      name: "kind",
      label: "Tipo",
      type: "select",
      required: true,
      options: [
        { value: "article", label: "Artigo" },
        { value: "photo", label: "Foto" },
        { value: "video", label: "Vídeo" },
      ],
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      required: true,
      options: [
        { value: "draft", label: "Rascunho" },
        { value: "published", label: "Publicado" },
      ],
    },
    { name: "excerpt", label: "Resumo", type: "textarea", required: true },
    { name: "body", label: "Conteúdo", type: "textarea", required: true },
    {
      name: "coverUrl",
      label: "Capa",
      type: "asset",
      accept: "image/*",
      wide: true,
      placeholder: "https://… ou envie um arquivo",
    },
    {
      name: "themeAudioUrl",
      label: "Áudio de abertura",
      type: "asset",
      accept:
        "audio/mpeg,audio/mp4,audio/ogg,audio/wav,audio/webm,.mp3,.m4a,.ogg,.wav",
      wide: true,
      placeholder: "https://… ou envie um MP3/OGG",
      helpText:
        "Opcional. Preferível editar pelo editor do blog; tocado ao abrir o post.",
    },
    {
      name: "videoUrl",
      label: "URL do vídeo",
      showWhen: (values) => values.kind === "video",
    },
    {
      name: "publishedAt",
      label: "Data da publicação",
      type: "datetime-local",
      showWhen: (values) => values.status === "published",
      validate: (value, values) =>
        values.status === "published" && !value
          ? "Informe a data de publicação."
          : null,
    },
  ],
  columns: [
    { path: "title", label: "Título" },
    { path: "kind", label: "Tipo" },
    { path: "status", label: "Status", format: "status" },
    { path: "publishedAt", label: "Publicação", format: "datetime" },
    { path: "slug", label: "Slug" },
    actorColumn,
  ],
  itemLabel: (item) => String(item.title ?? "Mídia"),
  toForm: (item) => ({
    ...item,
    publishedAt: toLocalDateTime(item.publishedAt),
  }),
  toPayload: (values, current) =>
    withAudit(
      {
        ...values,
        publishedAt:
          values.status === "published" && values.publishedAt
            ? toIsoDateTime(values.publishedAt)
            : undefined,
      },
      current,
    ),
};

const board: DomainCrudConfig = {
  resource: "board",
  singular: "membro da diretoria",
  defaults: {
    personId: "",
    position: "",
    startedAt: "",
  },
  fields: [
    {
      name: "personId",
      label: "Pessoa",
      type: "select",
      required: true,
      optionsSource: "people",
      helpText: "A pessoa precisa ter CPF e RG cadastrados.",
    },
    {
      name: "position",
      label: "Cargo",
      type: "select",
      required: true,
      options: [
        { value: "", label: "Selecione…", icon: "account_balance" },
        ...BOARD_POSITION_OPTIONS,
      ],
      helpText:
        "Cada cargo aceita só uma pessoa, exceto o conselho fiscal (vários membros).",
    },
    {
      name: "startedAt",
      label: "Início da atividade",
      type: "date",
      required: true,
    },
  ],
  columns: [
    { path: "personName", label: "Pessoa" },
    { path: "positionLabel", label: "Cargo" },
    { path: "startedAt", label: "Início", format: "date" },
    actorColumn,
  ],
  itemLabel: (item) =>
    `${String(item.personName ?? "Membro")} (${String(item.positionLabel ?? item.position ?? "")})`,
  toForm: (item) => ({
    personId: item.personId == null ? "" : String(item.personId),
    position: item.position ?? "",
    startedAt: item.startedAt ?? "",
  }),
  toPayload: (values, current) =>
    withAudit(
      {
        personId: Number(values.personId),
        position: values.position,
        startedAt: values.startedAt,
      },
      current,
    ),
};

const associates: DomainCrudConfig = {
  resource: "associates",
  singular: "associado",
  defaults: {
    fullName: "",
    birthDate: "",
    registeredAt: todayIso(),
    cpf: "",
    rg: "",
    maritalStatus: "",
    profession: "",
    photoUrl: "",
    phone: "",
    email: "",
    ...STRUCTURED_ADDRESS_EMPTY,
    notes: "",
    enrollmentNumber: "",
    categoryId: "",
    status: "active",
    wantsUser: false,
  },
  fields: [
    {
      name: "fullName",
      label: "Nome completo",
      required: true,
      wide: true,
      section: "Dados pessoais",
      placeholder: "Ex.: Maria José da Silva",
      helpText: "Informe nome e sobrenome, como no documento.",
    },
    {
      name: "birthDate",
      label: "Data de nascimento",
      type: "date",
      section: "Dados pessoais",
    },
    {
      name: "registeredAt",
      label: "Data de cadastro",
      type: "date",
      required: true,
      section: "Dados pessoais",
    },
    {
      name: "cpf",
      label: "CPF",
      section: "Dados pessoais",
      placeholder: "000.000.000-00",
      format: (value) => formatCpf(value),
      helpText: "Opcional, exceto para membros da diretoria.",
      validate: (value, values) =>
        values.isBoardMember && !String(value ?? "").replace(/\D/g, "")
          ? "Obrigatório para membros da diretoria."
          : null,
    },
    {
      name: "rg",
      label: "RG",
      section: "Dados pessoais",
      placeholder: "Número do RG",
      format: (value) => formatRg(value),
      helpText: "Opcional, exceto para membros da diretoria.",
      validate: (value, values) =>
        values.isBoardMember && !String(value ?? "").replace(/[^A-Za-z0-9]/g, "")
          ? "Obrigatório para membros da diretoria."
          : null,
    },
    {
      name: "maritalStatus",
      label: "Estado civil",
      type: "select",
      section: "Dados pessoais",
      options: MARITAL_STATUS_OPTIONS,
    },
    {
      name: "profession",
      label: "Profissão",
      section: "Dados pessoais",
    },
    {
      name: "photoUrl",
      label: "URL da foto",
      section: "Dados pessoais",
      placeholder: "https://…",
    },
    {
      name: "phone",
      label: "Telefone",
      type: "tel",
      required: true,
      section: "Contato",
      placeholder: "(00) 00000-0000",
    },
    {
      name: "email",
      label: "E-mail",
      type: "email",
      section: "Contato",
    },
    {
      name: "address",
      label: "Endereço",
      type: "address",
      section: "Endereço",
      wide: true,
    },
    {
      name: "enrollmentNumber",
      label: "Nº de inscrição",
      section: "Associação",
      hideOnCreate: true,
      lockOnEdit: true,
      helpText: "Gerado automaticamente (ano + sequência, ex.: 2026000).",
    },
    {
      name: "categoryId",
      label: "Categoria",
      type: "select",
      required: true,
      optionsSource: "associate-categories",
      section: "Associação",
    },
    commonStatus,
    {
      name: "notes",
      label: "Observações",
      type: "textarea",
      section: "Associação",
      wide: true,
    },
    {
      name: "wantsUser",
      label: "É usuário",
      type: "checkbox",
      section: "Associação",
      helpText:
        "Cria conta com papéis sócio e amigos se a pessoa ainda não tiver usuário.",
    },
  ],
  columns: [
    { path: "enrollmentNumber", label: "Inscrição" },
    { path: "fullName", label: "Nome" },
    { path: "email", label: "E-mail" },
    { path: "phone", label: "Telefone", format: "phone" },
    { path: "category.name", label: "Categoria" },
    { path: "registeredAt", label: "Cadastro", format: "date" },
    {
      path: "registrationStatus",
      label: "Status",
      format: "registrationStatus",
    },
    actorColumn,
  ],
  itemLabel: (item) => fullNameFormValueFromItem(item) || "Associado",
  toForm: (item) => {
    const category =
      item.category && typeof item.category === "object"
        ? (item.category as Record<string, unknown>)
        : null;
    return normalizeStructuredAddressFormValues({
      ...item,
      fullName: fullNameFormValueFromItem(item as Record<string, unknown>),
      phone: formatPhoneNumber(String(item.phone ?? "")),
      cpf: formatCpf(String(item.cpf ?? "")),
      rg: formatRg(String(item.rg ?? "")),
      maritalStatus: item.maritalStatus ?? "",
      profession: item.profession ?? "",
      photoUrl: item.photoUrl ?? "",
      email: item.email ?? "",
      notes: item.notes ?? "",
      birthDate: item.birthDate ?? "",
      enrollmentNumber: item.enrollmentNumber ?? "",
      categoryId:
        item.categoryId == null
          ? category?.id == null
            ? ""
            : String(category.id)
          : String(item.categoryId),
      wantsUser: Boolean(item.wantsUser),
    });
  },
  toPayload: (values, current) => {
    const payload = withAudit(
      {
        birthDate: String(values.birthDate ?? "").trim() || null,
        registeredAt: values.registeredAt || todayIso(),
        cpf: String(values.cpf ?? "").replace(/\D/g, "") || null,
        rg: String(values.rg ?? "").replace(/[^A-Za-z0-9]/g, "") || null,
        maritalStatus: String(values.maritalStatus ?? "").trim() || null,
        profession: String(values.profession ?? "").trim() || null,
        photoUrl: String(values.photoUrl ?? "").trim() || null,
        phone: String(values.phone ?? "").replace(/\D/g, ""),
        email: String(values.email ?? "").trim() || null,
        notes: String(values.notes ?? "").trim() || null,
        categoryId: Number(values.categoryId),
        status: values.status,
        wantsUser: Boolean(values.wantsUser),
      },
      current,
    );
    appendPersonNamePartsToPayload(payload, values);
    applyStructuredAddressToPayload(payload, values);
    // Inscrição na criação: sempre gerada pela API (ano + sequência).
    return payload;
  },
};

const CONFIGS: Record<CrudResource, DomainCrudConfig> = {
  users,
  people,
  associates,
  board,
  songs,
  patrimony,
  instruments,
  presentations,
  media,
};

const CRUD_FORM_STAGES: Partial<Record<CrudResource, CrudFormStage[]>> = {
  people: [
    {
      id: "personal",
      title: "Dados pessoais, contato e responsável",
      shortTitle: "Pessoais",
      icon: "person",
      fields: [
        "fullName",
        "birthDate",
        "registeredAt",
        "cpf",
        "rg",
        "maritalStatus",
        "profession",
        "photoUrl",
        "phone",
        "email",
        "address",
        "guardianId",
        "guardianRelationship",
      ],
    },
    {
      id: "profiles",
      title: "Perfis",
      shortTitle: "Perfis",
      icon: "groups",
      fields: [
        "isStudent",
        "isMusician",
        "student.enrollmentDate",
        "student.classGroup",
        "student.level",
        "musician.section",
        "musician.experience",
        "musician.defaultVoice",
        "musician.ownInstrument",
        "musician.joinedAt",
        "musician.playedInstrumentId",
      ],
    },
    {
      id: "access",
      title: "Acesso",
      shortTitle: "Acesso",
      icon: "key",
      fields: ["createUser", "username"],
    },
  ],
  associates: [
    {
      id: "personal",
      title: "Dados pessoais e contato",
      shortTitle: "Pessoais",
      icon: "person",
      fields: [
        "fullName",
        "birthDate",
        "registeredAt",
        "cpf",
        "rg",
        "maritalStatus",
        "profession",
        "photoUrl",
        "phone",
        "email",
        "address",
      ],
    },
    {
      id: "membership",
      title: "Associação",
      shortTitle: "Associação",
      icon: "badge",
      fields: [
        "enrollmentNumber",
        "categoryId",
        "status",
        "notes",
        "wantsUser",
      ],
    },
  ],
  board: [
    {
      id: "office",
      title: "Cargo na diretoria",
      shortTitle: "Cargo",
      icon: "account_balance",
      fields: ["personId", "position", "startedAt"],
    },
  ],
  songs: [
    {
      id: "score",
      title: "Partitura e acesso",
      shortTitle: "Partitura",
      icon: "music_note",
      fields: [
        "scoreFile",
        "visibility",
        "visibleToStudents",
        "visibleToMusicians",
      ],
    },
    {
      id: "details",
      title: "Dados da música",
      shortTitle: "Dados",
      icon: "edit_note",
      fields: [
        "title",
        "composer",
        "arranger",
        "genre",
        "key",
        "durationSeconds",
        "videoUrl",
        "status",
      ],
    },
    {
      id: "notify",
      title: "Notificação",
      shortTitle: "Aviso",
      icon: "notifications",
      fields: ["notifySong"],
    },
  ],
  patrimony: [
    {
      id: "item",
      title: "Identificação e aquisição",
      shortTitle: "Item",
      icon: "inventory_2",
      fields: [
        "code",
        "name",
        "category",
        "acquisitionDate",
        "acquisitionValue",
        "status",
      ],
    },
    {
      id: "details",
      title: "Localização e detalhes",
      shortTitle: "Detalhes",
      icon: "place",
      fields: [
        "location",
        "assignedPersonId",
        "notes",
        "instrument.instrumentId",
        "instrument.serialNumber",
        "instrument.manufacturer",
        "instrument.model",
      ],
    },
  ],
  instruments: [
    {
      id: "identity",
      title: "Identificação",
      shortTitle: "Identificação",
      icon: "music_note",
      fields: ["name", "family", "subclass"],
    },
    {
      id: "musical",
      title: "Características musicais",
      shortTitle: "Características",
      icon: "tune",
      fields: ["tuning", "signalType", "tessitura", "tags", "status"],
    },
  ],
  presentations: [
    {
      id: "event",
      title: "Dados e datas",
      shortTitle: "Evento",
      icon: "event",
      fields: [
        "eventTypeId",
        "title",
        "venue",
        "startsAt",
        "endsAt",
        "description",
      ],
    },
    {
      id: "publication",
      title: "Repertório e publicação",
      shortTitle: "Publicação",
      icon: "campaign",
      fields: [
        "repertoireIds",
        "coverUrl",
        "themeAudioUrl",
        "isPublic",
        "status",
        "notifyAll",
      ],
    },
  ],
};

export type DomainCrudFormResource = keyof typeof CRUD_FORM_STAGES;

export function isDomainCrudFormResource(
  resource: CrudResource,
): resource is DomainCrudFormResource {
  return Object.prototype.hasOwnProperty.call(CRUD_FORM_STAGES, resource);
}

export function getCrudConfig(resource: CrudResource): DomainCrudConfig {
  return CONFIGS[resource];
}

export function getCrudFormStages(resource: CrudResource): CrudFormStage[] {
  return CRUD_FORM_STAGES[resource] ?? [];
}

export function getValue(
  entity: Record<string, unknown>,
  path: string,
): unknown {
  return path.split(".").reduce<unknown>((current, part) => {
    if (!current || typeof current !== "object") return undefined;
    return (current as Record<string, unknown>)[part];
  }, entity);
}

export function flattenEntity(
  entity: Record<string, unknown>,
): Record<string, unknown> {
  const flat = { ...entity };
  for (const [key, value] of Object.entries(entity)) {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      for (const [nestedKey, nestedValue] of Object.entries(
        value as Record<string, unknown>,
      )) {
        flat[`${key}.${nestedKey}`] = Array.isArray(nestedValue)
          ? nestedValue.map(String)
          : nestedValue;
      }
    }
  }
  return flat;
}

function unflattenEntity(
  values: Record<string, unknown>,
): Record<string, unknown> {
  const entity: Record<string, unknown> = {};
  for (const [path, value] of Object.entries(values)) {
    if (!path.includes(".")) {
      entity[path] = value;
      continue;
    }
    const [parent, child] = path.split(".");
    const nested =
      (entity[parent] as Record<string, unknown> | undefined) ?? {};
    nested[child] = value;
    entity[parent] = nested;
  }
  return entity;
}

const PRESENTATION_TIME_ZONE = "America/Sao_Paulo";
const presentationDateTimeParts = new Intl.DateTimeFormat("en-CA", {
  timeZone: PRESENTATION_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function zonedDateTimeParts(value: Date): Map<string, string> {
  return new Map(
    presentationDateTimeParts
      .formatToParts(value)
      .map(({ type, value: part }) => [type, part]),
  );
}

function toBrasiliaLocalDateTime(value: unknown): string {
  if (!value) return "";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return "";
  const parts = zonedDateTimeParts(date);
  return `${parts.get("year")}-${parts.get("month")}-${parts.get("day")}T${parts.get("hour")}:${parts.get("minute")}`;
}

function toBrasiliaIsoDateTime(value: unknown): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(
    String(value ?? ""),
  );
  if (!match) return "";

  const [, year, month, day, hour, minute] = match;
  const wallClockAsUtc = Date.UTC(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
  );
  const zoneParts = zonedDateTimeParts(new Date(wallClockAsUtc));
  const zonedClockAsUtc = Date.UTC(
    Number(zoneParts.get("year")),
    Number(zoneParts.get("month")) - 1,
    Number(zoneParts.get("day")),
    Number(zoneParts.get("hour")),
    Number(zoneParts.get("minute")),
    Number(zoneParts.get("second")),
  );
  const offset = zonedClockAsUtc - wallClockAsUtc;
  const instant = new Date(wallClockAsUtc - offset);
  return Number.isNaN(instant.getTime()) ? "" : instant.toISOString();
}

export function toLocalDateTime(value: unknown): string {
  if (!value) return "";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function toIsoDateTime(value: unknown): string {
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}
