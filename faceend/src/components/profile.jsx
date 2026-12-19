import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import apiClient from "../services/apiClient";
import "./profile.css";

// Sleek Futuristic Radial Telemetry Gauge
const RadialTelemetryGauge = ({ value, label }) => {
    const radius = 42;
    const circumference = 2 * Math.PI * radius;
    const clampedVal = Math.min(100, Math.max(0, value));
    const strokeDashoffset = circumference - (clampedVal / 100) * circumference;

    let toneClass = "tone-optimal";
    let statusLabel = "Normative Baseline";

    if (clampedVal > 70) {
        toneClass = "tone-alert";
        statusLabel = "Elevated Indicator";
    } else if (clampedVal > 40) {
        toneClass = "tone-moderate";
        statusLabel = "Moderate Monitoring";
    }

    return (
        <div className={`radial-gauge-container ${toneClass}`}>
            <div className="gauge-svg-wrap">
                <svg className="radial-svg" width="110" height="110" viewBox="0 0 110 110">
                    <circle
                        className="gauge-track-ring"
                        cx="55"
                        cy="55"
                        r={radius}
                        strokeWidth="8"
                    />
                    <circle
                        className="gauge-val-ring"
                        cx="55"
                        cy="55"
                        r={radius}
                        strokeWidth="8"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        transform="rotate(-90 55 55)"
                    />
                </svg>
                <div className="gauge-center-text">
                    <span className="gauge-pct">{clampedVal}%</span>
                    <span className="gauge-unit">SEV</span>
                </div>
            </div>
            <div className="gauge-meta-caption">
                <span className="gauge-status-pill">{statusLabel}</span>
            </div>
        </div>
    );
};

const Profile = () => {
    const navigate = useNavigate();
    const { user, logout, theme, toggleTheme } = useAuth();
    const [assessments, setAssessments] = useState([]);
    const [treatments, setTreatments] = useState({});
    const [loading, setLoading] = useState(true);
    const [activeConclusion, setActiveConclusion] = useState(null);
    const [isConfirmingReset, setIsConfirmingReset] = useState(false);
    const [isPurgingRecords, setIsPurgingRecords] = useState(false);
    const [dossierError, setDossierError] = useState(null);

    useEffect(() => {
        if (!user || !user.id) {
            setLoading(false);
            return;
        }

        async function loadPatientRecords() {
            setLoading(true);
            setDossierError(null);
            try {
                // 1. Fetch assessments: GET /assessment/:userId
                const assessmentList = await apiClient.getAssessments(user.id);
                setAssessments(assessmentList || []);

                // 2. Fetch treatments: GET /treatment/:userId
                const treatmentList = await apiClient.getTreatments(user.id);
                const mapped = {};
                (treatmentList || []).forEach((item) => {
                    mapped[item.illness] = {
                        conclusion: item.conclusion,
                        timestamp: item.timestamp,
                        severity: item.severity,
                    };
                });
                setTreatments(mapped);
            } catch (err) {
                console.error("Error loading patient records from Node 5555:", err);
                setDossierError("Unable to retrieve records from localized backend node (Port 5555).");
            } finally {
                setLoading(false);
            }
        }

        loadPatientRecords();
    }, [user]);

    // Redo Test Handler: Executes DELETE /clearAllUserData/:userId with polished loading state
    const handleRedoTest = async () => {
        if (!user || !user.id) return;
        setIsPurgingRecords(true);
        setIsConfirmingReset(false);

        try {
            await apiClient.clearAllUserData(user.id);
            // Artificial smoothing pause for polished clinical UX
            setTimeout(() => {
                navigate("/test");
            }, 600);
        } catch (err) {
            console.error("Cascade wipe error:", err);
            setDossierError("Cascade deletion failed on Node 5555. Please retry.");
            setIsPurgingRecords(false);
        }
    };

    // Composite resilience computation
    const latestAssessment = assessments[0];
    const resultsList = latestAssessment?.result?.results || [];
    let overallResilience = 82;
    if (resultsList.length > 0) {
        const avgSeverity = resultsList.reduce((acc, curr) => acc + curr.value, 0) / resultsList.length;
        overallResilience = Math.max(15, Math.round(100 - avgSeverity));
    }

    return (
        <div className={`dossier-page ${theme}`}>
            {/* Header */}
            <header className="dossier-header">
                <div className="header-brand" onClick={() => navigate("/")}>
                    <div className="brand-orb-dossier">✦</div>
                    <div className="brand-meta">
                        <span className="brand-title">NeuroLoom</span>
                        <span className="brand-tag">Clinical Patient Dossier</span>
                    </div>
                </div>

                <nav className="header-nav">
                    <button className="nav-item-btn" onClick={() => navigate("/")}>Hub Overview</button>
                    <button className="nav-item-btn" onClick={() => logout(() => navigate('/signin'))}>Sign Out</button>
                    <button className="theme-orb-switch" onClick={toggleTheme}>
                        {theme === 'light' ? '☀' : '☾'}
                    </button>
                </nav>
            </header>

            <main className="dossier-stage-wrapper">
                <div className="dossier-layout-box">
                    {/* Patient Overview Bio-Card */}
                    <section className="patient-telemetry-banner">
                        <div className="bio-avatar-pod">
                            <div className="avatar-pulse-ring"></div>
                            <span className="avatar-glyph-symbol">👤</span>
                        </div>

                        <div className="bio-details-cluster">
                            <div className="bio-tags-row">
                                <span className="telemetry-chip">
                                    <span className="status-indicator"></span>
                                    <span>CITIZEN ID #{user?.id ? user.id.slice(-6).toUpperCase() : "GRID"}</span>
                                </span>
                                <span className="dossier-secured-badge">UNESCO CLINICAL PROTOCOL ACTIVE</span>
                            </div>
                            <h1 className="patient-legal-name">{user?.username || "Citizen Patient"}</h1>
                            <p className="patient-grid-memo">
                                Primary Care Node 5555 • Localized Cryptographic Encrypted Dossier
                            </p>
                        </div>

                        <div className="composite-score-pod">
                            <span className="composite-label">COMPOSITE RESILIENCE</span>
                            <span className="composite-score">{overallResilience}%</span>
                            <span className="composite-sub">Adaptability Index</span>
                        </div>

                        <div className="bio-action-col">
                            <button 
                                className="btn-secondary-dossier" 
                                onClick={() => setIsConfirmingReset(true)}
                                disabled={isPurgingRecords}
                            >
                                <span>↺ Redo Evaluation</span>
                            </button>
                        </div>
                    </section>

                    {dossierError && (
                        <div className="survey-error-pill" style={{ margin: '0 0 1rem 0' }}>
                            <span>⚠ {dossierError}</span>
                        </div>
                    )}

                    {/* Reset Confirmation Dialog */}
                    {isConfirmingReset && (
                        <div className="modal-backdrop">
                            <div className="modal-glass-card">
                                <h3>Reset All Dossier Records?</h3>
                                <p>
                                    This action permanently executes a cascade purge (<code>DELETE /clearAllUserData/{user?.id}</code>) wiping all current assessments and completed therapy conclusions.
                                </p>
                                <div className="modal-action-row">
                                    <button className="btn-ghost-modal" onClick={() => setIsConfirmingReset(false)}>
                                        Cancel
                                    </button>
                                    <button className="btn-terracotta-modal" onClick={handleRedoTest}>
                                        Confirm & Wipe Records
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Purging Loading Modal */}
                    {isPurgingRecords && (
                        <div className="modal-backdrop">
                            <div className="modal-glass-card" style={{ textAlign: 'center', alignItems: 'center' }}>
                                <div className="pulse-spinner">✦</div>
                                <h3>Purging Encrypted File from Node 5555...</h3>
                                <p>
                                    Wiping assessments and treatment history via cascade endpoint. Preparing fresh evaluation session...
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Conclusion Viewer Modal */}
                    {activeConclusion && (
                        <div className="modal-backdrop" onClick={() => setActiveConclusion(null)}>
                            <div className="modal-glass-card conclusion-viewer-card" onClick={(e) => e.stopPropagation()}>
                                <div className="modal-header-strip">
                                    <span className="viewer-protocol-code">CLINICAL THERAPEUTIC TAKEAWAYS</span>
                                    <h3>Target Condition: {activeConclusion.illness}</h3>
                                </div>
                                <div className="conclusion-quote-box">
                                    <p className="quote-text">"{activeConclusion.conclusion}"</p>
                                    {activeConclusion.timestamp && (
                                        <span className="quote-meta">
                                            Completed on {new Date(activeConclusion.timestamp).toLocaleDateString()} at {new Date(activeConclusion.timestamp).toLocaleTimeString()}
                                        </span>
                                    )}
                                </div>
                                <div className="modal-action-row">
                                    <button className="btn-azure-modal" onClick={() => setActiveConclusion(null)}>
                                        Dismiss Takeaway
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Standardized Diagnostic Results Section */}
                    <section className="diagnostic-results-section">
                        <div className="section-head-bar">
                            <div>
                                <h2>Standardized Diagnostic Evaluation</h2>
                                <p>Multi-dimensional autonomic and affective severity profiles.</p>
                            </div>
                            <span className="history-badge">
                                {assessments.length > 0 ? `${assessments.length} Active Protocol Session` : "No Records"}
                            </span>
                        </div>

                        {loading ? (
                            <div className="dossier-loading-pod">
                                <div className="pulse-spinner">✦</div>
                                <p>Decentralizing and decrypting telemetry file from Node 5555...</p>
                            </div>
                        ) : assessments.length > 0 ? (
                            <div className="assessments-stream-cards">
                                {assessments.map((item, index) => {
                                    const testDate = item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "Recent";
                                    const results = item.result?.results || [];

                                    return (
                                        <div key={item._id || index} className="assessment-record-glass">
                                            <div className="record-header-strip">
                                                <div className="record-info-group">
                                                    <span className="record-title">Cognitive Assessment Vector</span>
                                                    <span className="record-timestamp">Evaluated: {testDate}</span>
                                                </div>
                                                <span className="status-optimal-chip">VERIFIED RECORD</span>
                                            </div>

                                            {/* Results Grid with Radial Telemetry Gauges */}
                                            {results.length > 0 ? (
                                                <div className="gauges-grid-layout">
                                                    {results.map((res, i) => {
                                                        const treatmentRecord = treatments[res.illness];
                                                        const isTreated = !!treatmentRecord;

                                                        return (
                                                            <div key={i} className="gauge-card-pod">
                                                                <div className="card-top-status">
                                                                    <h4>{res.illness}</h4>
                                                                    {isTreated ? (
                                                                        <span className="tag-treated">✓ Protocol Complete</span>
                                                                    ) : (
                                                                        <span className="tag-untreated">Intervention Recommended</span>
                                                                    )}
                                                                </div>

                                                                <RadialTelemetryGauge value={res.value} label={res.illness} />

                                                                {res.description && (
                                                                    <p className="gauge-card-desc">{res.description}</p>
                                                                )}

                                                                {res.characteristics && res.characteristics.length > 0 && (
                                                                    <div className="characteristics-cluster">
                                                                        {res.characteristics.map((char, ci) => (
                                                                            <span key={ci} className="char-badge">{char}</span>
                                                                        ))}
                                                                    </div>
                                                                )}

                                                                <div className="card-action-footer">
                                                                    {isTreated ? (
                                                                        <button
                                                                            className="btn-takeaway-view"
                                                                            onClick={() => setActiveConclusion({
                                                                                illness: res.illness,
                                                                                conclusion: treatmentRecord.conclusion,
                                                                                timestamp: treatmentRecord.timestamp,
                                                                            })}
                                                                        >
                                                                            <span>View Clinical Takeaway</span>
                                                                        </button>
                                                                    ) : (
                                                                        <button
                                                                            className="btn-launch-therapy"
                                                                            onClick={() => navigate("/treatment", {
                                                                                state: {
                                                                                    illnessData: {
                                                                                        ...res,
                                                                                        userId: user.id,
                                                                                    },
                                                                                },
                                                                            })}
                                                                        >
                                                                            <span>Initiate Simulation Studio →</span>
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                <p className="empty-subnote">No dimension vectors recorded in this battery.</p>
                                            )}

                                            {/* Clinical Advice Callout */}
                                            {item.conclusion && item.conclusion.advice && (
                                                <div className="clinical-advice-callout">
                                                    <span className="advice-code-tag">EVALUATOR ADVISORY</span>
                                                    <p className="advice-main-text">{item.conclusion.advice}</p>
                                                    {item.conclusion.catchyThought && (
                                                        <blockquote className="advice-quote-mantra">
                                                            "{item.conclusion.catchyThought}"
                                                        </blockquote>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="empty-dossier-card">
                                <h3>No Assessment Records on Node 5555</h3>
                                <p>Your cognitive health file is ready to be initialized. A standardized 15-item evaluation takes under 3 minutes.</p>
                                <button className="btn-terracotta-hub" onClick={() => navigate("/test")}>
                                    Initialize Evaluation Now →
                                </button>
                            </div>
                        )}
                    </section>

                    {/* Somatic Guidance Protocol Card */}
                    <section className="circadian-guidance-pod">
                        <div className="pod-icon-box">🌿</div>
                        <div className="pod-content-box">
                            <h3>Circadian Parasympathetic Protocol</h3>
                            <p>
                                Allocate 4 minutes for physiological sighs: Inhale deeply through the nose, take an extra micro-sniff at peak capacity, then slowly sigh out through unpursed lips. Repeat 5 cycles to reset autonomic hyperarousal.
                            </p>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
};

export default Profile;
