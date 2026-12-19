import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import apiClient from '../services/apiClient';
import './MainPage.css';

const PROTOCOL_DOMAINS = [
    {
        id: 'anxiety',
        title: 'Anxiety Regulation',
        code: 'PROTO-AR7',
        color: 'azure',
        metric: '72% Attenuation',
        desc: 'Somatic parasympathetic activation targeting acute anticipatory worry and autonomic hyperarousal.',
        practices: ['5-4-3-2-1 Sensory Grounding', 'Extended Exhalation Cycles', 'Cognitive Distancing']
    },
    {
        id: 'stress',
        title: 'Somatic Stress Grounding',
        code: 'PROTO-SG3',
        color: 'terracotta',
        metric: '68% Stress Reduction',
        desc: 'Systematic boundary restructuring and physiological micro-recovery cycles against cognitive fatigue.',
        practices: ['Eisenhower Cognitive Triage', 'Jaw & Shoulder Somatic Release', 'Deliberate Rest Intervals']
    },
    {
        id: 'affect',
        title: 'Affect Restructuring',
        code: 'PROTO-AF9',
        color: 'emerald',
        metric: '81% Mood Stabilization',
        desc: 'Behavioral activation loops counteracting depressive inertia and anhedonic withdrawal.',
        practices: ['Micro-Activation 5-Min Rule', 'Compassionate Self-Inquiry', 'Natural Daylight Exposure']
    }
];

const GLOBAL_NODES = [
    { city: 'Geneva Node (HQ)', status: 'Optimal', latency: '11ms', load: '34%' },
    { city: 'Tokyo Node (Asia)', status: 'Optimal', latency: '24ms', load: '48%' },
    { city: 'Nairobi Node (Africa)', status: 'Optimal', latency: '19ms', load: '29%' },
    { city: 'Santiago Node (Americas)', status: 'Optimal', latency: '31ms', load: '41%' }
];

function MainPage() {
    const { user, logout, theme, toggleTheme } = useAuth();
    const navigate = useNavigate();
    const [activeDomain, setActiveDomain] = useState(PROTOCOL_DOMAINS[0]);
    const [activeNodeIndex, setActiveNodeIndex] = useState(0);

    const handleStartTest = async () => {
        if (user && user.id) {
            try {
                const assessments = await apiClient.getAssessments(user.id);
                if (assessments && assessments.length > 0) {
                    navigate('/profile');
                    return;
                }
            } catch (err) {
                console.warn("Telemetry inspect warning:", err.message);
            }
        }
        navigate('/test');
    };

    return (
        <div className={`hub-wrapper ${theme}`}>
            {/* Header */}
            <header className="hub-header">
                <div className="header-brand" onClick={() => navigate("/")}>
                    <div className="brand-orb">
                        <span className="orb-core"></span>
                    </div>
                    <div className="brand-text">
                        <span className="brand-title">NeuroLoom</span>
                        <span className="brand-tag">UNESCO Mental Health Grid</span>
                    </div>
                </div>

                <nav className="header-nav">
                    <a href="#hub-overview" className="nav-item">Hub Overview</a>
                    <a href="#clinical-domains" className="nav-item">Clinical Protocols</a>
                    <a href="#global-nodes" className="nav-item">Grid Telemetry</a>
                    <a href="#narrative-pathways" className="nav-item">Story Studio</a>

                    {user ? (
                        <div className="auth-action-cluster">
                            <button className="hub-btn-glass" onClick={() => navigate('/profile')}>
                                <span className="user-dot"></span>
                                <span>Patient Dossier</span>
                            </button>
                            <button className="hub-btn-ghost" onClick={() => logout(() => navigate('/signin'))}>Sign Out</button>
                        </div>
                    ) : (
                        <div className="auth-action-cluster">
                            <button className="hub-btn-ghost" onClick={() => navigate('/signin')}>
                                Node Access
                            </button>
                            <button className="hub-btn-azure" onClick={() => navigate('/signup')}>
                                Enroll Citizen ID
                            </button>
                        </div>
                    )}

                    <button 
                        className="theme-orb-switch" 
                        onClick={toggleTheme}
                        aria-label="Toggle Circadian Theme"
                    >
                        {theme === 'light' ? '☀' : '☾'}
                    </button>
                </nav>
            </header>

            {/* Interactive Hero Hub */}
            <section className="hub-hero" id="hub-overview">
                <div className="hero-mesh-background"></div>
                
                <div className="hero-grid-layout">
                    <div className="hero-narrative">
                        <div className="telemetry-badge-live">
                            <span className="live-beacon"></span>
                            <span>GLOBAL COGNITIVE GRID • ONLINE (NODE 5555)</span>
                        </div>

                        <h1 className="hero-main-title">
                            Architecting Universal <br />
                            <span className="gradient-highlight">Cognitive Well-being</span>
                        </h1>

                        <p className="hero-description">
                            NeuroLoom unites institutional clinical methodologies with trauma-informed narrative AI.
                            Access instant biometric-aligned evaluation, visualize multi-dimensional resilience metrics,
                            and build lasting emotional regulation through interactive story simulations.
                        </p>

                        <div className="hero-cta-cluster">
                            <button className="btn-terracotta-hub" onClick={handleStartTest}>
                                <span>Initialize Diagnostic Survey</span>
                                <span className="cta-arrow">→</span>
                            </button>
                            <a href="#clinical-domains" className="btn-secondary-hub">
                                <span>Explore Protocol Matrix</span>
                            </a>
                        </div>

                        <div className="hero-stat-strip">
                            <div className="stat-pod">
                                <span className="stat-val">15</span>
                                <span className="stat-desc">Likert Assessment Battery</span>
                            </div>
                            <div className="stat-separator"></div>
                            <div className="stat-pod">
                                <span className="stat-val">3</span>
                                <span className="stat-desc">Clinical Index Domains</span>
                            </div>
                            <div className="stat-separator"></div>
                            <div className="stat-pod">
                                <span className="stat-val">100%</span>
                                <span className="stat-desc">Local Telemetry Encryption</span>
                            </div>
                        </div>
                    </div>

                    {/* Interactive Telemetry Orb & Visualizer */}
                    <div className="hero-interactive-stage">
                        <div className="visualizer-pod-glass">
                            <div className="pod-header">
                                <div className="pod-title-group">
                                    <span className="pod-badge">NEURO-RESONANCE MONITOR</span>
                                    <span className="pod-id">SESSION #5555-ALPHA</span>
                                </div>
                                <span className="ping-pill">12ms Latency</span>
                            </div>

                            <div className="pod-orb-visual">
                                <div className="orb-ring ring-1"></div>
                                <div className="orb-ring ring-2"></div>
                                <div className="orb-ring ring-3"></div>
                                <div className="orb-center">
                                    <div className="orb-wave"></div>
                                    <span className="orb-symbol">🧠</span>
                                </div>
                            </div>

                            <div className="pod-stream-feed">
                                <div className="stream-bar">
                                    <div className="stream-meta">
                                        <span>Parasympathetic Stability</span>
                                        <span className="val-azure">76%</span>
                                    </div>
                                    <div className="stream-track">
                                        <div className="stream-fill fill-azure" style={{ width: '76%' }}></div>
                                    </div>
                                </div>
                                <div className="stream-bar">
                                    <div className="stream-meta">
                                        <span>Cognitive Grounding Index</span>
                                        <span className="val-terracotta">64%</span>
                                    </div>
                                    <div className="stream-track">
                                        <div className="stream-fill fill-terracotta" style={{ width: '64%' }}></div>
                                    </div>
                                </div>
                                <div className="stream-bar">
                                    <div className="stream-meta">
                                        <span>Affective Equilibrium</span>
                                        <span className="val-emerald">82%</span>
                                    </div>
                                    <div className="stream-track">
                                        <div className="stream-fill fill-emerald" style={{ width: '82%' }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Interactive Clinical Domain Switcher */}
            <section className="domains-section" id="clinical-domains">
                <div className="section-head-wrap">
                    <span className="section-badge-code">EVIDENCE-BASED TAXONOMY</span>
                    <h2>Clinical Intervention Protocols</h2>
                    <p>Designed in accordance with international psychological safety and trauma-informed care standards.</p>
                </div>

                <div className="domain-switcher-layout">
                    <div className="domain-tabs-column">
                        {PROTOCOL_DOMAINS.map((domain) => {
                            const isSelected = activeDomain.id === domain.id;
                            return (
                                <button
                                    key={domain.id}
                                    className={`domain-tab-card ${isSelected ? 'active' : ''}`}
                                    onClick={() => setActiveDomain(domain)}
                                >
                                    <div className="tab-card-top">
                                        <span className="tab-code">{domain.code}</span>
                                        <span className="tab-metric">{domain.metric}</span>
                                    </div>
                                    <h3>{domain.title}</h3>
                                </button>
                            );
                        })}
                    </div>

                    <div className="domain-display-showcase">
                        <div className="showcase-card-glass">
                            <div className="showcase-header">
                                <span className="showcase-tag">{activeDomain.code} ACTIVE PROTOCOL</span>
                                <h3>{activeDomain.title}</h3>
                            </div>
                            <p className="showcase-desc">{activeDomain.desc}</p>

                            <div className="practices-box">
                                <span className="practices-title">Recommended Core Interventions:</span>
                                <ul className="practices-list">
                                    {activeDomain.practices.map((practice, idx) => (
                                        <li key={idx}>
                                            <span className="bullet-glow">✦</span>
                                            <span>{practice}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <button className="btn-azure-showcase" onClick={handleStartTest}>
                                <span>Assess Your {activeDomain.title} Baseline →</span>
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Global Telemetry Nodes Interactive Showcase */}
            <section className="nodes-section" id="global-nodes">
                <div className="section-head-wrap">
                    <span className="section-badge-code">INFRASTRUCTURE NETWORK</span>
                    <h2>UNESCO Sovereign Grid Nodes</h2>
                    <p>Decentralized computational nodes safeguarding patient privacy with localized data storage.</p>
                </div>

                <div className="nodes-grid">
                    {GLOBAL_NODES.map((node, i) => (
                        <div 
                            key={i} 
                            className={`node-pod-glass ${activeNodeIndex === i ? 'selected-node' : ''}`}
                            onClick={() => setActiveNodeIndex(i)}
                        >
                            <div className="node-status-row">
                                <span className="node-indicator"></span>
                                <span className="node-health">{node.status}</span>
                                <span className="node-latency">{node.latency}</span>
                            </div>
                            <h4>{node.city}</h4>
                            <div className="node-util-row">
                                <span>Telemetry Capacity</span>
                                <span className="util-metric">{node.load}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Interactive Narrative Story Studio Preview */}
            <section className="story-studio-section" id="narrative-pathways">
                <div className="section-head-wrap">
                    <span className="section-badge-code">NARRATIVE COGNITIVE THERAPY</span>
                    <h2>Interactive Story Simulation Studio</h2>
                    <p>Step into scenario-driven branching simulations to practice adaptive decision-making alongside Arman.</p>
                </div>

                <div className="pathway-cards-row">
                    <div className="pathway-studio-card">
                        <div className="studio-card-media forest-gradient">
                            <span className="studio-tag">ANXIETY MITIGATION</span>
                            <div className="studio-glyph">🌲</div>
                        </div>
                        <div className="studio-card-body">
                            <h3>Journey Through the Forest</h3>
                            <p>Anchor runaway anticipatory panic through sensory orientation and tactical diaphragm breathing.</p>
                            <button className="studio-card-cta" onClick={handleStartTest}>
                                Launch Simulation →
                            </button>
                        </div>
                    </div>

                    <div className="pathway-studio-card">
                        <div className="studio-card-media ocean-gradient">
                            <span className="studio-tag">AFFECT REGULATION</span>
                            <div className="studio-glyph">🌊</div>
                        </div>
                        <div className="studio-card-body">
                            <h3>Ocean of Affect</h3>
                            <p>Navigate turbulent emotional waves through cognitive defusion and compassionate self-dialogue.</p>
                            <button className="studio-card-cta" onClick={handleStartTest}>
                                Launch Simulation →
                            </button>
                        </div>
                    </div>

                    <div className="pathway-studio-card">
                        <div className="studio-card-media mountain-gradient">
                            <span className="studio-tag">STRESS RESILIENCE</span>
                            <div className="studio-glyph">🏔️</div>
                        </div>
                        <div className="studio-card-body">
                            <h3>Mountain of Mindfulness</h3>
                            <p>Overcome task paralysis and deadline overwhelm using systematic pacing and somatic grounding.</p>
                            <button className="studio-card-cta" onClick={handleStartTest}>
                                Launch Simulation →
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Global Footer */}
            <footer className="hub-footer">
                <div className="footer-inner">
                    <div className="footer-brand-lockup">
                        <div className="brand-orb-sm"></div>
                        <span className="brand-name-footer">NeuroLoom</span>
                        <span className="footer-sub-text">• UNESCO Mental Health Grid</span>
                    </div>
                    <div className="footer-meta-right">
                        <span>UN Sustainable Development Goal 3: Good Health & Well-being</span>
                        <span className="meta-sep">/</span>
                        <span>Node 5555 Secure</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default MainPage;
