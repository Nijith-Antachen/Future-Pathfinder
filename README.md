# PathFinder 🧭

A personalised career guidance app that builds a roadmap based on your real situation — your skills, location, time, budget, and goals.

## Features

- 4 guide personas — The Mentor, The Friend, The Coach, The Sage
- 7-question onboarding that factors in your actual situation
- AI-generated roadmap tailored to your location and goals
- Streaming response so you see it being written in real time
- Download your roadmap as a text file

## Tech Stack

- React + Vite
- Groq API (llama-3.3-70b-versatile)
- Vanilla CSS

## Running Locally

```bash
npm install
npm run dev
```

Create a `.env` file in the root:
VITE_GROQ_KEY=your-groq-key-here

Get a free Groq API key at console.groq.com

## Deploy

Push to GitHub and connect to Vercel — zero config needed.
