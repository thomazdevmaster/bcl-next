"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { IconSelect } from "@/components/shared/IconSelect";
import { MusicLoader } from "@/components/MusicLoader";
import { updateInternalAgendaItem } from "@/domains/internalAgenda/api";
import type { InternalAgendaItemDetail } from "@/domains/internalAgenda/types";
import type { Song } from "@/domains/songs/types";
import { apiFetch } from "@/lib/api";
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

export function InternalAgendaRepertoireTab({
  itemId,
  item,
  canUpdate,
  onBack,
  onCancel,
  onSaveDraftClose,
  onAdvance,
  onItemUpdated,
}: Props) {
  const [songs, setSongs] = useState<Song[]>([]);
  const [selected, setSelected] = useState<string[]>(
    (item.repertoireSongIds ?? []).map(String),
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [skipBusy, setSkipBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSelected((item.repertoireSongIds ?? []).map(String));
  }, [item.repertoireSongIds]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setSongs(await apiFetch<Song[]>("/songs"));
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível carregar o repertório."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const options = useMemo(
    () =>
      songs.map((song) => ({
        value: String(song.id),
        label: song.title,
        icon: "music_note" as const,
      })),
    [songs],
  );

  const persist = async (): Promise<boolean> => {
    if (!canUpdate) return false;
    setSaving(true);
    setError(null);
    try {
      const updated = await updateInternalAgendaItem(itemId, {
        repertoireSongIds: selected.map((id) => Number(id)),
      });
      onItemUpdated(updated);
      return true;
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível salvar o repertório."));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const persistSkip = async (repertoireSkipped: boolean) => {
    if (!canUpdate) return;
    setSkipBusy(true);
    setError(null);
    try {
      const updated = await updateInternalAgendaItem(itemId, {
        repertoireSkipped,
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
        Escolha as músicas que aparecerão na agenda pública quando este evento for
        publicado.
      </p>
      {canUpdate ? (
        <InternalAgendaSkipStepCheckbox
          checked={Boolean(item.repertoireSkipped)}
          disabled={saving || skipBusy}
          label="Não enviar repertório"
          onChange={(checked) => void persistSkip(checked)}
        />
      ) : null}
      {error ? (
        <p className="text-sm text-[var(--danger)]" role="alert">
          {error}
        </p>
      ) : null}
      {loading ? (
        <MusicLoader label="Carregando músicas…" />
      ) : (
        <IconSelect
          label="Repertório"
          multiple
          options={options}
          value={selected}
          disabled={
            !canUpdate || saving || skipBusy || Boolean(item.repertoireSkipped)
          }
          onChange={setSelected}
        />
      )}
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