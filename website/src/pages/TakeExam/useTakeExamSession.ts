import { useState, useCallback } from "react";
import type { AnswerKey, TakeExamSession } from "./takeExam.types";

export interface TakeExamSessionState {
  currentIndex: number;
  answers: Record<string, AnswerKey>;
  flagged: Set<number>;
  answeredCount: number;
  flaggedCount: number;
  isFirst: boolean;
  isLast: boolean;
  selectAnswer: (key: AnswerKey) => void;
  toggleFlag: () => void;
  goPrev: () => void;
  goNext: () => void;
  goToQuestion: (i: number) => void;
}

export function useTakeExamSession(session: TakeExamSession): TakeExamSessionState {
  const total = session.questions.length;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerKey>>({});
  const [flagged, setFlagged] = useState<Set<number>>(new Set());

  const currentQuestion = session.questions[currentIndex];

  const selectAnswer = useCallback(
    (key: AnswerKey) => {
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: key }));
    },
    [currentQuestion.id]
  );

  const toggleFlag = useCallback(() => {
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(currentIndex)) {
        next.delete(currentIndex);
      } else {
        next.add(currentIndex);
      }
      return next;
    });
  }, [currentIndex]);

  const goPrev = useCallback(() => {
    setCurrentIndex((i) => Math.max(0, i - 1));
  }, []);

  const goNext = useCallback(() => {
    setCurrentIndex((i) => Math.min(total - 1, i + 1));
  }, [total]);

  const goToQuestion = useCallback((i: number) => {
    setCurrentIndex(i);
  }, []);

  return {
    currentIndex,
    answers,
    flagged,
    answeredCount: Object.keys(answers).length,
    flaggedCount: flagged.size,
    isFirst: currentIndex === 0,
    isLast: currentIndex === total - 1,
    selectAnswer,
    toggleFlag,
    goPrev,
    goNext,
    goToQuestion,
  };
}
