# System Architecture & Integration Workflow

This document illustrates the end-to-end multi-tier communication flow, network topology, and sequence interactions between the client, backend, database, and third-party APIs.

---

## 1. System Topology & Port Mapping

```mermaid
graph LR
    UserClient["Web Browser (User)"]
    ViteServer["Vite Dev Server (:5173)"]
    ExpressServer["Express Backend (:5555)"]
    MongoDB[("MongoDB Daemon (:27017)")]
    OpenAI["OpenAI API (api.openai.com)"]

    UserClient -->|1. Loads SPA Assets| ViteServer
    UserClient -->|2. REST API Requests (CORS)| ExpressServer
    UserClient -->|3. LLM Completions (Direct HTTPS)| OpenAI
    ExpressServer -->|4. Mongoose ORM TCP| MongoDB
```

---

## 2. End-to-End Sequence Workflows

### 2.1 User Authentication Flow
```mermaid
sequenceDiagram
    autonumber
    actor User as User
    participant Browser as React Frontend (AuthForm)
    participant Server as Express Backend
    participant DB as MongoDB

    User->>Browser: Enters username & password
    Browser->>Server: POST /signup or POST /login
    Server->>DB: Query User.findOne({ username })
    DB-->>Server: User record (or null)
    
    alt /signup (New User)
        Server->>Server: bcrypt.hash(password, 10)
        Server->>DB: User.create({ username, password: hashedPassword })
        DB-->>Server: Saved user document
    else /login (Existing User)
        Server->>Server: bcrypt.compare(password, user.password)
    end
    
    Server-->>Browser: 200/201 { user: { id, username } }
    Browser->>Browser: AuthContext.login(user) -> Save to localStorage
    Browser->>User: Redirects to / or /profile
```

---

### 2.2 Mental Assessment Test & Evaluation Flow
```mermaid
sequenceDiagram
    autonumber
    actor User as User
    participant Browser as React Frontend (test.jsx)
    participant OpenAI as OpenAI Chat API
    participant Server as Express Backend
    participant DB as MongoDB

    User->>Browser: Clicks "Take Mental Test"
    Browser->>Server: GET /assessment/:userId
    Server->>DB: Assessment.find({ userId })
    DB-->>Server: Assessment list
    Server-->>Browser: Returns existing tests (if any)
    
    alt Existing Test Found
        Browser->>User: Shows notice & redirects to /profile
    else First Time Taking Test
        loop Question Sequence (up to 15 questions)
            Browser->>OpenAI: POST /chat/completions (System prompt + History)
            OpenAI-->>Browser: { "question": "...", "terminate": false }
            Browser->>User: Displays question & Likert scale (1-5)
            User->>Browser: Selects emotional rating
        end
        Browser->>OpenAI: Final request with all responses
        OpenAI-->>Browser: { "terminate": true, "results": [...] }
        Browser->>Server: POST /assessment/:userId { result: { responses, results } }
        Server->>DB: Assessment.create(...)
        DB-->>Server: Saved document
        Server-->>Browser: 201 Created
        Browser->>User: Redirects to /profile
    end
```

---

### 2.3 Interactive AI Therapy Game Session
```mermaid
sequenceDiagram
    autonumber
    actor User as User
    participant Browser as React Frontend (Treatment.jsx)
    participant OpenAI as OpenAI Chat API
    participant Server as Express Backend
    participant DB as MongoDB

    User->>Browser: Clicks "Treat Anxiety" in /profile
    Browser->>Browser: Loads /treatment with illnessData { illness: "Anxiety", value: 65 }
    
    Browser->>OpenAI: Request initial scenario for "Arman" with Anxiety (65%)
    OpenAI-->>Browser: { "scenario": "...", "choices": ["A", "B", "C", "D"], "isFinal": false }
    Browser->>User: Displays scenario and choice buttons
    
    loop Story Decision Points
        User->>Browser: Chooses an action option
        Browser->>OpenAI: Send user choice + conversation context
        OpenAI-->>Browser: Updated scenario and choices (or isFinal: true)
    end
    
    OpenAI-->>Browser: { "scenario": "...", "choices": [], "isFinal": true, "conclusion": "..." }
    Browser->>User: Displays final scenario & therapeutic conclusion
    Browser->>Server: POST /treatment/save { userId, illness, severity, conclusion }
    Server->>DB: Treatment.findOneAndUpdate({ userId, illness }, ...)
    DB-->>Server: Updated/created treatment document
    Server-->>Browser: 201 Created
    User->>Browser: Clicks "Go Back to Profile"
    Browser->>User: Profile now displays "View Conclusion" button
```

---

### 2.4 Cascade Reset (Redo Test) Flow
```mermaid
sequenceDiagram
    autonumber
    actor User as User
    participant Browser as React Frontend (profile.jsx)
    participant Server as Express Backend
    participant DB as MongoDB

    User->>Browser: Clicks "Redo Test"
    Browser->>Server: DELETE /clearAllUserData/:userId
    Server->>DB: Assessment.deleteMany({ userId })
    Server->>DB: Treatment.deleteMany({ userId })
    DB-->>Server: Documents deleted
    Server-->>Browser: 200 { message: "All user data cleared" }
    Browser->>Browser: Redirects to /test
    Browser->>User: Fresh mental assessment begins
```

---

## 3. Operations & Startup Procedures

### 3.1 Initial Setup
```bash
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../faceend
npm install
```

### 3.2 Database Migration & Seeding
```bash
cd backend
npm run migrate
```

### 3.3 Running Services in Development
- **Backend:**
  ```bash
  cd backend
  node index.js
  # Serves API at http://localhost:5555
  ```
- **Frontend:**
  ```bash
  cd faceend
  npm run dev -- --port 5173
  # Serves UI at http://localhost:5173
  ```
