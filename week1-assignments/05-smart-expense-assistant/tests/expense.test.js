import test from "node:test";
import assert from "node:assert/strict";
import {
  addExpenseRecord,
  calculateBudgetStatus,
  calculateCategoryExpenses,
  calculateExpenseBreakdown,
  calculateTotalExpenses
} from "../src/services/expenseCalculator.js";
import {
  createAddExpenseTool,
  getBudgetStatusTool,
  getCategoryExpensesTool,
  getExpenseBreakdownTool,
  getTotalExpensesTool
} from "../src/tools/expense.tools.js";

test("calculateTotalExpenses matches reference total INR 13,500", () => {
  const result = calculateTotalExpenses();
  assert.equal(result.currency, "INR");
  assert.equal(result.totalExpenses, 13500);
  assert.equal(result.recordCount, 10);
});

test("calculateCategoryExpenses matches reference values and handles unknown categories", () => {
  assert.equal(calculateCategoryExpenses("food").total, 2200);
  assert.equal(calculateCategoryExpenses("  TRAVEL ").total, 1800);
  assert.equal(calculateCategoryExpenses("shopping").total, 5500);
  assert.equal(calculateCategoryExpenses("entertainment").total, 2200);
  assert.equal(calculateCategoryExpenses("utilities").total, 1800);

  const missing = calculateCategoryExpenses("rent");
  assert.equal(missing.found, false);
  assert.equal(missing.total, 0);
  assert.match(missing.message, /No recorded expenses/i);
});

test("calculateExpenseBreakdown groups amounts by category and identifies shopping as highest", () => {
  const result = calculateExpenseBreakdown();
  assert.deepEqual(result.breakdown, {
    food: 2200,
    travel: 1800,
    shopping: 5500,
    entertainment: 2200,
    utilities: 1800
  });
  assert.equal(result.totalExpenses, 13500);
  assert.deepEqual(result.highestCategory, { category: "shopping", amount: 5500 });
});

test("calculateBudgetStatus handles remaining budget, proposed purchase, empty data, and over-budget", () => {
  const baseStatus = calculateBudgetStatus();
  assert.equal(baseStatus.monthlyBudget, 20000);
  assert.equal(baseStatus.totalExpenses, 13500);
  assert.equal(baseStatus.remainingBudget, 6500);
  assert.equal(baseStatus.isOverBudget, false);

  const proposedStatus = calculateBudgetStatus(8000);
  assert.equal(proposedStatus.canAffordProposed, false);
  assert.equal(proposedStatus.exceedsBudgetBy, 1500);

  const emptyStatus = calculateBudgetStatus(undefined, [], 20000);
  assert.equal(emptyStatus.totalExpenses, 0);
  assert.equal(emptyStatus.remainingBudget, 20000);
  assert.equal(calculateExpenseBreakdown([]).highestCategory, null);

  const overBudget = calculateBudgetStatus(undefined, [{ id: 1, category: "rent", amount: 22500 }], 20000);
  assert.equal(overBudget.isOverBudget, true);
  assert.equal(overBudget.overBudgetBy, 2500);
});

test("custom tools validate inputs and return deterministic JSON outputs", async () => {
  const totalJson = JSON.parse(await getTotalExpensesTool.invoke({}));
  assert.equal(totalJson.totalExpenses, 13500);

  const foodJson = JSON.parse(await getCategoryExpensesTool.invoke({ category: "  Food " }));
  assert.equal(foodJson.found, true);
  assert.equal(foodJson.total, 2200);

  const rentJson = JSON.parse(await getCategoryExpensesTool.invoke({ category: "rent" }));
  assert.equal(rentJson.found, false);

  await assert.rejects(getCategoryExpensesTool.invoke({ category: 123 }));

  const breakdownJson = JSON.parse(await getExpenseBreakdownTool.invoke({}));
  assert.equal(breakdownJson.highestCategory.category, "shopping");

  const budgetJson = JSON.parse(await getBudgetStatusTool.invoke({ proposedAmount: 8000 }));
  assert.equal(budgetJson.remainingBudget, 6500);
  assert.equal(budgetJson.exceedsBudgetBy, 1500);
});

test("add_expense enforces Zod validation and application-level authorization", async () => {
  const unauthorizedTool = createAddExpenseTool({ isAuthorized: false });

  await assert.rejects(unauthorizedTool.invoke({ category: "food", amount: -50, userConfirmed: true }));
  await assert.rejects(unauthorizedTool.invoke({ category: "food", amount: 0, userConfirmed: true }));

  const denied = JSON.parse(
    await unauthorizedTool.invoke({ category: "food", amount: 500, userConfirmed: true })
  );
  assert.equal(denied.added, false);
  assert.equal(denied.authorized, false);

  const localExpenses = [{ id: 1, category: "food", amount: 450 }];
  const added = addExpenseRecord(
    { category: "Travel", amount: 300 },
    { isAuthorized: true, expensesList: localExpenses }
  );
  assert.equal(added.added, true);
  assert.equal(localExpenses.length, 2);
  assert.deepEqual(localExpenses[1], { id: 2, category: "travel", amount: 300 });
});
