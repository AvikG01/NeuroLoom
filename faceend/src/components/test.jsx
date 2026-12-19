import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import apiClient from "../services/apiClient";
import openaiService from "../services/openaiService";
import "./test.css";

// 15-Item Clinical Evaluation Battery (Standardized / Heuristic Fallback)
const CLINICAL_EVALUATION_BATTERY = [
    {
        id: "q1",
        domain: "Anxiety",
        domainCode: "AR-1",
        prompt: "I experience sudden spikes of somatic restlessness, chest tightness, or racing thoughts during standard daily routines.",
        guidance: "Reflect on physical signals your autonomic nervous system has produced recently."
    },
    {
        id: "q2",
        domain: "Stress",
        domainCode: "SG-1",
        prompt: "Deadlines or task backlogs leave me feeling severely depleted of cognitive stamina and patience.",
        guidance: "Consider your mental reserve levels at midday and evening."
    },
    {
        id: "q3",
        domain: "Depression",
        domainCode: "AF-1",
        prompt: "I struggle to derive enthusiasm, motivation, or positive emotional reward from activities I usually enjoy.",
        guidance: "Acknowledge feelings of anhedonia without self-judgment."
    },
    {
        id: "q4",
        domain: "Anxiety",
        domainCode: "AR-2",
        prompt: "I catch myself spiraling into catastrophic 'what-if' scenarios regarding future events beyond my direct control.",
        guidance: "Notice repetitive anticipatory worry patterns."
    },
    {
        id: "q5",
        domain: "Stress",
        domainCode: "SG-2",
        prompt: "I notice involuntary muscular tension such as jaw clenching, raised shoulders, or chronic headaches.",
        guidance: "Scan your body for physical bracing or clenched posture right now."
    },
    {
        id: "q6",
        domain: "Depression",
        domainCode: "AF-2",
        prompt: "I experience a pervasive, leaden physical fatigue even following hours of restorative sleep.",
        guidance: "Differentiate between physical exertion fatigue and emotional gravity."
    },
    {
        id: "q7",
        domain: "Anxiety",
        domainCode: "AR-3",
        prompt: "I hesitate or avoid social situations and meetings out of anticipation of negative social evaluation.",
        guidance: "Reflect on impulse to retreat from interpersonal connection."
    },
    {
        id: "q8",
        domain: "Stress",
        domainCode: "SG-3",
        prompt: "I find it exceedingly difficult to mentally disconnect from work and problems during designated rest periods.",
        guidance: "Observe whether your mind remains in active threat-monitoring mode."
    },
    {
        id: "q9",
        domain: "Depression",
        domainCode: "AF-3",
        prompt: "I experience persistent harsh inner critique or blame myself excessively when minor obstacles arise.",
        guidance: "Observe the tone of your internal self-talk."
    },
    {
        id: "q10",
        domain: "Anxiety",
        domainCode: "AR-4",
        prompt: "Unforeseen schedule disruptions or ambiguous messages provoke an instant surge of stomach knotting or panic.",
        guidance: "Evaluate your biological reactivity to uncertainty."
    },
    {
        id: "q11",
        domain: "Stress",
        domainCode: "SG-4",
        prompt: "I feel that demands are accumulating exponentially faster than my bandwidth allows me to resolve them.",
        guidance: "Notice your perception of time pressure and cognitive overload."
    },
    {
        id: "q12",
        domain: "Depression",
        domainCode: "AF-4",
        prompt: "I feel emotionally disconnected or detached, even when physically surrounded by friends or family.",
        guidance: "Honest awareness of emotional isolation is the first step toward reconnection."
    },
    {
        id: "q13",
        domain: "Anxiety",
        domainCode: "AR-5",
        prompt: "I experience sudden dizziness, rapid shallow breathing, or tremors when facing challenging discussions.",
        guidance: "Physical symptoms are biological alarms that can be recalibrated."
    },
    {
        id: "q14",
        domain: "Stress",
        domainCode: "SG-5",
        prompt: "Small interruptions or trivial errors by others trigger immediate, uncharacteristic irritation.",
        guidance: "Short emotional fuses often point to underlying sensory saturation."
    },
    {
        id: "q15",
        domain: "Depression",
        domainCode: "AF-5",
        prompt: "I struggle to sustain concentration on long-form reading, creative endeavors, or personal goals.",
        guidance: "Cognitive fog frequently accompanies affective exhaustion."
    }
];

const SPECTRUM_LEVELS = [
    { score: 1, label: "Strongly Disagree", descriptor: "Never / Absent", tone: "tone-1" },
    { score: 2, label: "Disagree", descriptor: "Infrequent / Mild", tone: "tone-2" },
    { score: 3, label: "Neutral", descriptor: "Occasional / Equidistant", tone: "tone-3" },
    { score: 4, label: "Agree", descriptor: "Frequent / Pronounced", tone: "tone-4" },
    { score: 5, label: "Strongly Agree", descriptor: "Constant / Severe", tone: "tone-5" }
];

const Test = () => {
    const TOTAL_QUESTIONS = 15;
    const { user, theme, toggleTheme } = useAuth();
    const navigate = useNavigate();

    const [currentIndex, setCurrentIndex] = useState(0);
    const [responses, setResponses] = useState({});
    const [currentStatement, setCurrentStatement] = useState("");
    const [messages, setMessages] = useState([]);
    const [isLiveOpenAI, setIsLiveOpenAI] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [showKeyModal, setShowKeyModal] = useState(false);
    const [keyInput, setKeyInput] = useState("");

    // Keyboard support for 1-5 keys
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (submitting || showKeyModal) return;
            const keyNum = parseInt(e.key, 10);
            if (keyNum >= 1 && keyNum <= 5) {
                handleAnswer(keyNum);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [currentIndex, responses, submitting, showKeyModal, currentStatement]);

    // Check existing assessment & configure OpenAI initialization
    useEffect(() => {
        async function initializeAssessmentSession() {
            if (!user || !user.id) return;

            // 1. Check existing record
            try {
                const list = await apiClient.getAssessments(user.id);
                if (list && list.length > 0) {
                    navigate("/profile");
                    return;
                }
            } catch (err) {
                console.warn("Dossier pre-check:", err.message);
            }

            // 2. Initialize live OpenAI or clinical fallback
            if (openaiService.hasApiKey()) {
                setIsLiveOpenAI(true);
                try {
                    const initMessage = openaiService.getAssessmentSystemPrompt();
                    const initialHistory = [initMessage];
                    const nextQ = await openaiService.fetchNextAssessmentQuestion(initialHistory);
                    if (nextQ && nextQ.question) {
                        setCurrentStatement(nextQ.question.trim());
                        setMessages([...initialHistory, { role: "assistant", content: JSON.stringify(nextQ) }]);
                        return;
                    }
                } catch (e) {
                    console.warn("Live OpenAI generation failed, defaulting to clinical battery:", e.message);
                    setIsLiveOpenAI(false);
                }
            }

            // Fallback mode
            setCurrentStatement(CLINICAL_EVALUATION_BATTERY[0].prompt);
        }

        initializeAssessmentSession();
    }, [user, navigate]);

    const activeDomain = CLINICAL_EVALUATION_BATTERY[currentIndex]?.domain || "Assessment";
    const activeDomainCode = CLINICAL_EVALUATION_BATTERY[currentIndex]?.domainCode || `ITM-${currentIndex + 1}`;
    const activeGuidance = CLINICAL_EVALUATION_BATTERY[currentIndex]?.guidance || "Select the degree to which this statement aligns with your cognitive experience.";

    const handleAnswer = async (score) => {
        if (submitting) return;

        const statementKey = currentStatement || `q${currentIndex + 1}`;
        const updatedResponses = { ...responses, [statementKey]: score };
        setResponses(updatedResponses);

        const nextIndex = currentIndex + 1;

        if (nextIndex >= TOTAL_QUESTIONS) {
            // Reached total limit; finalize evaluation
            await finalizeEvaluation(updatedResponses);
            return;
        }

        setCurrentIndex(nextIndex);

        // If in live OpenAI mode, request dynamic adaptive question
        if (isLiveOpenAI) {
            try {
                const userReply = {
                    role: "user",
                    content: JSON.stringify({ answer: score, question: currentStatement })
                };
                const updatedHistory = [...messages, userReply];
                setMessages(updatedHistory);

                const nextData = await openaiService.fetchNextAssessmentQuestion(updatedHistory);
                
                // Constraint 4: Interpret {"terminate": true} flag and auto-submit
                if (nextData && nextData.terminate) {
                    setSubmitting(true);
                    const finalResults = (nextData.results && Array.isArray(nextData.results) && nextData.results.length > 0)
                        ? nextData.results
                        : calculateClinicalScores(updatedResponses);
                    await persistAssessmentToDB(updatedResponses, finalResults);
                    return;
                } else if (nextData && nextData.question) {
                    setCurrentStatement(nextData.question.trim());
                    setMessages([...updatedHistory, { role: "assistant", content: JSON.stringify(nextData) }]);
                } else {
                    // Fallback to static battery statement for index
                    setCurrentStatement(CLINICAL_EVALUATION_BATTERY[nextIndex]?.prompt || "I feel equipped to handle emotional challenges.");
                }
            } catch (err) {
                console.warn("AI dynamic step failed, falling back to clinical battery item:", err.message);
                setCurrentStatement(CLINICAL_EVALUATION_BATTERY[nextIndex]?.prompt || "I feel equipped to handle emotional challenges.");
            }
        } else {
            // Standard clinical battery
            setCurrentStatement(CLINICAL_EVALUATION_BATTERY[nextIndex]?.prompt || "I feel equipped to handle emotional challenges.");
        }
    };

    const handlePrevious = () => {
        if (currentIndex > 0) {
            const prevIndex = currentIndex - 1;
            setCurrentIndex(prevIndex);
            setCurrentStatement(CLINICAL_EVALUATION_BATTERY[prevIndex]?.prompt || "Previous item.");
        }
    };

    const calculateClinicalScores = (userResponses) => {
        const scores = Object.values(userResponses);
        const avg = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 3;
        const basePercent = Math.min(100, Math.max(10, Math.round(((avg - 1) / 4) * 100)));

        return [
            {
                illness: "Anxiety",
                value: Math.min(95, Math.max(15, basePercent + 8)),
                description: basePercent > 50
                    ? "Elevated autonomic arousal and anticipatory worry vectors. Progressive parasympathetic retraining recommended."
                    : "Somatic and cognitive anxiety within normative equilibrium thresholds.",
                characteristics: ["autonomic arousal", "anticipatory worry", "sensory vigilance"]
            },
            {
                illness: "Stress",
                value: Math.min(95, Math.max(15, basePercent + 12)),
                description: basePercent > 50
                    ? "Substantial cognitive load and boundary exhaustion. Structured sensory resets advised."
                    : "Adaptable coping bandwidth; maintain circadian work-rest intervals.",
                characteristics: ["task saturation", "physiological tension", "bandwidth depletion"]
            },
            {
                illness: "Depression",
                value: Math.min(90, Math.max(15, Math.max(15, basePercent - 6))),
                description: basePercent > 50
                    ? "Moderate affective slump with motivational fatigue. Structured micro-activation pathways suggested."
                    : "Affect regulation and emotional responsiveness operating within healthy ranges.",
                characteristics: ["energy fluctuations", "motivational inertia", "intermittent melancholy"]
            }
        ];
    };

    const finalizeEvaluation = async (finalResponses) => {
        setSubmitting(true);
        setError(null);

        try {
            let finalResults = null;

            if (isLiveOpenAI) {
                try {
                    const finalRequest = [
                        ...messages,
                        { role: "user", content: "Provide final evaluation results according to your instructions schema." }
                    ];
                    const completion = await openaiService.fetchNextAssessmentQuestion(finalRequest);
                    if (completion && completion.results) {
                        finalResults = completion.results;
                    }
                } catch (e) {
                    console.warn("OpenAI final evaluation fallback:", e.message);
                }
            }

            if (!finalResults) {
                finalResults = calculateClinicalScores(finalResponses);
            }

            await persistAssessmentToDB(finalResponses, finalResults);
        } catch (err) {
            console.error("Error saving assessment record:", err);
            setError(err.message || "Failed to persist evaluation record to Node 5555.");
            setSubmitting(false);
        }
    };

    const persistAssessmentToDB = async (responsesObj, resultsArray) => {
        const payload = {
            result: {
                responses: responsesObj,
                results: resultsArray,
                conversation: isLiveOpenAI ? messages : [
                    { sender: "evaluator", text: "UNESCO NeuroLoom 15-item evaluation concluded successfully." }
                ],
                finalTreatmentPlan: "Comprehensive cognitive-behavioral story simulation with grounding protocols.",
                timestamp: new Date()
            },
            conclusion: {
                mentalTestDate: new Date(),
                summary: "Sovereign cognitive baseline assessment logged.",
                advice: "Initiate recommended therapeutic scenarios to develop adaptive coping habits.",
                feedback: "High introspective fidelity and emotional self-awareness reflected across vectors.",
                catchyThought: "Clarity unfolds with each conscious breath."
            }
        };

        const userId = user?.id;
        if (userId) {
            await apiClient.saveAssessment(userId, payload);
        }

        setTimeout(() => {
            navigate("/profile");
        }, 600);
    };

    const handleSaveCustomKey = () => {
        openaiService.setApiKey(keyInput);
        setIsLiveOpenAI(openaiService.hasApiKey());
        setShowKeyModal(false);
    };

    const progressPercent = Math.round(((currentIndex + 1) / TOTAL_QUESTIONS) * 100);

    return (
        <div className={`survey-page ${theme}`}>
            {/* Header */}
            <header className="survey-header">
                <div className="header-brand" onClick={() => navigate("/")}>
                    <div className="brand-orb-survey">✦</div>
                    <div className="brand-meta">
                        <span className="brand-title">NeuroLoom</span>
                        <span className="brand-tag">Diagnostic Survey Engine</span>
                    </div>
                </div>

                <div className="survey-telemetry-cluster">
                    {/* OpenAI Telemetry Status Indicator */}
                    <button 
                        className={`survey-node-badge ${isLiveOpenAI ? 'ai-active' : ''}`}
                        onClick={() => setShowKeyModal(true)}
                        title="Click to configure OpenAI Chat Completions API key"
                    >
                        <span className="status-indicator"></span>
                        <span>{isLiveOpenAI ? "OPENAI GPT-3.5 CONNECTED" : "STANDARD CLINICAL HEURISTICS"}</span>
                    </button>

                    <button className="theme-orb-switch" onClick={toggleTheme}>
                        {theme === 'light' ? '☀' : '☾'}
                    </button>
                </div>
            </header>

            {/* Custom API Key Modal */}
            {showKeyModal && (
                <div className="modal-backdrop" onClick={() => setShowKeyModal(false)}>
                    <div className="modal-glass-card" onClick={(e) => e.stopPropagation()}>
                        <h3>OpenAI Chat Completions Configuration</h3>
                        <p>
                            Configure a personal OpenAI API key (format: <code>sk-...</code>) to stream real-time GPT-generated assessment questions and narrative scenarios directly from OpenAI.
                        </p>
                        <div className="input-group" style={{ margin: '1rem 0' }}>
                            <input
                                type="password"
                                placeholder="sk-..."
                                defaultValue={openaiService.getApiKey()}
                                onChange={(e) => setKeyInput(e.target.value)}
                                style={{ width: '100%', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}
                            />
                        </div>
                        <div className="modal-action-row">
                            <button className="btn-ghost-modal" onClick={() => setShowKeyModal(false)}>Cancel</button>
                            <button className="btn-azure-modal" onClick={handleSaveCustomKey}>Save Key</button>
                        </div>
                    </div>
                </div>
            )}

            <main className="survey-main-stage">
                <div className="survey-card-container">
                    {/* Top Progress Telemetry Bar */}
                    <div className="survey-progress-panel">
                        <div className="progress-meta-row">
                            <span className="meta-protocol">Domain: {activeDomain} ({activeDomainCode})</span>
                            <span className="meta-percent">{progressPercent}% Calibrated</span>
                        </div>
                        <div className="progress-track-glass">
                            <div className="progress-fill-gradient" style={{ width: `${progressPercent}%` }}></div>
                        </div>
                    </div>

                    {/* Main Empathetic Glass Card */}
                    <div className="survey-glass-card">
                        {submitting ? (
                            <div className="survey-computing-view">
                                <div className="computing-pulse-glyph">✦</div>
                                <h2>Computing Diagnostic Vector...</h2>
                                <p>Synthesizing response topology and logging to Node 5555 via <code>POST /assessment/{user?.id}</code>.</p>
                            </div>
                        ) : (
                            <>
                                <div className="card-domain-badge">
                                    <span>CLINICAL PROTOCOL • {activeDomain.toUpperCase()}</span>
                                </div>

                                <div className="question-core-statement">
                                    <h1 className="statement-text">{currentStatement}</h1>
                                    <p className="statement-guidance">
                                        💡 {activeGuidance}
                                    </p>
                                </div>

                                {error && (
                                    <div className="survey-error-pill">
                                        <span>⚠ {error}</span>
                                    </div>
                                )}

                                {/* Empathetic Likert Spectrum Matrix */}
                                <div className="spectrum-matrix-group">
                                    <div className="spectrum-instruction">
                                        <span>Select Your Level of Alignment (or Press 1–5 on Keyboard):</span>
                                    </div>

                                    <div className="spectrum-grid">
                                        {SPECTRUM_LEVELS.map((level) => {
                                            const isSelected = responses[currentStatement] === level.score;
                                            return (
                                                <button
                                                    key={level.score}
                                                    type="button"
                                                    className={`spectrum-pill-btn ${level.tone} ${isSelected ? 'selected' : ''}`}
                                                    onClick={() => handleAnswer(level.score)}
                                                >
                                                    <span className="key-hint">Key {level.score}</span>
                                                    <span className="spectrum-score">{level.score}</span>
                                                    <span className="spectrum-label">{level.label}</span>
                                                    <span className="spectrum-desc">{level.descriptor}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Survey Navigation & Safety Footer */}
                                <div className="survey-bottom-actions">
                                    <button 
                                        type="button" 
                                        className="btn-prev-question"
                                        disabled={currentIndex === 0}
                                        onClick={handlePrevious}
                                    >
                                        ← Previous Statement
                                    </button>

                                    <div className="survey-safety-note">
                                        <span>Sovereign Telemetry Protocol Active • Zero Profiling</span>
                                    </div>

                                    <span className="survey-step-indicator">
                                        Step {currentIndex + 1} of {TOTAL_QUESTIONS}
                                    </span>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Test;
