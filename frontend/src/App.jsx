import React, { useState } from 'react';
import { Sparkles, ChevronRight, Upload, ArrowRight, ArrowLeft } from 'lucide-react';
import './index.css';

// Animated Background Component
const AnimatedBackground = () => (
  <div className="background-wrapper">
    <div className="star-container">
      {[...Array(20)].map((_, i) => (
        <div 
          key={i} 
          className="shooting-star"
          style={{
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`,
            animationDuration: `${2 + Math.random() * 3}s`
          }} 
        />
      ))}
    </div>

    <svg className="swoosh-svg" viewBox="0 0 1440 900" preserveAspectRatio="none">
      <path className="gold-neon" d="M-100 600 C 400 850 1100 150 1600 500" />
      <path className="cyan-neon" d="M-100 350 C 500 50 900 850 1600 300" />
    </svg>
    
    <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '60vw', height: '60vh', background: 'radial-gradient(circle, rgba(251, 191, 36, 0.05) 0%, transparent 70%)', zIndex: 0 }} />
  </div>
);

export default function App() {
  const [step, setStep] = useState('home');
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [matchResult, setMatchResult] = useState(null);
  const [suggestions, setSuggestions] = useState(null);

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    try {
      // 1. Analyze Resume
      const formData = new FormData();
      formData.append('resume', file);

      const analyzeRes = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });
      
      const analyzeData = await analyzeRes.json();
      if (!analyzeRes.ok) {
        throw new Error(analyzeData.detail || "Analysis failed");
      }
      
      setAnalysisResult(analyzeData);

      // 2. Match if JD provided
      if (jobDescription) {
        const matchFormData = new FormData();
        matchFormData.append('resume_text', analyzeData.resume_text);
        matchFormData.append('job_description', jobDescription);

        const matchRes = await fetch('/api/match', {
          method: 'POST',
          body: matchFormData,
        });
        
        const matchData = await matchRes.json();
        if (!matchRes.ok) {
             throw new Error(matchData.detail || "Match analysis failed");
        }
        setMatchResult(matchData);
      }

      // 3. Improve
      const improveFormData = new FormData();
      improveFormData.append('resume_text', analyzeData.resume_text);
      improveFormData.append('analysis_json', JSON.stringify(analyzeData.analysis));

      const improveRes = await fetch('/api/improve', {
        method: 'POST',
        body: improveFormData,
      });
      
      const improveData = await improveRes.json();
      if (!improveRes.ok) {
          throw new Error(improveData.detail || "Improvement suggestions failed");
      }
      setSuggestions(improveData.suggestions);

      setStep('results');
    } catch (error) {
      console.error("Error analyzing:", error);
      alert(`An error occurred: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <AnimatedBackground />

      {/* Navbar */}
      <header className="nav">
        <div className="brand">
          <div style={{background: 'linear-gradient(135deg, #22d3ee, #10b981)', color: 'black', width: '28px', height: '28px', borderRadius: '6px', display: 'grid', placeItems: 'center', fontWeight: '800', fontSize: '13px'}}>AI</div> 
          <span style={{marginLeft: '10px'}}>ResumeIntel</span>
        </div>
        <nav className="nav-links hidden md:flex">
          <a href="#">Features</a>
          <a href="#">Pricing</a>
          <a href="#">Enterprise</a>
        </nav>
      </header>

      {/* Main Content */}
      <div className="content-container">
        
        {step === 'home' ? (
          /* --- HERO SECTION --- */
          <div className="view-animate" style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <div className="coach-pill">
              <Sparkles size={14} /> <span>Now with AI Career Coach 2.0</span>
            </div>
            
            <h1 className="main-heading">
              AI Resume Intelligence <br />
              <span className="gradient-text">& Career Coach</span>
            </h1>

            <p className="hero-sub">
              Upload your resume. Understand your strengths. Get recruiter-grade 
              insights instantly using advanced language models.
            </p>

            <button onClick={() => setStep('analyze')} className="btn-primary">
              Analyze My Resume <ChevronRight size={20} />
            </button>
          </div>
        ) : step === 'analyze' ? (
          /* --- ANALYSIS SECTION --- */
          <div className="view-animate">
             <button 
              onClick={() => setStep('home')} 
              className="btn-text"
            >
              <ArrowLeft size={16} /> Back to Start
            </button>

            {/* Grid Layout forced by CSS class */}
            <div className="analyze-grid">
              
              {/* Upload Card */}
              <div className="glass-card">
                <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>Upload Resume</h2>
                <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '24px' }}>PDF, DOCX supported</p>
                
                <div 
                  className="upload-area group"
                  onClick={() => document.getElementById('fileInput').click()}
                >
                  <Upload size={40} color="#22d3ee" style={{ marginBottom: '16px', opacity: 0.8 }} className="group-hover:scale-110 transition-transform" />
                  <p style={{ fontWeight: 700, fontSize: '18px' }}>Click to Upload</p>
                  <p style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>or drag and drop</p>
                  <input id="fileInput" type="file" hidden onChange={(e) => setFile(e.target.files[0])} />
                  {file && <div style={{ marginTop: '16px', padding: '6px 12px', background: 'rgba(34, 211, 238, 0.15)', borderRadius: '8px', color: '#22d3ee', fontSize: '13px', fontWeight: 600 }}>📄 {file.name}</div>}
                </div>
              </div>

              {/* JD Card */}
              <div className="glass-card">
                <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>Job Context</h2>
                <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '24px' }}>Paste the job description for a perfect match.</p>
                
                <textarea 
                  className="custom-textarea"
                  placeholder="Paste the target job description here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                />
                
                <button 
                  className="btn-primary" 
                  style={{ width: '100%', justifyContent: 'center', marginTop: 'auto' }}
                  disabled={!file || loading}
                  onClick={handleAnalyze}
                >
                  {loading ? 'Analyzing...' : <>Start Analysis <ArrowRight size={20} /></>}
                </button>
              </div>

            </div>
          </div>
        ) : (
          /* --- RESULTS SECTION --- */
          <div className="view-animate" style={{ width: '100%', maxWidth: '1000px' }}>
            <button 
              onClick={() => setStep('analyze')} 
              className="btn-text"
              style={{ marginBottom: '20px' }}
            >
              <ArrowLeft size={16} /> Back to Upload
            </button>

            <div className="glass-card" style={{ marginBottom: '20px' }}>
              <h2 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '20px' }}>Analysis Results</h2>
              
              {analysisResult && (
                <div style={{ marginBottom: '30px' }}>
                  <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap' }}>
                    <div className="metric-card">
                      <div className="metric-label">ATS Score</div>
                      <div className="metric-value" style={{ color: analysisResult.analysis.ats_score >= 70 ? '#10b981' : '#f59e0b' }}>
                        {analysisResult.analysis.ats_score}/100
                      </div>
                    </div>
                    <div className="metric-card">
                      <div className="metric-label">Candidate Type</div>
                      <div className="metric-value" style={{ fontSize: '18px' }}>{analysisResult.category}</div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <h3 style={{ color: '#22d3ee', marginBottom: '10px' }}>💪 Strengths</h3>
                      <ul style={{ listStyle: 'none', padding: 0 }}>
                        {analysisResult.analysis.strengths.map((s, i) => (
                          <li key={i} style={{ marginBottom: '8px', display: 'flex', alignItems: 'start' }}>
                            <span style={{ marginRight: '8px', color: '#10b981' }}>✓</span> {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 style={{ color: '#f472b6', marginBottom: '10px' }}>⚠️ Weaknesses</h3>
                      <ul style={{ listStyle: 'none', padding: 0 }}>
                        {analysisResult.analysis.weaknesses.map((w, i) => (
                          <li key={i} style={{ marginBottom: '8px', display: 'flex', alignItems: 'start' }}>
                            <span style={{ marginRight: '8px', color: '#f472b6' }}>!</span> {w}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {matchResult && (
                <div style={{ marginTop: '30px', paddingTop: '30px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                  <h3 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '15px' }}>Job Match Analysis</h3>
                  <div className="metric-card" style={{ display: 'inline-block', marginBottom: '20px' }}>
                    <div className="metric-label">Match Percentage</div>
                    <div className="metric-value">{matchResult.match_percentage}%</div>
                  </div>
                  
                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ color: '#f59e0b', marginBottom: '10px' }}>❌ Missing Skills</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {matchResult.missing_skills.map((skill, i) => (
                        <span key={i} style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', padding: '4px 10px', borderRadius: '100px', fontSize: '14px' }}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {suggestions && (
                <div style={{ marginTop: '30px', paddingTop: '30px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                  <h3 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '15px' }}>Improvement Suggestions</h3>
                  <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', color: '#cbd5e1' }}>
                    {suggestions}
                  </div>
                </div>
              )}

            </div>
          </div>
        )}
      </div>

      <footer className="footer-text">
        © 2025 Resume Intelligence AI • Powered by Advanced LLMs
      </footer>
    </div>
  );
}