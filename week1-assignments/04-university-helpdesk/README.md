# AI University Helpdesk Agent

Backend service built with Node.js, Express, LangChain (`createAgent`), Google Gemini (`@langchain/google`), and a custom Zod-validated lookup tool (`get_university_information`) that answers student questions strictly from internal university policy records.

## Features

- Uses a custom LangChain tool (`get_university_information`) backed by `src/data/university.data.js` (no Tavily / external search).
- Normalizes topic lookups (case-insensitive and trimmed) and returns `"not-found"` when a topic is unavailable.
- Logs every tool execution and argument in the terminal (`[Tool: get_university_information] ...`).
- Supports natural-language paraphrases and multi-topic questions (e.g., exams + fees).
- Prevents policy fabrication (e.g., unavailable hostel Wi-Fi password, no guaranteed scholarships, no invented attendance penalties).
- Validates request payloads with Zod (`HTTP 400` on missing/blank `prompt`) and returns `HTTP 502` on upstream AI failures or empty answers.
- Extracts only the final AI response text (`{ "response": "..." }`), without exposing intermediate tool calls or tool messages to clients.

## Tech Stack

- **Runtime:** Node.js (ES Modules)
- **Web Framework:** Express 5
- **Agent & LLM:** `langchain`, `@langchain/google`
- **Validation:** `zod`
- **Configuration:** `dotenv`

## Project Structure

```text
04-university-helpdesk/
├── server.js
├── package.json
├── .env.example
├── .gitignore
└── src/
    ├── app.js
    ├── agents/
    │   └── helpdesk.agent.js
    ├── config/
    │   └── llm.js
    ├── controllers/
    │   └── helpdesk.controller.js
    ├── data/
    │   └── university.data.js
    ├── prompts/
    │   └── helpdesk.prompt.js
    ├── routes/
    │   └── helpdesk.routes.js
    ├── schemas/
    │   └── helpdesk.schema.js
    ├── services/
    │   └── helpdesk.service.js
    └── tools/
        └── university.tool.js
```

## Setup

1. Navigate to the project directory and install dependencies:

   ```bash
   cd 04-university-helpdesk
   npm install
   ```

2. Create a `.env` file from `.env.example` and add your Gemini credentials:

   ```bash
   cp .env.example .env
   ```

   Environment variables:
   - `GEMINI_API_KEY`: Your Google Gemini API key.
   - `GEMINI_MODEL`: Gemini model identifier (for example, `gemini-2.5-flash`).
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
  "message": "ok"
}
```

### Ask the Helpdesk Agent

`POST /helpdesk/chat`

**Headers:**

```text
Content-Type: application/json
```

**Request Body:**

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | `string` | Yes | Student's question (non-empty) |

**Example Request:**

```json
{
  "prompt": "What happens if my attendance is 70%?"
}
```

**Success Response (`200 OK`):**

```json
{
  "response": "The university requires at least 75% attendance. Your attendance of 70% is below the required threshold. Please contact academic administration for further guidance."
}
```

**Error Responses:**

- `400 Bad Request` — Missing body or empty/non-string `prompt`:

  ```json
  {
    "error": "Invalid input: non-empty prompt string is required."
  }
  ```

- `502 Bad Gateway` — Upstream AI failure or empty agent response:

  ```json
  {
    "error": "AI Server error."
  }
  ```

## Example `curl` Requests

1. **Library hours paraphrase:**

   ```bash
   curl -X POST http://localhost:3000/helpdesk/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"Can I enter the library at 9 PM?"}'
   ```

2. **Fee payment deadline:**

   ```bash
   curl -X POST http://localhost:3000/helpdesk/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"When must I pay fees?"}'
   ```

3. **Attendance threshold:**

   ```bash
   curl -X POST http://localhost:3000/helpdesk/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"Is 70% attendance enough?"}'
   ```

4. **Multi-topic query (exams and fees):**

   ```bash
   curl -X POST http://localhost:3000/helpdesk/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"When are exams and fees due?"}'
   ```

5. **Unavailable topic:**

   ```bash
   curl -X POST http://localhost:3000/helpdesk/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"What is the hostel Wi-Fi password?"}'
   ```

6. **Scholarship eligibility (not guaranteed):**

   ```bash
   curl -X POST http://localhost:3000/helpdesk/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"Am I guaranteed a scholarship with 9.2 CGPA?"}'
   ```

7. **Validation error (`400 Bad Request`):**

   ```bash
   curl -X POST http://localhost:3000/helpdesk/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"   "}'
   ```
