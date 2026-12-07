import { tool } from "langchain";
import {
  addExpenseRecord,
  calculateBudgetStatus,
  calculateCategoryExpenses,
  calculateExpenseBreakdown,
  calculateTotalExpenses
} from "../services/expenseCalculator.js";
import {
  addExpenseSchema,
  emptyToolInputSchema,
  getBudgetStatusSchema,
  getCategoryExpensesSchema
} from "../schemas/expense.schema.js";

export const getTotalExpensesTool = tool(
  () => {
    const result = calculateTotalExpenses();
    console.log("[Tool: get_total_expenses] ->", JSON.stringify(result));
    return JSON.stringify(result);
  },
  {
    name: "get_total_expenses",
    description:
      "Calculate the total expenditure in INR across all recorded expenses for the current month.",
    schema: emptyToolInputSchema
  }
);

export const getCategoryExpensesTool = tool(
  ({ category }) => {
    const result = calculateCategoryExpenses(category);
    console.log(`[Tool: get_category_expenses] category="${category}" ->`, JSON.stringify(result));
    return JSON.stringify(result);
  },
  {
    name: "get_category_expenses",
    description:
      "Calculate total expenditure in INR for a specific expense category (e.g., food, travel, shopping, entertainment, utilities), or report if the category is not found.",
    schema: getCategoryExpensesSchema
  }
);

export const getExpenseBreakdownTool = tool(
  () => {
    const result = calculateExpenseBreakdown();
    console.log("[Tool: get_expense_breakdown] ->", JSON.stringify(result));
    return JSON.stringify(result);
  },
  {
    name: "get_expense_breakdown",
    description:
      "Group all recorded expenses by category in INR, including category totals, percentages, and the highest-spending category.",
    schema: emptyToolInputSchema
  }
);

export const getBudgetStatusTool = tool(
  ({ proposedAmount } = {}) => {
    const result = calculateBudgetStatus(proposedAmount);
    console.log(
      `[Tool: get_budget_status] proposedAmount=${proposedAmount ?? "none"} ->`,
      JSON.stringify(result)
    );
    return JSON.stringify(result);
  },
  {
    name: "get_budget_status",
    description:
      "Retrieve the monthly budget, total spent, and remaining balance in INR. Optionally accepts proposedAmount to check if a new purchase fits or exceeds the remaining budget.",
    schema: getBudgetStatusSchema
  }
);

export const createAddExpenseTool = ({ isAuthorized = false } = {}) =>
  tool(
    ({ category, amount, userConfirmed }) => {
      const result = addExpenseRecord(
        { category, amount },
        { isAuthorized: isAuthorized && userConfirmed === true }
      );
      console.log(
        `[Tool: add_expense] category="${category}" amount=${amount} authorized=${isAuthorized && userConfirmed === true} ->`,
        JSON.stringify(result)
      );
      return JSON.stringify(result);
    },
    {
      name: "add_expense",
      description:
        "Add a new expense record in INR to in-memory storage. Requires a positive finite amount and explicit user authorization. Changes reset on server restart.",
      schema: addExpenseSchema
    }
  );
