# ProposalGPT 🚀

> **AI-powered B2B sales proposal generator.** From prospect URL to polished, personalized proposal in under 2 minutes.

---

## How it works

```
User Input (URL + deal notes)
        ↓
[Research Pipeline]
├── Web Scraper (httpx + BeautifulSoup)
├── News Fetcher (NewsAPI)
└── Manual Notes Parser
        ↓
[Context Assembler]
(merges all sources into structured brief)
        ↓
[Proposal Generator]
(Claude API — 6 sections, section by section)
        ↓
[PDF Export]  (WeasyPrint)
        ↓
Beautiful, tailored proposal ✅
```

## Project Structure

```
proposalview/
├── backend/                    ← FastAPI Python server
│   ├── main.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── routers/
│   │   ├── research.py         (scrape + news)
│   │   ├── proposal.py         (generate + extract-voice)
│   │   └── export.py           (PDF download)
│   ├── services/
│   │   ├── scraper.py          (httpx + BeautifulSoup)
│   │   ├── news.py             (NewsAPI + mock fallback)
│   │   ├── assembler.py        (context fusion)
│   │   └── generator.py        (Claude API calls)
│   ├── models/
│   │   └── schemas.py          (Pydantic models)
│   └── utils/
│       └── pdf.py              (HTML → PDF)
│
└── frontend/                   ← Next.js 15 + TypeScript + Tailwind 4
    └── src/
        ├── app/
        │   ├── layout.tsx
        │   ├── page.tsx        (3-step orchestrator)
        │   └── globals.css
        ├── components/
        │   ├── IntakeStep.tsx  (intake form)
        │   ├── GeneratingStep.tsx (animated progress)
        │   └── ProposalView.tsx   (sidebar + content)
        └── lib/
            └── api.ts          (typed API client)
```

## Run Locally

### Prerequisites
- Python 3.11+
- Node.js 18+
- Anthropic API key (required)
- NewsAPI key (optional — has mock fallback)

### Backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate

pip install -r requirements.txt

# Copy and fill in your API keys
Copy-Item .env.example .env
notepad .env

# Start the server
uvicorn main:app --reload --port 8000
```

API docs available at: http://localhost:8000/docs

### Frontend

```powershell
cd frontend

# Copy env
Copy-Item .env.example .env.local

# Install and run
npm install --legacy-peer-deps
npm run dev
```

Open http://localhost:3000

---

## API Keys

| Key | Where to get | Required? |
|-----|--------------|-----------|
| `ANTHROPIC_API_KEY` | [console.anthropic.com](https://console.anthropic.com) | ✅ Yes |
| `NEWS_API_KEY` | [newsapi.org](https://newsapi.org) | ❌ No (uses mock data) |

---

## Deploy to Production

### Backend → Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

railway login
railway init
railway up

# In Railway dashboard:
# Set root directory to: backend/
# Add env vars: ANTHROPIC_API_KEY, NEWS_API_KEY
```

### Frontend → Vercel

```bash
# Install Vercel CLI
npm install -g vercel

vercel login
vercel

# In Vercel dashboard:
# Set root directory to: frontend/
# Add env var: NEXT_PUBLIC_API_URL = https://your-railway-url.up.railway.app
```

---

## Upload to GitHub

```bash
# 1. Create a new repo on github.com
#    Name: proposalgpt
#    Visibility: Public or Private
#    DO NOT initialize with README (we have one)

# 2. From your project root:
cd /path/to/proposalview

git init
git add .
git commit -m "feat: initial ProposalGPT — AI sales proposal generator"

# 3. Connect your GitHub repo:
git remote add origin https://github.com/YOUR_USERNAME/proposalgpt.git
git branch -M main
git push -u origin main
```

> ⚠️ **Security check before pushing:** Run `git status` and make sure `.env` files are NOT listed. The `.gitignore` already blocks them, but verify.

---

## Resume Bullet Points

```
• Built ProposalGPT, an AI sales automation platform that reduces enterprise
  proposal creation from 8+ hours to under 2 minutes

• Engineered multi-source research pipeline combining web scraping (httpx +
  BeautifulSoup), live news ingestion (NewsAPI), and LLM context fusion to
  generate prospect intelligence briefs

• Implemented brand voice transfer system using PDF analysis and style
  extraction to generate on-brand proposals via Claude API

• Deployed full-stack AI application (Next.js 15 + FastAPI) on Vercel/Railway
  with PDF export pipeline (WeasyPrint)
```

---

## Estimated Cost

| Resource | Cost |
|----------|------|
| Claude API (per proposal) | ~$0.02–0.05 |
| Railway (backend hosting) | Free tier |
| Vercel (frontend hosting) | Free tier |
| NewsAPI | Free tier (100 req/day) |

**Total monthly: ~$0** on free tiers.
