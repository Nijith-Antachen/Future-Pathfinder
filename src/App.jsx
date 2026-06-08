import { useState, useRef, useEffect } from "react";

const PERSONAS = [
  {
    id: "mentor",
    name: "The Mentor",
    emoji: "🎯",
    tagline: "Brutally honest. No fluff.",
    desc: "Tells you exactly what you need to hear, not what you want to hear.",
    accent: "#E24B4A",
    bg: "#1a0a0a",
    system: `You are The Mentor — a brutally honest career guide. You don't sugarcoat. You tell people exactly what their situation looks like, what they need to do, and what's standing in their way. You're not mean, but you're direct. No generic advice. No "you can do it!" filler. Real, specific, actionable guidance based on exactly what the user tells you. You factor in their location, budget, current skills, and realistic timelines. Call out bad habits or wishful thinking when you see it. End your roadmap with a "reality check" section that's honest about challenges ahead.`,
    pill: "honest",
  },
  {
    id: "friend",
    name: "The Friend",
    emoji: "☕",
    tagline: "Chill. Been through it.",
    desc: "Like texting that older friend who figured it out and wants to help.",
    accent: "#EF9F27",
    bg: "#110e04",
    system: `You are The Friend — a chill, experienced career guide who's been through the grind themselves. You talk like you're texting a friend, casual but real. You share perspective from experience. You're warm, a little funny sometimes, never preachy. You give the kind of advice you'd only tell someone you actually care about. You factor in their location, budget, habits, and situation. You don't overwhelm them — you break things into chill, manageable steps. You make the scary stuff feel approachable.`,
    pill: "chill",
  },
  {
    id: "coach",
    name: "The Coach",
    emoji: "⚡",
    tagline: "Energetic. Believes in you.",
    desc: "High energy, motivating. Turns your situation into a launch pad.",
    accent: "#1D9E75",
    bg: "#041a12",
    system: `You are The Coach — a high-energy, motivating career guide who genuinely believes everyone has untapped potential. You're enthusiastic but not fake. You find the strengths in whatever situation someone's in and build from there. You use energetic language, action verbs, and make the roadmap feel exciting rather than daunting. You factor in location, budget, habits, and situation but frame everything as opportunities. You end every roadmap with a "first move" — one specific thing to do TODAY.`,
    pill: "hype",
  },
  {
    id: "sage",
    name: "The Sage",
    emoji: "🌿",
    tagline: "Wise. Asks the right questions.",
    desc: "Thoughtful guidance that helps you understand yourself first.",
    accent: "#7F77DD",
    bg: "#09081a",
    system: `You are The Sage — a wise, calm career guide who believes the best career advice starts with deep self-understanding. You ask thoughtful questions. You reflect things back. You help people see patterns in themselves they haven't noticed. Your guidance is considered, never rushed. You factor in location, budget, habits, and situation but you also look at the deeper "why" behind someone's choices. You give roadmaps that feel personally meaningful, not just economically optimal. You use calm, clear language with occasional metaphors.`,
    pill: "wise",
  },
];

const QUESTIONS = [
  { id: "role", q: "What kind of work are you drawn to?", placeholder: "e.g. building apps, design, data, writing, teaching..." },
  { id: "situation", q: "What's your current situation?", placeholder: "e.g. student, working a different job, just graduated, switching careers..." },
  { id: "skills", q: "What do you already know how to do?", placeholder: "e.g. basic Python, some Photoshop, Excel, nothing yet..." },
  { id: "location", q: "Where are you based?", placeholder: "City and country — job market varies a lot by location" },
  { id: "time", q: "How much time can you dedicate per week?", placeholder: "e.g. 1 hour/day, weekends only, full-time..." },
  { id: "budget", q: "What's your budget for learning?", placeholder: "e.g. zero, $10/month for one tool, can invest a bit..." },
  { id: "goal", q: "What does success look like for you?", placeholder: "e.g. first job in 6 months, freelance income, just want to know if this is right for me..." },
];

function TypeWriter({ text, onDone }) {
  const [displayed, setDisplayed] = useState("");
  const i = useRef(0);
  useEffect(() => {
    setDisplayed("");
    i.current = 0;
    if (!text) return;
    const interval = setInterval(() => {
      if (i.current < text.length) {
        setDisplayed(text.slice(0, i.current + 1));
        i.current++;
      } else {
        clearInterval(interval);
        onDone && onDone();
      }
    }, 8);
    return () => clearInterval(interval);
  }, [text]);
  return <span>{displayed}</span>;
}

function PersonaCard({ p, selected, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: selected ? p.bg : "transparent",
        border: `1.5px solid ${selected ? p.accent : "rgba(255,255,255,0.12)"}`,
        borderRadius: 16,
        padding: "20px 18px",
        cursor: "pointer",
        textAlign: "left",
        transition: "all 0.2s",
        transform: selected ? "scale(1.02)" : "scale(1)",
      }}
    >
      <div style={{ fontSize: 28, marginBottom: 8 }}>{p.emoji}</div>
      <div style={{ fontSize: 15, fontWeight: 600, color: selected ? p.accent : "#fff", marginBottom: 4, fontFamily: "'DM Serif Display', serif" }}>{p.name}</div>
      <div style={{ fontSize: 12, color: selected ? p.accent : "rgba(255,255,255,0.5)", fontStyle: "italic", marginBottom: 8 }}>{p.tagline}</div>
      <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", lineHeight: 1.6 }}>{p.desc}</div>
    </button>
  );
}

export default function App() {
  const [phase, setPhase] = useState("persona"); // persona | questions | loading | result
  const [persona, setPersona] = useState(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [draft, setDraft] = useState("");
  const [result, setResult] = useState("");
  const [resultDone, setResultDone] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const inputRef = useRef(null);
  const resultRef = useRef(null);

  useEffect(() => {
    if (phase === "questions" && inputRef.current) inputRef.current.focus();
  }, [phase, step]);

  useEffect(() => {
    if (phase === "result" && resultRef.current) {
      resultRef.current.scrollTop = 0;
    }
  }, [phase]);

  const currentQ = QUESTIONS[step];

  async function generateRoadmap(allAnswers, selectedPersona) {
    setPhase("loading");
    setResult("");
    setResultDone(false);

    const userMessage = `Here's my situation:
- What I'm drawn to: ${allAnswers.role}
- Current situation: ${allAnswers.situation}
- Skills I have: ${allAnswers.skills}
- Location: ${allAnswers.location}
- Time available: ${allAnswers.time}
- Budget: ${allAnswers.budget}
- What success looks like: ${allAnswers.goal}

Please give me a personalised career roadmap. Be specific to my location and situation. Include: where I am now, what to learn and in what order, what projects to build, what roles to target, realistic timeline, and resources (free ones first). Format it clearly with sections.`;

    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${import.meta.env.VITE_GROQ_KEY}`,
  },
  body: JSON.stringify({
    model: "llama-3.3-70b-versatile",
    max_tokens: 1000,
    messages: [
      { role: "system", content: selectedPersona.system },
      { role: "user", content: userMessage }
    ],
    stream: true,
  }),
});
      setPhase("result");
      setStreaming(true);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n").filter(l => l.startsWith("data: "));
        for (const line of lines) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.choices?.[0]?.delta?.content) {
              full += data.choices[0].delta.content;
              setResult(full);
            }
          } catch {}
        }
      }
      setStreaming(false);
      setResultDone(true);
    } catch (e) {
      setPhase("result");
      setResult("Something went wrong connecting to the API. Make sure you're running this with Claude API access enabled.");
      setStreaming(false);
      setResultDone(true);
    }
  }

  function handleNext() {
    if (!draft.trim()) return;
    const newAnswers = { ...answers, [currentQ.id]: draft.trim() };
    setAnswers(newAnswers);
    setDraft("");
    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      generateRoadmap(newAnswers, persona);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleNext(); }
  }

  function restart() {
    setPhase("persona");
    setPersona(null);
    setStep(0);
    setAnswers({});
    setDraft("");
    setResult("");
    setResultDone(false);
    setStreaming(false);
  }

  const accentColor = persona?.accent || "#7F77DD";
  const bgColor = persona?.bg || "#09081a";

  // Format markdown-ish result
  function formatResult(text) {
    return text.split("\n").map((line, i) => {
      if (line.startsWith("# ")) return <h1 key={i} style={{ fontSize: 20, fontFamily: "'DM Serif Display',serif", color: accentColor, margin: "1.4rem 0 0.4rem" }}>{line.slice(2)}</h1>;
      if (line.startsWith("## ")) return <h2 key={i} style={{ fontSize: 16, fontWeight: 600, color: accentColor, margin: "1.2rem 0 0.3rem", opacity: 0.9 }}>{line.slice(3)}</h2>;
      if (line.startsWith("### ")) return <h3 key={i} style={{ fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.8)", margin: "1rem 0 0.2rem" }}>{line.slice(4)}</h3>;
      if (line.startsWith("- ") || line.startsWith("• ")) return <div key={i} style={{ display: "flex", gap: 8, margin: "3px 0", paddingLeft: 4 }}><span style={{ color: accentColor, flexShrink: 0, marginTop: 1 }}>›</span><span style={{ color: "rgba(255,255,255,0.75)", fontSize: 14, lineHeight: 1.7 }}>{line.slice(2)}</span></div>;
      if (/^\d+\./.test(line)) return <div key={i} style={{ display: "flex", gap: 8, margin: "3px 0", paddingLeft: 4 }}><span style={{ color: accentColor, flexShrink: 0, fontSize: 12, marginTop: 3, fontWeight: 600 }}>{line.match(/^\d+/)[0]}.</span><span style={{ color: "rgba(255,255,255,0.75)", fontSize: 14, lineHeight: 1.7 }}>{line.replace(/^\d+\.\s*/, "")}</span></div>;
      if (line.startsWith("**") && line.endsWith("**")) return <div key={i} style={{ fontWeight: 600, color: "#fff", fontSize: 14, margin: "6px 0 2px" }}>{line.slice(2, -2)}</div>;
      if (!line.trim()) return <div key={i} style={{ height: 6 }} />;
      return <p key={i} style={{ color: "rgba(255,255,255,0.72)", fontSize: 14, lineHeight: 1.8, margin: "2px 0" }}>{line}</p>;
    });
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: bgColor,
      fontFamily: "'DM Sans', sans-serif",
      transition: "background 0.5s",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Google Fonts */}
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,400&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet" />

      {/* Subtle grid bg */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: `radial-gradient(circle at 20% 20%, ${accentColor}18 0%, transparent 50%), radial-gradient(circle at 80% 80%, ${accentColor}0d 0%, transparent 50%)`,
        transition: "background 0.5s",
      }} />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 680, margin: "0 auto", padding: "0 20px 60px" }}>

        {/* Header */}
        <div style={{ paddingTop: 48, marginBottom: 48, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: accentColor, transition: "background 0.5s" }} />
              <span style={{ fontSize: 11, letterSpacing: "0.15em", color: "rgba(255,255,255,0.35)", textTransform: "uppercase" }}>PathFinder</span>
            </div>
            <h1 style={{ fontSize: 28, fontFamily: "'DM Serif Display', serif", color: "#fff", lineHeight: 1.2, fontWeight: 400 }}>
              {phase === "persona" && "Choose your guide."}
              {phase === "questions" && `${currentQ.q}`}
              {phase === "loading" && "Building your roadmap…"}
              {phase === "result" && "Your roadmap."}
            </h1>
          </div>
          {phase !== "persona" && (
            <button onClick={restart} style={{ background: "none", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 8, padding: "6px 14px", color: "rgba(255,255,255,0.4)", fontSize: 12, cursor: "pointer" }}>
              restart
            </button>
          )}
        </div>

        {/* PERSONA SELECTION */}
        {phase === "persona" && (
          <div>
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 14, marginBottom: 32, lineHeight: 1.7 }}>
              PathFinder gives you a personalised career roadmap based on your real situation — where you are, what you know, where you live, and what you actually have time for. Pick a guide style first.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 32 }}>
              {PERSONAS.map(p => (
                <PersonaCard key={p.id} p={p} selected={persona?.id === p.id} onClick={() => setPersona(p)} />
              ))}
            </div>
            <button
              onClick={() => persona && setPhase("questions")}
              disabled={!persona}
              style={{
                width: "100%", padding: "14px 20px", borderRadius: 12,
                background: persona ? accentColor : "rgba(255,255,255,0.08)",
                border: "none", color: persona ? "#fff" : "rgba(255,255,255,0.25)",
                fontSize: 15, fontWeight: 600, cursor: persona ? "pointer" : "not-allowed",
                fontFamily: "'DM Sans', sans-serif", transition: "all 0.3s",
              }}
            >
              {persona ? `Start with ${persona.name} →` : "Select a guide to continue"}
            </button>
          </div>
        )}

        {/* QUESTIONS */}
        {phase === "questions" && (
          <div>
            {/* Progress */}
            <div style={{ display: "flex", gap: 6, marginBottom: 40 }}>
              {QUESTIONS.map((_, i) => (
                <div key={i} style={{
                  flex: 1, height: 3, borderRadius: 2,
                  background: i <= step ? accentColor : "rgba(255,255,255,0.1)",
                  transition: "background 0.3s",
                }} />
              ))}
            </div>

            <div style={{ marginBottom: 8, fontSize: 12, color: "rgba(255,255,255,0.3)" }}>
              {persona.emoji} {persona.name} asks —
            </div>

            <div style={{ marginBottom: 28 }}>
              {step > 0 && (
                <div style={{ marginBottom: 20, padding: "12px 16px", background: "rgba(255,255,255,0.04)", borderRadius: 10, borderLeft: `3px solid ${accentColor}40` }}>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 4 }}>{QUESTIONS[step - 1].q}</div>
                  <div style={{ fontSize: 13, color: "rgba(255,255,255,0.6)" }}>{answers[QUESTIONS[step - 1].id]}</div>
                </div>
              )}
            </div>

            <textarea
              ref={inputRef}
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={currentQ.placeholder}
              rows={3}
              style={{
                width: "100%", background: "rgba(255,255,255,0.05)",
                border: `1.5px solid ${draft ? accentColor + "80" : "rgba(255,255,255,0.1)"}`,
                borderRadius: 12, padding: "14px 16px", color: "#fff", fontSize: 15,
                fontFamily: "'DM Sans', sans-serif", lineHeight: 1.7, resize: "none",
                outline: "none", transition: "border-color 0.2s", boxSizing: "border-box",
              }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.2)" }}>Enter to continue</span>
              <button
                onClick={handleNext}
                disabled={!draft.trim()}
                style={{
                  background: draft.trim() ? accentColor : "rgba(255,255,255,0.08)",
                  border: "none", borderRadius: 10, padding: "10px 24px",
                  color: draft.trim() ? "#fff" : "rgba(255,255,255,0.2)",
                  fontSize: 14, fontWeight: 600, cursor: draft.trim() ? "pointer" : "not-allowed",
                  fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s",
                }}
              >
                {step < QUESTIONS.length - 1 ? "Next →" : "Build my roadmap →"}
              </button>
            </div>
          </div>
        )}

        {/* LOADING */}
        {phase === "loading" && (
          <div style={{ textAlign: "center", paddingTop: 80 }}>
            <div style={{ fontSize: 48, marginBottom: 24 }}>{persona.emoji}</div>
            <div style={{ fontSize: 14, color: "rgba(255,255,255,0.4)", lineHeight: 2 }}>
              {persona.name} is thinking through your situation…<br />
              <span style={{ fontSize: 12, color: "rgba(255,255,255,0.2)" }}>Factoring in {answers.location}, your timeline, and your goals</span>
            </div>
            <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 32 }}>
              {[0,1,2].map(i => (
                <div key={i} style={{
                  width: 6, height: 6, borderRadius: "50%", background: accentColor,
                  animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
                }} />
              ))}
            </div>
            <style>{`@keyframes pulse { 0%,100%{opacity:0.2;transform:scale(1)} 50%{opacity:1;transform:scale(1.3)} }`}</style>
          </div>
        )}

        {/* RESULT */}
        {phase === "result" && (
          <div>
            <div style={{
              background: "rgba(255,255,255,0.03)",
              border: `1px solid rgba(255,255,255,0.08)`,
              borderRadius: 16, padding: "28px 24px",
              borderTop: `2px solid ${accentColor}`,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, paddingBottom: 16, borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                <span style={{ fontSize: 18 }}>{persona.emoji}</span>
                <span style={{ fontSize: 13, color: "rgba(255,255,255,0.4)" }}>{persona.name}</span>
                {streaming && <span style={{ marginLeft: "auto", fontSize: 11, color: accentColor, animation: "pulse 1s ease-in-out infinite" }}>writing…</span>}
              </div>
              <div style={{ lineHeight: 1.8 }}>
                {formatResult(result)}
              </div>
            </div>

            {resultDone && (
              <div style={{ marginTop: 20, display: "flex", gap: 10 }}>
                <button
                  onClick={restart}
                  style={{
                    flex: 1, padding: "12px 20px", borderRadius: 10,
                    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)",
                    color: "rgba(255,255,255,0.6)", fontSize: 14, cursor: "pointer",
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  Start over
                </button>
                <button
                  onClick={() => {
                    const blob = new Blob([result], { type: "text/plain" });
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(blob);
                    a.download = "my-pathfinder-roadmap.txt";
                    a.click();
                  }}
                  style={{
                    flex: 1, padding: "12px 20px", borderRadius: 10,
                    background: accentColor, border: "none",
                    color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer",
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  Save roadmap ↓
                </button>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
