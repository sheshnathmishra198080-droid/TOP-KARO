# TOP KARO — Complete CBSE Educational Platform & Personal AI Study Planner

**Tagline:** *Study Smart. Score More.*

A full-stack CBSE educational web application for **Classes 1 to 12** built with React, Vite, Tailwind CSS, Express.js, built-in Node SQLite (`node:sqlite`), and PDFKit.

## Features
- **Classes 1–12 CBSE Curriculum**: Subjects, textbooks, chapter-wise study guides, verified NCERT/CBSE portal references, and real generated PDFs.
- **Step-by-Step NCERT Solutions & Quick Revision**: Exercise/difficulty filtering, 1-mark, 2/3-mark, formula sheets, and Flashcard Self-Test mode.
- **Interactive Quiz Engine**: Practice Mode & timed Exam Simulation Mode supporting 10/20/30 questions across MCQ, True/False, Fill in the Blanks, One-Word, Match the Following, and Numericals.
- **Personal AI Study Planner**: Conversational onboarding, conditional follow-up questions, zero-conflict daily/weekly/monthly/calendar timetables, 6-status chapter tracker, spaced revision scheduler, AI weakness detector, missed-target recovery, Daily AI Study Assistant, and PDF exports.
- **Student Dashboard & Protected Admin CMS**: Bookmarks, quiz history, PDF uploads, curriculum editor, announcements, feedback/broken-link tracker, and SQLite backups.

## Local Development & Production
```bash
pnpm install
pnpm dev     # Development (Vite on :5173 + Express API on :4000)
```
Or production build:
```bash
pnpm build
pnpm start   # Serves built frontend + API at http://127.0.0.1:4000
```

## Demo Accounts
- **Student**: `student@topkaro.in` / `Student@123`
- **Admin**: `admin@topkaro.in` / `Admin@123`

## Public Deployment
1. Push this repository to GitHub (`git push -u origin main`).
2. Deploy on **Render** (uses included `render.yaml`), **Railway**, or any Docker host (uses included `Dockerfile` on Node 24+).
3. To persist student uploads and SQLite data across restarts in production, mount a persistent volume at `/app/data` and `/app/uploads` (or `data/` and `uploads/`).
4. Optional: Set `GEMINI_API_KEY` or `OPENAI_API_KEY` in server environment variables to enable external LLM phrasing in the Daily AI Study Assistant.
