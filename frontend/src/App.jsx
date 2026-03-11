import { useState, useEffect, useRef } from "react";

const COLORS = {
  bg: "#0A0A0F",
  surface: "#12121A",
  card: "#1A1A26",
  border: "#2A2A3E",
  accent: "#6C63FF",
  accentHover: "#8B85FF",
  accentGlow: "rgba(108,99,255,0.25)",
  green: "#00E5A0",
  yellow: "#FFD166",
  red: "#FF6B6B",
  textPrimary: "#F0EEFF",
  textSecondary: "#9090B8",
  textMuted: "#50506A",
};

const STEPS = ["upload", "analyze", "interview", "results"];

const MOCK_SKILLS = ["React", "Python", "Node.js", "MongoDB", "FastAPI", "Docker", "SQL", "REST APIs"];
const MOCK_QUESTIONS = [
  { type: "Project", q: "You listed a Spotify Clone using Ruby & Python. Why did you choose Ruby over Node.js for the backend?" },
  { type: "Technical", q: "How did you handle user authentication in your Spotify Clone project?" },
  { type: "Behavioral", q: "Describe a time when you had to debug a critical issue under pressure. What was your approach?" },
  { type: "Problem Solving", q: "If your app suddenly gets 10,000 concurrent users, what's the first thing that would break in your current architecture?" },
];

const ScoreBar = ({ label, score, color }) => (
  <div style={{ marginBottom: 14 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
      <span style={{ color: COLORS.textSecondary, fontSize: 13, fontFamily: "'DM Sans', sans-serif" }}>{label}</span>
      <span style={{ color, fontWeight: 700, fontSize: 13 }}>{score}%</span>
    </div>
    <div style={{ background: COLORS.border, borderRadius: 99, height: 6, overflow: "hidden" }}>
      <div style={{
        width: `${score}%`, height: "100%", borderRadius: 99,
        background: `linear-gradient(90deg, ${color}99, ${color})`,
        transition: "width 1.2s cubic-bezier(0.4,0,0.2,1)"
      }} />
    </div>
  </div>
);

const Tag = ({ label, color }) => (
  <span style={{
    padding: "4px 12px", borderRadius: 99, fontSize: 12, fontWeight: 600,
    background: `${color}22`, color: color, border: `1px solid ${color}44`,
    fontFamily: "'DM Mono', monospace"
  }}>{label}</span>
);

const Particle = ({ style }) => (
  <div style={{
    position: "absolute", borderRadius: "50%",
    background: COLORS.accent, opacity: 0.15,
    animation: "float 6s ease-in-out infinite",
    ...style
  }} />
);

export default function PrepMindAI() {
  const [step, setStep] = useState("upload");
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeProgress, setAnalyzeProgress] = useState(0);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [recording, setRecording] = useState(false);
  const [scores] = useState({ technical: 74, clarity: 88, confidence: 61, depth: 69 });
  const [showRoadmap, setShowRoadmap] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');
      @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-20px)} }
      @keyframes pulse-ring { 0%{transform:scale(0.9);opacity:0.8} 100%{transform:scale(1.4);opacity:0} }
      @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
      @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
      @keyframes spin { to{transform:rotate(360deg)} }
      @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
      * { box-sizing: border-box; margin: 0; padding: 0; }
      html, body, #root { width: 100%; min-height: 100vh; }
      ::-webkit-scrollbar { width: 6px; }
      ::-webkit-scrollbar-track { background: ${COLORS.bg}; }
      ::-webkit-scrollbar-thumb { background: ${COLORS.border}; border-radius: 99px; }
      textarea { resize: none; }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  };

  const startAnalysis = () => {
    setAnalyzing(true);
    let p = 0;
    const iv = setInterval(() => {
      p += Math.random() * 18;
      if (p >= 100) { p = 100; clearInterval(iv); setTimeout(() => { setAnalyzing(false); setStep("analyze"); }, 400); }
      setAnalyzeProgress(Math.min(p, 100));
    }, 200);
  };

  const submitAnswer = () => {
    setAnswers(prev => ({ ...prev, [currentQ]: currentAnswer }));
    setCurrentAnswer("");
    if (currentQ < MOCK_QUESTIONS.length - 1) setCurrentQ(q => q + 1);
    else { setStep("results"); setTimeout(() => setShowRoadmap(true), 1500); }
  };

  const overall = Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / 4);

  const sectionStyle = { animation: "fadeUp 0.5s ease forwards" };

  return (
    <div style={{
      minHeight: "100vh", background: COLORS.bg, color: COLORS.textPrimary,
      fontFamily: "'DM Sans', sans-serif", position: "relative", overflow: "hidden",
      width: "100%"
    }}>
      {/* Background particles */}
      <Particle style={{ width: 300, height: 300, top: -100, right: -100, filter: "blur(80px)" }} />
      <Particle style={{ width: 200, height: 200, bottom: 100, left: -50, filter: "blur(60px)", animationDelay: "2s" }} />
      <Particle style={{ width: 150, height: 150, top: "40%", left: "60%", filter: "blur(50px)", animationDelay: "4s" }} />

      {/* Nav */}
      <nav style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "20px 60px", borderBottom: `1px solid ${COLORS.border}`,
        backdropFilter: "blur(12px)", position: "sticky", top: 0, zIndex: 100,
        background: `${COLORS.bg}CC`
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, background: COLORS.accent,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, fontWeight: 800, color: "#fff"
          }}>P</div>
          <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 20, letterSpacing: "-0.5px" }}>
            Prep<span style={{ color: COLORS.accent }}>Mind</span> AI
          </span>
        </div>

        {/* Step indicators */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {[
            { id: "upload", label: "Upload" },
            { id: "analyze", label: "Analysis" },
            { id: "interview", label: "Interview" },
            { id: "results", label: "Results" },
          ].map((s, i) => {
            const active = step === s.id;
            const done = STEPS.indexOf(step) > STEPS.indexOf(s.id);
            return (
              <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, cursor: "default" }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: "50%", display: "flex", alignItems: "center",
                    justifyContent: "center", fontSize: 11, fontWeight: 700,
                    background: done ? COLORS.green : active ? COLORS.accent : COLORS.border,
                    color: done || active ? "#fff" : COLORS.textMuted,
                    transition: "all 0.3s"
                  }}>
                    {done ? "✓" : i + 1}
                  </div>
                  <span style={{
                    fontSize: 13, fontWeight: 500,
                    color: active ? COLORS.textPrimary : done ? COLORS.green : COLORS.textMuted
                  }}>{s.label}</span>
                </div>
                {i < 3 && <div style={{ width: 24, height: 1, background: done ? COLORS.green : COLORS.border }} />}
              </div>
            );
          })}
        </div>

        <div style={{ width: 120 }} />
      </nav>

      <main style={{ maxWidth: "100%", margin: "0 auto", padding: "48px 80px" }}>

        {/* ── UPLOAD STEP ── */}
        {step === "upload" && (
          <div style={sectionStyle}>
            <div style={{ textAlign: "center", marginBottom: 48 }}>
              <div style={{
                display: "inline-block", padding: "6px 16px", borderRadius: 99,
                background: `${COLORS.accent}22`, border: `1px solid ${COLORS.accent}44`,
                color: COLORS.accent, fontSize: 12, fontFamily: "'DM Mono', monospace",
                marginBottom: 20, fontWeight: 500
              }}>AI-POWERED INTERVIEW PREP</div>
              <h1 style={{
                fontFamily: "'Syne', sans-serif", fontSize: 52, fontWeight: 800,
                lineHeight: 1.1, letterSpacing: "-2px", marginBottom: 16
              }}>
                Your Resume.<br />
                <span style={{
                  background: `linear-gradient(135deg, ${COLORS.accent}, ${COLORS.green})`,
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
                }}>Your Interview.</span>
              </h1>
              <p style={{ color: COLORS.textSecondary, fontSize: 17, maxWidth: 480, margin: "0 auto", lineHeight: 1.6 }}>
                Upload your resume and get a hyper-personalized mock interview tailored to your exact experience, skills, and projects.
              </p>
            </div>

            {/* Drop Zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current.click()}
              style={{
                border: `2px dashed ${dragging ? COLORS.accent : file ? COLORS.green : COLORS.border}`,
                borderRadius: 20, padding: "56px 40px", textAlign: "center",
                background: dragging ? `${COLORS.accent}08` : file ? `${COLORS.green}08` : COLORS.surface,
                cursor: "pointer", transition: "all 0.25s",
                boxShadow: dragging ? `0 0 40px ${COLORS.accentGlow}` : "none"
              }}
            >
              <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" style={{ display: "none" }}
                onChange={e => setFile(e.target.files[0])} />

              {file ? (
                <div>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>📄</div>
                  <p style={{ fontWeight: 700, fontSize: 18, color: COLORS.green }}>{file.name}</p>
                  <p style={{ color: COLORS.textMuted, fontSize: 14, marginTop: 6 }}>
                    {(file.size / 1024).toFixed(1)} KB — Ready to analyze
                  </p>
                </div>
              ) : (
                <div>
                  <div style={{
                    width: 72, height: 72, borderRadius: 20, background: COLORS.card,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 20px", fontSize: 28, border: `1px solid ${COLORS.border}`
                  }}>📎</div>
                  <p style={{ fontSize: 17, fontWeight: 600, marginBottom: 8 }}>Drop your resume here</p>
                  <p style={{ color: COLORS.textMuted, fontSize: 14 }}>PDF, DOC, DOCX — up to 5MB</p>
                </div>
              )}
            </div>

            {/* Analyzing overlay */}
            {analyzing && (
              <div style={{
                marginTop: 24, background: COLORS.surface, borderRadius: 16,
                padding: "24px 32px", border: `1px solid ${COLORS.border}`
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                  <span style={{ fontSize: 14, color: COLORS.textSecondary }}>
                    {analyzeProgress < 30 ? "Extracting text & skills..." :
                      analyzeProgress < 60 ? "Mapping experience graph..." :
                        analyzeProgress < 85 ? "Generating question bank..." :
                          "Finalizing interview profile..."}
                  </span>
                  <span style={{ fontFamily: "'DM Mono', monospace", color: COLORS.accent, fontWeight: 600 }}>
                    {Math.round(analyzeProgress)}%
                  </span>
                </div>
                <div style={{ background: COLORS.border, borderRadius: 99, height: 8, overflow: "hidden" }}>
                  <div style={{
                    width: `${analyzeProgress}%`, height: "100%", borderRadius: 99,
                    background: `linear-gradient(90deg, ${COLORS.accent}, ${COLORS.green})`,
                    transition: "width 0.2s ease",
                    backgroundSize: "200% 100%",
                    animation: "shimmer 2s linear infinite"
                  }} />
                </div>
              </div>
            )}

            {!analyzing && (
              <button
                onClick={file ? startAnalysis : () => fileRef.current.click()}
                style={{
                  marginTop: 28, width: "100%", padding: "18px", borderRadius: 14,
                  background: file ? `linear-gradient(135deg, ${COLORS.accent}, #9B5DE5)` : COLORS.surface,
                  border: `1px solid ${file ? "transparent" : COLORS.border}`,
                  color: file ? "#fff" : COLORS.textMuted,
                  fontSize: 16, fontWeight: 700, cursor: "pointer",
                  fontFamily: "'Syne', sans-serif", letterSpacing: "0.5px",
                  transition: "all 0.2s",
                  boxShadow: file ? `0 8px 32px ${COLORS.accentGlow}` : "none"
                }}
              >
                {file ? "🚀  Analyze Resume & Start Interview" : "Choose a File to Begin"}
              </button>
            )}
          </div>
        )}

        {/* ── ANALYZE STEP ── */}
        {step === "analyze" && (
          <div style={sectionStyle}>
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 36, fontWeight: 800, marginBottom: 8, letterSpacing: "-1px" }}>
              Resume Intelligence
            </h2>
            <p style={{ color: COLORS.textSecondary, marginBottom: 36 }}>AI has analyzed your profile. Here's what we found.</p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
              {/* Skills */}
              <div style={{ background: COLORS.surface, borderRadius: 20, padding: 28, border: `1px solid ${COLORS.border}` }}>
                <p style={{ fontWeight: 700, marginBottom: 18, fontFamily: "'Syne', sans-serif", fontSize: 16 }}>⚡ Detected Skills</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {MOCK_SKILLS.map(s => <Tag key={s} label={s} color={COLORS.accent} />)}
                </div>
              </div>

              {/* Role Fit */}
              <div style={{ background: COLORS.surface, borderRadius: 20, padding: 28, border: `1px solid ${COLORS.border}` }}>
                <p style={{ fontWeight: 700, marginBottom: 18, fontFamily: "'Syne', sans-serif", fontSize: 16 }}>🎯 Role Suitability</p>
                {[
                  { role: "Frontend Dev", pct: 85, color: COLORS.green },
                  { role: "Full Stack", pct: 71, color: COLORS.accent },
                  { role: "Backend Dev", pct: 58, color: COLORS.yellow },
                  { role: "DevOps", pct: 32, color: COLORS.red },
                ].map(r => <ScoreBar key={r.role} label={r.role} score={r.pct} color={r.color} />)}
              </div>
            </div>

            {/* Experience depth */}
            <div style={{ background: COLORS.surface, borderRadius: 20, padding: 28, border: `1px solid ${COLORS.border}`, marginBottom: 20 }}>
              <p style={{ fontWeight: 700, marginBottom: 20, fontFamily: "'Syne', sans-serif", fontSize: 16 }}>📊 Experience Depth Score</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
                {[
                  { label: "Projects", score: "7", sub: "detected", color: COLORS.green },
                  { label: "Tech Stack", score: "12", sub: "technologies", color: COLORS.accent },
                  { label: "Experience", score: "2yr", sub: "estimated", color: COLORS.yellow },
                  { label: "Depth", score: "74", sub: "/ 100", color: COLORS.accentHover },
                ].map(item => (
                  <div key={item.label} style={{
                    background: COLORS.card, borderRadius: 14, padding: "20px 16px",
                    textAlign: "center", border: `1px solid ${COLORS.border}`
                  }}>
                    <p style={{ fontSize: 28, fontWeight: 800, color: item.color, fontFamily: "'Syne', sans-serif" }}>{item.score}</p>
                    <p style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 2 }}>{item.sub}</p>
                    <p style={{ fontSize: 13, color: COLORS.textSecondary, marginTop: 4, fontWeight: 600 }}>{item.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Interview mix */}
            <div style={{ background: COLORS.surface, borderRadius: 20, padding: 28, border: `1px solid ${COLORS.border}`, marginBottom: 28 }}>
              <p style={{ fontWeight: 700, marginBottom: 16, fontFamily: "'Syne', sans-serif", fontSize: 16 }}>🧩 Interview Question Mix</p>
              <div style={{ display: "flex", gap: 12 }}>
                {[
                  { label: "Project-Based", pct: "40%", color: COLORS.accent },
                  { label: "Technical Depth", pct: "30%", color: COLORS.green },
                  { label: "Behavioral", pct: "20%", color: COLORS.yellow },
                  { label: "Problem Solving", pct: "10%", color: COLORS.red },
                ].map(item => (
                  <div key={item.label} style={{
                    flex: 1, background: `${item.color}15`, borderRadius: 12,
                    padding: "14px 16px", border: `1px solid ${item.color}33`, textAlign: "center"
                  }}>
                    <p style={{ fontSize: 22, fontWeight: 800, color: item.color, fontFamily: "'Syne', sans-serif" }}>{item.pct}</p>
                    <p style={{ fontSize: 11, color: COLORS.textSecondary, marginTop: 4 }}>{item.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <button onClick={() => setStep("interview")} style={{
              width: "100%", padding: "18px", borderRadius: 14,
              background: `linear-gradient(135deg, ${COLORS.accent}, #9B5DE5)`,
              border: "none", color: "#fff", fontSize: 16, fontWeight: 700,
              cursor: "pointer", fontFamily: "'Syne', sans-serif",
              boxShadow: `0 8px 32px ${COLORS.accentGlow}`
            }}>
              🎤  Start Live Mock Interview
            </button>
          </div>
        )}

        {/* ── INTERVIEW STEP ── */}
        {step === "interview" && (
          <div style={sectionStyle}>
            {/* Progress */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
              <div>
                <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 28, fontWeight: 800, letterSpacing: "-0.5px" }}>
                  Mock Interview
                </h2>
                <p style={{ color: COLORS.textSecondary, fontSize: 14, marginTop: 4 }}>
                  Question {currentQ + 1} of {MOCK_QUESTIONS.length}
                </p>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                {MOCK_QUESTIONS.map((_, i) => (
                  <div key={i} style={{
                    width: 32, height: 8, borderRadius: 99,
                    background: i < currentQ ? COLORS.green : i === currentQ ? COLORS.accent : COLORS.border,
                    transition: "background 0.3s"
                  }} />
                ))}
              </div>
            </div>

            {/* Question Card */}
            <div style={{
              background: COLORS.surface, borderRadius: 20, padding: 32,
              border: `1px solid ${COLORS.border}`, marginBottom: 20,
              boxShadow: `0 0 60px ${COLORS.accentGlow}`
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                <Tag label={MOCK_QUESTIONS[currentQ].type} color={
                  MOCK_QUESTIONS[currentQ].type === "Project" ? COLORS.accent :
                    MOCK_QUESTIONS[currentQ].type === "Technical" ? COLORS.green :
                      MOCK_QUESTIONS[currentQ].type === "Behavioral" ? COLORS.yellow : COLORS.red
                } />
                <span style={{ color: COLORS.textMuted, fontSize: 13 }}>Resume-specific question</span>
              </div>
              <p style={{ fontSize: 20, fontWeight: 600, lineHeight: 1.5, letterSpacing: "-0.3px" }}>
                {MOCK_QUESTIONS[currentQ].q}
              </p>
            </div>

            {/* Voice indicator */}
            <div style={{
              background: COLORS.surface, borderRadius: 16, padding: "16px 24px",
              border: `1px solid ${recording ? COLORS.red : COLORS.border}`,
              display: "flex", alignItems: "center", gap: 16, marginBottom: 16,
              transition: "border-color 0.3s"
            }}>
              <button
                onClick={() => setRecording(r => !r)}
                style={{
                  width: 44, height: 44, borderRadius: "50%", border: "none",
                  background: recording ? COLORS.red : COLORS.card,
                  cursor: "pointer", fontSize: 18, position: "relative",
                  display: "flex", alignItems: "center", justifyContent: "center"
                }}
              >
                {recording && (
                  <div style={{
                    position: "absolute", inset: -4, borderRadius: "50%",
                    border: `2px solid ${COLORS.red}`,
                    animation: "pulse-ring 1.2s ease-out infinite"
                  }} />
                )}
                {recording ? "⏹" : "🎤"}
              </button>
              <div>
                <p style={{ fontWeight: 600, fontSize: 14, color: recording ? COLORS.red : COLORS.textSecondary }}>
                  {recording ? "Recording... click to stop" : "Click to record your answer"}
                </p>
                <p style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 2 }}>
                  Or type your answer below
                </p>
              </div>
              {recording && (
                <div style={{ marginLeft: "auto", display: "flex", gap: 3, alignItems: "center" }}>
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} style={{
                      width: 3, borderRadius: 99, background: COLORS.red,
                      height: `${10 + Math.random() * 20}px`,
                      animation: `blink ${0.3 + i * 0.1}s ease infinite`
                    }} />
                  ))}
                </div>
              )}
            </div>

            {/* Text answer */}
            <textarea
              value={currentAnswer}
              onChange={e => setCurrentAnswer(e.target.value)}
              placeholder="Type your answer here..."
              rows={5}
              style={{
                width: "100%", background: COLORS.surface, border: `1px solid ${COLORS.border}`,
                borderRadius: 16, padding: "18px 22px", color: COLORS.textPrimary,
                fontSize: 15, lineHeight: 1.7, fontFamily: "'DM Sans', sans-serif",
                outline: "none", marginBottom: 20,
                transition: "border-color 0.2s",
              }}
              onFocus={e => e.target.style.borderColor = COLORS.accent}
              onBlur={e => e.target.style.borderColor = COLORS.border}
            />

            <div style={{ display: "flex", gap: 12 }}>
              {currentQ > 0 && (
                <button onClick={() => setCurrentQ(q => q - 1)} style={{
                  padding: "16px 28px", borderRadius: 12, background: COLORS.surface,
                  border: `1px solid ${COLORS.border}`, color: COLORS.textSecondary,
                  fontSize: 14, fontWeight: 600, cursor: "pointer"
                }}>← Back</button>
              )}
              <button
                onClick={submitAnswer}
                disabled={!currentAnswer.trim()}
                style={{
                  flex: 1, padding: "16px", borderRadius: 12,
                  background: currentAnswer.trim() ? `linear-gradient(135deg, ${COLORS.accent}, #9B5DE5)` : COLORS.surface,
                  border: `1px solid ${currentAnswer.trim() ? "transparent" : COLORS.border}`,
                  color: currentAnswer.trim() ? "#fff" : COLORS.textMuted,
                  fontSize: 15, fontWeight: 700, cursor: currentAnswer.trim() ? "pointer" : "not-allowed",
                  fontFamily: "'Syne', sans-serif",
                  boxShadow: currentAnswer.trim() ? `0 4px 24px ${COLORS.accentGlow}` : "none"
                }}
              >
                {currentQ === MOCK_QUESTIONS.length - 1 ? "Finish Interview →" : "Next Question →"}
              </button>
            </div>
          </div>
        )}

        {/* ── RESULTS STEP ── */}
        {step === "results" && (
          <div style={sectionStyle}>
            {/* Overall score */}
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <div style={{ position: "relative", display: "inline-block", marginBottom: 20 }}>
                <div style={{
                  width: 140, height: 140, borderRadius: "50%",
                  background: `conic-gradient(${COLORS.accent} ${overall * 3.6}deg, ${COLORS.border} 0deg)`,
                  display: "flex", alignItems: "center", justifyContent: "center"
                }}>
                  <div style={{
                    width: 110, height: 110, borderRadius: "50%",
                    background: COLORS.bg, display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center"
                  }}>
                    <span style={{ fontSize: 32, fontWeight: 800, fontFamily: "'Syne', sans-serif", color: COLORS.accent }}>{overall}</span>
                    <span style={{ fontSize: 11, color: COLORS.textMuted }}>/ 100</span>
                  </div>
                </div>
              </div>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 36, fontWeight: 800, letterSpacing: "-1px", marginBottom: 8 }}>
                Interview Complete!
              </h2>
              <p style={{ color: COLORS.textSecondary }}>
                {overall >= 80 ? "🔥 Excellent performance! You're interview-ready." :
                  overall >= 60 ? "👍 Good job! A few areas need polish." :
                    "📚 Keep practicing — here's your roadmap to improve."}
              </p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
              {/* Score breakdown */}
              <div style={{ background: COLORS.surface, borderRadius: 20, padding: 28, border: `1px solid ${COLORS.border}` }}>
                <p style={{ fontWeight: 700, marginBottom: 20, fontFamily: "'Syne', sans-serif", fontSize: 16 }}>📈 Score Breakdown</p>
                <ScoreBar label="Technical Accuracy" score={scores.technical} color={COLORS.accent} />
                <ScoreBar label="Answer Clarity" score={scores.clarity} color={COLORS.green} />
                <ScoreBar label="Confidence" score={scores.confidence} color={COLORS.yellow} />
                <ScoreBar label="Answer Depth" score={scores.depth} color="#E879F9" />
              </div>

              {/* Weaknesses */}
              <div style={{ background: COLORS.surface, borderRadius: 20, padding: 28, border: `1px solid ${COLORS.border}` }}>
                <p style={{ fontWeight: 700, marginBottom: 20, fontFamily: "'Syne', sans-serif", fontSize: 16 }}>🔍 AI Detected Weaknesses</p>
                {[
                  { issue: "Low confidence on system design questions", severity: "high" },
                  { issue: "Filler words detected (um, uh, like)", severity: "medium" },
                  { issue: "Shallow answers on scalability topics", severity: "high" },
                  { issue: "Missing STAR format in behavioral Q", severity: "medium" },
                ].map((w, i) => (
                  <div key={i} style={{
                    display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 14
                  }}>
                    <div style={{
                      width: 8, height: 8, borderRadius: "50%", marginTop: 6, flexShrink: 0,
                      background: w.severity === "high" ? COLORS.red : COLORS.yellow
                    }} />
                    <span style={{ fontSize: 14, color: COLORS.textSecondary, lineHeight: 1.5 }}>{w.issue}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Roadmap */}
            {showRoadmap && (
              <div style={{
                background: COLORS.surface, borderRadius: 20, padding: 28,
                border: `1px solid ${COLORS.green}44`, marginBottom: 20,
                boxShadow: `0 0 40px ${COLORS.green}15`,
                animation: "fadeUp 0.6s ease forwards"
              }}>
                <p style={{ fontWeight: 700, marginBottom: 20, fontFamily: "'Syne', sans-serif", fontSize: 16, color: COLORS.green }}>
                  🗺️ Personalized Improvement Roadmap
                </p>
                {[
                  { week: "Week 1", task: "Practice system design basics: Load balancing, caching, DB scaling", tag: "System Design" },
                  { week: "Week 2", task: "Do 3 mock behavioral interviews using STAR method", tag: "Behavioral" },
                  { week: "Week 3", task: "Deep-dive into your Spotify Clone — prepare 10 follow-up questions", tag: "Project Depth" },
                  { week: "Week 4", task: "Full mock interview on PrepMind AI again — target 85+ score", tag: "Reassess" },
                ].map((r, i) => (
                  <div key={i} style={{
                    display: "flex", gap: 16, marginBottom: i < 3 ? 20 : 0, alignItems: "flex-start"
                  }}>
                    <div style={{
                      flexShrink: 0, width: 56, padding: "4px 0", textAlign: "center",
                      background: `${COLORS.green}20`, borderRadius: 8,
                      color: COLORS.green, fontSize: 11, fontWeight: 700,
                      fontFamily: "'DM Mono', monospace"
                    }}>{r.week}</div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 14, color: COLORS.textPrimary, lineHeight: 1.5 }}>{r.task}</p>
                      <Tag label={r.tag} color={COLORS.green} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={() => { setStep("upload"); setFile(null); setCurrentQ(0); setAnswers({}); setShowRoadmap(false); }}
                style={{
                  flex: 1, padding: "16px", borderRadius: 12,
                  background: COLORS.surface, border: `1px solid ${COLORS.border}`,
                  color: COLORS.textSecondary, fontSize: 14, fontWeight: 600, cursor: "pointer"
                }}>
                🔄 Start Over
              </button>
              <button style={{
                flex: 2, padding: "16px", borderRadius: 12,
                background: `linear-gradient(135deg, ${COLORS.accent}, #9B5DE5)`,
                border: "none", color: "#fff", fontSize: 15, fontWeight: 700,
                cursor: "pointer", fontFamily: "'Syne', sans-serif",
                boxShadow: `0 4px 24px ${COLORS.accentGlow}`
              }}>
                📥 Download Full Report
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
