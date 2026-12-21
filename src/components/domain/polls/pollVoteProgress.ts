import { getPollBallot } from "@/domains/polls/api";
import type { PollBallot, PollRecord } from "@/domains/polls/types";

export function ballotHasSavedVote(ballot: PollBallot): boolean {
  const status = ballot.myVote?.ballotStatus;
  if (status === "saved" || status === "submitted" || status === "abstained") {
    return true;
  }
  if (ballot.myVote?.optionIds?.length) return true;
  if (ballot.myVote?.textAnswer?.trim()) return true;
  return false;
}

export async function loadPollVoteProgress(questions: PollRecord[]): Promise<{
  savedPollIds: Set<number>;
  resumeIndex: number;
}> {
  if (questions.length === 0) {
    return { savedPollIds: new Set(), resumeIndex: 0 };
  }
  const ballots = await Promise.all(questions.map((q) => getPollBallot(q.id)));
  const savedPollIds = new Set<number>();
  for (let i = 0; i < questions.length; i++) {
    if (ballotHasSavedVote(ballots[i])) {
      savedPollIds.add(questions[i].id);
    }
  }
  const resumeIndex = questions.findIndex((q) => !savedPollIds.has(q.id));
  return {
    savedPollIds,
    resumeIndex: resumeIndex >= 0 ? resumeIndex : questions.length - 1,
  };
}

export function ballotMatchesForm(
  ballot: PollBallot,
  values: { optionIds: number[]; textAnswer: string; otherText?: string },
): boolean {
  if (!ballot.myVote || !ballotHasSavedVote(ballot)) return false;
  if (ballot.answerKind === "text") {
    return (
      (ballot.myVote.textAnswer ?? "").trim() === values.textAnswer.trim()
    );
  }
  const saved = [...(ballot.myVote.optionIds ?? [])].sort((a, b) => a - b);
  const current = [...(values.optionIds ?? [])].sort((a, b) => a - b);
  if (saved.length !== current.length) return false;
  if (!saved.every((id, index) => id === current[index])) return false;
  const otherOption = ballot.options?.find((o) => o.optionKind === "other");
  if (otherOption != null && current.includes(otherOption.id)) {
    return (
      (ballot.myVote.otherText ?? "").trim() ===
      (values.otherText ?? "").trim()
    );
  }
  return true;
}

export function ballotAnswerEmpty(
  ballot: PollBallot,
  values: { optionIds: number[]; textAnswer: string },
): boolean {
  if (ballot.answerKind === "text") {
    return !values.textAnswer.trim();
  }
  return (values.optionIds ?? []).length === 0;
}