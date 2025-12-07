# AI-Assisted Knowledge Quiz

This project is a small interactive quiz app that generates MCQs using AI.
The user picks a topic, the app asks the AI to create five questions, and at the end the AI returns short, personalized feedback based on the score.

---

## 1. Project Setup

### Web

```bash
npm install
npm run dev     # start local development
npm run build   # build for production
```

Before running, add your API key:

```bash
echo "VITE_OPENAI_API_KEY=sk-your-key" > .env.local
```

### Mobile

A mobile version isn’t included, but the architecture (context, services, and screens) can be reused in React Native or any mobile stack if needed.

### Demo

- Local: run `npm run dev` and open the URL shown in the terminal.
- Hosted: you can attach a Vite preview link or a short Loom video walking through the four screens (topic → loading → quiz → results).

---

## 2. Problem Overview

The goal is to generate short, AI-authored multiple-choice quizzes based on any topic the user selects.
The flow is:

1. User selects a topic.
2. The app asks the AI to generate **exactly 5 questions** with **4 options each**.
3. User answers them with next/previous navigation and a progress bar.
4. After submitting, the app fetches a short, personalized feedback message from the AI.

Key assumptions:

- Always five questions.
- Always four options.
- The quiz should be replayable with different topics without refreshing.
- API errors should not break the UI (retry + mock fallback).

---

## 3. AI Prompts & Iterations

All prompts live in `src/services/aiService.ts`.

### Question Generation

Started with a simple JSON request, then refined it to enforce:

- 5 questions
- 4 options per question
- Stable IDs
- No markdown, only raw JSON

This was needed after early attempts returned invalid or partial JSON.

### Feedback Generation

Originally the model returned paragraphs.
Revised the prompt to return a strict JSON object:

```json
{ "feedback": "..." }
```

The message now includes one motivational line and one practical improvement tip.

### Error & JSON Handling

Both AI calls use:

- Up to 3 retry attempts
- A JSON validator and cleanup
- Mock fallback data if the API key is missing or the request keeps failing

---

## 4. Code Structure

- **`src/App.tsx`** — switches between Topic, Loading, Quiz, Result, and Error screens.
- **`src/context/QuizContext.tsx`** — central state (phase, questions, answers, score, feedback) and actions (start, navigate, submit, reset).
- **`src/services/aiService.ts`** — all AI requests, retry logic, mock data, and JSON sanitization.
- **`src/screens/*`** — the individual views for the entire flow.
- **`src/components/QuestionCard.tsx` + `ProgressBar.tsx`** — simple reusable UI components.
- **`App.css` + `index.css`** — global and component-level styling.

---

## 5. Screens / Recording Checklist

- [ ] Topic selection
- [ ] Loading state
- [ ] Quiz player (with progress tracking)
- [ ] Final score + AI-generated feedback

You can add screenshots to `/public` or upload a short screen recording.

---

## 6. Known Issues / Future Enhancements

- API errors currently show raw model errors; could be replaced with friendlier messages.
- Quiz progress resets on page reload — optional localStorage support could fix that.
- The app is keyboard-friendly but could use additional screen-reader announcements for accessibility.
- Topic list is static; could eventually be fetched from an API.

---

## 7. Bonus Work / Extras

- Added optimistic loading states to make transitions smoother.
- Included local mock questions and mock feedback to keep the app usable without an API key.
- Reusable question and progress components make it easy to extend the quiz into other domains or projects.

---
