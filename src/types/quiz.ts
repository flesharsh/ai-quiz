export type QuizPhase =
  | 'idle'
  | 'loading_questions'
  | 'in_progress'
  | 'submitting'
  | 'completed'
  | 'error'

export interface QuestionOption {
  id: string
  text: string
}

export interface Question {
  id: string
  prompt: string
  options: QuestionOption[]
  correctOptionId: string
}

export interface QuizState {
  phase: QuizPhase
  topic: string | null
  questions: Question[]
  answers: Record<string, string>
  currentIndex: number
  score: number
  feedback: string | null
  errorMessage: string | null
}

export interface QuizContextValue {
  state: QuizState
  startQuiz: (topic: string) => Promise<void>
  selectAnswer: (questionId: string, optionId: string) => void
  goNext: () => void
  goPrevious: () => void
  submitQuiz: () => Promise<void>
  resetQuiz: () => void
}

