import type { Question } from '../types/quiz'

interface QuestionCardProps {
  question: Question
  selectedOptionId?: string
  onSelect: (optionId: string) => void
}

export function QuestionCard({
  question,
  selectedOptionId,
  onSelect,
}: QuestionCardProps) {
  return (
    <section className="question-card">
      <h2>{question.prompt}</h2>
      <ul>
        {question.options.map((option) => {
          const isSelected = selectedOptionId === option.id
          return (
            <li key={option.id}>
              <button
                type="button"
                className={isSelected ? 'option option--selected' : 'option'}
                onClick={() => onSelect(option.id)}
                aria-pressed={isSelected}
              >
                <span className="option__key">{option.id.toUpperCase()}</span>
                <span>{option.text}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

