"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { EntityDialog } from "@/components/shared/EntityDialog";
import {
  createAssociateUpdateLink,
  listAssociateUpdateLinks,
  revokeAssociateUpdateLink,
} from "@/domains/associates/api";
import type { AssociateUpdateLink } from "@/domains/associates/types";
import { resolveAssociateUpdateLinkUrl } from "@/domains/associates/updateLinkUrl";
import { userFacingError } from "@/lib/userMessages";

type ExpiryPreset = "24h" | "7d" | "custom";

function addHours(base: Date, hours: number): string {
  return new Date(base.getTime() + hours * 3_600_000).toISOString();
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    dateStyle: "short",
    timeStyle: "short",
  });
}

function linkStatus(link: AssociateUpdateLink): string {
  if (link.revokedAt) return "Revogado";
  if (link.usedAt) return "Utilizado";
  if (new Date(link.expiresAt).getTime() < Date.now()) return "Expirado";
  if (link.active === false) return "Inativo";
  return "Ativo";
}

interface AssociateUpdateLinkDialogProps {
  open: boolean;
  associateId: string | number;
  associateName: string;
  onClose: () => void;
}

export function AssociateUpdateLinkDialog({
  open,
  associateId,
  associateName,
  onClose,
}: AssociateUpdateLinkDialogProps) {
  const [links, setLinks] = useState<AssociateUpdateLink[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preset, setPreset] = useState<ExpiryPreset>("7d");
  const [customExpiresAt, setCustomExpiresAt] = useState("");
  const [creating, setCreating] = useState(false);
  const [createdUrl, setCreatedUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [revokingId, setRevokingId] = useState<AssociateUpdateLink["id"] | null>(
    null,
  );

  const loadLinks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setLinks(await listAssociateUpdateLinks(associateId));
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível carregar os links."),
      );
    } finally {
      setLoading(false);
    }
  }, [associateId]);

  useEffect(() => {
    if (!open) return;
    setCreatedUrl(null);
    setCopied(false);
    setPreset("7d");
    setCustomExpiresAt("");
    void loadLinks();
  }, [open, loadLinks]);

  const expiresAt = useMemo(() => {
    const now = new Date();
    if (preset === "24h") return addHours(now, 24);
    if (preset === "7d") return addHours(now, 24 * 7);
    if (!customExpiresAt) return "";
    const parsed = new Date(customExpiresAt);
    return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString();
  }, [preset, customExpiresAt]);

  const createLink = async () => {
    if (!expiresAt) {
      setError("Informe uma data de validade.");
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const created = await createAssociateUpdateLink(associateId, { expiresAt });
      const publicUrl = resolveAssociateUpdateLinkUrl(
        created,
        window.location.origin,
      );
      setLinks((current) => [
        { ...created, url: publicUrl ?? created.url },
        ...current,
      ]);
      setCreatedUrl(publicUrl);
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível gerar o link."));
    } finally {
      setCreating(false);
    }
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Não foi possível copiar o link.");
    }
  };

  const revoke = async (link: AssociateUpdateLink) => {
    setRevokingId(link.id);
    setError(null);
    try {
      const updated = await revokeAssociateUpdateLink(associateId, link.id);
      setLinks((current) =>
        current.map((item) => (item.id === link.id ? updated : item)),
      );
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível revogar o link."));
    } finally {
      setRevokingId(null);
    }
  };

  const activeLinks = links.filter(
    (link) =>
      !link.revokedAt &&
      !link.usedAt &&
      new Date(link.expiresAt).getTime() >= Date.now(),
  );

  return (
    <EntityDialog
      open={open}
      title="Link de atualização"
      description={`Gere um link temporário para ${associateName} atualizar o cadastro.`}
      size="lg"
      onClose={onClose}
    >
      <div className="space-y-5 p-4">
        {error ? (
          <p
            className="rounded-xl bg-[var(--destructive)]/10 p-3 text-sm text-[var(--destructive)]"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        <section className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
          <h3 className="font-semibold">Novo link</h3>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "24h" as const, label: "24 horas" },
                { id: "7d" as const, label: "7 dias" },
                { id: "custom" as const, label: "Personalizado" },
              ] as const
            ).map((option) => (
              <button
                key={option.id}
                type="button"
                className={`min-h-11 rounded-xl border px-3 text-sm font-semibold ${
                  preset === option.id
                    ? "border-[var(--color-brand-strong)] bg-[var(--color-brand-strong)]/10 text-[var(--color-brand-strong)]"
                    : "border-[var(--border)]"
                }`}
                onClick={() => setPreset(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
          {preset === "custom" ? (
            <label className="block space-y-1">
              <span className="text-sm font-semibold">Validade do link</span>
              <input
                type="datetime-local"
                className="min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 text-base"
                value={customExpiresAt}
                onChange={(event) => setCustomExpiresAt(event.target.value)}
              />
            </label>
          ) : (
            <p className="text-sm text-[var(--muted)]">
              Expira em:{" "}
              {expiresAt ? formatDateTime(expiresAt) : "—"}
            </p>
          )}
          <button
            type="button"
            className="btn-primary min-h-11 px-4"
            disabled={creating || !expiresAt}
            onClick={() => void createLink()}
          >
            {creating ? "Gerando…" : "Gerar link"}
          </button>
          {createdUrl ? (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="text"
                readOnly
                value={createdUrl}
                className="min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 text-sm"
                aria-label="URL gerada"
              />
              <button
                type="button"
                className="btn-outline-primary min-h-11 shrink-0 px-4"
                onClick={() => void copyUrl(createdUrl)}
              >
                {copied ? "Copiado" : "Copiar"}
              </button>
            </div>
          ) : null}
        </section>

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">Histórico</h3>
            {activeLinks.length > 0 ? (
              <p className="text-sm text-[var(--muted)]">
                {activeLinks.length} link(s) ativo(s)
              </p>
            ) : null}
          </div>
          {loading ? <MusicLoader label="Carregando links…" /> : null}
          {!loading && links.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">Nenhum link gerado ainda.</p>
          ) : null}
          {links.length > 0 ? (
            <ul className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)]">
              {links.map((link) => {
                const status = linkStatus(link);
                const canRevoke =
                  !link.revokedAt &&
                  !link.usedAt &&
                  new Date(link.expiresAt).getTime() >= Date.now();
                return (
                  <li
                    key={String(link.id)}
                    className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 text-sm">
                      <p>
                        Criado em {formatDateTime(link.createdAt)} ·{" "}
                        <span className="font-semibold">{status}</span>
                      </p>
                      <p className="text-[var(--muted)]">
                        Expira em {formatDateTime(link.expiresAt)}
                      </p>
                      {link.url ? (
                        <button
                          type="button"
                          className="mt-1 min-h-11 text-left text-[var(--color-brand-strong)] underline underline-offset-2"
                          onClick={() => void copyUrl(link.url!)}
                        >
                          Copiar URL
                        </button>
                      ) : null}
                    </div>
                    {canRevoke ? (
                      <button
                        type="button"
                        className="min-h-11 rounded-lg border border-[var(--destructive)]/40 px-3 text-sm font-semibold text-[var(--destructive)]"
                        disabled={revokingId === link.id}
                        onClick={() => void revoke(link)}
                      >
                        {revokingId === link.id ? "Revogando…" : "Revogar"}
                      </button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : null}
        </section>
      </div>
    </EntityDialog>
  );
}