# Quiz Photobooth

A vertical-monitor quiz app that unlocks a photobooth after completing the quiz.

## Quick Start

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).

---

## Project Structure

```
src/
├── data/
│   ├── questions.json      # Quiz questions (add/edit freely)
│   └── settings.json       # Default settings
│
├── hooks/
│   ├── useCountdown.js     # Reusable countdown timer hook
│   ├── useCamera.js        # Webcam stream lifecycle
│   └── useQuiz.js          # All quiz state & progression logic
│
├── components/
│   ├── SettingsModal       # Settings popup (press S)
│   ├── TimerRing           # Circular countdown SVG
│   ├── OptionButton        # Quiz answer button (idle/correct/wrong)
│   └── FrameOverlay        # Gold corner frame for photobooth
│
├── screens/
│   ├── WelcomeScreen       # Start screen
│   ├── QuizScreen          # Active quiz (orchestrates hooks)
│   ├── RetryScreen         # Failed quiz → 5s countdown → restart
│   ├── ScoreScreen         # Score display → 5s → photobooth
│   └── PhotoboothScreen    # Camera preview, capture, print
│
├── styles/
│   └── global.css          # CSS variables + shared utilities
│
├── App.jsx                 # Root: phase routing + settings key shortcut
└── main.jsx                # Vite entry point
```

---

## Settings (press `S` on keyboard or ⚙ button)

| Setting | Default | Description |
|---|---|---|
| Total Questions | 5 | How many random questions to pull |
| Minimum Correct | 3 | Minimum correct answers to pass |

---

## Adding Questions

Edit `src/data/questions.json`. Each question follows this shape:

```json
{
  "id": 11,
  "question": "Your question here?",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct": 0
}
```

`correct` is the **0-based index** of the correct option.

---

## Photobooth — Print

Clicking **Print** downloads the photo as `YYYYMMDD_HHMMSS.jpg` to your Downloads folder. To auto-save into a `print/` subfolder you would need a local backend (e.g. Electron or a small Express server) since browsers cannot write directly to the filesystem.
