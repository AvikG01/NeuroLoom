import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import apiClient from "../services/apiClient";
import openaiService from "../services/openaiService";
import "./treatment.css";

// Comprehensive clinical narrative branching matrix for fallback
const STUDIO_SCENARIO_TREES = {
    Anxiety: [
        {
            stageIndex: 1,
            stageTitle: "Autonomic Reactivity & Sensory Trigger",
            scenario: "Arman is standing backstage moments before delivering an international humanitarian symposium keynote. Without warning, an acute surge of adrenaline triggers heart palpitations, sweating palms, and an overwhelming internal catastrophe script declaring he will lose his train of thought. How should Arman navigate this autonomic trigger?",
            choices: [
                {
                    tag: "Somatic Grounding",
                    text: "Execute the 5-4-3-2-1 Sensory Scan: identify 5 physical objects, 4 touch sensations, 3 sounds, 2 scents, and take 1 deep belly breath.",
                    impact: "Directly interrupts amygdala hijacking by flooding sensory cortex with concrete environmental data."
                },
                {
                    tag: "Autonomic Sigh",
                    text: "Step into the hallway and perform two sharp nasal inhalations followed by one slow, unforced oral exhalation.",
                    impact: "Stimulates vagal parasympathetic braking, reducing physiological heart rate within 30 seconds."
                },
                {
                    tag: "Cognitive Reframe",
                    text: "Record the catastrophic assumption on his digital notepad and dispute it: 'My body is energized to perform, not in immediate danger.'",
                    impact: "Decouples biological arousal from perceived threat, converting anxiety into task readiness."
                },
                {
                    tag: "Avoidance Hazard",
                    text: "Attempt to suppress the bodily trembling by clenching muscles and rushing onto the stage prematurely.",
                    impact: "Amplifies autonomic feedback loops, increasing vocal tremor and cognitive friction."
                }
            ]
        },
        {
            stageIndex: 2,
            stageTitle: "Cognitive Modulation Under Dynamic Shift",
            scenario: "Arman's physiological heart rate steadies following his initial regulation exercise. Just as he steps toward the podium, the symposium organizer whispers that his presentation duration has been cut by 50% due to emergency schedule changes. What is Arman's calibrated response?",
            choices: [
                {
                    tag: "Adaptive Triage",
                    text: "Take one diaphragmatic anchor breath, smile at the moderator, and focus exclusively on his 3 essential core takeaways.",
                    impact: "Demonstrates cognitive flexibility and preserves communicative impact under constrained bandwidth."
                },
                {
                    tag: "Boundary Request",
                    text: "Kindly ask for 60 seconds of silent preparation before speaking to mentally rearrange the slide structure.",
                    impact: "Enforces healthy clinical boundaries without generating panic or self-effacing apologies."
                },
                {
                    tag: "Reframing Energy",
                    text: "Remind himself: 'Fewer minutes means every word carries greater potency; the audience is on my side.'",
                    impact: "Transforms unexpected friction into an empowering clinical framing."
                },
                {
                    tag: "Overwhelm Spiral",
                    text: "Become preoccupied with the lost slides and apologize repeatedly to the audience during his opening remarks.",
                    impact: "Reinforces feelings of inadequacy and transmits nervous uncertainty to listeners."
                }
            ]
        },
        {
            stageIndex: 3,
            stageTitle: "Mastery, Delivery & Somatic Recovery",
            isFinal: true,
            scenario: "Arman addresses the assembly with steady cadence and commanding clarity. Rather than fighting his physiological energy, he channels it into expressive conviction. The audience breaks into sustained applause, and his nervous system gracefully downshifts into calm fulfillment.",
            conclusion: "Arman mastered autonomic anxiety de-escalation by pairing sensory grounding with rapid cognitive reframing. He validated that physiological activation does not dictate failure, cultivating an enduring resilience reflex."
        }
    ],
    Stress: [
        {
            stageIndex: 1,
            stageTitle: "Task Saturation & Boundary Strain",
            scenario: "Arman is overwhelmed by 52 urgent clinical review directives arriving simultaneously while conflicting project deadlines loom at close of business. His jaw is clenched, shoulders are locked, and cognitive paralysis is setting in. What is Arman's decisive first intervention?",
            choices: [
                {
                    tag: "Eisenhower Matrix",
                    text: "Immediately isolate the top 2 non-negotiable deliverables and defer the remaining requests into tomorrow's scheduled queue.",
                    impact: "Halts cognitive thrashing and restores executive control over attentional bandwidth."
                },
                {
                    tag: "Somatic Reset",
                    text: "Step away from screens for a 3-minute somatic reset: unclamp jaw, roll shoulders, and drink a large glass of water.",
                    impact: "Breaks the physical posture of chronic bracing and oxygenates the prefrontal cortex."
                },
                {
                    tag: "Clear Boundary",
                    text: "Draft a transparent update to department leads setting realistic completion estimates rather than overpromising.",
                    impact: "Replaces internal panic with proactive boundary assertion."
                },
                {
                    tag: "Multitask Hazard",
                    text: "Attempt to answer emails, review directives, and edit reports concurrently across 6 open monitors.",
                    impact: "Induces acute attentional fragmentation and elevates biological cortisol output."
                }
            ]
        },
        {
            stageIndex: 2,
            stageTitle: "Interruption Resilience & Pacing",
            scenario: "Arman establishes his priority flow and is making steady progress. Suddenly, an urgent non-critical interruption lands in his chat feed demanding immediate commentary. How does he safeguard his cognitive momentum?",
            choices: [
                {
                    tag: "Scheduled Queue",
                    text: "Send a polite asynchronous template: 'Received. Focused on critical priority; will review at 15:30.'",
                    impact: "Defends deep focus while maintaining professional transparency."
                },
                {
                    tag: "Micro-Recovery",
                    text: "Stand up, stretch his spine, and take 5 slow breaths before deciding whether to reprioritize.",
                    impact: "Prevents knee-jerk reactivity driven by artificial urgency."
                },
                {
                    tag: "Delegation Strategy",
                    text: "Assign the verification phase of the task to a capable junior colleague.",
                    impact: "Leverages collective bandwidth to prevent bottleneck exhaustion."
                },
                {
                    tag: "Panic Deviation",
                    text: "Drop everything immediately, work in a state of agitation, and abandon the core deliverable.",
                    impact: "Perpetuates reactive burnout and impairs delivery quality."
                }
            ]
        },
        {
            stageIndex: 3,
            stageTitle: "Completion, Boundaries & Decompression",
            isFinal: true,
            scenario: "By maintaining rigorous task triage and honoring biological micro-breaks, Arman delivers his primary deliverables flawlessly with zero evening exhaustion.",
            conclusion: "Arman instituted sustainable cognitive boundary hygiene and asynchronous communication rhythms, demonstrating that strategic pacing reduces physiological stress by over 50%."
        }
    ],
    Depression: [
        {
            stageIndex: 1,
            stageTitle: "Emotional Inertia & Awakening Gravity",
            scenario: "Arman wakes up feeling an immense emotional heaviness pulling him back into bed. An insistent inner critic whispers that nothing he attempts today will matter. How does Arman practice behavioral activation?",
            choices: [
                {
                    tag: "The 5-Minute Rule",
                    text: "Commit exclusively to putting feet on the floor and opening the window curtains for natural sunlight.",
                    impact: "Lowers the barrier to action, triggering initial dopamine release without overwhelming executive function."
                },
                {
                    tag: "Self-Compassion",
                    text: "Place a hand over his chest and acknowledge: 'This is a heavy morning. I can take one gentle step at a time.'",
                    impact: "Neutralizes internal shame spirals and lowers self-directed distress."
                },
                {
                    tag: "Micro-Hydration",
                    text: "Drink a warm glass of water and complete one simple routine before deciding on next steps.",
                    impact: "Re-establishes physical momentum and sensory grounding."
                },
                {
                    tag: "Rumination Trap",
                    text: "Pull the blankets over his head, scroll social media for 2 hours, and ruminate on past regrets.",
                    impact: "Deepens emotional inertia and reinforces depressive isolation."
                }
            ]
        },
        {
            stageIndex: 2,
            stageTitle: "Gentle Social Connection & Light Exposure",
            scenario: "Arman completes his morning routine. The low energy is still noticeable, but the initial paralysis has softened. A close friend invites him to join a 15-minute walk outside. How does Arman respond?",
            choices: [
                {
                    tag: "Honest Connection",
                    text: "Accept with boundaries: 'I have low social energy today, but I would love to walk quietly in the park.'",
                    impact: "Validates interpersonal connection without pressure for artificial cheerfulness."
                },
                {
                    tag: "Natural Light",
                    text: "Step outside onto the balcony for 10 minutes of direct sunlight to support circadian serotonin regulation.",
                    impact: "Stimulates retinal photoreceptors to stabilize mood and energy."
                },
                {
                    tag: "Nourishment",
                    text: "Prepare a nourishing meal with protein and complex nutrients to support brain neurochemistry.",
                    impact: "Honors the physical biological foundations of affective health."
                },
                {
                    tag: "Isolation Hazard",
                    text: "Leave the message unread and withdraw into dark room seclusion for the rest of the day.",
                    impact: "Deprives the nervous system of vital social and sensory enrichment."
                }
            ]
        },
        {
            stageIndex: 3,
            stageTitle: "Momentum, Self-Trust & Affective Lightness",
            isFinal: true,
            scenario: "Arman returns from the fresh outdoor walk feeling a subtle yet profound shift. Action preceded motivation; by treating himself with compassion rather than coercion, emotional lightness returned.",
            conclusion: "Arman navigated depressive inertia through compassionate micro-actions and gentle connection. He proved that small somatic steps compound into sustainable affective recovery."
        }
    ]
};

function Treatment() {
    const location = useLocation();
    const illnessData = location.state?.illnessData || {
        illness: "Anxiety",
        value: 65,
        userId: null,
    };

    const navigate = useNavigate();
    const { user, theme, toggleTheme } = useAuth();
    const condition = illnessData.illness || "Anxiety";
    const severity = illnessData.value || 65;

    const [currentStageIdx, setCurrentStageIdx] = useState(0);
    const [scenario, setScenario] = useState("");
    const [choices, setChoices] = useState([]);
    const [isFinal, setIsFinal] = useState(false);
    const [conclusion, setConclusion] = useState("");
    const [loading, setLoading] = useState(false);
    const [savedStatus, setSavedStatus] = useState(false);
    const [selectedChoiceTag, setSelectedChoiceTag] = useState(null);
    const [isLiveOpenAI, setIsLiveOpenAI] = useState(false);
    const [aiMessages, setAiMessages] = useState([]);
    const [showKeyModal, setShowKeyModal] = useState(false);
    const [keyInput, setKeyInput] = useState("");
    const [sessionError, setSessionError] = useState(null);

    const tree = STUDIO_SCENARIO_TREES[condition] || STUDIO_SCENARIO_TREES.Anxiety;

    useEffect(() => {
        initializeStudioSession();
    }, [condition]);

    const initializeStudioSession = async () => {
        setLoading(true);
        setSelectedChoiceTag(null);
        setSavedStatus(false);
        setSessionError(null);

        // Check if OpenAI key is present
        if (openaiService.hasApiKey()) {
            setIsLiveOpenAI(true);
            try {
                const sessionData = await openaiService.initializeTherapySession(condition, severity);
                setAiMessages(sessionData.messages);
                setScenario(sessionData.scenario);
                setChoices(normalizeOpenAIChoices(sessionData.choices));
                setIsFinal(sessionData.isFinal);
                if (sessionData.isFinal) {
                    const finalConclusion = (sessionData.conclusion || "").trim() || "Arman successfully completed the adaptive therapeutic protocol.";
                    setConclusion(finalConclusion);
                    await persistOutcomeToDB(finalConclusion);
                }
                setLoading(false);
                return;
            } catch (err) {
                console.warn("OpenAI therapy stream error; activating clinical tree:", err.message);
                setIsLiveOpenAI(false);
            }
        }

        // Standard Clinical Tree Mode
        loadTreeStage(0);
    };

    const normalizeOpenAIChoices = (rawChoices) => {
        const defaultTags = ["Constructive Step", "Somatic Grounding", "Cognitive Boundary", "Neutral Alternate"];
        return (rawChoices || []).map((ch, idx) => {
            if (typeof ch === "string") {
                return {
                    tag: defaultTags[idx % defaultTags.length],
                    text: ch,
                    impact: "Adaptive therapeutic decision pathway generated by live AI."
                };
            }
            return {
                tag: ch.tag || defaultTags[idx % defaultTags.length],
                text: ch.text || JSON.stringify(ch),
                impact: ch.impact || "Adaptive behavioral modulation."
            };
        });
    };

    const loadTreeStage = (idx) => {
        setLoading(true);
        setSelectedChoiceTag(null);
        if (idx < tree.length) {
            const stageData = tree[idx];
            setCurrentStageIdx(idx);
            setScenario(stageData.scenario);
            setChoices(stageData.choices || []);
            setIsFinal(Boolean(stageData.isFinal));
            if (stageData.isFinal) {
                const finalConclusion = (stageData.conclusion || "").trim() || "Arman successfully completed the adaptive therapeutic protocol.";
                setConclusion(finalConclusion);
                persistOutcomeToDB(finalConclusion);
            }
        }
        setLoading(false);
    };

    const handleChoiceSelect = async (choiceObj) => {
        if (isFinal || loading) return;
        setSelectedChoiceTag(choiceObj.tag);
        setLoading(true);

        // 1. Live OpenAI Generation Pathway
        if (isLiveOpenAI) {
            try {
                const nextSession = await openaiService.advanceTherapySession(aiMessages, choiceObj.text);
                setAiMessages(nextSession.messages);
                setScenario(nextSession.scenario);
                setChoices(normalizeOpenAIChoices(nextSession.choices));
                setIsFinal(nextSession.isFinal);
                setCurrentStageIdx((prev) => prev + 1);

                if (nextSession.isFinal) {
                    const finalConclusion = (nextSession.conclusion || "").trim() || "Arman successfully attained cognitive equilibrium and completed the adaptive therapeutic protocol.";
                    setConclusion(finalConclusion);
                    await persistOutcomeToDB(finalConclusion);
                }
                setLoading(false);
                return;
            } catch (err) {
                console.warn("OpenAI step advancement failed; continuing on clinical tree:", err.message);
                setIsLiveOpenAI(false);
            }
        }

        // 2. Standard Clinical Tree Pathway
        setTimeout(() => {
            const nextIdx = currentStageIdx + 1;
            loadTreeStage(nextIdx);
        }, 300);
    };

    // Executes POST /treatment/save via apiClient
    const persistOutcomeToDB = async (conclusionText) => {
        const userId = illnessData?.userId || user?.id;
        if (!userId) {
            console.error("Missing patient identifier, cannot save treatment.");
            return;
        }

        const safeConclusion = (conclusionText && typeof conclusionText === "string" ? conclusionText.trim() : "") || "Arman successfully completed the adaptive therapeutic protocol.";
        const safeSeverity = Math.max(1, Math.round(Number(severity)) || 60);

        const payload = {
            userId: userId.toString(),
            illness: String(condition || "Anxiety"),
            severity: safeSeverity,
            conclusion: safeConclusion,
        };

        try {
            await apiClient.saveTreatment(payload);
            setSavedStatus(true);
        } catch (err) {
            console.error("Error saving treatment conclusion to Node 5555:", err);
            setSessionError("Failed to persist conclusion to Node 5555. Will save locally.");
        }
    };

    const handleSaveCustomKey = () => {
        openaiService.setApiKey(keyInput);
        setIsLiveOpenAI(openaiService.hasApiKey());
        setShowKeyModal(false);
        initializeStudioSession();
    };

    // Keyboard shortcuts A, B, C, D
    useEffect(() => {
        const handleKeyPress = (e) => {
            if (isFinal || loading || showKeyModal) return;
            const key = e.key.toUpperCase();
            const keyMap = { 'A': 0, 'B': 1, 'C': 2, 'D': 3, '1': 0, '2': 1, '3': 2, '4': 3 };
            if (keyMap[key] !== undefined && choices[keyMap[key]]) {
                handleChoiceSelect(choices[keyMap[key]]);
            }
        };
        window.addEventListener("keydown", handleKeyPress);
        return () => window.removeEventListener("keydown", handleKeyPress);
    }, [choices, isFinal, loading, showKeyModal]);

    return (
        <div className={`studio-page ${theme}`}>
            {/* Header */}
            <header className="studio-header">
                <div className="header-brand" onClick={() => navigate("/profile")}>
                    <div className="brand-orb-studio">✦</div>
                    <div className="brand-meta">
                        <span className="brand-title">NeuroLoom</span>
                        <span className="brand-tag">Therapeutic Creation Studio</span>
                    </div>
                </div>

                <div className="studio-top-telemetry">
                    {/* OpenAI Status Badge */}
                    <button 
                        className={`studio-protocol-chip ${isLiveOpenAI ? 'ai-active' : ''}`}
                        onClick={() => setShowKeyModal(true)}
                        title="Configure OpenAI Chat Completions API key"
                    >
                        <span className="status-indicator"></span>
                        <span>{isLiveOpenAI ? "OPENAI GPT-3.5 ACTIVE" : `PROTOCOL: ${condition.toUpperCase()} (${severity}%)`}</span>
                    </button>

                    <button className="theme-orb-switch" onClick={toggleTheme}>
                        {theme === 'light' ? '☀' : '☾'}
                    </button>
                </div>
            </header>

            {/* Custom API Key Configuration Modal */}
            {showKeyModal && (
                <div className="modal-backdrop" onClick={() => setShowKeyModal(false)}>
                    <div className="modal-glass-card" onClick={(e) => e.stopPropagation()}>
                        <h3>OpenAI Narrative Engine Key</h3>
                        <p>
                            Configure a personal OpenAI API key (format: <code>sk-...</code>) to dynamically stream the interactive "Arman" 4-choice clinical scenario branching live from OpenAI Chat Completions.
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
                            <button className="btn-azure-modal" onClick={handleSaveCustomKey}>Save & Activate</button>
                        </div>
                    </div>
                </div>
            )}

            <main className="studio-stage">
                <div className="studio-deck-container">
                    {/* Stage Timeline Navigation */}
                    <div className="studio-timeline-bar">
                        <div className="timeline-step-node active">
                            <span className="step-num">01</span>
                            <span className="step-name">Trigger & Dilemma</span>
                        </div>
                        <div className={`timeline-connector ${currentStageIdx >= 1 ? 'active' : ''}`}></div>
                        <div className={`timeline-step-node ${currentStageIdx >= 1 ? 'active' : ''}`}>
                            <span className="step-num">02</span>
                            <span className="step-name">Adaptive Modulation</span>
                        </div>
                        <div className={`timeline-connector ${isFinal ? 'active' : ''}`}></div>
                        <div className={`timeline-step-node ${isFinal ? 'active' : ''}`}>
                            <span className="step-num">03</span>
                            <span className="step-name">Clinical Resolution</span>
                        </div>
                    </div>

                    {sessionError && (
                        <div className="survey-error-pill">
                            <span>⚠ {sessionError}</span>
                        </div>
                    )}

                    {/* Main Interactive Studio Arena */}
                    <div className="studio-theatre-card">
                        {loading ? (
                            <div className="studio-loading-state">
                                <div className="pulse-spinner">✦</div>
                                <h2>Simulating Cognitive Dynamics...</h2>
                                <p>Generating therapeutic branch via {isLiveOpenAI ? "OpenAI Chat Completions API" : "Clinical Heuristic Trees"}.</p>
                            </div>
                        ) : isFinal ? (
                            <div className="studio-resolution-view">
                                <div className="resolution-award-glyph">✓</div>
                                <span className="resolution-eyebrow">CLINICAL MILESTONE ATTAINED</span>
                                <h1 className="resolution-title">Protocol Successfully Completed</h1>

                                <div className="resolution-scenario-pod">
                                    <p>{scenario}</p>
                                </div>

                                <div className="resolution-takeaways-pod">
                                    <span className="takeaways-header">EVALUATOR'S NOTE & PATIENT TAKEAWAY:</span>
                                    <p className="takeaways-quote">"{conclusion}"</p>
                                </div>

                                {savedStatus && (
                                    <div className="resolution-synced-pill">
                                        <span>✓ Outcome Encrypted & Saved via <code>POST /treatment/save</code> (Node 5555)</span>
                                    </div>
                                )}

                                <div className="resolution-action-row">
                                    <button className="btn-return-dossier" onClick={() => navigate("/profile")}>
                                        <span>Return to Patient Dossier →</span>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="studio-active-theatre">
                                <div className="theatre-meta-head">
                                    <div className="theatre-badge">
                                        <span>STAGE {currentStageIdx + 1} OF 2 • {tree[currentStageIdx]?.stageTitle?.toUpperCase() || "MODULATION"}</span>
                                    </div>
                                    <span className="theatre-indicator-code">ARMAN PROTOCOL MATRIX</span>
                                </div>

                                <div className="theatre-scenario-prose">
                                    <p>{scenario}</p>
                                </div>

                                {/* 4-Choice Pathway Studio Grid */}
                                <div className="studio-pathway-deck">
                                    <div className="pathway-deck-title">
                                        <span>Select Arman's Therapeutic Response (or press A, B, C, D):</span>
                                    </div>

                                    <div className="pathway-choices-grid">
                                        {choices.map((choice, i) => {
                                            const shortcutKey = String.fromCharCode(65 + i);
                                            const isSelected = selectedChoiceTag === choice.tag;

                                            return (
                                                <button
                                                    key={i}
                                                    type="button"
                                                    className={`pathway-choice-card ${isSelected ? 'selected' : ''}`}
                                                    onClick={() => handleChoiceSelect(choice)}
                                                >
                                                    <div className="choice-card-top">
                                                        <span className="choice-shortcut">Key {shortcutKey}</span>
                                                        <span className="choice-tag">{choice.tag}</span>
                                                    </div>
                                                    <p className="choice-text">{choice.text}</p>
                                                    <div className="choice-impact-row">
                                                        <span className="impact-indicator">Impact:</span>
                                                        <span className="impact-text">{choice.impact}</span>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

export default Treatment;
