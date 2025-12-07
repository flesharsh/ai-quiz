import type { Question } from '../types/quiz'

interface QuestionResponse {
  questions: Question[]
}

interface FeedbackResponse {
  feedback: string
}

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const MODEL = import.meta.env.VITE_GEMINI_MODEL ?? 'gemini-2.5-flash'
const API_URL =
  import.meta.env.VITE_GEMINI_API_URL ??
  'https://generativelanguage.googleapis.com/v1beta/models'

const RETRY_ATTEMPTS = 3

const mockQuestions: Question[] = [
  {
    id: 'mock-1',
    prompt: 'What is a quick mindfulness exercise you can do in under a minute?',
    options: [
      { id: 'a', text: 'Box breathing' },
      { id: 'b', text: 'Running a mile' },
      { id: 'c', text: 'Writing a novel' },
      { id: 'd', text: 'Completing a triathlon' },
    ],
    correctOptionId: 'a',
  },
  {
    id: 'mock-2',
    prompt:
      'Which technology enables devices to learn from data without being explicitly programmed?',
    options: [
      { id: 'a', text: 'Machine learning' },
      { id: 'b', text: 'Manual coding' },
      { id: 'c', text: 'File compression' },
      { id: 'd', text: 'Image filtering' },
    ],
    correctOptionId: 'a',
  },
  {
    id: 'mock-3',
    prompt: 'Which habit best supports consistent wellness progress?',
    options: [
      { id: 'a', text: 'Tracking sleep quality' },
      { id: 'b', text: 'Skipping breakfast daily' },
      { id: 'c', text: 'Avoiding hydration' },
      { id: 'd', text: 'Ignoring rest days' },
    ],
    correctOptionId: 'a',
  },
  {
    id: 'mock-4',
    prompt: 'What is a key benefit of AI-powered trend analysis?',
    options: [
      { id: 'a', text: 'Faster pattern detection' },
      { id: 'b', text: 'Guaranteed stock gains' },
      { id: 'c', text: 'Manual data entry' },
      { id: 'd', text: 'Reduced connectivity' },
    ],
    correctOptionId: 'a',
  },
  {
    id: 'mock-5',
    prompt: 'Which activity best boosts creativity during tech ideation?',
    options: [
      { id: 'a', text: 'Taking reflective breaks' },
      { id: 'b', text: 'Avoiding feedback' },
      { id: 'c', text: 'Working without rest' },
      { id: 'd', text: 'Repeating old ideas' },
    ],
    correctOptionId: 'a',
  },
]

const mockFeedback =
  'Nice work! You showed a good grasp of the basics. Review the questions you missed and try again to reinforce the details.'

function safeJsonParse<T>(raw: string): T {
  if (!raw) {
    throw new Error('Empty AI response.')
  }

  const cleaned = raw.replace(/```json|```/gi, '').trim()

  try {
    return JSON.parse(cleaned) as T
  } catch {
    const first = cleaned.indexOf('{')
    const last = cleaned.lastIndexOf('}')
    if (first !== -1 && last !== -1 && last > first) {
      const sliced = cleaned.slice(first, last + 1)
      try {
        return JSON.parse(sliced) as T
      } catch {
        console.error('Failed to parse sliced JSON:', sliced)
      }
    }

    console.error('RAW INVALID JSON PAYLOAD:', raw)
    throw new Error('AI response was not valid JSON.')
  }
}

function sanitizeQuestions(data: QuestionResponse): Question[] {
  if (!data?.questions || !Array.isArray(data.questions)) {
    throw new Error('AI response missing questions array.')
  }

  return data.questions.map((question, index) => {
    if (!question.id) {
      question.id = `question-${index + 1}`
    }

    if (question.options) {
      question.options = question.options.map((opt) => ({
        ...opt,
        id: opt.id.toLowerCase(),
      }))

      if (question.correctOptionId) {
        question.correctOptionId = question.correctOptionId.toLowerCase()
      }
    }

    if (!question.options || question.options.length < 2) {
      throw new Error('Each question must include at least two options.')
    }

    return question
  })
}

async function withRetry<T>(fn: () => Promise<T>): Promise<T> {
  let lastError: unknown

  for (let attempt = 1; attempt <= RETRY_ATTEMPTS; attempt += 1) {
    try {
      return await fn()
    } catch (error) {
      lastError = error
      console.warn(`Gemini attempt ${attempt} failed:`, error)
      if (attempt < RETRY_ATTEMPTS) {
        await new Promise((resolve) => setTimeout(resolve, 400 * attempt))
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Failed to complete AI request after multiple attempts.')
}

async function requestGemini(prompt: string): Promise<string | null> {
  if (!API_KEY) {
    console.warn('VITE_GEMINI_API_KEY missing – using mock quiz data.')
    return null
  }

  const url = `${API_URL}/${MODEL}:generateContent?key=${API_KEY}`

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7 },
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    console.error('Gemini API error payload:', errorText)
    throw new Error(`Gemini API error: ${errorText}`)
  }

  const data = await response.json()
  const parts = data?.candidates?.[0]?.content?.parts ?? []
  const text = parts.map((p: { text?: string }) => p.text ?? '').join('')

  console.log('RAW GEMINI TEXT:', text)

  return text.trim()
}

async function generateQuestions(topic: string): Promise<Question[]> {
  console.log('Loaded Gemini API KEY:', API_KEY)

  if (!API_KEY) {
    return mockQuestions
  }

  const prompt = `
You are an assistant that outputs ONLY JSON.

Generate exactly 5 multiple-choice questions about "${topic}".

Return JSON with this schema:
{
  "questions": [
    {
      "id": "string",
      "prompt": "string",
      "options": [
        { "id": "a", "text": "option text" },
        { "id": "b", "text": "option text" },
        { "id": "c", "text": "option text" },
        { "id": "d", "text": "option text" }
      ],
      "correctOptionId": "a" | "b" | "c" | "d"
    }
  ]
}

Rules:
- Exactly 5 questions.
- Exactly 4 options per question.
- correctOptionId must match one of the option ids.
- Use short, clear language.
- Do NOT include any explanation or markdown, only raw JSON.
`.trim()

  const text = await withRetry(() => requestGemini(prompt))

  if (!text) {
    return mockQuestions
  }

  const payload = safeJsonParse<QuestionResponse>(text)
  const questions = sanitizeQuestions(payload)

  console.log('AI questions length:', questions.length)

  return questions
}

async function generateFeedback(
  score: number,
  total: number,
  topic: string,
): Promise<string> {
  if (!API_KEY) {
    return mockFeedback
  }

  const prompt = `
You are a concise quiz coach.
Return ONLY JSON shaped like: { "feedback": "string" }.

Context:
- Topic: ${topic}
- Score: ${score} out of ${total}

Give:
- One motivational line.
- One concrete suggestion to improve.
`.trim()

  const text = await withRetry(() => requestGemini(prompt))

  if (!text) {
    return mockFeedback
  }

  const payload = safeJsonParse<FeedbackResponse>(text)

  if (!payload.feedback) {
    throw new Error('AI feedback response missing message.')
  }

  return payload.feedback
}

export const aiService = {
  generateQuestions,
  generateFeedback,
}
