"use client";

import { DomainWorkspace } from "@/components/domain/DomainWorkspace";

export default function DiretoriaPage() {
  return (
    <DomainWorkspace
      resource="board"
      entityFields={["personName", "positionLabel", "startedAt"]}
    />
  );
}