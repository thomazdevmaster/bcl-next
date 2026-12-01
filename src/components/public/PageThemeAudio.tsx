"use client";

import { useEffect, useId, useRef, useState } from "react";

const VOLUME = 0.35;

function dismissKey(src: string): string {
  return `bcl-theme-audio-dismiss:${src}`;
}

export interface PageThemeAudioProps {
  src?: string | null;
}

export function PageThemeAudio({ src }: PageThemeAudioProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const labelId = useId();
  const trimmed = src?.trim() ?? "";
  const [playing, setPlaying] = useState(false);
  const [needsGesture, setNeedsGesture] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!trimmed || typeof window === "undefined") return;
    setDismissed(sessionStorage.getItem(dismissKey(trimmed)) === "1");
  }, [trimmed]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !trimmed || dismissed) return;

    audio.volume = VOLUME;
    audio.loop = true;

    const tryPlay = () => {
      void audio
        .play()
        .then(() => {
          setPlaying(true);
          setNeedsGesture(false);
        })
        .catch(() => {
          setPlaying(false);
          setNeedsGesture(true);
        });
    };

    tryPlay();

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        audio.pause();
        setPlaying(false);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      audio.pause();
    };
  }, [trimmed, dismissed]);

  if (!trimmed || dismissed) return null;

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }
    try {
      await audio.play();
      setPlaying(true);
      setNeedsGesture(false);
    } catch {
      setNeedsGesture(true);
    }
  };

  const dismiss = () => {
    const audio = audioRef.current;
    audio?.pause();
    setPlaying(false);
    setDismissed(true);
    try {
      sessionStorage.setItem(dismissKey(trimmed), "1");
    } catch {
      /* ignore quota / private mode */
    }
  };

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--card)]/95 p-3 shadow-[var(--shadow-soft)] backdrop-blur-sm supports-[padding:max(0px)]:pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      role="region"
      aria-labelledby={labelId}
    >
      <audio ref={audioRef} src={trimmed} preload="metadata" playsInline />
      <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-2">
        <p id={labelId} className="min-w-0 flex-1 text-sm text-[var(--foreground)]">
          {needsGesture && !playing
            ? "Toque para ouvir a música de abertura."
            : playing
              ? "Música de abertura tocando."
              : "Música de abertura pausada."}
        </p>
        <button
          type="button"
          className="btn-primary inline-flex min-h-11 min-w-11 items-center justify-center gap-1 px-4 text-sm"
          aria-label={playing ? "Pausar música" : "Tocar música"}
          onClick={() => void toggle()}
        >
          <span className="material-icons text-lg" aria-hidden>
            {playing ? "pause" : "play_arrow"}
          </span>
          {playing ? "Pausar" : "Tocar"}
        </button>
        <button
          type="button"
          className="btn-outline-primary inline-flex min-h-11 min-w-11 items-center justify-center px-4 text-sm"
          aria-label="Silenciar nesta visita"
          onClick={dismiss}
        >
          Silenciar
        </button>
      </div>
    </div>
  );
}
