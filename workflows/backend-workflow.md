# Backend Workflow Specification

This document details the server architecture, middleware pipeline, RESTful API specifications, and operational workflows for the **PixelTherapy** backend service.

---

## 1. Backend Overview & Architecture

- **Runtime:** Node.js (v20+)
- **Server Framework:** Express.js 4.x
- **Database Driver:** Mongoose 8.x (ODM for MongoDB)
- **Security:** `bcrypt` (Salt rounds: 10)
- **Configuration:** `dotenv` managing runtime variables

---

## 2. Server Initialization Pipeline

```mermaid
sequenceDiagram
    autonumber
    participant Node as Node Process
    participant Dotenv as dotenv
    participant Express as Express App
    participant Mongo as MongoDB Server

    Node->>Dotenv: Load .env (PORT, MONGO_URI, JWT_SECRET)
    Node->>Express: Initialize express() & Middleware (express.json, cors)
    Node->>Mongo: mongoose.connect(MONGO_URI)
    alt Connection Succeeded
        Mongo-->>Node: Connection established
        Node->>Express: Register Routes (/signup, /login, /assessment, /treatment)
        Node->>Express: app.listen(PORT)
        Express-->>Node: Server running on port 5555
    else Connection Failed
        Mongo-->>Node: Error (ECONNREFUSED / Bad URI)
        Node-->>Node: Log error & process.exit(1)
    end
```

---

## 3. Middleware Stack

1. **`express.json()`**: Parses incoming JSON payloads with body limits.
2. **`cors()`**: Whitelists specific origins to secure Cross-Origin Resource Sharing:
   - `http://localhost:5173`
   - `http://localhost:5174`
   - `http://127.0.0.1:5173`
   - `http://127.0.0.1:5174`

---

## 4. RESTful API Routes Specification

### 4.1 Authentication Endpoints

#### `POST /signup`
- **Description:** Registers a new user account with a hashed password.
- **Request Body:**
  ```json
  {
    "username": "sampleuser",
    "password": "plainTextPassword"
  }
  ```
- **Process:**
  1. Checks if username exists: `User.findOne({ username })`.
  2. If found, returns `400 "User already exists"`.
  3. Hashes password using `bcrypt.hash(password, 10)`.
  4. Saves new user: `User.create({ username, password: hashedPassword })`.
- **Response (201 Created):**
  ```json
  {
    "user": {
      "id": "6af83a129bbe9e2c4b4ed25a",
      "username": "sampleuser"
    }
  }
  ```

#### `POST /login`
- **Description:** Authenticates user credentials.
- **Request Body:**
  ```json
  {
    "username": "sampleuser",
    "password": "plainTextPassword"
  }
  ```
- **Process:**
  1. Finds user by username.
  2. Compares hash with `bcrypt.compare(password, user.password)`.
  3. If invalid or not found, returns `400 "Invalid username or password"`.
- **Response (200 OK):**
  ```json
  {
    "user": {
      "id": "6af83a129bbe9e2c4b4ed25a",
      "username": "sampleuser"
    }
  }
  ```

---

### 4.2 Assessment Endpoints

#### `POST /assessment/:userId`
- **Description:** Persists psychological test results and answers for a specific user.
- **URL Parameter:** `userId` (MongoDB ObjectId as string)
- **Request Body:**
  ```json
  {
    "result": {
      "responses": { "q1": 4, "q2": 3 },
      "results": [
        {
          "illness": "Anxiety",
          "value": 65,
          "description": "Moderate anxiety symptoms",
          "characteristics": ["restlessness"]
        }
      ],
      "conversation": [],
      "finalTreatmentPlan": "Daily mindfulness...",
      "timestamp": "2026-11-14T10:30:00.000Z"
    },
    "conclusion": {
      "summary": "Baseline assessment completed.",
      "advice": "Practice progressive relaxation.",
      "feedback": "Good self-awareness.",
      "catchyThought": "One step at a time."
    }
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "assessment": { ...savedAssessmentDocument }
  }
  ```

#### `GET /assessment/:userId`
- **Description:** Fetches all historical assessments for a given user.
- **Response (200 OK):**
  ```json
  {
    "assessments": [ ...array of assessment documents ]
  }
  ```

#### `DELETE /assessment/:userId`
- **Description:** Deletes all assessments for a user (used when redoing tests).
- **Response (200 OK):**
  ```json
  {
    "message": "Assessments cleared"
  }
  ```

---

### 4.3 Treatment Endpoints

#### `POST /treatment/save`
- **Description:** Saves or updates the concluding outcome of an interactive therapy session.
- **Request Body:**
  ```json
  {
    "userId": "6af83a129bbe9e2c4b4ed25a",
    "illness": "Anxiety",
    "severity": 65,
    "conclusion": "Arman learned 5-4-3-2-1 grounding technique. Anxiety reduced."
  }
  ```
- **Process:**
  - Queries `Treatment.findOne({ userId, illness })`.
  - If existing: updates `conclusion`, `severity`, and `timestamp = new Date()`.
  - If not existing: creates a new `Treatment` document.
- **Response (201 Created):**
  ```json
  {
    "message": "Treatment saved successfully",
    "treatment": { ...treatmentDocument }
  }
  ```

#### `GET /treatment/:userId`
- **Description:** Retrieves all treatments recorded for a user.
- **Response (200 OK / 404):**
  ```json
  {
    "treatments": [ ...array of treatment documents ]
  }
  ```
  *(Returns 404 if no treatments exist for the user).*

---

### 4.4 Cascade Cleanup Endpoint

#### `DELETE /clearAllUserData/:userId`
- **Description:** Atomically purges all test assessments and treatment histories for a user so they can completely reset their journey.
- **Operations:**
  - `Assessment.deleteMany({ userId })`
  - `Treatment.deleteMany({ userId })`
- **Response (200 OK):**
  ```json
  {
    "message": "All user data cleared"
  }
  ```

---

## 5. Error Handling & Safety Protocols

- **Status Code Standard:**
  - `200` / `201`: Successful read, update, or creation.
  - `400`: Bad request (missing required fields or validation failure).
  - `404`: Requested resource not found.
  - `500`: Internal server error (wrapped with `console.error` for debugging).
- **Graceful Shutdown:** Ensures MongoDB connections are cleanly terminated upon receiving OS signals (`SIGINT`, `SIGTERM`).
