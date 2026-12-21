/** @vitest-environment jsdom */

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { PollRecord } from "@/domains/polls/types";

import { PollQuestionRowActions } from "./PollQuestionRowActions";

const base: PollRecord = {
  id: 1,
  title: "Presença",
  question: "Confirma?",
  status: "published",
  secretBallot: true,
  answerKind: "choice",
  selectionMode: "single",
  notificationTitle: null,
  notificationBody: null,
  sendNotification: false,
  recipientCount: 10,
  respondedCount: 3,
  publishedAt: "2026-01-01T00:00:00.000Z",
  resultsRevealedAt: null,
  updatedAt: "2026-01-01T00:00:00.000Z",
};

afterEach(() => cleanup());

describe("PollQuestionRowActions", () => {
  it("não edita pergunta publicada com votos sem override", () => {
    render(
      <PollQuestionRowActions
        record={base}
        canUpdate
        onPreview={vi.fn()}
        onEdit={vi.fn()}
        onPublish={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    expect(screen.queryByLabelText(/Editar Presença/i)).toBeNull();
    expect(screen.getByLabelText(/Ver prévia de Presença/i)).toBeTruthy();
  });

  it("admin edita pergunta publicada com votos", () => {
    render(
      <PollQuestionRowActions
        record={base}
        canUpdate
        allowStatusOverride
        onPreview={vi.fn()}
        onEdit={vi.fn()}
        onPublish={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    expect(screen.getByLabelText(/Editar Presença/i)).toBeTruthy();
  });
});
