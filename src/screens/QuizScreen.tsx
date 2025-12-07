import { QuestionCard } from '../components/QuestionCard'
import { ProgressBar } from '../components/ProgressBar'
import { useQuiz } from '../context/QuizContext'

export function QuizScreen() {
  const { state, selectAnswer, goNext, goPrevious, submitQuiz } = useQuiz()
  const question = state.questions[state.currentIndex]
  if (!question) return null
  const selectedOption = state.answers[question.id]

  const isLastQuestion = state.currentIndex === 4
  const canGoNext = Boolean(selectedOption)

  const handlePrimary = async () => {
    if (isLastQuestion) {
      await submitQuiz()
    } else if (canGoNext) {
      goNext()
    }
  }

  return (
    <div className="panel">
      <ProgressBar current={state.currentIndex} total={state.questions.length} />
      <QuestionCard
        question={question}
        selectedOptionId={selectedOption}
        onSelect={(optionId) => selectAnswer(question.id, optionId)}
      />

      <div className="quiz-actions">
        <button
          type="button"
          onClick={goPrevious}
          disabled={state.currentIndex === 0}
          className="secondary-btn"
        >
          Previous
        </button>
        <button
          type="button"
          onClick={handlePrimary}
          className="primary-btn"
          disabled={!canGoNext}
        >
          {isLastQuestion ? 'Submit quiz' : 'Next'}
        </button>
      </div>
    </div>
  )
}

