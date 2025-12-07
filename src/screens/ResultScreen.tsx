import { useQuiz } from '../context/QuizContext'

export function ResultScreen() {
  const { state, resetQuiz } = useQuiz()
  const total = state.questions.length

  return (
    <div className="panel panel--centered">
      <p className="eyebrow">Quiz complete</p>
      <h1>
        You scored {state.score} / {total}
      </h1>
      {state.feedback && <p className="feedback">{state.feedback}</p>}
      <button type="button" className="primary-btn" onClick={resetQuiz}>
        Try another topic
      </button>
    </div>
  )
}

