"use client";

import { useEffect, useState } from "react";

import { updateInternalAgendaItem } from "@/domains/internalAgenda/api";
import type { InternalAgendaItemDetail } from "@/domains/internalAgenda/types";
import { userFacingError } from "@/lib/userMessages";

import { InternalAgendaSkipStepCheckbox } from "./InternalAgendaSkipStepCheckbox";
import { InternalAgendaTabFooter } from "./InternalAgendaTabFooter";

type Props = {
  itemId: number;
  item: InternalAgendaItemDetail;
  canUpdate: boolean;
  onBack: () => void;
  onCancel: () => void;
  onSaveDraftClose: () => void;
  onAdvance: () => void;
  onItemUpdated: (item: InternalAgendaItemDetail) => void;
};

export function InternalAgendaThemeAudioTab({
  itemId,
  item,
  canUpdate,
  onBack,
  onCancel,
  onSaveDraftClose,
  onAdvance,
  onItemUpdated,
}: Props) {
  const [themeAudioUrl, setThemeAudioUrl] = useState(item.themeAudioUrl ?? "");
  const [saving, setSaving] = useState(false);
  const [skipBusy, setSkipBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setThemeAudioUrl(item.themeAudioUrl ?? "");
  }, [item.themeAudioUrl]);

  const persist = async (): Promise<boolean> => {
    if (!canUpdate) return false;
    setSaving(true);
    setError(null);
    try {
      const updated = await updateInternalAgendaItem(itemId, {
        themeAudioUrl: themeAudioUrl.trim() || null,
      });
      onItemUpdated(updated);
      return true;
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível salvar o áudio tema."));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const persistSkip = async (themeAudioSkipped: boolean) => {
    if (!canUpdate) return;
    setSkipBusy(true);
    setError(null);
    try {
      const updated = await updateInternalAgendaItem(itemId, {
        themeAudioSkipped,
      });
      onItemUpdated(updated);
    } catch (caught) {
      setError(
        userFacingError(caught, "Não foi possível atualizar a opção de envio."),
      );
    } finally {
      setSkipBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-[var(--muted)]">
        URL do áudio tema da página pública do evento (opcional na agenda, obrigatório
        para concluir esta etapa quando a categoria exige).
      </p>
      {canUpdate ? (
        <InternalAgendaSkipStepCheckbox
          checked={Boolean(item.themeAudioSkipped)}
          disabled={saving || skipBusy}
          label="Não enviar áudio tema"
          onChange={(checked) => void persistSkip(checked)}
        />
      ) : null}
      {error ? (
        <p className="text-sm text-[var(--danger)]" role="alert">
          {error}
        </p>
      ) : null}
      <label className="block space-y-2 text-sm">
        <span className="font-medium">Áudio tema</span>
        <input
          type="url"
          className="min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3"
          value={themeAudioUrl}
          disabled={
            !canUpdate || saving || skipBusy || Boolean(item.themeAudioSkipped)
          }
          onChange={(event) => setThemeAudioUrl(event.target.value)}
          placeholder="https://…"
          autoComplete="off"
        />
      </label>
      <InternalAgendaTabFooter
        canUpdate={canUpdate}
        busy={saving || skipBusy}
        onBack={onBack}
        onCancel={onCancel}
        onSaveDraftClose={async () => {
          const ok = await persist();
          if (ok) onSaveDraftClose();
        }}
        onAdvance={async () => {
          const ok = await persist();
          if (ok) onAdvance();
        }}
      />
    </div>
  );
}