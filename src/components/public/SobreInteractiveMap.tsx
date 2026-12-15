"use client";

import { useState } from "react";

type SobreInteractiveMapProps = {
  embedUrl: string;
  addressLines: string[];
};

export function SobreInteractiveMap({
  embedUrl,
  addressLines,
}: SobreInteractiveMapProps) {
  const [showMap, setShowMap] = useState(false);

  return (
    <div className="w-full shrink-0 lg:w-64 xl:w-72">
      {showMap ? (
        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/15 shadow-lg sm:aspect-[16/9] lg:aspect-[4/3]">
          <iframe
            title="Mapa da sede da Banda Carmelitana Luminarense"
            src={embedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0"
            allowFullScreen
          />
        </div>
      ) : (
        <Card
          addressLines={addressLines}
          onOpen={() => setShowMap(true)}
        />
      )}
    </div>
  );
}

function Card({
  addressLines,
  onOpen,
}: {
  addressLines: string[];
  onOpen: () => void;
}) {
  return (
    <div className="flex h-full min-h-[12rem] flex-col justify-between rounded-2xl border border-white/15 bg-white/5 p-4 shadow-lg">
      <h2 className="text-sm font-semibold text-white">Como chegar</h2>
      <address className="mt-3 space-y-1 text-sm not-italic text-white/85">
        {addressLines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </address>
      <button
        type="button"
        className="btn-primary mt-4 min-h-11 w-full text-[var(--color-ink)]"
        onClick={onOpen}
      >
        Abrir mapa interativo
      </button>
    </div>
  );
}