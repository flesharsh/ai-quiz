import { useState } from 'react'
import { useQuiz } from '../context/QuizContext'

const TOPICS = [
  {
    id: 'wellness',
    label: 'Wellness',
    description: 'Habits, mindfulness, and daily routines for better health.',
  },
  {
    id: 'tech-trends',
    label: 'Tech Trends',
    description: 'AI, automation, and emerging technologies.',
  },
  {
    id: 'productivity',
    label: 'Productivity',
    description: 'Focus rituals, prioritization, and collaboration tips.',
  },
]

export function TopicScreen() {
  const { startQuiz } = useQuiz()
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null)
  const [isStarting, setIsStarting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleStart = async () => {
    if (!selectedTopic || isStarting) return
    setIsStarting(true)
    setError(null)
    try {
      await startQuiz(selectedTopic)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start quiz.')
    } finally {
      setIsStarting(false)
    }
  }

  return (
    <div className="panel">
      <header>
        <p className="eyebrow">AI-Assisted Knowledge Quiz</p>
        <h1>Select a topic to begin</h1>
        <p>Pick an area of interest. We will generate fresh multiple-choice questions for you.</p>
      </header>

      <div className="topic-grid">
        {TOPICS.map((topic) => (
          <button
            key={topic.id}
            type="button"
            className={
              selectedTopic === topic.id ? 'topic-card topic-card--selected' : 'topic-card'
            }
            onClick={() => setSelectedTopic(topic.id)}
            aria-pressed={selectedTopic === topic.id}
          >
            <h2>{topic.label}</h2>
            <p>{topic.description}</p>
          </button>
        ))}
      </div>

      {error && <p className="error-text">{error}</p>}

      <button type="button" className="primary-btn" onClick={handleStart} disabled={!selectedTopic || isStarting}>
        {isStarting ? 'Preparing quiz…' : 'Generate quiz'}
      </button>
    </div>
  )
}

