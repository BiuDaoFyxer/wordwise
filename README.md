# WordWise – Learn English vocabulary

An animated web app for learning English vocabulary with **flashcards, spaced repetition, timed quizzes and progress tracking**. Built with **React, TypeScript, Tailwind CSS, Motion and Zustand**.

**Live demo:** _add your Vercel link here_

## Features

**Landing page**
- An animated illustrated scene drawn with SVG: students run and walk to school (limbs swing around their joints), while the city, trees and road scroll past in parallax layers; speech bubbles pop up with English phrases
- Onboarding asks the learner's name and daily goal, then a circular "wipe" transition opens the app
- The whole interface is in Vietnamese, for Vietnamese learners of English

**Dashboard**
- Day streak, total XP and levels, words mastered, words due today (animated count-up numbers)
- Daily goal progress ring and a weekly activity bar chart with a goal line
- Word of the day with pronunciation, and a "memory strength" breakdown of all words

**Decks**
- Create decks with an icon and colour; add, search and delete words
- **Auto-fill** phonetics, part of speech and an example sentence from the [Free Dictionary API](https://dictionaryapi.dev)
- **Text-to-speech** pronunciation with the browser's Web Speech API

**Study (flashcards)**
- 3D flip cards; **swipe right / left** (drag) or use the keyboard (`Space`, `←`, `→`)
- **Spaced repetition (Leitner system):** each word moves between 6 boxes; words you know are reviewed less often, forgotten words come back the same day
- Summary screen with accuracy and confetti

**Quiz**
- 10 multiple-choice questions, English → Vietnamese and Vietnamese → English
- 15-second timer per question, combo counter, shake animation on wrong answers, review of mistakes

**Everywhere**
- Animated aurora background, page transitions, sliding active menu highlight, glass-style cards
- Responsive: sidebar on desktop, bottom navigation on mobile
- All data saved in `localStorage`; respects the OS "reduce motion" setting

## Tech stack

| Area | Tools |
| --- | --- |
| UI | React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Animation | Motion (Framer Motion) |
| State | Zustand with `persist` (localStorage) |
| Routing | React Router (nested routes with a shared layout) |
| APIs | Free Dictionary API, Web Speech API |
| Build / deploy | Vite, Vercel |

## Project structure

```
src/
├── store/useStore.ts    # Global state (decks, activity, XP, goal) with Zustand + persist
├── utils/srs.ts         # Spaced repetition logic (Leitner boxes)
├── utils/stats.ts       # Streak, level and deck statistics
├── utils/dictionary.ts  # Free Dictionary API call
├── utils/speech.ts      # Text-to-speech
├── data/seed.ts         # Demo decks
├── components/          # Layout, ProgressRing, WeeklyChart, Confetti, Modal, ...
│   └── landing/         # Student (animated SVG character) and StudyScene
└── pages/               # Landing, Dashboard, Decks, DeckDetail, Study, Quiz, Settings
```

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Author

**Ho Ngoc Bao Duy** – Software Engineering student, FPT University HCMC · GitHub [@BiuDaoFyxer](https://github.com/BiuDaoFyxer)
