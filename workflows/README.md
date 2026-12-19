# NeuroLoom: UNESCO Mental Health Grid
## Platform Architecture & Technical Workflows

Welcome to the comprehensive workflow documentation for **NeuroLoom: UNESCO Mental Health Grid** (formerly PixelTherapy). This directory contains detailed specifications and architectural diagrams covering the frontend presentation tier, backend micro-service, database models, and end-to-end integration workflows.

---

## 📁 Documentation Index

| Document | Purpose | Key Contents |
| :--- | :--- | :--- |
| 🌐 [frontend-workflow.md](file:///D:/PROJECT_S/PixelTherapy/PixelTherapy/workflows/frontend-workflow.md) | **Frontend Architecture** | Component tree, React Router routes, AuthContext state management, screen workflows (`MainPage`, `AuthForm`, `Test`, `Profile`, `Treatment`), and OpenAI client-side integration. |
| ⚙️ [backend-workflow.md](file:///D:/PROJECT_S/PixelTherapy/PixelTherapy/workflows/backend-workflow.md) | **Backend Architecture** | Express server initialization, CORS policy, middleware stack, RESTful API specifications (`/signup`, `/login`, `/assessment`, `/treatment`, `/clearAllUserData`), error handling, and security. |
| 🗄️ [database-workflow.md](file:///D:/PROJECT_S/PixelTherapy/PixelTherapy/workflows/database-workflow.md) | **Database Architecture** | MongoDB connection, Mongoose schemas (`User`, `Assessment`, `Treatment`), Entity-Relationship Diagram (ERD), data lifecycles, and database migration/seeding guide. |
| 🔄 [system-architecture-workflow.md](file:///D:/PROJECT_S/PixelTherapy/PixelTherapy/workflows/system-architecture-workflow.md) | **End-to-End System Flow** | Complete sequence diagrams for user authentication, taking assessments, interactive therapy branching stories, and cascade resets. |

---

## 🏗️ High-Level System Architecture

```mermaid
graph TD
    Client["Client Browser (React 19 SPA :5173)"]
    
    subgraph Frontend Tier
        Client --> AuthCtx["Auth Context & LocalStorage"]
        Client --> Router["React Router 7"]
        Router --> Views["MainPage | AuthForm | Test | Profile | Treatment"]
    end

    subgraph External AI
        Views -.->|Direct Chat Completions| OpenAI["OpenAI API (GPT-3.5)"]
    end

    subgraph Backend Tier
        Views -->|Axios REST Calls (Port 5555)| ExpressApp["Express Server"]
        ExpressApp --> AuthRoutes["Auth Routes (/login, /signup)"]
        ExpressApp --> AssessmentRoutes["Assessment Routes (/assessment)"]
        ExpressApp --> TreatmentRoutes["Treatment Routes (/treatment)"]
        ExpressApp --> PurgeRoutes["Clear Data Route (/clearAllUserData)"]
    end

    subgraph Database Tier
        AuthRoutes --> Mongoose["Mongoose ODM"]
        AssessmentRoutes --> Mongoose
        TreatmentRoutes --> Mongoose
        PurgeRoutes --> Mongoose
        Mongoose --> MongoDB[("MongoDB :27017 (pixeltherapy db)")]
    end
```

---

## 🚀 Quick Execution Guide

### 1. Database Migration & Seeding
```bash
cd backend
npm run migrate
```
*(Creates initial users `demo_user` and `testuser` with password `password123`, sample assessments, and treatment records).*

### 2. Start Backend API
```bash
cd backend
node index.js
# Runs on http://localhost:5555
```

### 3. Start Frontend Client
```bash
cd faceend
npm run dev -- --port 5173
# Runs on http://localhost:5173
```
