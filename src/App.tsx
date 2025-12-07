import './App.css'
import { LoaderScreen } from './screens/LoaderScreen'
import { QuizScreen } from './screens/QuizScreen'
import { ResultScreen } from './screens/ResultScreen'
import { TopicScreen } from './screens/TopicScreen'
import { ErrorScreen } from './screens/ErrorScreen'
import { useQuiz } from './context/QuizContext'

function ScreenRouter() {
  const { state } = useQuiz()

  switch (state.phase) {
    case 'idle':
      return <TopicScreen />
    case 'loading_questions':
      return <LoaderScreen message="Generating quiz with AI…" />
    case 'in_progress':
      return <QuizScreen />
    case 'submitting':
      return <LoaderScreen message="Analyzing your answers…" />
    case 'completed':
      return <ResultScreen />
    case 'error':
      return <ErrorScreen message={state.errorMessage} />
    default:
      return null
  }
}

export function App() {
  return (
    <div className="app-shell">
      <ScreenRouter />
    </div>
  )
}

export default App
