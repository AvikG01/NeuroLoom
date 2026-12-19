# NeuroLoom: UNESCO Mental Health Grid
## Frontend Presentation Tier Workflow Specification

This document provides a detailed breakdown of the modernized frontend architecture, state management, component tree, color psychology system, and clinical user interaction workflows for **NeuroLoom: UNESCO Mental Health Grid** (formerly PixelTherapy).

---

## 1. Technology Stack & Design System

- **Framework:** React 19 (SPA)
- **Bundler / Dev Server:** Vite 6
- **Routing:** React Router v7 (`BrowserRouter`, `Routes`, `Route`)
- **API Facade:** Centralized `apiClient.js` service layer communicating with Node/Express on Port `5555`
- **Design Tokens & Color Psychology:**
  - **Tranquil Azure (`#0284C7`, `#0EA5E9`, `#E0F2FE`):** Stimulates parasympathetic nervous system response and mental serenity.
  - **Grounding Terracotta (`#C2410C`, `#EA580C`, `#FFEDD5`):** Somatic stability, earth grounding, and human resilience.
  - **Pristine Clinical Clarity (`#FFFFFF`, `#F8FAFC`):** Sterilizing visual noise, ensuring high contrast and universal accessibility.
  - **Abyssal Grid Obsidian (`#0B0F19`, `#0F172A`):** Low-strain dark telemetry mode for evening therapy sessions.
- **Typography:**
  - Headers & Branding: `Plus Jakarta Sans`
  - Clinical Prose: `Inter`
  - Telemetry & Diagnostic Metrics: `JetBrains Mono`

---

## 2. Component Hierarchy & Route Protection Architecture

```mermaid
graph TD
    App["App.jsx (Root Router & AuthProvider)"]
    AuthProvider["contexts/AuthContext.jsx"]
    Guard["ProtectedRoute.jsx (Authentication Guard)"]
    
    App --> AuthProvider
    AuthProvider --> MainPage["MainPage.jsx (Public /)"]
    AuthProvider --> AuthForm["AuthForm.jsx (Public /signin, /signup)"]
    
    AuthProvider --> Guard
    Guard -->|Authenticated| Test["test.jsx (/test)"]
    Guard -->|Authenticated| Profile["profile.jsx (/profile)"]
    Guard -->|Authenticated| Treatment["Treatment.jsx (/treatment)"]
    Guard -.->|Unauthenticated Redirect| AuthForm
```

---

## 3. Security Architecture & State Management (`AuthContext`)

The `AuthContext` provides a hardened, zero-trust session layer for all client pages:

- **Defensive Session State (`user`):**
  - Read from `localStorage.getItem("user")` via a validation schema (`validateStoredUser`).
  - Guards against prototype pollution and corrupted JSON strings.
  - Ensures `id` and `username` are trimmed strings before populating React state.
  - Automatically purges corrupted local storage keys.
- **Route Protection Guard (`ProtectedRoute.jsx`):**
  - Wraps `/profile`, `/test`, and `/treatment`.
  - Instantly intercepts unauthenticated access attempts and redirects to `/signin`.
  - Preserves attempted destination in `location.state.from` for seamless post-authentication routing.
- **Unified Secure Logout (`logout`):**
  - Resets in-memory React state (`setUser(null)`).
  - Explicitly flushes `localStorage.removeItem("user")`.
  - Forces a clean redirect to `/signin`.
- **Circadian Theme Persistence (`theme`):**
  - Persisted in `localStorage.theme` (validated as `"light"` or `"dark"`).
  - Synchronously updates `document.documentElement.setAttribute('data-theme', theme)` and `.dark` class list.
  - Eliminates flash of unstyled theme (FOUT).
  - `logout()` clears React state and removes the key from `localStorage`.

- **`theme` State:**
  - Values: `"light"` or `"dark"`.
  - Persisted in `localStorage.theme`.
  - Applied dynamically to top-level container class names (e.g., `main-page light` or `main-page dark`).
  - `toggleTheme()` flips between light and dark modes.

---

## 4. End-to-End User Journey Workflow

```mermaid
flowchart TD
    Start([Visitor Enters Site]) --> Landing["MainPage (Landing)"]
    Landing --> CheckAuth{"Is User Authenticated?"}
    
    CheckAuth -- No --> AuthChoice{"Action Selected"}
    AuthChoice -- "Sign In / Sign Up" --> AuthView["AuthForm (/signin or /signup)"]
    AuthView --> SubmitCreds["Submit Credentials to Backend"]
    SubmitCreds -- Success --> SaveSession["Save User to AuthContext + LocalStorage"]
    SaveSession --> Landing
    
    CheckAuth -- Yes --> HasTest{"Has Existing Assessment?"}
    Landing -- "Click Take Mental Test" --> HasTest
    
    HasTest -- "Yes (Data Exists)" --> RedirectProfile["Redirect to /profile"]
    HasTest -- "No" --> StartTest["Navigate to /test"]
    
    StartTest --> AITest["Interactive Likert Assessment (OpenAI)"]
    AITest --> SubmitAssessment["Save Assessment to Backend (POST /assessment/:userId)"]
    SubmitAssessment --> RedirectProfile
    
    RedirectProfile --> ProfileView["Profile (/profile)"]
    ProfileView --> ProfileActions{"User Decision"}
    
    ProfileActions -- "View Saved Conclusion" --> ShowModal["Display Past Treatment Summary"]
    ProfileActions -- "Redo Test" --> DeleteData["Call DELETE /clearAllUserData/:userId"]
    DeleteData --> StartTest
    ProfileActions -- "Treat Illness" --> StartGame["Navigate to /treatment with Illness State"]
    
    StartGame --> TherapyGame["AI Scenario Therapy Game (OpenAI Arman Story)"]
    TherapyGame --> MakeChoices["User selects constructive/neutral actions"]
    MakeChoices --> FinalConclusion["Reach isFinal Scenario & Conclusion"]
    FinalConclusion --> SaveTreatment["Save to Backend (POST /treatment/save)"]
    SaveTreatment --> ReturnProfile["Return to Profile"]
```

---

## 5. Screen Breakdown & Workflows

### 5.1 Landing Page (`MainPage.jsx`)
- **Route:** `/`
- **Features:**
  - Interactive hero section with pixel graphics.
  - Top navigation bar showing Authentication controls (`Sign In`, `Sign Up`, `Profile`, `Logout`) and the `Theme Toggle` icon.
  - Quick action buttons: **"Take Your Mental Test"** and **"Start Test 📝"**.
  - Checks if user has already completed a test via `GET http://localhost:5555/assessment/${user.id}`. If tests exist, routes to `/profile`; otherwise, navigates to `/test`.

### 5.2 Authentication (`AuthForm.jsx`)
- **Routes:** `/signin`, `/signup`
- **Features:**
  - Shared component dynamically adapting based on `isSignUp` flag.
  - Sends credentials to:
    - `POST http://localhost:5555/signup`
    - `POST http://localhost:5555/login`
  - On 200/201 response, calls `login(response.data.user)` and redirects to the landing page or test.

### 5.3 Psychological Assessment (`test.jsx`)
- **Route:** `/test`
- **Workflow:**
  1. On mount, verifies whether user has existing assessment data. If yes, alerts the user and redirects to `/profile`.
  2. Prompts OpenAI API (`gpt-3.5-turbo`) using the system prompt: *"You are a psychological assessment assistant..."*
  3. Displays one Likert-scale question at a time (from 1 = Strongly Disagree to 5 = Strongly Agree with pixel emotion icons).
  4. Once `MAX_QUESTIONS` (15) is reached or the AI returns `"terminate": true`, results are aggregated.
  5. Sends assessment payload to backend via `POST http://localhost:5555/assessment/${user.id}` and transitions to profile.

### 5.4 Profile & Health Dashboard (`profile.jsx`)
- **Route:** `/profile`
- **Workflow:**
  1. Concurrently fetches assessments (`GET /assessment/:userId`) and treatments (`GET /treatment/:userId`).
  2. Maps diagnosed illnesses into severity rating bars (`ScaleBar` component).
  3. If a condition already has a treatment conclusion in the database:
     - Renders **"View Conclusion"** button (triggers alert/modal with saved treatment conclusion).
  4. If condition has not yet been treated:
     - Renders **"Treat [Condition]"** button (navigates to `/treatment` carrying `illnessData` state).
  5. Provides **"Redo Test"** button:
     - Invokes `DELETE http://localhost:5555/clearAllUserData/${user.id}`.
     - Wipes prior assessments and treatment conclusions.
     - Redirects back to `/test`.

### 5.5 Interactive AI Therapy Session (`Treatment.jsx`)
- **Route:** `/treatment`
- **State Input:** `location.state.illnessData` (contains illness name, severity %, and user ID).
- **Workflow:**
  1. Initializes interactive branching narrative featuring the character "Arman".
  2. Queries OpenAI API for a 4-choice scenario (Constructive, Negative, Neutral 1, Neutral 2).
  3. Each user decision is appended to conversational state and submitted back to OpenAI.
  4. Once story reaches completion (`isFinal === true`), displays the concluding recovery summary.
  5. Automatically posts the resolution to `POST http://localhost:5555/treatment/save` to persist user recovery records.
