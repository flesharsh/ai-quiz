import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

import { aiService } from "../services/aiService";
import type { Question, QuizContextValue, QuizState } from "../types/quiz";

// Default quiz state
const initialState: QuizState = {
  phase: "idle",
  topic: null,
  questions: [],
  answers: {},
  currentIndex: 0,
  score: 0,
  feedback: null,
  errorMessage: null,
};

const QuizContext = createContext<QuizContextValue | undefined>(undefined);

export function QuizProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<QuizState>(initialState);

  // Store selected answer
  const selectAnswer = (questionId: string, optionId: string) => {
    setState((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [questionId]: optionId,
      },
    }));
  };

  // Next question
  const goNext = () => {
    setState((prev) => ({
      ...prev,
      currentIndex: Math.min(prev.currentIndex + 1, prev.questions.length - 1),
    }));
  };

  // Previous question
  const goPrevious = () => {
    setState((prev) => ({
      ...prev,
      currentIndex: Math.max(prev.currentIndex - 1, 0),
    }));
  };

  // Start a quiz
  const startQuiz = async (topic: string) => {
    setState((prev) => ({
      ...prev,
      phase: "loading_questions",
      topic,
      errorMessage: null,
      answers: {},
      questions: [],
      currentIndex: 0,
      feedback: null,
      score: 0,
    }));

    try {
      const questions = await aiService.generateQuestions(topic);

      setState((prev) => ({
        ...prev,
        questions,
        phase: "in_progress",
        currentIndex: 0,
      }));
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Unable to generate quiz.";

      setState((prev) => ({
        ...prev,
        phase: "error",
        errorMessage: msg,
      }));
    }
  };

  // Count total correct answers
  const calculateScore = (
    questions: Question[],
    answers: Record<string, string>
  ) => {
    return questions.reduce((count, q) => {
      return count + (answers[q.id] === q.correctOptionId ? 1 : 0);
    }, 0);
  };

  // Submit quiz
  const submitQuiz = async () => {
    setState((prev) => ({
      ...prev,
      phase: "submitting",
      errorMessage: null,
    }));

    try {
      const score = calculateScore(state.questions, state.answers);

      const feedback = await aiService.generateFeedback(
        score,
        state.questions.length,
        state.topic ?? "General knowledge"
      );

      setState((prev) => ({
        ...prev,
        score,
        feedback,
        phase: "completed",
      }));
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Unable to fetch feedback.";

      setState((prev) => ({
        ...prev,
        phase: "error",
        errorMessage: msg,
      }));
    }
  };

  // Reset everything
  const resetQuiz = () => {
    setState(initialState);
  };

  // Direct value (no memo)
  const value: QuizContextValue = {
    state,
    startQuiz,
    selectAnswer,
    goNext,
    goPrevious,
    submitQuiz,
    resetQuiz,
  };

  return (<QuizContext.Provider value={value}>
            {children}
         </QuizContext.Provider>);
}

export function useQuiz() {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error("useQuiz must be used within QuizProvider");
  }
  return context;
}
