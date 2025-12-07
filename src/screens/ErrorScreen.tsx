import { useQuiz } from '../context/QuizContext'

interface ErrorScreenProps {
  message?: string | null
}

export function ErrorScreen({ message }: ErrorScreenProps) {
  const { resetQuiz } = useQuiz()

  return (
    <div className="panel panel--centered">
      <h1>Something went wrong</h1>
      <p>{message ?? 'Please try generating the quiz again.'}</p>
      <button type="button" className="primary-btn" onClick={resetQuiz}>
        Back to topics
      </button>
    </div>
  )
}

