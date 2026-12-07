# AI Smart Expense Assistant

Backend service built with Node.js, Express, LangChain (`createAgent`), Google Gemini (`@langchain/google`), and deterministic JavaScript calculation tools (`get_total_expenses`, `get_category_expenses`, `get_expense_breakdown`, `get_budget_status`, plus bonus `add_expense`) for answering natural-language budgeting questions in INR.

## Features

- Deterministic JavaScript calculations in `src/services/expenseCalculator.js` (no LLM-generated arithmetic).
- Four required custom LangChain tools with Zod schemas:
  - `get_total_expenses`: Total expenditure (`INR 13,500` on starter data).
  - `get_category_expenses`: Expenditure for a specific category or a consistent not-found result.
  - `get_expense_breakdown`: Amounts grouped by category, percentages, and highest-spending category.
  - `get_budget_status`: Monthly budget (`INR 20,000`), total spent, remaining balance (`INR 6,500`), and optional `proposedAmount` affordability check.
- Bonus `add_expense` tool with positive finite amount validation and application-level authorization (`authorizeExpenseWrite: true` in the request body). In-memory additions reset on server restart.
- Validates request payloads with Zod (`HTTP 400` on invalid input) and returns generic `HTTP 502` on upstream failures.
- Logs tool calls on the server while returning only `{ "response": "..." }` to clients.

## Setup

1. Install dependencies:

   ```bash
   cd week1-assignments/05-smart-expense-assistant
   npm install
   ```

2. Configure `.env` from `.env.example`:

   ```bash
   cp .env.example .env
   ```

3. Run unit tests:

   ```bash
   npm test
   ```

4. Start the server:

   ```bash
   npm start
   ```

## API

### `POST /expenses/chat`

**Request:**

```json
{
  "prompt": "Where am I spending the most money and how much budget is left?"
}
```

**Response (`200 OK`):**

```json
{
  "response": "Shopping is your highest spending category at INR 5,500. You have spent INR 13,500 of your INR 20,000 budget, leaving INR 6,500. Consider reducing discretionary shopping."
}
```

### Example `curl` Requests

```bash
curl -X POST http://localhost:3000/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"How much have I spent?"}'

curl -X POST http://localhost:3000/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"How much did I spend on food?"}'

curl -X POST http://localhost:3000/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Can I spend another INR 8,000?"}'

curl -X POST http://localhost:3000/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"How much did I spend on rent?"}'

# Bonus: authorized in-memory expense write (resets on server restart)
curl -X POST http://localhost:3000/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Add a food expense of INR 250","authorizeExpenseWrite":true}'
```
