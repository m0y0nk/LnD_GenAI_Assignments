# AI Career Research Assistant

Backend service built with Node.js, Express, LangChain (`createAgent`), Google Gemini (`@langchain/google`), and Tavily Search (`@langchain/tavily`) that researches current job market requirements, compares them with a student's skills, and builds an actionable learning roadmap.

## Features

- Uses a LangChain `createAgent()` agent equipped with `TavilySearch` to research recent job requirements for a given role and location.
- Compares retrieved market expectations against the student's `currentSkills` and `experienceLevel`.
- Produces a structured `response` string covering:
  - Current market requirements from search
  - Existing strengths
  - Prioritized skill gaps
  - A 4-week learning roadmap (or adapted to optional `weeksAvailable`)
  - Portfolio project recommendations
  - Relevant source URLs actually retrieved through search
- Validates request payloads with Zod (`HTTP 400` on invalid or missing fields; empty `currentSkills` array `[]` is allowed for beginners).
- Extracts only the final agent response text (hiding intermediate tool calls and tool messages from clients) and logs executed tool names in server logs.
- Handles upstream AI/search errors and empty responses with `HTTP 502`.

## Tech Stack

- **Runtime:** Node.js (ES Modules)
- **Web Framework:** Express 5
- **Agent & LLM:** `langchain`, `@langchain/google`, `@langchain/core`
- **Web Search Tool:** `@langchain/tavily`
- **Validation:** `zod`
- **Configuration:** `dotenv`

## Project Structure

```text
03-career-research/
├── server.js
├── package.json
├── .env.example
├── .gitignore
└── src/
    ├── app.js
    ├── agents/
    │   └── career.agent.js
    ├── config/
    │   ├── llm.js
    │   └── tavily.js
    ├── controllers/
    │   └── career.controller.js
    ├── prompts/
    │   └── career.prompt.js
    ├── routers/
    │   └── career.routes.js
    ├── schemas/
    │   └── career.schema.js
    └── services/
        └── career.service.js
```

## Setup

1. Navigate to the project directory and install dependencies:

   ```bash
   cd 03-career-research
   npm install
   ```

2. Create a `.env` file from `.env.example` and add your keys:

   ```bash
   cp .env.example .env
   ```

   Environment variables:
   - `GEMINI_API_KEY`: Your Google Gemini API key.
   - `GEMINI_MODEL`: Gemini model identifier (for example, `gemini-2.5-flash`).
   - `TAVILY_API_KEY`: Your Tavily API key.
   - `PORT`: Port for the Express server (defaults to `3000`).

## Running the Server

Start the server:

```bash
npm start
```

Or run with auto-reload in development:

```bash
npm run dev
```

The server listens on `http://localhost:3000` (or the configured `PORT`).

## API Documentation

### Health Check

`GET /health`

**Response (`200 OK`):**

```json
{
  "message": "Career Research app is healthy!"
}
```

### Analyze Career Profile

`POST /career/analyze`

**Headers:**

```text
Content-Type: application/json
```

**Request Body:**

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `targetRole` | `string` | Yes | Target job role (non-empty) |
| `currentSkills` | `string[]` | Yes | Array of non-empty skill strings (`[]` allowed for beginners) |
| `experienceLevel` | `string` | Yes | Student's experience level (non-empty) |
| `location` | `string` | Yes | Target job market location (non-empty) |
| `weeksAvailable` | `number` | No | Optional integer (`1–52`) to adapt roadmap duration |

**Example Request:**

```json
{
  "targetRole": "Backend Developer",
  "currentSkills": ["JavaScript", "Node.js", "Express", "MongoDB"],
  "experienceLevel": "Fresher",
  "location": "India"
}
```

**Success Response (`200 OK`):**

```json
{
  "response": "..."
}
```

**Error Responses:**

- `400 Bad Request` — Missing body, missing/blank required fields, or invalid `currentSkills` / `weeksAvailable`:

  ```json
  {
    "error": [
      {
        "code": "too_small",
        "minimum": 1,
        "origin": "string",
        "path": ["targetRole"],
        "message": "targetRole is required"
      }
    ]
  }
  ```

- `502 Bad Gateway` — Upstream Gemini/Tavily failure or empty agent response:

  ```json
  {
    "error": "AI Server error."
  }
  ```

## Example `curl` Requests

1. **Backend Developer (India, Node.js skills):**

   ```bash
   curl -X POST http://localhost:3000/career/analyze \
     -H "Content-Type: application/json" \
     -d '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'
   ```

2. **Frontend Developer (React skills):**

   ```bash
   curl -X POST http://localhost:3000/career/analyze \
     -H "Content-Type: application/json" \
     -d '{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"India"}'
   ```

3. **AI Engineer (beginner, empty skills array):**

   ```bash
   curl -X POST http://localhost:3000/career/analyze \
     -H "Content-Type: application/json" \
     -d '{"targetRole":"AI Engineer","currentSkills":[],"experienceLevel":"Beginner","location":"United States"}'
   ```

4. **Different target location & custom `weeksAvailable` (Bonus):**

   ```bash
   curl -X POST http://localhost:3000/career/analyze \
     -H "Content-Type: application/json" \
     -d '{"targetRole":"Full Stack Developer","currentSkills":["TypeScript","React"],"experienceLevel":"Junior","location":"Germany","weeksAvailable":6}'
   ```

5. **Validation error — missing `targetRole` (`400 Bad Request`):**

   ```bash
   curl -X POST http://localhost:3000/career/analyze \
     -H "Content-Type: application/json" \
     -d '{"currentSkills":["Python"],"experienceLevel":"Fresher","location":"India"}'
   ```
