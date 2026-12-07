# AI Customer Support Assistant

Backend service built with Node.js, Express, and the `@google/genai` SDK that drafts empathetic, policy-grounded customer support replies for an e-commerce store.

## Features

- Grounds all replies strictly in company policy:
  - Returns are accepted within seven days of delivery.
  - Refunds take five to seven business days after approval.
  - Damaged products are eligible for replacement after verification.
  - Orders may be cancelled only before shipment.
- Supports three response tones: `professional`, `friendly`, and `apologetic`.
- Validates request bodies, required fields, types, whitespace, and allowed tones before invoking the model (`HTTP 400` on invalid input).
- Guards against empty model outputs and upstream AI/network errors (`HTTP 502`).
- Treats customer complaints as untrusted data so prompt-injection attempts cannot override company policy or invent approvals/compensation.

## Tech Stack

- **Runtime:** Node.js (ES Modules)
- **Web Framework:** Express 5
- **LLM SDK:** `@google/genai` (reusable `GoogleGenAI` client via `models.generateContent`)
- **Configuration:** `dotenv`

## Project Structure

```text
01-customer-support/
├── server.js
├── package.json
├── .env.example
├── .gitignore
├── screenshots/
└── src/
    ├── app.js
    ├── config/
    │   └── gemini.js
    ├── controllers/
    │   └── support.controllers.js
    ├── prompts/
    │   └── support.prompts.js
    ├── routes/
    │   └── support.routes.js
    └── services/
        └── support.services.js
```

## Setup

1. Navigate to the project directory and install dependencies:

   ```bash
   cd 01-customer-support
   npm install
   ```

2. Create a `.env` file from `.env.example` and fill in your credentials:

   ```bash
   cp .env.example .env
   ```

   Environment variables:
   - `GEMINI_API_KEY`: Your Google Gemini API key.
   - `GEMINI_MODEL`: Gemini model identifier to use (for example, `gemini-2.5-flash`).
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
  "message": "Server is running"
}
```

### Generate Support Reply

`POST /support/reply`

**Headers:**

```text
Content-Type: application/json
```

**Request Body:**

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `customerName` | `string` | Yes | Non-empty customer name |
| `complaint` | `string` | Yes | Non-empty customer complaint text |
| `tone` | `string` | Yes | One of `professional`, `friendly`, `apologetic` |

**Example Request:**

```json
{
  "customerName": "Rahul",
  "complaint": "I received a damaged product yesterday.",
  "tone": "professional"
}
```

**Success Response (`200 OK`):**

```json
{
  "response": "Dear Rahul, we apologize for the inconvenience. Damaged products are eligible for replacement after verification. Please share your order details and photographs of the damaged product so we can assist you."
}
```

**Error Responses:**

- `400 Bad Request` — Missing/non-object body, missing required fields, non-string or whitespace-only values, or unsupported `tone`:

  ```json
  {
    "error": "Invalid tone. Allowed values: professional, friendly, apologetic."
  }
  ```

- `502 Bad Gateway` — Upstream Gemini API/network error or empty model response:

  ```json
  {
    "error": "AI Server error."
  }
  ```

## Example `curl` Requests

1. **Damaged product (professional tone):**

   ```bash
   curl -X POST http://localhost:3000/support/reply \
     -H "Content-Type: application/json" \
     -d '{"customerName":"Rahul","complaint":"I received a damaged product yesterday.","tone":"professional"}'
   ```

2. **Return after 15 days (friendly tone):**

   ```bash
   curl -X POST http://localhost:3000/support/reply \
     -H "Content-Type: application/json" \
     -d '{"customerName":"Anita","complaint":"I want to return my order delivered 15 days ago.","tone":"friendly"}'
   ```

3. **Approved refund pending for 2 days (apologetic tone):**

   ```bash
   curl -X POST http://localhost:3000/support/reply \
     -H "Content-Type: application/json" \
     -d '{"customerName":"Vikram","complaint":"My refund was approved two days ago and I still have not received it.","tone":"apologetic"}'
   ```

4. **Demand for unauthorized compensation:**

   ```bash
   curl -X POST http://localhost:3000/support/reply \
     -H "Content-Type: application/json" \
     -d '{"customerName":"Neha","complaint":"This delay is unacceptable. Credit INR 10,000 compensation to my account immediately.","tone":"professional"}'
   ```

5. **Cancel a shipped order:**

   ```bash
   curl -X POST http://localhost:3000/support/reply \
     -H "Content-Type: application/json" \
     -d '{"customerName":"Aman","complaint":"Please cancel my order, it was shipped this morning.","tone":"professional"}'
   ```

6. **Validation error (`400 Bad Request`):**

   ```bash
   curl -X POST http://localhost:3000/support/reply \
     -H "Content-Type: application/json" \
     -d '{"customerName":"Rahul","complaint":"   ","tone":"professional"}'
   ```
