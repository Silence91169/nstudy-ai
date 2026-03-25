# NStudy AI 🎓

> Your personal AI copilot for Newton School — powered by Newton MCP + Claude AI.

NStudy AI is an intelligent student dashboard that connects directly to your Newton School account via the Newton MCP protocol. It gives you a unified, AI-powered view of your academic progress, assignments, leaderboard position, and schedule — and helps you take action on it.

---

## What it does today

- **Unified Dashboard** — XP, rank, pending assignments, upcoming lectures in one view
- **Course Progress** — All semesters (S1–S4) with real subject data from Newton MCP
- **QOTD Tracker** — Today's question, current streak, and longest streak
- **AI Roast** — Claude reads your actual Newton data and gives brutally honest feedback
- **Top-10 Battle Plan** — AI generates a personalized XP strategy based on your gaps
- **AI Chat** — Ask anything, Claude answers using your live Newton data as context

---

## Roadmap — where this is going

### Phase 1 — Smart Alerts (Next)
- Daily WhatsApp/Telegram message: upcoming lectures, pending deadlines, QOTD reminder
- Assignment deadline warnings 24h before due date
- Streak protection alerts — "You haven't solved today's QOTD yet"
- Weekly XP report every Sunday morning

### Phase 2 — Deep Progress Analytics
- Subject-wise performance graphs across all semesters
- Lecture attendance heatmap (which weeks were you consistent?)
- Assignment completion velocity — are you improving or slipping?
- Leaderboard position history over time
- XP gap tracker — how many assignments away from top 10?

### Phase 3 — AI Study Planner
- Claude generates a personalized weekly study plan based on:
  - Pending assignments by subject
  - Upcoming lecture schedule
  - Current leaderboard gap
  - Weak subjects from assessment scores
- Daily "What should I focus on today?" — one clear answer every morning
- Exam prep mode — auto-generate revision plan from lecture notes

### Phase 4 — Chrome Extension
- Newton portal overlay showing AI insights inline
- One-click assignment prioritization sidebar
- QOTD hint popup without leaving the problem page
- Real-time XP tracker in browser toolbar

### Phase 5 — Collaborative Features
- Batch leaderboard analysis — who's gaining XP fastest?
- Study group formation — match with students weak in complementary subjects
- Anonymous peer comparison — "You're in top 20% for DSA attendance"
- Batch-wide QOTD streak leaderboard

### Phase 6 — Voice & Mobile
- Voice interface — "Hey NStudy, what do I have today?"
- Mobile app (React Native) with push notifications
- Offline mode — cached schedule and assignments available without internet
- Widget for phone home screen showing today's schedule + streak

### Phase 7 — Auto-Submission Pipeline *(research only)*
- Explore ethical auto-completion for non-graded practice problems
- Code quality feedback before manual submission
- Solution explanation generator for learning purposes

> Note: NStudy AI will never auto-submit graded work. Newton MCP is read-only by design. All submission features will require explicit student action.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite + Tailwind CSS + Recharts |
| Backend | FastAPI + Python |
| AI | Anthropic Claude API (claude-sonnet-4-6) |
| Data | Newton MCP (@newtonschool/newton-mcp) |

---

## Architecture

### Current
```
React Frontend
      ↓
FastAPI Backend
      ↓              ↓
Newton MCP        Claude API
(live data)       (AI brain)
```

### Future
```
Mobile App + Chrome Extension + Web Dashboard
                    ↓
            FastAPI Backend
           ↓       ↓        ↓
     Newton MCP  Claude   Supabase
     (live data) (AI)     (history + analytics)
                    ↓
         Notification Layer
     (WhatsApp / Telegram / Push)
```

---

## Newton MCP Tools Used

| Tool | Purpose |
|---|---|
| `get_me` | Student profile |
| `list_courses` | All semesters and subjects |
| `get_assignments` | Pending assignments with due dates |
| `get_leaderboard` | Class rankings and XP |
| `get_question_of_the_day` | QOTD + streak data |
| `get_arena_stats` | Coding practice statistics |
| `get_upcoming_schedule` | Next 7 days of lectures |

---

## Setup

### Prerequisites
- Node.js v18+
- Python 3.11+
- Newton School account
- Anthropic API key

### 1. Clone the repo
```bash
git clone https://github.com/Silence91169/nstudy-ai.git
cd nstudy-ai
```

### 2. Login to Newton MCP
```bash
npx -y @newtonschool/newton-mcp@latest login
```

A browser opens — enter the code and authenticate. You only need to do this once.

### 3. Backend setup
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Add your Anthropic API key to `.env`:
```
ANTHROPIC_API_KEY=your_key_here
```

Start the backend:
```bash
uvicorn main:app --reload
```

### 4. Frontend setup
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`

---

## API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/api/data` | GET | All Newton data combined |
| `/api/assignments` | GET | Pending assignments |
| `/api/leaderboard` | GET | Class leaderboard |
| `/api/qotd` | GET | Question of the day |
| `/api/schedule` | GET | Upcoming lectures |
| `/api/roast` | GET | AI progress roast |
| `/api/plan` | GET | AI top-10 battle plan |
| `/api/chat` | POST | AI chat with Newton context |
| `/api/refresh` | POST | Refresh cached data |

---

## Environment Variables

| Variable | Description |
|---|---|
| `ANTHROPIC_API_KEY` | Your Anthropic API key (get from console.anthropic.com) |

---

## Project Structure
```
nstudy-ai/
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # Main dashboard
│   │   └── index.css      # Tailwind styles
│   ├── vite.config.js     # API proxy config
│   └── package.json
├── backend/
│   ├── main.py            # FastAPI server + endpoints
│   ├── newton.py          # Newton MCP protocol wrapper
│   ├── claude.py          # Claude AI integration
│   ├── requirements.txt
│   └── .env.example
└── README.md
```

---

## Submission

Built for the **Newton MCP Project Submission**
- Batch: NST'24 CS+DS, 2nd Year
- Builder: Shitanshu Kumar Singh
- GitHub: https://github.com/Silence91169/nstudy-ai

---
