"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { useAuth } from "@/contexts/AuthContext";
import {
  buildDocumentModalHostPath,
  documentSharePath,
} from "@/domains/documents/documentShareUrl";
import { takeDocumentReturnPath } from "@/lib/documentReturnPath";

export default function DocumentoCompartilhadoPage() {
  const params = useParams();
  const router = useRouter();
  const { isHydrated, isLoggedIn } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const rawId = params?.id;
  const id =
    typeof rawId === "string" && /^\d+$/.test(rawId) ? Number(rawId) : null;

  useEffect(() => {
    if (!isHydrated) return;
    if (id == null) {
      setError("Documento inválido.");
      return;
    }
    if (!isLoggedIn) {
      const returnPath = documentSharePath(id);
      router.replace(`/login?voltar=${encodeURIComponent(returnPath)}`);
      return;
    }
    const returnTo = takeDocumentReturnPath();
    router.replace(buildDocumentModalHostPath(id, returnTo));
  }, [id, isHydrated, isLoggedIn, router]);

  if (error) {
    return (
      <main className="mx-auto max-w-3xl p-6">
        <p className="text-[var(--destructive)]" role="alert">
          {error}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-[40dvh] max-w-3xl items-center justify-center p-6">
      <MusicLoader label="Abrindo documento…" />
    </main>
  );
}