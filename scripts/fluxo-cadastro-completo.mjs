/**
 * Suíte pré-publicação: cadastro público, secretaria (rascunho), vínculo, aprovação e matrícula (rascunho).
 *
 * E2E_LOGIN=admin E2E_PASSWORD='…' node scripts/fluxo-cadastro-completo.mjs
 */
import { apiLogin, sealPassword } from "./e2e-auth-session.mjs";
import {
  ADDRESS_MG,
  API,
  authed,
  fetchJwk,
  secretaryPayload,
  signupPublic,
} from "./e2e-api-helpers.mjs";

const stamp = Date.now();
const results = [];

function record(id, ok, detail) {
  results.push({ id, ok, detail });
}

async function section(id, fn) {
  try {
    const detail = await fn();
    record(id, true, detail);
  } catch (error) {
    record(id, false, String(error));
  }
}

const jwkKey = await fetchJwk();
let adminToken;

await section("auth_admin", async () => {
  const { token, user } = await apiLogin(process.env.E2E_LOGIN ?? "admin");
  adminToken = token;
  return `login ${user.username} (${user.roles?.join(", ")})`;
});

await section("publico_adulto_cadastro_aprovar", async () => {
  const user = await signupPublic(jwkKey, {
    username: `pub.adulto.${stamp}`,
    password: "SenhaForte1!",
    email: `pub.adulto.${stamp}@test.local`,
    firstName: "Carla",
    lastName: "Pública Adulta",
    birthDate: "1990-01-10",
    phone: "32991110001",
    ...ADDRESS_MG,
  });
  const approved = await authed(adminToken, `/users/${user.id}/approve`, {
    method: "POST",
    body: JSON.stringify({ roles: [] }),
  });
  return {
    userId: user.id,
    approval: approved.approvalStatus,
    roles: approved.roles,
  };
});

let guardianPersonId;
let minorPersonId;
let minorUserId;

await section("publico_menor_vincular_aprovar", async () => {
  const guardian = await signupPublic(jwkKey, {
    username: `pub.resp.${stamp}`,
    password: "SenhaForte1!",
    email: `pub.resp.${stamp}@test.local`,
    firstName: "Ricardo",
    lastName: "Responsável Público",
    birthDate: "1980-06-06",
    phone: "32992220002",
    ...ADDRESS_MG,
  });
  guardianPersonId = guardian.personId;
  await authed(adminToken, `/users/${guardian.id}/approve`, {
    method: "POST",
    body: JSON.stringify({ roles: [] }),
  });

  const minor = await signupPublic(jwkKey, {
    username: `pub.menor.${stamp}`,
    password: "SenhaForte1!",
    email: `pub.menor.${stamp}@test.local`,
    firstName: "Lia",
    lastName: "Menor Pública",
    birthDate: "2015-09-09",
    phone: "32993330003",
    ...ADDRESS_MG,
  });
  minorPersonId = minor.personId;
  minorUserId = minor.id;

  await authed(adminToken, `/associates/guardian-links/${minor.personId}`, {
    method: "PUT",
    body: JSON.stringify({
      guardianId: guardian.personId,
      guardianRelationship: "pai",
    }),
  });

  const approved = await authed(adminToken, `/users/${minor.id}/approve`, {
    method: "POST",
    body: JSON.stringify({ roles: [] }),
  });
  return {
    minorUserId: minor.id,
    roles: approved.roles,
    guardianPersonId: guardian.personId,
  };
});

await section("menor_aprovado_sem_vinculo_so_amigos", async () => {
  const minor = await signupPublic(jwkKey, {
    username: `pub.menor2.${stamp}`,
    password: "SenhaForte1!",
    email: `pub.menor2.${stamp}@test.local`,
    firstName: "Noah",
    lastName: "Sem Vínculo Inicial",
    birthDate: "2016-02-02",
    phone: "32994440004",
    ...ADDRESS_MG,
  });
  const approved = await authed(adminToken, `/users/${minor.id}/approve`, {
    method: "POST",
    body: JSON.stringify({ roles: [] }),
  });
  const onlyAmigos =
    approved.roles?.length === 1 && approved.roles[0] === "amigos";
  if (!onlyAmigos) {
    throw new Error(`esperado só amigos, veio ${JSON.stringify(approved.roles)}`);
  }
  await authed(adminToken, `/associates/guardian-links/${minor.personId}`, {
    method: "PUT",
    body: JSON.stringify({
      guardianId: guardianPersonId,
      guardianRelationship: "mae",
    }),
  });
  const after = await authed(adminToken, `/users/${minor.id}`);
  const hasSocio = after.roles?.includes("socio");
  if (!hasSocio) {
    throw new Error("após vínculo pós-aprovação, esperava socio");
  }
  return { userId: minor.id, rolesAfterLink: after.roles };
});

await section("secretaria_rascunho_menor_completo", async () => {
  const st = `${stamp}-sec`;
  const base = secretaryPayload(st, {
    birthDate: "2013-07-07",
    fullName: `Sec Menor Completo ${st}`,
    email: `sec.full.${st}@test.local`,
    username: `sec.full.${st}`,
    isStudent: false,
    isMusician: false,
    createUser: true,
    roles: ["socio", "amigos"],
    student: { enrollmentDate: "", classGroup: "", level: "" },
  });

  const draft = await authed(adminToken, "/associate-registrations", {
    method: "POST",
    body: JSON.stringify({ currentStep: "personal", payload: base }),
  });

  await authed(adminToken, `/associate-registrations/${draft.id}/commit-personal`, {
    method: "POST",
    body: JSON.stringify({ payload: base }),
  });

  const fresh = await authed(adminToken, `/associate-registrations/${draft.id}`);
  const withUser = {
    ...fresh.payload,
    createUser: true,
    username: base.username,
    password: sealPassword("SenhaForte1!", jwkKey),
    roles: base.roles,
  };

  const profiles = await authed(
    adminToken,
    `/associate-registrations/${draft.id}/commit-profiles`,
    {
      method: "POST",
      body: JSON.stringify({ payload: withUser }),
    },
  );

  const submitted = await authed(
    adminToken,
    `/associate-registrations/${draft.id}/submit`,
    { method: "POST" },
  );

  const staffAssociates = await authed(adminToken, "/associates");
  const assocRow = staffAssociates.find(
    (a) => a.personId === submitted.personId,
  );
  if (!assocRow?.userId) {
    throw new Error(
      `conta de usuário não encontrada no sócio (personId=${submitted.personId})`,
    );
  }

  // Menor da secretaria: vínculo antes da aprovação → socio (maneiras-cadastro.md).
  if (!guardianPersonId) {
    throw new Error("Responsável do fluxo público não encontrado para vínculo da secretaria");
  }
  await authed(adminToken, `/associates/guardian-links/${submitted.personId}`, {
    method: "PUT",
    body: JSON.stringify({
      guardianId: guardianPersonId,
      guardianRelationship: "mae",
    }),
  });

  const approved = await authed(adminToken, `/users/${assocRow.userId}/approve`, {
    method: "POST",
    body: JSON.stringify({ roles: [] }),
  });

  if (!approved.roles?.includes("socio")) {
    throw new Error(
      `esperava socio após vínculo na secretaria, roles=${JSON.stringify(approved.roles)}`,
    );
  }

  return {
    draftId: draft.id,
    enrollmentNumber: submitted.enrollmentNumber,
    personId: submitted.personId,
    associateId: submitted.associateId,
    userId: assocRow.userId,
    approval: approved.approvalStatus,
    roles: approved.roles,
    hadTempPassword: Boolean(profiles.temporaryPassword),
  };
});

await section("matricula_rascunho_menor_com_responsavel", async () => {
  if (!minorPersonId || !guardianPersonId) {
    throw new Error("depende de publico_menor_vincular_aprovar");
  }
  const associates = await authed(adminToken, "/associates");
  const assoc = associates.find((a) => a.personId === minorPersonId);
  if (!assoc) {
    throw new Error("associado do menor público não materializado");
  }

  const payload = {
    associateId: String(assoc.id),
    existingPersonId: String(minorPersonId),
    fullName: assoc.fullName ?? "Lia Menor Pública",
    birthDate: assoc.birthDate,
    phone: assoc.phone,
    email: assoc.email,
    cpf: assoc.cpf ?? "",
    rg: "",
    postalCode: assoc.postalCode,
    street: assoc.street,
    addressNumber: assoc.addressNumber ?? "1",
    complement: assoc.complement ?? "",
    unit: assoc.unit ?? "",
    neighborhood: assoc.neighborhood,
    city: assoc.city,
    state: assoc.state,
    isMusician: false,
    isStudent: true,
    createUser: false,
    guardianId: String(guardianPersonId),
    guardianRelationship: "pai",
    guardian: { fullName: "", birthDate: "", phone: "", email: "" },
    username: "",
    roles: ["aluno", "socio", "amigos"],
    selectedDocumentIds: [],
    documentBodyHtml: {},
    musician: {
      section: "",
      experience: "",
      defaultVoice: "",
      ownInstrument: false,
      joinedAt: "",
      playedInstrumentId: "",
    },
    student: {
      enrollmentDate: new Date().toISOString().slice(0, 10),
      classGroup: "Iniciante",
      level: "1",
    },
  };

  const enrollment = await authed(adminToken, "/enrollments", {
    method: "POST",
    body: JSON.stringify({
      currentStep: "personal",
      personId: minorPersonId,
      associateId: assoc.id,
      payload,
    }),
  });

  return {
    enrollmentId: enrollment.id,
    status: enrollment.status,
    currentStep: enrollment.currentStep,
    personId: enrollment.personId,
  };
});

await section("google_oauth", async () => {
  return "ignorado: requer conta Google real (§1 maneiras-cadastro.md)";
});

record("browser_mcp_ui", "manual", "rodar E2E_LOGIN=… npm run e2e:cadastros:browsermcp com extensão conectada");

const failed = results.filter((r) => r.ok === false);
const summary = {
  stamp,
  api: API,
  passed: results.filter((r) => r.ok === true).length,
  failed: failed.length,
  skipped: results.filter((r) => r.ok === "manual").length,
  results,
};

console.log(JSON.stringify(summary, null, 2));
process.exit(failed.length > 0 ? 1 : 0);