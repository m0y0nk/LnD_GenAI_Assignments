# AI Shopping Advisor and Market Comparison Agent

Backend service built with Node.js, Express, LangChain (`createAgent`), Google Gemini (`@langchain/google`), Tavily Search (`@langchain/tavily`), and deterministic internal catalogue tools (`search_product`, `filter_products`, `check_stock`, plus bonus `calculate_bundle_cost`).

## Features

- **Internal Catalogue Tools** (`src/tools/shopping.tools.js`, `src/services/catalogueService.js`):
  - `search_product`: Looks up store product price, RAM, category, and stock by name.
  - `filter_products`: Filters by `category`, optional inclusive `maxPrice` (INR), and optional `minRamGB` (safely excluding items without a RAM field). Includes stock metadata so out-of-stock products are disclosed rather than recommended as immediately purchasable.
  - `check_stock`: Reports stock count and `in_stock` / `out_of_stock` status.
  - `calculate_bundle_cost` (bonus): Computes combined INR cost, stock sufficiency, and budget fit for multiple selected products.
- **External Market Research**: Integrates `TavilySearch` for online price/spec comparisons while keeping store prices distinct from external findings, including retrieved source URLs, and disclosing configuration uncertainty when model variants are unspecified.
- **Express API**: `POST /shopping/chat` validates `{ prompt }` with Zod (`400` on invalid input), logs tool calls on the server, and returns `{ response }` (`502` on upstream failure).

## Setup

1. Install dependencies:

   ```bash
   cd week1-assignments/06-shopping-advisor
   npm install
   ```

2. Configure `.env` from `.env.example` with `GEMINI_API_KEY` and `TAVILY_API_KEY`.

3. Run unit tests:

   ```bash
   npm test
   ```

4. Start the server:

   ```bash
   npm start
   ```

## Example `curl` Requests

```bash
curl -X POST http://localhost:3000/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Price of MacBook Air?"}'

curl -X POST http://localhost:3000/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"}'

curl -X POST http://localhost:3000/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Is Dell Inspiron available?"}'

curl -X POST http://localhost:3000/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Compare ASUS Vivobook with online prices"}'

curl -X POST http://localhost:3000/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Laptop and accessories within INR 60,000"}'

curl -X POST http://localhost:3000/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What is an operating system?"}'
```
